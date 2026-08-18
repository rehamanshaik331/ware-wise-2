import React from "react";
import type { Product, WarehouseOrder } from "../data/warehouseData";

interface ExceptionsViewProps {
  orders: WarehouseOrder[];
  products: Product[];
  onResolveDamagedItem: (orderId: string, productId: string) => void;
  onResolveMissingItem: (orderId: string, productId: string) => void;
}

export const ExceptionsView: React.FC<ExceptionsViewProps> = ({
  orders,
  products,
  onResolveDamagedItem,
  onResolveMissingItem,
}) => {
  const damagedProduct = products.find((p) => p.id === "P003");
  const damagedOrder = orders.find((o) => o.id === "#1035");

  const missingProduct = products.find((p) => p.id === "P001");
  const missingOrder = orders.find((o) => o.id === "#1042");

  const replacementAvailable = damagedProduct
    ? Math.max(
        0,
        damagedProduct.stock -
          damagedProduct.reserved -
          damagedProduct.damaged
      )
    : 0;

  const missingItemAvailable = missingProduct
    ? Math.max(
        0,
        missingProduct.stock -
          missingProduct.reserved -
          missingProduct.damaged
      )
    : 0;

  const hasDamageException =
    Boolean(damagedProduct) &&
    Boolean(damagedOrder) &&
    (damagedProduct?.damaged ?? 0) > 0;

  const hasMissingException =
    Boolean(missingProduct) &&
    Boolean(missingOrder) &&
    missingOrder?.status === "Picking";

  if (!hasDamageException && !hasMissingException) {
    return (
      <div className="content">
        <div className="page-heading">
          <div>
            <p className="eyebrow">EXCEPTION CONTROL</p>
            <h2>Exceptions & Resolution</h2>
            <p>No active exceptions require attention.</p>
          </div>
        </div>

        <div className="table-card" style={{ padding: "32px" }}>
          <span className="card-kicker">EXCEPTION QUEUE</span>
          <h3 style={{ marginTop: "8px" }}>
            Warehouse is clear
          </h3>
          <p style={{ color: "#888", fontSize: "11px" }}>
            No unresolved damaged or missing-item exceptions are
            currently active.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">EXCEPTION CONTROL</p>
          <h2>Exceptions & Resolution</h2>
          <p>
            Detect operational failures, determine the safest response,
            and keep fulfillment moving.
          </p>
        </div>
      </div>

      {hasDamageException && damagedProduct && damagedOrder && (
        <ExceptionCard
          type="QUALITY EXCEPTION"
          severity="critical"
          title="Damaged item detected during QC"
          order={damagedOrder}
          product={damagedProduct}
          primaryMetricLabel="Damaged Units"
          primaryMetricValue={String(damagedProduct.damaged)}
          secondaryMetricLabel="Replacement Stock"
          secondaryMetricValue={String(replacementAvailable)}
          description={`One unit assigned to ${damagedOrder.id} was flagged as damaged during quality check.`}
          recommendation={
            replacementAvailable > 0
              ? "Replace the damaged unit and continue fulfillment."
              : "Hold the order and trigger replenishment."
          }
          reason={
            replacementAvailable > 0
              ? "A replacement is available, so WAREWISE recommends using it to avoid an unnecessary shipment delay."
              : "No usable replacement is available, so continuing would create an unresolved stock discrepancy."
          }
          actionLabel={
            replacementAvailable > 0
              ? "✓ Approve Replacement"
              : "Create Hold & Replenishment"
          }
          onAction={() =>
            onResolveDamagedItem(
              damagedOrder.id,
              damagedProduct.id
            )
          }
        />
      )}

      {hasMissingException && missingProduct && missingOrder && (
        <ExceptionCard
          type="PICKING EXCEPTION"
          severity="high"
          title="Expected item missing from bin"
          order={missingOrder}
          product={missingProduct}
          primaryMetricLabel="Expected"
          primaryMetricValue="1"
          secondaryMetricLabel="Available"
          secondaryMetricValue={String(missingItemAvailable)}
          description={`Picker reported that the expected ${missingProduct.name} could not be found at bin ${missingProduct.location}.`}
          recommendation={
            missingItemAvailable > 0
              ? "Search alternate warehouse stock and reallocate a replacement unit."
              : "Place the missing line on hold and trigger replenishment."
          }
          reason={
            missingItemAvailable > 0
              ? `WAREWISE found ${missingItemAvailable} usable unit(s) elsewhere in the warehouse. Reallocation can preserve the order without restarting the workflow.`
              : "No usable stock remains. Continuing the order would create a fulfillment failure."
          }
          actionLabel={
            missingItemAvailable > 0
              ? "✓ Reallocate Replacement"
              : "Create Hold & Replenishment"
          }
          onAction={() =>
            onResolveMissingItem(
              missingOrder.id,
              missingProduct.id
            )
          }
        />
      )}
    </div>
  );
};

function ExceptionCard({
  type,
  severity,
  title,
  order,
  product,
  primaryMetricLabel,
  primaryMetricValue,
  secondaryMetricLabel,
  secondaryMetricValue,
  description,
  recommendation,
  reason,
  actionLabel,
  onAction,
}: {
  type: string;
  severity: "critical" | "high";
  title: string;
  order: WarehouseOrder;
  product: Product;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  description: string;
  recommendation: string;
  reason: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div
      style={{
        padding: "22px",
        borderRadius: "10px",
        border: "1px solid #e1e4de",
        background: "#fff",
        marginBottom: "14px",
      }}
    >
      <div className="card-header">
        <div>
          <span className={`severity ${severity}`}>
            {type}
          </span>

          <h3 style={{ margin: "8px 0 0", fontSize: "17px" }}>
            {title}
          </h3>

          <p style={{ margin: "6px 0 0", color: "#777", fontSize: "11px" }}>
            {order.id} · {order.customer}
          </p>
        </div>

        <span className="time-risk">
          {order.slaMinutes} min SLA
        </span>
      </div>

      <div className="decision-summary" style={{ marginTop: "20px" }}>
        <div>
          <span>Product</span>
          <strong>{product.name}</strong>
        </div>

        <div>
          <span>{primaryMetricLabel}</span>
          <strong>{primaryMetricValue}</strong>
        </div>

        <div>
          <span>{secondaryMetricLabel}</span>
          <strong>{secondaryMetricValue}</strong>
        </div>
      </div>

      <div
        style={{
          marginTop: "16px",
          padding: "14px",
          borderRadius: "8px",
          background: "#fafbf9",
          border: "1px solid #e1e4de",
        }}
      >
        <span className="card-kicker">EXCEPTION</span>
        <p
          style={{
            margin: "7px 0 0",
            fontSize: "12px",
            lineHeight: 1.55,
            color: "#444",
          }}
        >
          {description}
        </p>
      </div>

      <div
        style={{
          marginTop: "10px",
          padding: "14px",
          borderRadius: "8px",
          background: "#f4f7f1",
          border: "1px solid #cbd6c3",
        }}
      >
        <span className="card-kicker">
          WAREWISE RECOMMENDATION
        </span>

        <h3
          style={{
            margin: "7px 0 0",
            color: "#2e481f",
            fontSize: "15px",
          }}
        >
          {recommendation}
        </h3>

        <p
          style={{
            margin: "7px 0 0",
            fontSize: "11px",
            color: "#626a60",
            lineHeight: 1.5,
          }}
        >
          {reason}
        </p>

        <button
          className="primary-button"
          style={{ marginTop: "12px" }}
          onClick={onAction}
        >
          {actionLabel}
        </button>
      </div>

      <div
        className="exception-flow"
        style={{ marginTop: "14px" }}
      >
        <span>EXCEPTION</span>
        <b>→</b>
        <span>DECISION</span>
        <b>→</b>
        <span>RESOLUTION</span>
      </div>
    </div>
  );
}