import { useState, useEffect, useRef, useCallback } from "react";

const WS_URL = "ws://localhost:8080"; // Assuming the server runs on this port

const useWebSocket = () => {
  const [status, setStatus] = useState("Disconnected"); // Connecting, Connected, Reconnecting, Disconnected, Error
  const [lastMessage, setLastMessage] = useState(null);
  const ws = useRef(null);
  const reconnectTimeout = useRef(null);
  const messageQueue = useRef([]); // Queue for messages to send when connected

  const connect = useCallback(() => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      return; // Already connected
    }

    setStatus("Connecting");
    ws.current = new WebSocket(WS_URL);

    ws.current.onopen = () => {
      console.log("WebSocket Connected");
      setStatus("Connected");
      // Send any queued messages
      while (messageQueue.current.length > 0) {
        const message = messageQueue.current.shift();
        ws.current.send(message);
      }
      clearTimeout(reconnectTimeout.current);
    };

    ws.current.onmessage = (event) => {
      setLastMessage(event.data);
    };

    ws.current.onclose = (event) => {
      console.log("WebSocket Disconnected", event.code, event.reason);
      setStatus("Disconnected");
      // Attempt to reconnect after a delay
      if (!event.wasClean) { // Only reconnect if not a clean close
        setStatus("Reconnecting");
        reconnectTimeout.current = setTimeout(() => {
          console.log("Attempting to reconnect...");
          connect();
        }, 3000); // Reconnect after 3 seconds
      }
    };

    ws.current.onerror = (error) => {
      console.error("WebSocket Error:", error);
      setStatus("Error");
      ws.current.close(); // Force close to trigger onclose and reconnection logic
    };
  }, []);

  const sendMessage = useCallback((message) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(message);
    } else {
      console.warn("WebSocket not open. Queuing message:", message);
      messageQueue.current.push(message);
    }
  }, []);

  useEffect(() => {
    connect();

    return () => {
      if (ws.current) {
        ws.current.close(1000, "Component unmounted"); // Clean close
      }
      clearTimeout(reconnectTimeout.current);
    };
  }, [connect]);

  return { status, lastMessage, sendMessage };
};

export default useWebSocket;
