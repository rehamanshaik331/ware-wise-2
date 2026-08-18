import React from "react";
import type { Product, WarehouseOrder } from "../data/warehouseData";

interface AnalyticsViewProps {
  orders: WarehouseOrder[];
  products: Product[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ orders, products }) => {
  const totalStockValue = products.reduce((acc, p) => acc + p.stock * p.unitPrice, 0);
  const totalAvailableStock = products.reduce(
    (acc, p) => acc + Math.max(0, p.stock - p.reserved - p.damaged),
    0
  );
  const totalReservedStock = products.reduce((acc, p) => acc + p.reserved, 0);

  const stageCounts: Record<string, number> = {
    Created: 0,
    Allocated: 0,
    Picking: 0,
    Packing: 0,
    "Quality Check": 0,
    Dispatch: 0,
  };

  orders.forEach((o) => {
    if (stageCounts[o.status] !== undefined) {
      stageCounts[o.status]++;
    }
  });

  return (
    <div className="content">
      <div className="page-heading">
        <div>
          <h2>Operational Analytics & Bottlenecks</h2>
          <p>Diagnostic performance charts, stock turnover velocity, and fulfillment SLA analytics.</p>
        </div>
      </div>

      <div className="analytics-grid">
        {/* Inventory Financial Valuation */}
        <div className="analytics-card">
          <span className="card-kicker">FINANCIAL SUMMARY</span>
          <h3>Inventory Valuation & Distribution</h3>

          <div className="metrics-grid" style={{ marginTop: "16px", gridTemplateColumns: "repeat(3, 1fr)" }}>
            <div className="metric-card" style={{ minHeight: "100px" }}>
              <span className="metric-label">Total Asset Value</span>
              <div className="metric-value" style={{ fontSize: "22px" }}>
                ${totalStockValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div className="metric-card" style={{ minHeight: "100px" }}>
              <span className="metric-label">Net Available Units</span>
              <div className="metric-value" style={{ fontSize: "22px", color: "#365c1f" }}>
                {totalAvailableStock}
              </div>
            </div>

            <div className="metric-card" style={{ minHeight: "100px" }}>
              <span className="metric-label">Allocated/Reserved</span>
              <div className="metric-value" style={{ fontSize: "22px", color: "#9a7037" }}>
                {totalReservedStock}
              </div>
            </div>
          </div>
        </div>

        {/* Bottleneck Diagnostic Card */}
        <div className="bottleneck-card">
          <span className="card-kicker">BOTTLENECK DIAGNOSTICS</span>
          <h3>Order Queue Congestion</h3>

          <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
            {Object.entries(stageCounts).map(([stage, count]) => {
              const percentage = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
              const isBottleneck = count >= 3 && stage !== "Dispatch";

              return (
                <div key={stage} style={{ fontSize: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <span style={{ fontWeight: 600 }}>{stage}</span>
                    <span>
                      {count} Orders ({percentage}%) {isBottleneck && <strong style={{ color: "#b95c4d" }}>⚠ Queue Delay</strong>}
                    </span>
                  </div>
                  <div style={{ height: "8px", borderRadius: "4px", background: "#e8ede4", overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${percentage}%`,
                        background: isBottleneck ? "#b95c4d" : "#4f6e38",
                        transition: "width 0.4s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SLA Risk Breakdown Table */}
      <div className="table-card" style={{ marginTop: "16px" }}>
        <div className="card-header">
          <div>
            <span className="card-kicker">SLA THREAT ANALYSIS</span>
            <h3>High Urgency SLA Watchlist</h3>
          </div>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "14px", fontSize: "13px" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #e1e4de", textAlign: "left", color: "#666", fontSize: "11px" }}>
              <th style={{ padding: "10px" }}>ORDER ID</th>
              <th style={{ padding: "10px" }}>CUSTOMER</th>
              <th style={{ padding: "10px" }}>PRIORITY</th>
              <th style={{ padding: "10px" }}>SLA REMAINING</th>
              <th style={{ padding: "10px" }}>STATUS</th>
              <th style={{ padding: "10px" }}>SLA HEALTH RISK</th>
            </tr>
          </thead>
          <tbody>
            {orders
              .sort((a, b) => a.slaMinutes - b.slaMinutes)
              .map((order) => {
                const isCriticalSla = order.slaMinutes <= 30;
                return (
                  <tr key={order.id} style={{ borderBottom: "1px solid #edf0eb" }}>
                    <td style={{ padding: "12px 10px", fontWeight: 700 }}>{order.id}</td>
                    <td style={{ padding: "12px 10px" }}>{order.customer}</td>
                    <td style={{ padding: "12px 10px" }}>
                      <span className={`severity ${order.priority.toLowerCase()}`}>{order.priority}</span>
                    </td>
                    <td style={{ padding: "12px 10px", fontWeight: 700, color: isCriticalSla ? "#b95c4d" : "#253021" }}>
                      ⏱ {order.slaMinutes} min
                    </td>
                    <td style={{ padding: "12px 10px" }}>{order.status}</td>
                    <td style={{ padding: "12px 10px" }}>
                      <span
                        style={{
                          padding: "3px 8px",
                          borderRadius: "4px",
                          fontSize: "10px",
                          fontWeight: 800,
                          background: isCriticalSla ? "#f7dfdc" : "#e5f0d8",
                          color: isCriticalSla ? "#a85247" : "#365c1f",
                        }}
                      >
                        {isCriticalSla ? "HIGH SLA BREACH RISK" : "NORMAL"}
                      </span>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
