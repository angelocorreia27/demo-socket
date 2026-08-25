import React from "react";
import { Link } from "gatsby";
import Layout from "../components/layout";
import Image from "../components/image";
import SEO from "../components/seo";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { useState, useEffect } from "react";
import useWebSocket from "../hooks/useWebSocket"; // Import the new hook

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
  const { status, lastMessage, sendMessage } = useWebSocket();
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [
      {
        label: "Real-time Data",
        data: [],
        borderColor: "rgb(75, 192, 192)",
        tension: 0.1,
        fill: false,
      },
    ],
  });

  useEffect(() => {
    if (lastMessage) {
      try {
        const data = JSON.parse(lastMessage);
        if (data && typeof data.value === "number") {
          setChartData((prevChartData) => {
            const newLabels = [...prevChartData.labels, new Date().toLocaleTimeString()];
            const newData = [...prevChartData.datasets[0].data, data.value];

            // Keep only the last 20 data points for better visualization
            if (newLabels.length > 20) {
              newLabels.shift();
              newData.shift();
            }

            return {
              labels: newLabels,
              datasets: [
                {
                  ...prevChartData.datasets[0],
                  data: newData,
                },
              ],
            };
          });
        }
      } catch (error) {
        console.error("Failed to parse WebSocket message:", error);
      }
    }
  }, [lastMessage]);

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Real-time WebSocket Data",
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Time",
        },
      },
      y: {
        title: {
          display: true,
          text: "Value",
        },
      },
    },
    animation: false, // Disable animation for real-time updates
  };

  const getStatusColor = (currentStatus) => {
    switch (currentStatus) {
      case "Connected":
        return "green";
      case "Connecting":
      case "Reconnecting":
        return "orange";
      case "Disconnected":
      case "Error":
        return "red";
      default:
        return "gray";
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
      <Link to="/404/">Go to 404 page</Link>
      <br />
      <Link to="/page-2/">Go to page 2</Link>

      <div style={{ marginTop: "2rem" }}>
        <h2>WebSocket Connection Status:
          <span style={{ color: getStatusColor(status), marginLeft: "10px" }}>
            {status}
            {status === "Connected" && <span className="status-indicator live" />}
            {status === "Connecting" && <span className="status-indicator connecting" />}
            {status === "Reconnecting" && <span className="status-indicator reconnecting" />}
            {status === "Disconnected" && <span className="status-indicator disconnected" />}
            {status === "Error" && <span className="status-indicator error" />}
          </span>
        </h2>
        <div style={{ width: "100%", height: "400px" }}>
          <Line data={chartData} options={options} />
        </div>
      </div>
    </Layout>
  );
};

export default IndexPage;
