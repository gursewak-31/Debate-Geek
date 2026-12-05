import type { Server } from "http";
import { WebSocketServer } from "ws";
import { addMessage } from "./database/app-actions.js";
import env from "./config/env.js";
import jwt from "jsonwebtoken";
import { getResponseFromAI } from "./service/app-service.js";

export default function setupWebSocket(server: Server){
    const webSocket = new WebSocketServer({ noServer: true });

    server.on("upgrade", (req, socket, head) => {
        webSocket.handleUpgrade(req, socket, head, (ws) => {
            webSocket.emit("connection", ws, req);
        });
    });

    webSocket.on("connection", (socket, req) => {
        let userId: string | null = null;
        socket.on("message", async (rowData) => {
            const data = JSON.parse(rowData.toString());
            const msgType = data.type;

            if(msgType === "AUTH"){
                const accessToken = data.token;

                try{
                    const decode = jwt.verify(accessToken, env.jwtAccessSecret);

                    if(typeof decode === "string" || typeof decode.userId !== "string") {
                        throw new Error("Invalid token");
                    }

                    userId = decode.userId;

                    socket.send(JSON.stringify({type: "AUTH_SUCCESS", data: { message: "Authentication successful !" }}));
                }catch (error) {
                    socket.send(JSON.stringify({ type: "ERROR", data: { message: "Invalid token !" } }));
                    socket.close();
                }
            }

            if(msgType === "MESSAGE"){
                const message = data.data;

                if(!userId){
                    socket.send(JSON.stringify({ type: "ERROR", data: { message: "User not authenticated !" } }));
                    socket.close();
                    return;
                }

                try{
                    const newMessage = await addMessage(message, userId, 'user');
                    socket.send(JSON.stringify({ type: "MESSAGE_ADDED", data: { newMessage } }));

                    getResponseFromAI(message).then(async (response) => {
                        const newMessage = await addMessage(response, userId as string, 'modal');
                        socket.send(JSON.stringify({ type: "RESPONSE", data: { newMessage } }));
                    });
                } catch (error) {
                    console.error("Error adding message:", error);
                    socket.send(JSON.stringify({ type: "ERROR", data: { message: "Failed to add message !" } }));
                }
            }
        });
    });
}
