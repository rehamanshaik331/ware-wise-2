import React, { useState } from "react";
import { type Product, getStockStatus } from "../data/warehouseData";

interface InventoryViewProps {
  products: Product[];
  onOpenStockEdit: (product: Product) => void;
  onOpenNewProduct: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  products,
  onOpenStockEdit,
  onOpenNewProduct,
  searchQuery,
  setSearchQuery,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

  const categories = ["ALL", ...Array.from(new Set(products.map((p) => p.category)))];

  const filteredProducts = products.filter((product) => {
    const status = getStockStatus(product);
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "ALL" || product.category === selectedCategory;
    const matchesStatus = selectedStatus === "ALL" || status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case "Optimal":
        return { background: "#e5f0d8", color: "#365c1f" };
      case "Reorder Warning":
        return { background: "#f8eee1", color: "#9a7037" };
      case "Critical Stock":
        return { background: "#f7dfdc", color: "#a85247" };
      case "Out of Stock":
        return { background: "#732c25", color: "#ffffff" };
      default:
        return { background: "#eee", color: "#333" };
    }
  };

  return (
    <div className="content">
      <div className="page-heading">
        <div>
          <h2>Warehouse Inventory & Bin Locations</h2>
          <p>Manage physical inventory levels, reserved stock, damaged items, and bin locations.</p>
        </div>

        <button className="primary-button" onClick={onOpenNewProduct}>
          + Add New Product
        </button>
      </div>

      {/* Filter Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
          padding: "14px 18px",
          background: "#fff",
          borderRadius: "10px",
          border: "1px solid #e1e4de",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#666" }}>Filter Category:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              border: "1px solid #dfe3dc",
              fontSize: "12px",
              outline: "none",
            }}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <span style={{ fontSize: "12px", fontWeight: 700, color: "#666", marginLeft: "10px" }}>
            Stock Health:
          </span>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              border: "1px solid #dfe3dc",
              fontSize: "12px",
              outline: "none",
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="Optimal">Optimal</option>
            <option value="Reorder Warning">Reorder Warning</option>
            <option value="Critical Stock">Critical Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>

        <input
          type="text"
          placeholder="Filter by SKU, Product or Location..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            padding: "8px 14px",
            borderRadius: "6px",
            border: "1px solid #dfe3dc",
            fontSize: "12px",
            width: "260px",
            outline: "none",
          }}
        />
      </div>

      {/* Inventory Table */}
      <div className="table-card">
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #e1e4de", textAlign: "left", color: "#666", fontSize: "11px" }}>
              <th style={{ padding: "12px 10px" }}>SKU / ID</th>
              <th style={{ padding: "12px 10px" }}>PRODUCT NAME</th>
              <th style={{ padding: "12px 10px" }}>CATEGORY</th>
              <th style={{ padding: "12px 10px" }}>BIN LOCATION</th>
              <th style={{ padding: "12px 10px" }}>TOTAL STOCK</th>
              <th style={{ padding: "12px 10px" }}>RESERVED</th>
              <th style={{ padding: "12px 10px" }}>NET AVAIL</th>
              <th style={{ padding: "12px 10px" }}>REORDER POINT</th>
              <th style={{ padding: "12px 10px" }}>UNIT PRICE</th>
              <th style={{ padding: "12px 10px" }}>HEALTH STATUS</th>
              <th style={{ padding: "12px 10px" }}>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={11} style={{ textAlign: "center", padding: "30px", color: "#888" }}>
                  No inventory products match the selected filters.
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => {
                const netAvailable = Math.max(0, product.stock - product.reserved - product.damaged);
                const status = getStockStatus(product);
                const badgeStyle = getStatusBadgeStyle(status);

                return (
                  <tr key={product.id} style={{ borderBottom: "1px solid #edf0eb" }}>
                    <td style={{ padding: "12px 10px" }}>
                      <span style={{ fontFamily: "monospace", fontWeight: 700 }}>{product.sku}</span>
                      <div style={{ fontSize: "10px", color: "#888" }}>{product.id}</div>
                    </td>
                    <td style={{ padding: "12px 10px", fontWeight: 600 }}>{product.name}</td>
                    <td style={{ padding: "12px 10px" }}>
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: "4px",
                          background: "#f0f2ee",
                          fontSize: "11px",
                        }}
                      >
                        {product.category}
                      </span>
                    </td>
                    <td style={{ padding: "12px 10px" }}>
                      <code style={{ background: "#e8ede4", padding: "3px 6px", borderRadius: "4px", color: "#253021" }}>
                        {product.location}
                      </code>
                    </td>
                    <td style={{ padding: "12px 10px", fontWeight: 700 }}>{product.stock}</td>
                    <td style={{ padding: "12px 10px", color: "#9a7037" }}>{product.reserved}</td>
                    <td style={{ padding: "12px 10px", fontWeight: 800, color: netAvailable > 0 ? "#365c1f" : "#b95c4d" }}>
                      {netAvailable}
                    </td>
                    <td style={{ padding: "12px 10px" }}>{product.reorderPoint}</td>
                    <td style={{ padding: "12px 10px" }}>${product.unitPrice.toFixed(2)}</td>
                    <td style={{ padding: "12px 10px" }}>
                      <span
                        style={{
                          padding: "3px 8px",
                          borderRadius: "4px",
                          fontSize: "10px",
                          fontWeight: 800,
                          letterSpacing: ".04em",
                          ...badgeStyle,
                        }}
                      >
                        {status}
                      </span>
                    </td>
                    <td style={{ padding: "12px 10px" }}>
                      <button className="small-button" onClick={() => onOpenStockEdit(product)}>
                        Edit Stock ✏
                      </button>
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
