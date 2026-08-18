import React, { useState } from "react";
import type { Product, WarehouseOrder } from "../data/warehouseData";
import { decideAllocation, type AllocationDecision } from "../logic/decisionEngine";

interface OverviewViewProps {
  orders: WarehouseOrder[];
  products: Product[];
  onApplyDecision: (decision: AllocationDecision) => void;
  onAdvanceOrderStatus: (orderId: string) => void;
  onNavigateToTab: (tab: any) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  orders,
  products,
  onApplyDecision,
  onAdvanceOrderStatus,
  onNavigateToTab,
}) => {
  const criticalOrder = orders.find(o => o.priority === "Critical" && o.status === "Created") || orders[0];
  const [currentDecision, setCurrentDecision] = useState<AllocationDecision | null>(null);

  const activeOrdersCount = orders.length;
  const criticalStockCount = products.filter(
    (p) => p.stock - p.reserved - p.damaged <= p.reorderPoint
  ).length;
  const slaRiskCount = orders.filter((o) => o.slaMinutes <= 30).length;

  const allocatedCount = orders.filter(o => o.status !== "Created").length;
  const allocationRate = activeOrdersCount > 0 ? Math.round((allocatedCount / activeOrdersCount) * 100) : 0;

  const handleRunDecision = () => {
    if (!criticalOrder) return;
    const result = decideAllocation(criticalOrder, products);
    setCurrentDecision(result);
  };

  const handleExecute = () => {
    if (!currentDecision) return;
    onApplyDecision(currentDecision);
    setCurrentDecision(null);
  };

  const pipelineSteps = [
    { label: "Created", count: orders.filter((o) => o.status === "Created").length },
    { label: "Allocated", count: orders.filter((o) => o.status === "Allocated").length },
    { label: "Picking", count: orders.filter((o) => o.status === "Picking").length },
    { label: "Packing", count: orders.filter((o) => o.status === "Packing").length },
    { label: "Quality Check", count: orders.filter((o) => o.status === "Quality Check").length },
    { label: "Dispatch", count: orders.filter((o) => o.status === "Dispatch").length },
  ];

  return (
    <div className="content">
      <div className="page-heading">
        <div>
          <h2>Operational Command Overview</h2>
          <p>Real-time automated decision matrix and inventory allocation metrics.</p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button className="secondary-button" onClick={() => onNavigateToTab("inventory")}>
            View Inventory Bins
          </button>
          <button className="primary-button" onClick={() => onNavigateToTab("decision")}>
            Open Decision Engine ⚙
          </button>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Active Warehouse Orders</span>
          <div className="metric-value">{activeOrdersCount}</div>
          <span className="metric-detail up">↑ {allocatedCount} in active fulfillment lifecycle</span>
        </div>

        <div className="metric-card">
          <span className="metric-label">Allocation Efficiency</span>
          <div className="metric-value">{allocationRate}%</div>
          <span className="metric-detail up">Target SLA Compliance: 95%</span>
        </div>

        <div className="metric-card">
          <span className="metric-label">Stock Reorder Alerts</span>
          <div className="metric-value" style={{ color: criticalStockCount > 0 ? "#b95c4d" : "#202522" }}>
            {criticalStockCount}
          </div>
          <span className={`metric-detail ${criticalStockCount > 0 ? "danger" : "up"}`}>
            {criticalStockCount > 0 ? "⚠ Immediate replenishment needed" : "✓ Stock levels healthy"}
          </span>
        </div>

        <div className="metric-card">
          <span className="metric-label">SLA Risk Warning</span>
          <div className="metric-value" style={{ color: slaRiskCount > 0 ? "#9a7037" : "#202522" }}>
            {slaRiskCount}
          </div>
          <span className={`metric-detail ${slaRiskCount > 0 ? "warning" : "up"}`}>
            {slaRiskCount > 0 ? "⏳ Orders with SLA < 30 mins" : "✓ All SLAs on track"}
          </span>
        </div>
      </div>

      {/* Main Grid: Critical Decision + Pipeline */}
      <div className="main-grid">
        {/* Decision Console */}
        <div className="decision-card">
          <div className="card-header">
            <div>
              <span className="card-kicker">CRITICAL DEMAND EVALUATION</span>
              <h3>Decision Engine Evaluation</h3>
            </div>
            {criticalOrder && (
              <span className={`severity ${criticalOrder.priority.toLowerCase()}`}>
                {criticalOrder.priority} Priority
              </span>
            )}
          </div>

          {criticalOrder ? (
            <div>
              <div className="decision-summary">
                <div>
                  <span>Target Order</span>
                  <strong>{criticalOrder.id} ({criticalOrder.customer})</strong>
                </div>
                <div>
                  <span>SLA Remaining</span>
                  <strong style={{ color: criticalOrder.slaMinutes <= 30 ? "#b95c4d" : "#202522" }}>
                    ⏱ {criticalOrder.slaMinutes} min
                  </strong>
                </div>
                <div>
                  <span>Order Priority Score</span>
                  <strong style={{ color: "#4f6e38" }}>{criticalOrder.priorityScore} / 100</strong>
                </div>
              </div>

              <div style={{ marginTop: "16px" }}>
                <h4 style={{ margin: "0 0 8px 0", fontSize: "12px", color: "#666" }}>REQUESTED ITEMS:</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {criticalOrder.items.map((item) => {
                    const prod = products.find((p) => p.id === item.productId);
                    const avail = prod ? prod.stock - prod.reserved - prod.damaged : 0;
                    return (
                      <div
                        key={item.productId}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          padding: "8px 12px",
                          background: "#f7f8f5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        <span>
                          <strong>{prod ? prod.name : item.productId}</strong> ({prod?.sku}) - Bin:{" "}
                          <code>{prod?.location}</code>
                        </span>
                        <span>
                          Requested: <strong>{item.quantity}</strong> | Available:{" "}
                          <strong style={{ color: avail >= item.quantity ? "#3b6b27" : "#a85247" }}>
                            {avail}
                          </strong>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {!currentDecision ? (
                <button
                  className="primary-button wide-button"
                  onClick={handleRunDecision}
                  style={{ marginTop: "18px" }}
                >
                  ⚡ Run Automated Decision Algorithm
                </button>
              ) : (
                <div style={{ marginTop: "18px", padding: "16px", background: "#f0f5eb", borderRadius: "8px", border: "1px solid #cce0bb" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "11px", fontWeight: 800, color: "#365c1f" }}>
                      DECISION RECOMMENDATION: {currentDecision.action.replace("_", " ")}
                    </span>
                    <span style={{ fontSize: "11px", fontWeight: 700 }}>
                      Score: {currentDecision.priorityScore}/100
                    </span>
                  </div>

                  <p style={{ margin: "8px 0", fontSize: "13px", color: "#2d421e", lineHeight: 1.5 }}>
                    {currentDecision.reason}
                  </p>

                  <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                    <button className="primary-button" onClick={handleExecute}>
                      ✓ Apply & Reserve Stock
                    </button>
                    <button className="secondary-button" onClick={() => setCurrentDecision(null)}>
                      Dismiss
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p style={{ color: "#777", marginTop: "20px" }}>No pending orders requiring decision analysis.</p>
          )}
        </div>

        {/* Fulfillment Pipeline */}
        <div className="flow-card">
          <div className="card-header">
            <div>
              <span className="card-kicker">WORKFLOW LIFECYCLE</span>
              <h3>Fulfillment Pipeline</h3>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "18px" }}>
            {pipelineSteps.map((step, idx) => (
              <div
                key={step.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  background: step.count > 0 ? "#f4f6f1" : "#fafbf9",
                  border: "1px solid #e2e6de",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span
                    style={{
                      width: "22px",
                      height: "22px",
                      borderRadius: "50%",
                      background: "#202522",
                      color: "#fff",
                      fontSize: "10px",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 700,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span style={{ fontSize: "13px", fontWeight: 600 }}>{step.label}</span>
                </div>

                <span
                  style={{
                    padding: "3px 10px",
                    borderRadius: "12px",
                    background: step.count > 0 ? "#e7f0dc" : "#ededed",
                    color: step.count > 0 ? "#253021" : "#888",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  {step.count} {step.count === 1 ? "Order" : "Orders"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fast Action Queue */}
      <div className="table-card" style={{ marginTop: "16px" }}>
        <div className="card-header">
          <div>
            <span className="card-kicker">ACTIVE QUEUE</span>
            <h3>Pending & Active Orders Overview</h3>
          </div>
          <button className="small-button" onClick={() => onNavigateToTab("orders")}>
            View All Orders ({orders.length}) →
          </button>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "16px", fontSize: "13px" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #e1e4de", textAlign: "left", color: "#777", fontSize: "11px" }}>
              <th style={{ padding: "10px" }}>ORDER ID</th>
              <th style={{ padding: "10px" }}>CUSTOMER</th>
              <th style={{ padding: "10px" }}>PRIORITY</th>
              <th style={{ padding: "10px" }}>SLA</th>
              <th style={{ padding: "10px" }}>STATUS</th>
              <th style={{ padding: "10px" }}>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {orders.slice(0, 5).map((order) => (
              <tr key={order.id} style={{ borderBottom: "1px solid #edf0eb" }}>
                <td style={{ padding: "12px 10px", fontWeight: 700 }}>{order.id}</td>
                <td style={{ padding: "12px 10px" }}>{order.customer}</td>
                <td style={{ padding: "12px 10px" }}>
                  <span className={`severity ${order.priority.toLowerCase()}`}>
                    {order.priority}
                  </span>
                </td>
                <td style={{ padding: "12px 10px", color: order.slaMinutes <= 30 ? "#b95c4d" : "inherit" }}>
                  ⏱ {order.slaMinutes}m
                </td>
                <td style={{ padding: "12px 10px" }}>
                  <span
                    style={{
                      padding: "3px 8px",
                      borderRadius: "4px",
                      background: "#eef2e9",
                      color: "#35452b",
                      fontSize: "11px",
                      fontWeight: 600,
                    }}
                  >
                    {order.status}
                  </span>
                </td>
                <td style={{ padding: "12px 10px" }}>
                  {order.status !== "Dispatch" ? (
                    <button
                      className="small-button"
                      onClick={() => onAdvanceOrderStatus(order.id)}
                    >
                      Advance Step ➔
                    </button>
                  ) : (
                    <span style={{ color: "#647d4b", fontWeight: 700, fontSize: "11px" }}>
                      ✓ Completed
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
