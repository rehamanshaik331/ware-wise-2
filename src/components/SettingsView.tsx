import React from "react";
import type { DecisionEngineConfig } from "../logic/decisionEngine";

interface SettingsViewProps {
  config: DecisionEngineConfig;
  setConfig: React.Dispatch<React.SetStateAction<DecisionEngineConfig>>;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ config, setConfig, onResetData }) => {
  return (
    <div className="content">
      <div className="page-heading">
        <div>
          <h2>Decision Engine Configuration & Rules</h2>
          <p>Customize algorithm weightings, priority boosts, SLA urgency thresholds, and reset warehouse state.</p>
        </div>
      </div>

      <div className="analytics-grid">
        {/* Rules Config Panel */}
        <div className="side-panel" style={{ padding: "24px" }}>
          <h3>Decision Engine Weighting Parameters</h3>
          <p style={{ fontSize: "12px", color: "#666", marginBottom: "20px" }}>
            Adjust how the decision engine computes priority scores and auto-allocates stock.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "6px" }}>
                Critical Priority Score Boost (+{config.criticalBonus} pts)
              </label>
              <input
                type="range"
                min="0"
                max="30"
                value={config.criticalBonus}
                onChange={(e) => setConfig({ ...config, criticalBonus: Number(e.target.value) })}
                style={{ width: "100%" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "6px" }}>
                High Priority Score Boost (+{config.highBonus} pts)
              </label>
              <input
                type="range"
                min="0"
                max="20"
                value={config.highBonus}
                onChange={(e) => setConfig({ ...config, highBonus: Number(e.target.value) })}
                style={{ width: "100%" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "6px" }}>
                Urgent SLA Threshold ({config.urgentSlaThresholdMinutes} mins)
              </label>
              <input
                type="number"
                value={config.urgentSlaThresholdMinutes}
                onChange={(e) => setConfig({ ...config, urgentSlaThresholdMinutes: Number(e.target.value) })}
                style={{
                  padding: "8px",
                  borderRadius: "6px",
                  border: "1px solid #ccc",
                  fontSize: "12px",
                  width: "120px",
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "6px" }}>
                Auto-Allocate Score Threshold ({config.autoAllocateScoreThreshold} / 100)
              </label>
              <input
                type="range"
                min="50"
                max="95"
                value={config.autoAllocateScoreThreshold}
                onChange={(e) => setConfig({ ...config, autoAllocateScoreThreshold: Number(e.target.value) })}
                style={{ width: "100%" }}
              />
              <span style={{ fontSize: "11px", color: "#666" }}>
                Orders with score $\ge$ {config.autoAllocateScoreThreshold} qualify for automatic partial allocation.
              </span>
            </div>
          </div>
        </div>

        {/* Database & Reset Actions */}
        <div className="side-panel" style={{ padding: "24px" }}>
          <h3>Warehouse Data Management</h3>
          <p style={{ fontSize: "12px", color: "#666", marginBottom: "20px" }}>
            Reset inventory levels and order states back to factory demo defaults.
          </p>

          <div style={{ padding: "16px", background: "#fdf3f2", borderRadius: "8px", border: "1px solid #f2c7c3" }}>
            <strong style={{ color: "#b95c4d", fontSize: "13px", display: "block", marginBottom: "6px" }}>
              ⚠ Reset Demo Data
            </strong>
            <p style={{ fontSize: "12px", color: "#555", margin: "0 0 14px 0", lineHeight: 1.4 }}>
              This action will reset all products, stock counts, reserved allocations, and active order statuses to initial default mock values.
            </p>

            <button
              className="primary-button"
              style={{ background: "#a85247", color: "#fff", borderColor: "#a85247" }}
              onClick={() => {
                if (window.confirm("Are you sure you want to reset all inventory and order data to defaults?")) {
                  onResetData();
                }
              }}
            >
              🔄 Reset Demo State
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
