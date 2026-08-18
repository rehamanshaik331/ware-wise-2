import React from "react";

interface TopbarProps {
  title: string;
  subtitle: string;
  onOpenNewOrder: () => void;
  onOpenNewProduct: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  notificationCount: number;
}

export const Topbar: React.FC<TopbarProps> = ({
  title,
  subtitle,
  onOpenNewOrder,
  onOpenNewProduct,
  searchQuery,
  setSearchQuery,
  notificationCount,
}) => {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">{subtitle}</p>
        <h1>{title}</h1>
      </div>

      <div className="topbar-actions">
        <div style={{ position: "relative" }}>
          <input
            type="text"
            placeholder="Search orders, SKUs, locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "1px solid #dfe3dc",
              fontSize: "12px",
              width: "240px",
              outline: "none",
            }}
          />
        </div>

        <button className="secondary-button" onClick={onOpenNewProduct}>
          + Add Product
        </button>

        <button className="primary-button" onClick={onOpenNewOrder}>
          + New Order
        </button>

        <div className="icon-button notification" title="Notifications">
          🔔
          {notificationCount > 0 && <span></span>}
        </div>

        <div className="user-profile">
          <div className="avatar">WM</div>
          <div>
            <strong>Warehouse Director</strong>
            <small>Ops Controller</small>
          </div>
        </div>
      </div>
    </header>
  );
};
