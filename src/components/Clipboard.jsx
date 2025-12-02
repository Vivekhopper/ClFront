// client/src/components/Clipboard.jsx
import React, { useState } from "react";
import "./clipboard.css"
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
// change to your deployed backend URL later

const Clipboard = () => {
  // SEND BOX STATE
  const [sendContent, setSendContent] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [sendStatus, setSendStatus] = useState("");
  const [sendLoading, setSendLoading] = useState(false);

  // RECEIVE BOX STATE
  const [receiveCode, setReceiveCode] = useState("");
  const [receivedContent, setReceivedContent] = useState("");
  const [receiveStatus, setReceiveStatus] = useState("");
  const [receiveLoading, setReceiveLoading] = useState(false);

  const handleSend = async () => {
    if (!sendContent.trim()) {
      setSendStatus("Please enter some text first.");
      return;
    }

    try {
      setSendLoading(true);
      setSendStatus("");
      setGeneratedCode("");

      const res = await fetch(`${API_BASE_URL}/api/paste`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: sendContent }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Error creating paste");
      }

      setGeneratedCode(data.code);
      setSendStatus(
        `ID generated! Share this ID within 5 minutes: ${data.code}`
      );
    } catch (error) {
      console.error("Send error:", error);
      setSendStatus("Failed to generate ID ❌");
    } finally {
      setSendLoading(false);
    }
  };

  const handleCopyGeneratedId = async () => {
    if (!generatedCode) return;
    try {
      await navigator.clipboard.writeText(generatedCode);
      setSendStatus("ID copied to clipboard 📋");
    } catch (error) {
      console.error("Copy ID failed:", error);
      setSendStatus("Failed to copy ID ❌");
    }
  };

  const handleReceive = async () => {
    if (!receiveCode.trim()) {
      setReceiveStatus("Please enter an ID.");
      return;
    }

    try {
      setReceiveLoading(true);
      setReceiveStatus("");
      setReceivedContent("");

      const res = await fetch(`${API_BASE_URL}/api/paste/${receiveCode.trim()}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error fetching text");
      }

      setReceivedContent(data.content || "");
      if (data.expiresInSecondsRemaining !== undefined) {
        setReceiveStatus(
          `Text fetched ✅ (expires in ~${data.expiresInSecondsRemaining}s)`
        );
      } else {
        setReceiveStatus("Text fetched ✅");
      }
    } catch (error) {
      console.error("Receive error:", error);
      setReceiveStatus(error.message || "Failed to fetch text ❌");
    } finally {
      setReceiveLoading(false);
    }
  };

  const handleCopyReceivedText = async () => {
    if (!receivedContent) return;
    try {
      await navigator.clipboard.writeText(receivedContent);
      setReceiveStatus("Text copied to clipboard 📋");
    } catch (error) {
      console.error("Copy text failed:", error);
      setReceiveStatus("Failed to copy text ❌");
    }
  };

  return (
    <div className="clipboard-wrapper">
      <h1 className="clipboard-title">Online Clipboard (5-min ID)</h1>
      <p className="clipboard-subtitle">
        Left: send text & get an ID · Right: enter ID & receive text.
      </p>

      <div className="clipboard-grid">
        {/* SEND BOX */}
        <div className="clipboard-box">
          <h2 className="clipboard-box-title">Send</h2>
          <p className="clipboard-box-subtitle">
            Paste your text here and generate a temporary ID.
          </p>

          <textarea
            className="clipboard-textarea"
            placeholder="Type or paste text here..."
            value={sendContent}
            onChange={(e) => setSendContent(e.target.value)}
          />

          <div className="clipboard-actions">
            <button
              className="btn btn-save"
              onClick={handleSend}
              disabled={sendLoading}
            >
              {sendLoading ? "Generating..." : "Generate ID"}
            </button>
          </div>

          {generatedCode && (
            <div className="clipboard-id-row">
              <span className="clipboard-id-label">Your ID:</span>
              <span className="clipboard-id-value">{generatedCode}</span>
              <button
                className="btn btn-copy-small"
                onClick={handleCopyGeneratedId}
              >
                Copy ID
              </button>
            </div>
          )}

          {sendStatus && <p className="clipboard-status">{sendStatus}</p>}
        </div>

        {/* RECEIVE BOX */}
        <div className="clipboard-box">
          <h2 className="clipboard-box-title">Receive</h2>
          <p className="clipboard-box-subtitle">
            Enter the ID you got from someone to fetch the text.
          </p>

          <input
            type="text"
            className="clipboard-input"
            placeholder="Enter ID (e.g. 123456)"
            value={receiveCode}
            onChange={(e) => setReceiveCode(e.target.value)}
          />

          <div className="clipboard-actions">
            <button
              className="btn btn-save"
              onClick={handleReceive}
              disabled={receiveLoading}
            >
              {receiveLoading ? "Fetching..." : "Fetch Text"}
            </button>
          </div>

          <textarea
            className="clipboard-textarea clipboard-textarea-readonly"
            placeholder="Fetched text will appear here..."
            value={receivedContent}
            readOnly
          />

          <div className="clipboard-actions">
            <button
              className="btn btn-copy"
              onClick={handleCopyReceivedText}
              disabled={!receivedContent}
            >
              Copy Text
            </button>
          </div>

          {receiveStatus && <p className="clipboard-status">{receiveStatus}</p>}
        </div>
      </div>
    </div>
  );
};

export default Clipboard;
