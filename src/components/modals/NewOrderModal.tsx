import React, { useState } from "react";
import type { Product, WarehouseOrder, OrderPriority } from "../../data/warehouseData";

interface NewOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onCreateOrder: (newOrder: WarehouseOrder) => void;
}

export const NewOrderModal: React.FC<NewOrderModalProps> = ({
  isOpen,
  onClose,
  products,
  onCreateOrder,
}) => {
  const [customer, setCustomer] = useState("");
  const [destination, setDestination] = useState("");
  const [priority, setPriority] = useState<OrderPriority>("Standard");
  const [slaMinutes, setSlaMinutes] = useState(60);
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || "");
  const [quantity, setQuantity] = useState(1);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer || !selectedProductId || quantity <= 0) return;

    const baseScore = priority === "Critical" ? 85 : priority === "High" ? 70 : 45;

    const newOrder: WarehouseOrder = {
      id: `#${Math.floor(1000 + Math.random() * 9000)}`,
      customer,
      items: [{ productId: selectedProductId, quantity }],
      priority,
      priorityScore: baseScore,
      status: "Created",
      slaMinutes,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      shippingDestination: destination || "Standard Freight Hub",
    };

    onCreateOrder(newOrder);
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "grid",
        placeItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          width: "480px",
          background: "#fff",
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h3 style={{ margin: 0, fontSize: "18px" }}>Create New Warehouse Order</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "18px", cursor: "pointer" }}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>
              Customer / Retailer Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Apex Logistics Ltd."
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              style={{ width: "100%", padding: "8px 12px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
            />
          </div>

          <div>
            <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>
              Shipping Destination
            </label>
            <input
              type="text"
              placeholder="e.g. Chicago, IL - Hub 4"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              style={{ width: "100%", padding: "8px 12px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                Order Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as OrderPriority)}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Standard">Standard</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                SLA Target (Minutes)
              </label>
              <input
                type="number"
                min="10"
                max="300"
                value={slaMinutes}
                onChange={(e) => setSlaMinutes(Number(e.target.value))}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>
              Select Line Item Product
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) - Avail: {p.stock - p.reserved - p.damaged}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>
              Quantity Requested
            </label>
            <input
              type="number"
              min="1"
              max="500"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
            />
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "10px", justifyContent: "flex-end" }}>
            <button type="button" className="secondary-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Create Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
