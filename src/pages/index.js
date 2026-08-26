import React, { useState, useEffect } from "react"
import { Link } from "gatsby"

import Layout from "../components/layout"
import Image from "../components/image"
import SEO from "../components/seo"

const IndexPage = () => {
  const [wsStatus, setWsStatus] = useState("Disconnected");
  const [wsMessages, setWsMessages] = useState([]);
  const WS_URL = "ws://localhost:8080"; // Assuming the websocket server runs on this address

  useEffect(() => {
    let ws;
    const connectWebSocket = () => {
      setWsStatus("Connecting...");
      ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        setWsStatus("Connected");
        console.log("WebSocket Connected to", WS_URL);
      };

      ws.onmessage = (event) => {
        console.log("WebSocket Message:", event.data);
        setWsMessages((prevMessages) => [...prevMessages, event.data]);
      };

      ws.onclose = (event) => {
        setWsStatus("Disconnected");
        console.log("WebSocket Disconnected:", event.code, event.reason);
        // Attempt to reconnect after a delay
        setTimeout(connectWebSocket, 3000);
      };

      ws.onerror = (error) => {
        setWsStatus("Error");
        console.error("WebSocket Error:", error);
        ws.close(); // Close to trigger onclose and reconnection attempt
      };
    };

    connectWebSocket(); // Initial connection attempt

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, []); // Empty dependency array means this runs once on mount and cleans up on unmount

  return (
    <Layout>
      <SEO title="Home" />
      <h1>Hi Wiliot</h1>
      <p>Welcome to your new Gatsby site.</p>
      <p>Now go build something great.</p>
      <div style={{ maxWidth: `300px`, marginBottom: `1.45rem` }}>
        <Image />
      </div>
      <p>WebSocket Status: <strong>{wsStatus}</strong></p>
      {wsMessages.length > 0 && (
        <div>
          <h2>Latest WebSocket Messages:</h2>
          <ul style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #eee', padding: '10px' }}>
            {wsMessages.slice(-5).map((msg, index) => (
              <li key={index} style={{ marginBottom: '5px', wordBreak: 'break-all' }}>{msg}</li>
            ))}
          </ul>
        </div>
      )}
      <Link to="/page-2/">Go to page 2</Link> <br />
      <Link to="/using-typescript/">Go to "Using TypeScript"</Link>
    </Layout>
  )
}

export default IndexPage
