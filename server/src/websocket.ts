import type { Server } from "http";
import { WebSocketServer } from "ws";
import { addMessage, updateMessageStatus, addDebate, updateDebateTopicStatus, setDebateOver, addUserMessageWithinLimit } from "./service/app-service.js";
import env from "./config/env.js";
import jwt from "jsonwebtoken";
import { getResponseFromAI } from "./service/app-service.js";
import type { Debate } from "./types/app-types.js";

const MAX_DEBATE_TURNS = 7;

export default function setupWebSocket(server: Server){
    const webSocket = new WebSocketServer({ noServer: true });

    server.on("upgrade", (req, socket, head) => {
        webSocket.handleUpgrade(req, socket, head, (ws) => {
            webSocket.emit("connection", ws, req);
        });
    });

    webSocket.on("connection", (socket, req) => {
        let userId: string | null = null;
        let tokenExpiryTimer: ReturnType<typeof setTimeout> | undefined;

        // helper function to send messages to the client
        const send = (payload: unknown) => {
            if (socket.readyState === socket.OPEN) socket.send(JSON.stringify(payload));
        };

        // helper function to close the socket with a specific code and reason
        const close = (code: number, reason: string) => {
            if (socket.readyState === socket.OPEN) socket.close(code, reason);
        }

        socket.on("close", () => {
            if (tokenExpiryTimer) clearTimeout(tokenExpiryTimer);
        });

        socket.on("message", async (rowData) => {
            try {
                const data = JSON.parse(rowData.toString());

                if (data.type === "AUTH") {
                    try {
                        const decode = jwt.verify(data.token, env.jwtAccessSecret);
                        if (typeof decode === "string" || typeof decode.userId !== "string") {
                            throw new Error("Invalid token");
                        }

                        userId = decode.userId;
                        if (tokenExpiryTimer) clearTimeout(tokenExpiryTimer);

                        // set a timer to automatically close the socket when the token expires
                        if (typeof decode.exp === "number") {
                            const remainingTime = decode.exp * 1000 - Date.now();
                            tokenExpiryTimer = setTimeout(() => {
                                send({ type: "AUTH_ERROR", data: { message: "Authentication expired !" } });
                                close(4001, "Authentication expired !");
                            }, Math.max(0, remainingTime));
                        }

                        send({ type: "AUTH_SUCCESS", data: { message: "Authentication successful !" } });
                    } catch (error) {
                        userId = null;
                        send({ type: "AUTH_ERROR", data: { message: "Invalid or expired token !" } });
                        const closeCode = error instanceof jwt.TokenExpiredError ? 4001 : 4003;
                        close(closeCode, "Authentication failed !");
                    }
                    return;
                }

                if (data.type === "MESSAGE") {
                    if (!userId) {
                        send({ type: "AUTH_ERROR", data: { message: "User not authenticated !" } });
                        close(4003, "Not authenticated !");
                        return;
                    }

                    if (typeof data.data !== "string" || !data.data.trim()) {
                        send({ type: "MESSAGE_ERROR", data: { message: "Message must be a non-empty string !" } });
                        return;
                    }

                    const authenticatedUserId = userId;
                    let newDebateData: Debate | undefined = undefined;
                    let debateId: string;
                    
                    // if user start new debate then create new debate in DB
                    if(data.action === "NEW_DEBATE"){
                        newDebateData = await addDebate(null, 'pending', authenticatedUserId);

                        if(!newDebateData){
                            send({ type: "MESSAGE_ERROR", data: { message: "Failed to start a new debate !" } });
                            return;
                        }

                        debateId = newDebateData.id; // new debate id used to store messages
                    }else{
                        if ((typeof data.debateId !== "string" && typeof data.debateId !== "number") || !/^\d+$/.test(String(data.debateId))) {
                            send({ type: "MESSAGE_ERROR", data: { message: "A valid debate ID is required !" } });
                            return;
                        }
                        debateId = String(data.debateId);
                    }

                    const reservedTurn = await addUserMessageWithinLimit(data.data, authenticatedUserId, debateId, MAX_DEBATE_TURNS);
                    if (!reservedTurn) {
                        send({ type: "MESSAGE_ERROR", data: { message: "Debate not found, already over, or limit reached !" } });
                        return;
                    }

                    const newMessage = reservedTurn.message;
                    const debateLength = reservedTurn.debateLength;
                    send({ type: "MESSAGE_ADDED", data: { newMessage } });

                    let userMessageSucceeded = false;
                    try {
                        const res = await getResponseFromAI(data.data, authenticatedUserId, debateId);
                        if(data.action === "NEW_DEBATE" && newDebateData) {
                            await updateDebateTopicStatus(res.topic, 'generated', debateId); // update topic and its status only when new debate is started
                        }
                        await updateMessageStatus(newMessage.id, 'success'); // update user message status in DB
                        userMessageSucceeded = true;
                        const responseMessage = await addMessage(res.response, authenticatedUserId, debateId, "modal", 'success');

                        // set debate over after response generate if length across limit
                        if(debateLength >= MAX_DEBATE_TURNS){
                            await setDebateOver(authenticatedUserId, debateId);
                        }

                        // send the AI response and new debate data (if new debate is started) back to the client
                        send({ type: "MESSAGE_RESPONSE", data: {
                            newMessage: responseMessage,
                            newDebate: newDebateData
                                ? { ...newDebateData, topic: res.topic, topic_status: "generated" }
                                : null,
                            isDebateOver: debateLength >= MAX_DEBATE_TURNS
                        } });
                    } catch (error) {
                        if(data.action === "NEW_DEBATE" && newDebateData) {
                            await updateDebateTopicStatus(null, 'failed', debateId); // update topic status to failed only when new debate is started and AI response fails
                        }
                        if (!userMessageSucceeded) {
                            await updateMessageStatus(newMessage.id, 'failed'); // release the reserved turn if response generation failed
                        }
                        console.error("Error generating AI response:", error);
                        send({ type: "RESPONSE_ERROR", data: { message: "Failed to generate a response !" } });
                    }
                }
            } catch (error) {
                console.error("Error handling WebSocket message:", error);
                send({ type: "MESSAGE_ERROR", data: { message: "Failed to send message !" } });
            }
        });
    });
}
