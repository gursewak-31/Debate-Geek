import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { refresh } from "@/api/auth-api";
import useAuth from "@/hooks/useAuth";
import type { Debate, StoredMessage, ApiResponse, MessageResponse } from "@/types/app-types";

interface UseWSConnOptions {
  socketUrl: string;
  setConversation: React.Dispatch<React.SetStateAction<StoredMessage[]>>;
  setResponse: React.Dispatch<React.SetStateAction<ApiResponse | null>>;
  setIsWaitingForResponse: React.Dispatch<React.SetStateAction<boolean>>;
  setDebates: React.Dispatch<React.SetStateAction<Debate[]>>;
  setCurrentDebate: React.Dispatch<React.SetStateAction<Debate | null>>;
}

export default function useWSConn({
  socketUrl,
  setConversation,
  setResponse,
  setIsWaitingForResponse,
  setDebates,
  setCurrentDebate,
}: UseWSConnOptions) {
  const socketRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { token, setToken, setUser } = useAuth();
  const navigate = useNavigate();
  const tokenRef = useRef(token);
  tokenRef.current = token;

  useEffect(() => {
    let isActive = true;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let isRefreshing = false;

    function connect(accessToken: string | null) {
      if (!isActive || !accessToken) return;

      const socket = new WebSocket(socketUrl);

      socket.onopen = () => {
        if (!isActive) {
          socket.close(1000, "Page unmounted");
          return;
        }
        socket.send(JSON.stringify({ type: "AUTH", token: accessToken }));
      };

      socket.onmessage = (event) => {
        let detail: MessageResponse;
        try {
          detail = JSON.parse(event.data);
        } catch {
          setResponse({ success: false, msg: "Received an invalid server response." });
          return;
        }

        switch (detail.type) {
          case "MESSAGE_ADDED":
            setConversation((previous) => [...previous, detail.data.newMessage]);
            setIsWaitingForResponse(true); // set the waiting state to true when a new message is added
            setResponse({ success: true, msg: "Message sent successfully!" });
            break;

          case "MESSAGE_ERROR":
            setResponse({ success: false, msg: detail.data.message });
            setIsWaitingForResponse(false);
            break;

          case "MESSAGE_RESPONSE":
            setConversation((previous) => previous.map((message, index) =>
              index === previous.length - 1 && message.status === "pending"
                ? { ...message, status: "success" }
                : message,
            )); // update the last message status to success
            if (detail.data.newDebate) {
              setDebates((previous) => [detail.data.newDebate, ...previous]);
              setCurrentDebate(detail.data.newDebate); // set new created debate to current debate
            }
            if (detail.data.isDebateOver) {
              setCurrentDebate((previous) => previous ? { ...previous, is_over: true } : null);
            }
            setConversation((previous) => [...previous, detail.data.newMessage]);
            setIsWaitingForResponse(false);
            setResponse({ success: true, msg: "Received response successfully!" });
            break;

          case "RESPONSE_ERROR":
            setConversation((previous) => previous.map((message, index) =>
              index === previous.length - 1 && message.status === "pending"
                ? { ...message, status: "failed" }
                : message,
            )); // update the last message status to failed
            setResponse({ success: false, msg: detail.data.message });
            setIsWaitingForResponse(false);
            break;

          case "AUTH_SUCCESS":
            setIsConnected(true);
            break;

          case "AUTH_ERROR":
            setResponse({ success: false, msg: "Something went wrong!" });
            setIsWaitingForResponse(false);
            break;
        }
      };

      socket.onclose = async (event) => {
        if (socketRef.current === socket) socketRef.current = null;
        if (!isActive) return;
        setIsConnected(false);

        if (event.code === 4001 && !isRefreshing) {
          isRefreshing = true;
          try {
            const newAccessToken = await refresh();
            if (!isActive) return;
            tokenRef.current = newAccessToken;
            setToken(newAccessToken);
            connect(newAccessToken);
          } catch {
            if (isActive) {
              setUser(null);
              setToken(null);
              navigate("/login", { replace: true });
            }
          } finally {
            isRefreshing = false;
          }
        } else if (event.code === 4003) {
          setUser(null);
          setToken(null);
          navigate("/login", { replace: true });
        } else {
          reconnectTimer = setTimeout(() => connect(tokenRef.current), 5000);
        }
      };

      socketRef.current = socket;
    }

    connect(tokenRef.current);

    return () => {
      isActive = false;
      if (reconnectTimer !== undefined) clearTimeout(reconnectTimer);
      const socket = socketRef.current;
      socketRef.current = null;
      if (socket && (socket.readyState === WebSocket.CONNECTING || socket.readyState === WebSocket.OPEN)) {
        socket.close(1000, "Page unmounted");
      }
    };
  }, []);

  return { socketRef, isConnected };
}
