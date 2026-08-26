import React from "react";
import { render, screen, act } from '@testing-library/react';
import { useStaticQuery } from "gatsby";

import IndexPage from "../index";

// Mock WebSocket API for testing
class MockWebSocket {
  constructor(url) {
    this.url = url;
    this.onopen = null;
    this.onmessage = null;
    this.onclose = null;
    this.onerror = null;
    this.readyState = WebSocket.CONNECTING; // Default state
    MockWebSocket.instance = this; // Store instance for testing
  }
  send = jest.fn();
  close = jest.fn();
}

global.WebSocket = MockWebSocket;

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
    // Reset mock instance before each test
    MockWebSocket.instance = null;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders the tests correctly and displays initial websocket status", async () => {
    render(<IndexPage />);

    // Check for the main heading
    expect(screen.getByText((content, element) => {
      return element.tagName.toLowerCase() === 'h1' && content.startsWith('Hi Wiliot');
    })).toBeInTheDocument();

    // Check for initial WebSocket status
    expect(screen.getByText(/WebSocket Status: Connecting.../i)).toBeInTheDocument();

    // Simulate WebSocket opening
    await act(async () => {
      MockWebSocket.instance.onopen();
    });
    expect(screen.getByText(/WebSocket Status: Connected/i)).toBeInTheDocument();

    // Simulate receiving a message
    await act(async () => {
      MockWebSocket.instance.onmessage({ data: "Test Message 1" });
    });
    expect(screen.getByText(/Test Message 1/i)).toBeInTheDocument();

    // Simulate receiving another message
    await act(async () => {
      MockWebSocket.instance.onmessage({ data: "Test Message 2" });
    });
    expect(screen.getByText(/Test Message 2/i)).toBeInTheDocument();

    // Simulate WebSocket closing
    await act(async () => {
      MockWebSocket.instance.onclose({ code: 1000, reason: "Normal closure" });
    });
    expect(screen.getByText(/WebSocket Status: Disconnected/i)).toBeInTheDocument();

    // Simulate WebSocket error
    await act(async () => {
      MockWebSocket.instance.onerror(new Error("Test Error"));
    });
    expect(screen.getByText(/WebSocket Status: Error/i)).toBeInTheDocument();

    // Ensure close is called on unmount
    const { unmount } = render(<IndexPage />); // This will trigger a new useEffect and create a new WS instance
    await act(async () => {
      MockWebSocket.instance.onopen(); // Connect the new instance
    });
    unmount(); // This will trigger the cleanup for the new instance
    // Total close calls: 1 (from first render's onerror) + 1 (from first render's cleanup on second render) + 1 (from second render's unmount)
    expect(MockWebSocket.instance.close).toHaveBeenCalledTimes(3);
  });
});
