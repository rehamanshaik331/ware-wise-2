import React, { useState } from "react";
import type { Product } from "../../data/warehouseData";

interface NewProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProduct: (newProduct: Product) => void;
}

export const NewProductModal: React.FC<NewProductModalProps> = ({
  isOpen,
  onClose,
  onCreateProduct,
}) => {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("Hardware");
  const [location, setLocation] = useState("A-01-01");
  const [stock, setStock] = useState(25);
  const [reorderPoint, setReorderPoint] = useState(10);
  const [unitPrice, setUnitPrice] = useState(49.99);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !sku) return;

    const newProduct: Product = {
      id: `P0${Math.floor(10 + Math.random() * 90)}`,
      name,
      sku: sku.toUpperCase(),
      category,
      location: location.toUpperCase(),
      stock,
      reorderPoint,
      reserved: 0,
      damaged: 0,
      unitPrice,
    };

    onCreateProduct(newProduct);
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
          <h3 style={{ margin: 0, fontSize: "18px" }}>Add New Inventory Item</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "18px", cursor: "pointer" }}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div>
            <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Product Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Industrial Conveyance Belt"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ width: "100%", padding: "8px 12px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>SKU Code</label>
              <input
                type="text"
                required
                placeholder="e.g. CB-200"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              >
                <option value="Hardware">Hardware</option>
                <option value="Consumables">Consumables</option>
                <option value="Packaging">Packaging</option>
                <option value="Components">Components</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Bin Location</label>
              <input
                type="text"
                required
                placeholder="e.g. B-05-12"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Unit Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number(e.target.value))}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Initial Stock Count</label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "block", marginBottom: "4px" }}>Reorder Threshold</label>
              <input
                type="number"
                min="1"
                value={reorderPoint}
                onChange={(e) => setReorderPoint(Number(e.target.value))}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "13px" }}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "12px", justifyContent: "flex-end" }}>
            <button type="button" className="secondary-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Add Inventory Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
