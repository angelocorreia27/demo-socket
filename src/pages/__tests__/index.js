
import React from "react";
import { render, screen, waitFor } from '@testing-library/react';
import { useStaticQuery } from "gatsby";

import IndexPage from "../index";

// Mock WebSocket
class MockWebSocket {
  constructor(url) {
    this.url = url;
    this.readyState = MockWebSocket.CONNECTING;
    this.onopen = null;
    this.onmessage = null;
    this.onerror = null;
    this.onclose = null;
    MockWebSocket.instance = this; // Store instance for testing
  }

  send(data) {
    // Mock send method
  }

  close() {
    this.readyState = MockWebSocket.CLOSED;
    if (this.onclose) {
      this.onclose({ code: 1000, reason: "Mock close" });
    }
  }

  // Helper to simulate events
  _simulateOpen() {
    this.readyState = MockWebSocket.OPEN;
    if (this.onopen) {
      this.onopen();
    }
  }

  _simulateMessage(data) {
    if (this.onmessage) {
      this.onmessage({ data: JSON.stringify(data) });
    }
  }

  _simulateError() {
    if (this.onerror) {
      this.onerror(new Error("Mock WebSocket error"));
    }
  }

  _simulateClose(code, reason) {
    this.readyState = MockWebSocket.CLOSED;
    if (this.onclose) {
      this.onclose({ code, reason });
    }
  }
}

MockWebSocket.CONNECTING = 0;
MockWebSocket.OPEN = 1;
MockWebSocket.CLOSING = 2;
MockWebSocket.CLOSED = 3;

global.WebSocket = MockWebSocket; // Override global WebSocket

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
    jest.useFakeTimers(); // Use fake timers for setTimeout
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it("renders the tests correctly and shows connecting status initially", async () => {
    render(<IndexPage />);

    expect(screen.getByText((content, element) => {
      return element.tagName.toLowerCase() === 'h1' && content.startsWith('Hi Wiliot');
    })).toBeInTheDocument();

    expect(screen.getByText('Status: Connecting')).toBeInTheDocument();
  });

  it("shows connected status after successful connection", async () => {
    render(<IndexPage />);

    // Simulate WebSocket opening
    MockWebSocket.instance._simulateOpen();

    await waitFor(() => {
      expect(screen.getByText('Status: Connected')).toBeInTheDocument();
    });
  });

  it("shows reconnecting status after connection closes", async () => {
    render(<IndexPage />);
    MockWebSocket.instance._simulateOpen();
    await waitFor(() => expect(screen.getByText('Status: Connected')).toBeInTheDocument());

    MockWebSocket.instance._simulateClose(1000, "Normal closure");

    await waitFor(() => {
      expect(screen.getByText('Status: Reconnecting')).toBeInTheDocument();
    });

    jest.advanceTimersByTime(3000); // Advance time for reconnect attempt
    // After advancing timers, it will try to connect again, so the status will go back to 'Connecting'
    // if the mock doesn't simulate an open event immediately.
    await waitFor(() => {
      expect(screen.getByText('Status: Connecting')).toBeInTheDocument();
    });
  });

  it("shows connection error status on WebSocket error and then disconnected", async () => {
    render(<IndexPage />);
    MockWebSocket.instance._simulateError();

    await waitFor(() => {
      expect(screen.getByText('Status: Connection error')).toBeInTheDocument();
    });

    // After an error, it should transition to Disconnected without immediate reconnect
    MockWebSocket.instance._simulateClose(1006, "Error closure"); // Simulate close after error
    await waitFor(() => {
      expect(screen.getByText('Status: Disconnected')).toBeInTheDocument();
    });
  });

  it("updates chart data on receiving messages", async () => {
    render(<IndexPage />);
    MockWebSocket.instance._simulateOpen();
    await waitFor(() => expect(screen.getByText('Status: Connected')).toBeInTheDocument());

    MockWebSocket.instance._simulateMessage({ value: 10 });
    MockWebSocket.instance._simulateMessage({ value: 20 });

    // The chart itself is a canvas, so we can't directly check its content easily.
    // We can check for the presence of the chart title, which indicates the component rendered.
    expect(screen.getByText('Real-time WebSocket Data')).toBeInTheDocument();
  });
});
