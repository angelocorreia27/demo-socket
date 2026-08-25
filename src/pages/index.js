import React, { useState, useEffect, useRef } from "react"
import { Link } from "gatsby"
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';
import Layout from "../components/layout"
import Image from "../components/image"
import SEO from "../components/seo"
import "../components/websocket-status.css"; // New CSS file for status indicator

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const IndexPage = () => {
  const [data, setData] = useState({
    labels: [],
    datasets: [
      {
        label: 'Real-time Data',
        data: [],
        borderColor: 'rgb(75, 192, 192)',
        tension: 0.1,
      },
    ],
  });
  const [status, setStatus] = useState('Disconnected'); // Initial status
  const ws = useRef(null);
  const reconnectTimeout = useRef(null);
  const messageCount = useRef(0); // To limit data points for better visualization

  const WS_URL = 'ws://localhost:8080'; // Assuming WebSocket server runs on this port

  const connectWebSocket = () => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      return; // Already connected
    }

    setStatus('Connecting');
    ws.current = new WebSocket(WS_URL);

    ws.current.onopen = () => {
      console.log('WebSocket Connected');
      setStatus('Connected');
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
        reconnectTimeout.current = null;
      }
    };

    ws.current.onmessage = (event) => {
      const newDataPoint = JSON.parse(event.data);
      setData(prevData => {
        const newLabels = [...prevData.labels, messageCount.current];
        const newDatasetData = [...prevData.datasets[0].data, newDataPoint.value];

        // Keep only the last 20 data points for better chart readability
        const maxDataPoints = 20;
        if (newLabels.length > maxDataPoints) {
          newLabels.shift();
          newDatasetData.shift();
        }

        messageCount.current++;
        return {
          labels: newLabels,
          datasets: [
            {
              ...prevData.datasets[0],
              data: newDatasetData,
            },
          ],
        };
      });
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket Error:', error);
      setStatus('Connection error');
      // Do not attempt to reconnect immediately on error, let onclose handle it
      // or explicitly close if not already closing
      if (ws.current.readyState === WebSocket.OPEN || ws.current.readyState === WebSocket.CONNECTING) {
        ws.current.close();
      }
    };

    ws.current.onclose = (event) => {
      console.log('WebSocket Disconnected:', event.code, event.reason);
      if (status !== 'Connection error') { // Only attempt reconnect if not a persistent error
        setStatus('Reconnecting');
        reconnectTimeout.current = setTimeout(() => {
          connectWebSocket();
        }, 3000); // Try to reconnect every 3 seconds
      } else {
        setStatus('Disconnected'); // Final state after a connection error
      }
    };
  };

  useEffect(() => {
    connectWebSocket();

    return () => {
      if (ws.current) {
        ws.current.close();
      }
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
    };
  }, []);

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Real-time WebSocket Data',
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Time/Message Count',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Value',
        },
      },
    },
  };

  const getStatusClass = () => {
    switch (status) {
      case 'Connected': return 'status-connected';
      case 'Connecting': return 'status-connecting';
      case 'Reconnecting': return 'status-reconnecting';
      case 'Disconnected': return 'status-disconnected';
      case 'Connection error': return 'status-error';
      default: return '';
    }
  };

  return (
    <Layout>
      <SEO title="Home" />
      <h1>Hi Wiliot</h1>
      <p>Welcome to your new Gatsby site.</p>
      <p>Now go build something great.</p>
      <div style={{ maxWidth: `300px`, marginBottom: `1.45rem` }}>
        <Image />
      </div>

      <div className="websocket-status-container">
        <span className={`status-indicator ${getStatusClass()}`}></span>
        <span className="status-text">Status: {status}</span>
      </div>

      <div style={{ width: '80%', margin: '20px auto' }}>
        <Line options={options} data={data} />
      </div>

      <Link to="/page-2/">Go to page 2</Link> <br />
      <Link to="/using-typescript/">Go to "Using TypeScript"</Link>
    </Layout>
  )
}

export default IndexPage
