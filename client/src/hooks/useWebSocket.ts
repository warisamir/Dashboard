import { useEffect, useRef, useState, useCallback } from "react";
import type { WSMessage } from "@shared/schema";

export type ConnectionStatus = "connecting" | "connected" | "disconnected" | "reconnecting";

interface UseWebSocketOptions {
    onMessage?: (message: WSMessage) => void;
    reconnectInterval?: number;
    maxReconnectAttempts?: number;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
    const {
        onMessage,
        reconnectInterval = 3000,
        maxReconnectAttempts = 10,
    } = options;

    const [status, setStatus] = useState<ConnectionStatus>("connecting");
    const [lastMessage, setLastMessage] = useState<WSMessage | null>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectAttemptsRef = useRef(0);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            return;
        }

        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/ws`;

        try {
            wsRef.current = new WebSocket(wsUrl);

            wsRef.current.onopen = () => {
                setStatus("connected");
                reconnectAttemptsRef.current = 0;
            };

            wsRef.current.onmessage = (event) => {
                try {
                    const message: WSMessage = JSON.parse(event.data);
                    setLastMessage(message);
                    onMessage?.(message);
                } catch (error) {
                    console.error("Failed to parse WebSocket message:", error);
                }
            };

            wsRef.current.onclose = () => {
                setStatus("disconnected");
                attemptReconnect();
            };

            wsRef.current.onerror = () => {
                setStatus("disconnected");
            };
        } catch (error) {
            console.error("WebSocket connection error:", error);
            setStatus("disconnected");
            attemptReconnect();
        }
    }, [onMessage]);

    const attemptReconnect = useCallback(() => {
        if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
            console.error("Max reconnection attempts reached");
            return;
        }

        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
        }

        setStatus("reconnecting");
        reconnectAttemptsRef.current += 1;

        reconnectTimeoutRef.current = setTimeout(() => {
            connect();
        }, reconnectInterval);
    }, [connect, maxReconnectAttempts, reconnectInterval]);

    const disconnect = useCallback(() => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
        }
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
        setStatus("disconnected");
    }, []);

    const sendMessage = useCallback((message: WSMessage) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(message));
        }
    }, []);

    useEffect(() => {
        connect();

        // Ping to keep connection alive
        const pingInterval = setInterval(() => {
            if (wsRef.current?.readyState === WebSocket.OPEN) {
                sendMessage({ type: "ping", timestamp: Date.now() });
            }
        }, 30000);

        return () => {
            clearInterval(pingInterval);
            disconnect();
        };
    }, [connect, disconnect, sendMessage]);

    return {
        status,
        lastMessage,
        sendMessage,
        reconnect: connect,
        disconnect,
    };
}
