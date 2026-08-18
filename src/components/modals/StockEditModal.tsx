import React, { useState, useEffect } from "react";
import type { Product } from "../../data/warehouseData";

interface StockEditModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateProduct: (updatedProduct: Product) => void;
}

export const StockEditModal: React.FC<StockEditModalProps> = ({
  product,
  isOpen,
  onClose,
  onUpdateProduct,
}) => {
  const [stock, setStock] = useState(0);
  const [reserved, setReserved] = useState(0);
  const [damaged, setDamaged] = useState(0);
  const [reorderPoint, setReorderPoint] = useState(0);
  const [location, setLocation] = useState("");

  useEffect(() => {
    if (product) {
      setStock(product.stock);
      setReserved(product.reserved);
      setDamaged(product.damaged);
      setReorderPoint(product.reorderPoint);
      setLocation(product.location);
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProduct({
      ...product,
      stock,
      reserved,
      damaged,
      reorderPoint,
      location: location.toUpperCase(),
    });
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
          width: "440px",
          background: "#fff",
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "16px" }}>Edit Stock & Location</h3>
            <span style={{ fontSize: "12px", color: "#666" }}>
              {product.name} ({product.sku})
            </span>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "18px", cursor: "pointer" }}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div>
            <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Bin Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Physical Stock</label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Reserved Count</label>
              <input
                type="number"
                min="0"
                value={reserved}
                onChange={(e) => setReserved(Number(e.target.value))}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Damaged Units</label>
              <input
                type="number"
                min="0"
                value={damaged}
                onChange={(e) => setDamaged(Number(e.target.value))}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Reorder Point</label>
              <input
                type="number"
                min="1"
                value={reorderPoint}
                onChange={(e) => setReorderPoint(Number(e.target.value))}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              />
            </div>
          </div>

          <div style={{ padding: "10px", background: "#f5f6f2", borderRadius: "6px", fontSize: "12px" }}>
            Net Available for Allocation: <strong>{Math.max(0, stock - reserved - damaged)}</strong> units
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "12px", justifyContent: "flex-end" }}>
            <button type="button" className="secondary-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Save Inventory Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
