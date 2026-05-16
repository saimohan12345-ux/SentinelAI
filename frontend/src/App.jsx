import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";

export default function App() {
  const [target, setTarget] = useState("");
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(false);

  const delay = (ms) => new Promise((res) => setTimeout(res, ms));

  const startScan = async () => {
    if (!target) return;

    setLoading(true);
    setSteps([]);

    try {
      const res = await axios.post("http://127.0.0.1:8000/scan", {
        target: target,
      });

      const workflow = res.data.workflow;

      for (let i = 0; i < workflow.length; i++) {
        await delay(800);
        setSteps((prev) => [...prev, workflow[i]]);
      }
    } catch (err) {
      console.error(err);
      alert("Scan failed");
    }

    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0b0f17",
        color: "white",
        fontFamily: "JetBrains Mono, monospace",
        padding: "20px",
      }}
    >
      {/* Header */}
      <h1 style={{ fontSize: "32px", marginBottom: "20px" }}>
        Pentesting Assistant
      </h1>

      {/* Input */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "30px" }}>
        <input
          style={{
            flex: 1,
            padding: "12px",
            background: "#111827",
            border: "1px solid #333",
            color: "white",
          }}
          placeholder="Enter target URL"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        />
        <button
          onClick={startScan}
          style={{
            padding: "12px 20px",
            background: "#2563eb",
            border: "none",
            color: "white",
            cursor: "pointer",
          }}
        >
          {loading ? "Scanning..." : "Scan"}
        </button>
      </div>

      {/* Main Layout */}
      <div style={{ display: "flex", gap: "20px" }}>
        {/* Left Panel: Agent Status */}
        <div
          style={{
            width: "250px",
            background: "#111827",
            padding: "15px",
            borderRadius: "10px",
          }}
        >
          <h3>Agents</h3>
          {steps.map((step, i) => (
            <div key={i} style={{ marginTop: "10px" }}>
              ✓ {step.agent}
            </div>
          ))}
        </div>

        {/* Right Panel: Code + Output */}
        <div style={{ flex: 1 }}>
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: "#111827",
                padding: "15px",
                borderRadius: "10px",
                marginBottom: "15px",
              }}
            >
              <h3>{step.agent}</h3>

              <div style={{ color: "#4ade80", marginTop: "8px" }}>
                {step.code}
              </div>

              <pre
                style={{
                  background: "black",
                  padding: "10px",
                  marginTop: "10px",
                  borderRadius: "6px",
                }}
              >
                {JSON.stringify(step.output, null, 2)}
              </pre>
            </motion.div>
          ))}
        </div>
        {steps.length > 0 && (
          <button
            onClick={() => {
              const dataStr = JSON.stringify(steps, null, 2);
              const blob = new Blob([dataStr], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "pentest_report.json";
              a.click();
            }}
            style={{
              marginTop: "20px",
              padding: "10px 20px",
              background: "#22c55e",
              border: "none",
              color: "white",
              cursor: "pointer",
            }}
          >
            Download Report
          </button>
        )}
      </div>
    </div>
  );
}