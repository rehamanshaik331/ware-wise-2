import React, { useState } from "react";
import type { Product, WarehouseOrder, OrderStatus } from "../data/warehouseData";

interface OrdersViewProps {
  orders: WarehouseOrder[];
  products: Product[];
  onAdvanceOrderStatus: (orderId: string) => void;
  onOpenNewOrder: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const statusLifecycle: OrderStatus[] = [
  "Created",
  "Allocated",
  "Picking",
  "Packing",
  "Quality Check",
  "Dispatch",
];

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  products,
  onAdvanceOrderStatus,
  onOpenNewOrder,
  searchQuery,

}) => {
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>("ALL");
  const [selectedPriority, setSelectedPriority] = useState<string>("ALL");

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = selectedStatusTab === "ALL" || order.status === selectedStatusTab;
    const matchesPriority = selectedPriority === "ALL" || order.priority === selectedPriority;
    const matchesSearch =
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.shippingDestination && order.shippingDestination.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStatus && matchesPriority && matchesSearch;
  });

  return (
    <div className="content">
      <div className="page-heading">
        <div>
          <h2>Order Queue & Fulfillment Lifecycle</h2>
          <p>Track order dispatch progress, SLA compliance, and line-item allocations.</p>
        </div>

        <button className="primary-button" onClick={onOpenNewOrder}>
          + Create New Order
        </button>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
        <div style={{ display: "flex", gap: "6px", overflowX: "auto" }}>
          {["ALL", ...statusLifecycle].map((status) => {
            const count = status === "ALL" ? orders.length : orders.filter((o) => o.status === status).length;
            return (
              <button
                key={status}
                onClick={() => setSelectedStatusTab(status)}
                className={`secondary-button ${selectedStatusTab === status ? "active" : ""}`}
                style={{
                  background: selectedStatusTab === status ? "#202522" : "#fff",
                  color: selectedStatusTab === status ? "#fff" : "#4c544d",
                  borderColor: selectedStatusTab === status ? "#202522" : "#dfe3dc",
                }}
              >
                {status} ({count})
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#666" }}>Priority Filter:</span>
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              border: "1px solid #dfe3dc",
              fontSize: "12px",
              outline: "none",
            }}
          >
            <option value="ALL">All Priorities</option>
            <option value="Critical">Critical Only</option>
            <option value="High">High Only</option>
            <option value="Standard">Standard Only</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="table-card">
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #e1e4de", textAlign: "left", color: "#666", fontSize: "11px" }}>
              <th style={{ padding: "12px 10px" }}>ORDER ID</th>
              <th style={{ padding: "12px 10px" }}>CUSTOMER & DESTINATION</th>
              <th style={{ padding: "12px 10px" }}>LINE ITEMS</th>
              <th style={{ padding: "12px 10px" }}>PRIORITY & SCORE</th>
              <th style={{ padding: "12px 10px" }}>SLA REMAINING</th>
              <th style={{ padding: "12px 10px" }}>FULFILLMENT STAGE</th>
              <th style={{ padding: "12px 10px" }}>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "30px", color: "#888" }}>
                  No orders match the selected status or priority filter.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => {
                const currentStepIdx = statusLifecycle.indexOf(order.status);
                const nextStatus = currentStepIdx < statusLifecycle.length - 1 ? statusLifecycle[currentStepIdx + 1] : null;

                return (
                  <tr key={order.id} style={{ borderBottom: "1px solid #edf0eb" }}>
                    <td style={{ padding: "14px 10px" }}>
                      <strong style={{ fontSize: "14px" }}>{order.id}</strong>
                      <div style={{ fontSize: "10px", color: "#888" }}>Rec'd: {order.createdAt}</div>
                    </td>
                    <td style={{ padding: "14px 10px" }}>
                      <strong style={{ display: "block" }}>{order.customer}</strong>
                      <span style={{ fontSize: "11px", color: "#666" }}>
                        📍 {order.shippingDestination || "Standard Freight"}
                      </span>
                    </td>
                    <td style={{ padding: "14px 10px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        {order.items.map((item) => {
                          const prod = products.find((p) => p.id === item.productId);
                          return (
                            <div key={item.productId} style={{ fontSize: "11px", color: "#333" }}>
                              • {prod ? prod.name : item.productId} (<strong>x{item.quantity}</strong>)
                            </div>
                          );
                        })}
                      </div>
                    </td>
                    <td style={{ padding: "14px 10px" }}>
                      <span className={`severity ${order.priority.toLowerCase()}`}>
                        {order.priority}
                      </span>
                      <div style={{ fontSize: "11px", fontWeight: 700, marginTop: "4px", color: "#365c1f" }}>
                        Score: {order.priorityScore}/100
                      </div>
                    </td>
                    <td style={{ padding: "14px 10px" }}>
                      <span
                        style={{
                          fontWeight: 700,
                          color: order.slaMinutes <= 30 ? "#b95c4d" : "#202522",
                        }}
                      >
                        ⏱ {order.slaMinutes} min
                      </span>
                    </td>
                    <td style={{ padding: "14px 10px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                        {statusLifecycle.map((step, idx) => (
                          <span
                            key={step}
                            title={step}
                            style={{
                              width: "10px",
                              height: "10px",
                              borderRadius: "50%",
                              background: idx <= currentStepIdx ? "#3b5928" : "#ddd",
                              display: "inline-block",
                            }}
                          />
                        ))}
                        <span style={{ fontSize: "11px", fontWeight: 700, marginLeft: "6px", color: "#253021" }}>
                          {order.status}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: "14px 10px" }}>
                      {nextStatus ? (
                        <button
                          className="primary-button"
                          style={{ padding: "6px 10px", fontSize: "10px" }}
                          onClick={() => onAdvanceOrderStatus(order.id)}
                        >
                          Move to {nextStatus} ➔
                        </button>
                      ) : (
                        <span style={{ color: "#365c1f", fontWeight: 800, fontSize: "11px" }}>
                          ✓ Dispatched
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
