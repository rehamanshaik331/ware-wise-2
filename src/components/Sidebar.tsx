import React from "react";

export type ViewTab =
  | "overview"
  | "decision"
  | "orders"
  | "inventory"
  | "exceptions"
  | "analytics"
  | "settings";

interface SidebarProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  pendingOrdersCount: number;
  criticalStockCount: number;
  exceptionCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  pendingOrdersCount,
  criticalStockCount,
  exceptionCount,
}) => {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">WW</div>

        <div>
          <div className="brand-name">WAREWISE</div>
          <div className="brand-subtitle">
            Smart Inventory Engine
          </div>
        </div>
      </div>

      <nav className="navigation">
        <div className="nav-label">MAIN OPERATIONS</div>

        <button
          className={`nav-item ${
            activeTab === "overview" ? "active" : ""
          }`}
          onClick={() => setActiveTab("overview")}
        >
          <span>◈</span>
          <span>Overview</span>
        </button>

        <button
          className={`nav-item ${
            activeTab === "decision" ? "active" : ""
          }`}
          onClick={() => setActiveTab("decision")}
        >
          <span>⚙</span>
          <span>Decision Engine</span>

          {pendingOrdersCount > 0 && (
            <span className="nav-count">
              {pendingOrdersCount}
            </span>
          )}
        </button>

        <button
          className={`nav-item ${
            activeTab === "orders" ? "active" : ""
          }`}
          onClick={() => setActiveTab("orders")}
        >
          <span>📦</span>
          <span>Orders & Queue</span>
        </button>

        <button
          className={`nav-item ${
            activeTab === "inventory" ? "active" : ""
          }`}
          onClick={() => setActiveTab("inventory")}
        >
          <span>🏢</span>
          <span>Inventory & Bins</span>

          {criticalStockCount > 0 && (
            <span
              className="nav-count"
              style={{
                background: "#732c25",
                color: "#f7d0cb",
              }}
            >
              {criticalStockCount}
            </span>
          )}
        </button>

        <button
          className={`nav-item ${
            activeTab === "exceptions" ? "active" : ""
          }`}
          onClick={() => setActiveTab("exceptions")}
        >
          <span>⚠</span>
          <span>Exceptions</span>

          {exceptionCount > 0 && (
            <span
              className="nav-count"
              style={{
                background: "#79552c",
                color: "#f4dfb7",
              }}
            >
              {exceptionCount}
            </span>
          )}
        </button>

        <div className="nav-label section-label">
          ANALYTICS & SYSTEM
        </div>

        <button
          className={`nav-item ${
            activeTab === "analytics" ? "active" : ""
          }`}
          onClick={() => setActiveTab("analytics")}
        >
          <span>📊</span>
          <span>Bottlenecks & SLAs</span>
        </button>

        <button
          className={`nav-item ${
            activeTab === "settings" ? "active" : ""
          }`}
          onClick={() => setActiveTab("settings")}
        >
          <span>🛠</span>
          <span>Engine Settings</span>
        </button>
      </nav>

      <div className="warehouse-status">
        <span className="status-dot"></span>

        <div>
          <strong>Zone A / Hub 4 Online</strong>
          <span>Warehouse Engine v2.4</span>
        </div>
      </div>
    </aside>
  );
};