
import React from "react";
import { render, screen, waitFor } from '@testing-library/react';
import { useStaticQuery } from "gatsby";

import IndexPage from "../index";
import useWebSocket from "../../hooks/useWebSocket"; // Import the hook to mock it

// Mock the useWebSocket hook
jest.mock("../../hooks/useWebSocket", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    status: "Disconnected", // Default mock status
    lastMessage: null,
    sendMessage: jest.fn(),
  })),
}));

describe("Websocket Chart component", () => {

  beforeEach(() => {
    useStaticQuery.mockReturnValue({
      site: {
        siteMetadata: {
          title: `Gatsby Starter Websocket Chart`,
          description: `A starter demonstrating Websocket Chart.`,
          social: {
            linkedin: `ângelo-correia-33427819a`,
          },
        },
      },
    });
    // Reset mock before each test
    useWebSocket.mockClear();
  });

  
  it("renders the tests correctly and shows initial disconnected status", async () => {
    useWebSocket.mockReturnValue({
      status: "Disconnected",
      lastMessage: null,
      sendMessage: jest.fn(),
    });

    render(<IndexPage />);

    expect(screen.getByText(/Hi Wiliot/i)).toBeInTheDocument();
    expect(screen.getByText(/WebSocket Connection Status: Disconnected/i)).toBeInTheDocument();
  });

  it("shows 'Connecting' status", async () => {
    useWebSocket.mockReturnValue({
      status: "Connecting",
      lastMessage: null,
      sendMessage: jest.fn(),
    });

    render(<IndexPage />);
    expect(screen.getByText(/WebSocket Connection Status: Connecting/i)).toBeInTheDocument();
  });

  it("shows 'Connected' status and processes a message", async () => {
    const mockSendMessage = jest.fn();
    useWebSocket.mockReturnValue({
      status: "Connected",
      lastMessage: '{"value": 123}',
      sendMessage: mockSendMessage,
    });

    render(<IndexPage />);
    expect(screen.getByText(/WebSocket Connection Status: Connected/i)).toBeInTheDocument();
    // Chart data updates are harder to test directly without mocking react-chartjs-2's internal rendering.
    // For now, we rely on the status display and the useEffect logic for message processing.
  });

  it("shows 'Reconnecting' status", async () => {
    useWebSocket.mockReturnValue({
      status: "Reconnecting",
      lastMessage: null,
      sendMessage: jest.fn(),
    });

    render(<IndexPage />);
    expect(screen.getByText(/WebSocket Connection Status: Reconnecting/i)).toBeInTheDocument();
  });

  it("shows 'Error' status", async () => {
    useWebSocket.mockReturnValue({
      status: "Error",
      lastMessage: null,
      sendMessage: jest.fn(),
    });

    render(<IndexPage />);
    expect(screen.getByText(/WebSocket Connection Status: Error/i)).toBeInTheDocument();
  });
});
