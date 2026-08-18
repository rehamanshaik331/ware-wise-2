import React, { useState } from "react";
import type { Product, WarehouseOrder } from "../data/warehouseData";
import {
  decideAllocation,
  decideBatchAllocations,
  type AllocationDecision,
  type DecisionEngineConfig,
  defaultConfig,
} from "../logic/decisionEngine";

interface DecisionEngineViewProps {
  orders: WarehouseOrder[];
  products: Product[];
  onApplyDecision: (decision: AllocationDecision) => void;
  onApplyBatchDecisions: (decisions: AllocationDecision[]) => void;
  decisionHistory: AllocationDecision[];
  config: DecisionEngineConfig;
}

export const DecisionEngineView: React.FC<DecisionEngineViewProps> = ({
  orders,
  products,
  onApplyDecision,
  onApplyBatchDecisions,
  decisionHistory,
  config = defaultConfig,
}) => {
  const pendingOrders = orders.filter((o) => o.status === "Created");

  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    pendingOrders.length > 0 ? pendingOrders[0].id : orders[0]?.id || ""
  );

  const selectedOrder = orders.find((o) => o.id === selectedOrderId);

  const [currentSingleDecision, setCurrentSingleDecision] =
    useState<AllocationDecision | null>(null);

  const [batchPreviewDecisions, setBatchPreviewDecisions] =
    useState<AllocationDecision[] | null>(null);

  const handleSimulateSingle = () => {
    if (!selectedOrder) return;

    const decision = decideAllocation(selectedOrder, products, config);
    setCurrentSingleDecision(decision);
  };

  const handleRunBatchPreview = () => {
    const batchResults = decideBatchAllocations(
      orders,
      products,
      config
    );

    setBatchPreviewDecisions(batchResults);
  };

  const handleExecuteBatch = () => {
    if (!batchPreviewDecisions) return;

    onApplyBatchDecisions(batchPreviewDecisions);
    setBatchPreviewDecisions(null);
  };

  const fullCount =
    batchPreviewDecisions?.filter(
      (d) => d.action === "FULL_ALLOCATE"
    ).length ?? 0;

  const partialCount =
    batchPreviewDecisions?.filter(
      (d) => d.action === "PARTIAL_ALLOCATE"
    ).length ?? 0;

  const holdCount =
    batchPreviewDecisions?.filter(
      (d) => d.action === "HOLD"
    ).length ?? 0;

  const totalRequested =
    batchPreviewDecisions?.reduce(
      (sum, d) => sum + d.totalRequested,
      0
    ) ?? 0;

  const totalAllocated =
    batchPreviewDecisions?.reduce(
      (sum, d) => sum + d.totalAllocated,
      0
    ) ?? 0;

  const totalBackordered =
    batchPreviewDecisions?.reduce(
      (sum, d) => sum + d.totalBackordered,
      0
    ) ?? 0;

  return (
    <div className="content">
      {/* Header */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">ALLOCATION ENGINE</p>
          <h2>Intelligent Decision & Allocation Console</h2>
          <p>
            Evaluate demand, priority, available stock and competing
            orders before committing inventory.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={handleRunBatchPreview}
        >
          ⚡ Run Batch Allocation ({pendingOrders.length} Pending)
        </button>
      </div>

      {/* Batch Preview */}
      {batchPreviewDecisions && (
        <div
          style={{
            padding: "20px",
            background: "#f0f5eb",
            borderRadius: "10px",
            border: "1px solid #b8d4a3",
            marginBottom: "20px",
          }}
        >
          {/* Summary header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: "20px",
              marginBottom: "16px",
            }}
          >
            <div>
              <span className="card-kicker">
                DECISION SIMULATION
              </span>

              <h3
                style={{
                  margin: "6px 0 0",
                  color: "#253021",
                  fontSize: "17px",
                }}
              >
                Batch allocation analysis complete
              </h3>

              <p
                style={{
                  margin: "5px 0 0",
                  fontSize: "11px",
                  color: "#666",
                }}
              >
                {batchPreviewDecisions.length} orders evaluated against
                shared warehouse inventory.
              </p>
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
              }}
            >
              <button
                className="primary-button"
                onClick={handleExecuteBatch}
              >
                ✓ Confirm & Apply All
              </button>

              <button
                className="secondary-button"
                onClick={() => setBatchPreviewDecisions(null)}
              >
                Cancel
              </button>
            </div>
          </div>

          {/* Batch metrics */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(5, minmax(120px, 1fr))",
              gap: "8px",
              marginBottom: "16px",
            }}
          >
            <BatchMetric
              label="Orders"
              value={String(batchPreviewDecisions.length)}
            />

            <BatchMetric
              label="Full"
              value={String(fullCount)}
              tone="green"
            />

            <BatchMetric
              label="Partial"
              value={String(partialCount)}
              tone="amber"
            />

            <BatchMetric
              label="Held"
              value={String(holdCount)}
              tone="red"
            />

            <BatchMetric
              label="Backordered"
              value={`${totalBackordered}`}
              suffix={` / ${totalRequested}`}
              tone={totalBackordered > 0 ? "amber" : "green"}
            />
          </div>

          {/* Decision cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(330px, 1fr))",
              gap: "10px",
            }}
          >
            {batchPreviewDecisions.map((dec) => (
              <DecisionResultCard
                key={dec.orderId}
                decision={dec}
              />
            ))}
          </div>

          {/* Outcome summary */}
          <div
            style={{
              marginTop: "14px",
              padding: "13px 15px",
              borderRadius: "8px",
              background: "#fff",
              border: "1px solid #d5dfce",
              fontSize: "11px",
              color: "#4f584c",
            }}
          >
            <strong style={{ color: "#253021" }}>
              System outcome:
            </strong>{" "}
            {totalAllocated} of {totalRequested} requested units can
            be protected immediately.
            {totalBackordered > 0
              ? ` ${totalBackordered} unit(s) remain backordered and require replenishment or a later allocation cycle.`
              : " No outstanding allocation shortage remains."}
          </div>
        </div>
      )}

      {/* Main layout */}
      <div className="allocation-layout">
        {/* Single simulator */}
        <div className="decision-card">
          <div className="card-header">
            <div>
              <span className="card-kicker">
                INTERACTIVE ALLOCATION SIMULATOR
              </span>

              <h3>Single Order Decision Testing</h3>
            </div>
          </div>

          <div style={{ marginTop: "16px" }}>
            <label
              style={{
                fontSize: "12px",
                fontWeight: 700,
                display: "block",
                marginBottom: "6px",
              }}
            >
              Select order to evaluate
            </label>

            <select
              value={selectedOrderId}
              onChange={(e) => {
                setSelectedOrderId(e.target.value);
                setCurrentSingleDecision(null);
              }}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #c8d0c4",
                fontSize: "13px",
                outline: "none",
                background: "#fbfcf9",
              }}
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} - {o.customer} ({o.priority} Priority,
                  SLA: {o.slaMinutes}m, Status: {o.status})
                </option>
              ))}
            </select>
          </div>

          {selectedOrder && (
            <div style={{ marginTop: "20px" }}>
              {/* Order score summary */}
              <div className="decision-summary">
                <div>
                  <span>Priority Tag</span>
                  <strong
                    className={`severity ${selectedOrder.priority.toLowerCase()}`}
                  >
                    {selectedOrder.priority}
                  </strong>
                </div>

                <div>
                  <span>SLA Countdown</span>
                  <strong>
                    ⏱ {selectedOrder.slaMinutes} minutes
                  </strong>
                </div>

                <div>
                  <span>Priority Score</span>
                  <strong style={{ color: "#365c1f" }}>
                    {selectedOrder.priorityScore} / 100
                  </strong>
                </div>
              </div>

              {/* Line items */}
              <div style={{ marginTop: "16px" }}>
                <h4
                  style={{
                    margin: "0 0 10px",
                    fontSize: "12px",
                    color: "#555",
                  }}
                >
                  ORDER LINE ITEMS
                </h4>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  {selectedOrder.items.map((item) => {
                    const product = products.find(
                      (p) => p.id === item.productId
                    );

                    const available = product
                      ? product.stock -
                        product.reserved -
                        product.damaged
                      : 0;

                    return (
                      <div
                        key={item.productId}
                        style={{
                          padding: "10px 14px",
                          background: "#f6f8f4",
                          borderRadius: "8px",
                          border: "1px solid #e2e6de",
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "12px",
                        }}
                      >
                        <div>
                          <strong>
                            {product
                              ? product.name
                              : item.productId}
                          </strong>

                          <div
                            style={{
                              color: "#777",
                              fontSize: "11px",
                              marginTop: "2px",
                            }}
                          >
                            SKU: {product?.sku} | Bin:{" "}
                            <code>{product?.location}</code>
                          </div>
                        </div>

                        <div style={{ textAlign: "right" }}>
                          <div>
                            Req: <strong>{item.quantity}</strong>
                          </div>

                          <div
                            style={{
                              color:
                                available >= item.quantity
                                  ? "#365c1f"
                                  : "#b95c4d",
                            }}
                          >
                            Stock: <strong>{available}</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Single decision */}
              {!currentSingleDecision ? (
                <button
                  className="primary-button wide-button"
                  onClick={handleSimulateSingle}
                  style={{ marginTop: "20px" }}
                >
                  Evaluate Decision Engine Logic ⚙
                </button>
              ) : (
                <div
                  style={{
                    marginTop: "20px",
                    padding: "16px",
                    borderRadius: "8px",
                    background: "#f4f7f1",
                    border: "1px solid #cbd6c3",
                  }}
                >
                  {/* Decision header */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 800,
                        color: "#2d421e",
                      }}
                    >
                      DECISION:{" "}
                      {currentSingleDecision.action.replace(
                        "_",
                        " "
                      )}
                    </span>

                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "#3b5928",
                      }}
                    >
                      Score:{" "}
                      {currentSingleDecision.priorityScore}/100
                    </span>
                  </div>

                  {/* Priority breakdown */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(4, 1fr)",
                      gap: "6px",
                      marginTop: "12px",
                    }}
                  >
                    <TraceMetric
                      label="Base"
                      value={
                        currentSingleDecision.priorityBreakdown
                          .baseScore
                      }
                    />

                    <TraceMetric
                      label="Priority"
                      value={`+${currentSingleDecision.priorityBreakdown.priorityBonus}`}
                    />

                    <TraceMetric
                      label="SLA"
                      value={`+${currentSingleDecision.priorityBreakdown.slaBonus}`}
                    />

                    <TraceMetric
                      label="Final"
                      value={
                        currentSingleDecision.priorityBreakdown
                          .finalScore
                      }
                      strong
                    />
                  </div>

                  {/* Reason */}
                  <div
                    style={{
                      marginTop: "14px",
                      padding: "12px",
                      background: "#fff",
                      borderRadius: "7px",
                      border: "1px solid #e1e4de",
                    }}
                  >
                    <span
                      className="card-kicker"
                      style={{ fontSize: "8px" }}
                    >
                      DECISION REASON
                    </span>

                    <p
                      style={{
                        margin: "7px 0 0",
                        fontSize: "12px",
                        lineHeight: 1.55,
                        color: "#333",
                      }}
                    >
                      {currentSingleDecision.reason}
                    </p>

                    {currentSingleDecision.conflictReason && (
                      <p
                        style={{
                          margin: "8px 0 0",
                          fontSize: "11px",
                          lineHeight: 1.45,
                          color: "#777",
                        }}
                      >
                        {currentSingleDecision.conflictReason}
                      </p>
                    )}
                  </div>

                  {/* Item decisions */}
                  {currentSingleDecision.items.map((item) => (
                    <div
                      key={item.productId}
                      style={{
                        marginTop: "10px",
                        padding: "11px",
                        background: "#fafbf9",
                        borderRadius: "7px",
                        border: "1px solid #e1e4de",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "11px",
                          fontWeight: 700,
                        }}
                      >
                        <span>{item.productName}</span>
                        <span>
                          {item.allocated} / {item.requested}
                        </span>
                      </div>

                      <div
                        style={{
                          marginTop: "6px",
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "10px",
                          color: "#777",
                        }}
                      >
                        <span>
                          {item.status === "FULL"
                            ? "Fully allocated"
                            : item.status === "PARTIAL"
                            ? "Partially allocated"
                            : "Held"}
                        </span>

                        {item.backordered > 0 && (
                          <span style={{ color: "#a06f32" }}>
                            Backordered: {item.backordered}
                          </span>
                        )}
                      </div>

                      <p
                        style={{
                          margin: "7px 0 0",
                          fontSize: "10px",
                          lineHeight: 1.4,
                          color: "#666",
                        }}
                      >
                        {item.allocationReason}
                      </p>

                      {item.replenishment.required && (
                        <div
                          style={{
                            marginTop: "8px",
                            padding: "7px",
                            borderRadius: "5px",
                            background:
                              item.replenishment.risk === "HIGH"
                                ? "#f8e8e5"
                                : "#f8eee1",
                            color:
                              item.replenishment.risk === "HIGH"
                                ? "#9e4c41"
                                : "#906d38",
                            fontSize: "9px",
                            fontWeight: 700,
                          }}
                        >
                          Replenishment:{" "}
                          {item.replenishment.risk} · Suggested{" "}
                          {item.replenishment.suggestedQuantity}{" "}
                          units
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Action buttons */}
                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      marginTop: "14px",
                    }}
                  >
                    <button
                      className="primary-button"
                      onClick={() => {
                        onApplyDecision(
                          currentSingleDecision
                        );
                        setCurrentSingleDecision(null);
                      }}
                    >
                      ✓ Execute Allocation & Lock Inventory
                    </button>

                    <button
                      className="secondary-button"
                      onClick={() =>
                        setCurrentSingleDecision(null)
                      }
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Audit log */}
        <div className="side-panel">
          <div className="card-header">
            <div>
              <span className="card-kicker">
                DECISION AUDIT LOG
              </span>

              <h3>Recent System Allocations</h3>
            </div>
          </div>

          <div
            style={{
              marginTop: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              maxHeight: "560px",
              overflowY: "auto",
            }}
          >
            {decisionHistory.length === 0 ? (
              <p
                style={{
                  fontSize: "12px",
                  color: "#888",
                  lineHeight: 1.5,
                }}
              >
                No decision logs recorded in this session yet.
              </p>
            ) : (
              decisionHistory.map((log, index) => (
                <div
                  key={`${log.orderId}-${log.timestamp}-${index}`}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    background: "#fafbf9",
                    border: "1px solid #e1e4de",
                    fontSize: "12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent:
                        "space-between",
                      fontWeight: 700,
                      gap: "8px",
                    }}
                  >
                    <span>
                      {log.orderId} ({log.customerName})
                    </span>

                    <span
                      style={{
                        color: "#777",
                        fontSize: "10px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      ⏱ {log.timestamp}
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop: "6px",
                      color: "#4f6e38",
                      fontWeight: 600,
                    }}
                  >
                    Action:{" "}
                    {log.action.replace("_", " ")}
                  </div>

                  <div
                    style={{
                      marginTop: "4px",
                      color: "#555",
                      fontSize: "11px",
                    }}
                  >
                    Allocated {log.totalAllocated} /{" "}
                    {log.totalRequested} units
                  </div>

                  {log.totalBackordered > 0 && (
                    <div
                      style={{
                        marginTop: "4px",
                        color: "#a06f32",
                        fontSize: "10px",
                      }}
                    >
                      Backordered:{" "}
                      {log.totalBackordered} units
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function DecisionResultCard({
  decision,
}: {
  decision: AllocationDecision;
}) {
  const actionColor =
    decision.action === "FULL_ALLOCATE"
      ? "#35661d"
      : decision.action === "PARTIAL_ALLOCATE"
      ? "#8c601c"
      : "#a63f35";

  const actionBackground =
    decision.action === "FULL_ALLOCATE"
      ? "#edf5e8"
      : decision.action === "PARTIAL_ALLOCATE"
      ? "#f8eee1"
      : "#f8e8e5";

  return (
    <div
      style={{
        padding: "14px",
        background: "#fff",
        borderRadius: "8px",
        border: "1px solid #d0dac6",
      }}
    >
      {/* Identity */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "10px",
        }}
      >
        <div>
          <div
            style={{
              fontWeight: 800,
              fontSize: "12px",
              color: "#253021",
            }}
          >
            {decision.orderId} · {decision.customerName}
          </div>

          <div
            style={{
              marginTop: "4px",
              fontSize: "10px",
              color: "#888",
            }}
          >
            {decision.priority} priority
          </div>
        </div>

        <span
          style={{
            padding: "4px 7px",
            borderRadius: "4px",
            background: actionBackground,
            color: actionColor,
            fontSize: "8px",
            fontWeight: 800,
            letterSpacing: ".05em",
          }}
        >
          {decision.action.replace("_", " ")}
        </span>
      </div>

      {/* Main numbers */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(3, 1fr)",
          gap: "6px",
          marginTop: "12px",
        }}
      >
        <MiniMetric
          label="Requested"
          value={decision.totalRequested}
        />

        <MiniMetric
          label="Allocated"
          value={decision.totalAllocated}
        />

        <MiniMetric
          label="Score"
          value={decision.priorityScore}
          suffix="/100"
        />
      </div>

      {/* Trace */}
      <div
        style={{
          marginTop: "10px",
          padding: "9px",
          borderRadius: "6px",
          background: "#f7f8f5",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "1fr 1fr 1fr 1fr",
            gap: "5px",
            fontSize: "9px",
          }}
        >
          <TraceCell
            label="Base"
            value={
              decision.priorityBreakdown.baseScore
            }
          />

          <TraceCell
            label="Priority"
            value={`+${decision.priorityBreakdown.priorityBonus}`}
          />

          <TraceCell
            label="SLA"
            value={`+${decision.priorityBreakdown.slaBonus}`}
          />

          <TraceCell
            label="Final"
            value={
              decision.priorityBreakdown.finalScore
            }
            strong
          />
        </div>
      </div>

      {/* Reason */}
      <div style={{ marginTop: "10px" }}>
        <span
          className="card-kicker"
          style={{ fontSize: "8px" }}
        >
          WHY
        </span>

        <p
          style={{
            margin: "5px 0 0",
            fontSize: "10px",
            lineHeight: 1.45,
            color: "#555",
          }}
        >
          {decision.reason}
        </p>

        {decision.conflictReason && (
          <p
            style={{
              margin: "5px 0 0",
              fontSize: "9px",
              lineHeight: 1.4,
              color: "#777",
            }}
          >
            {decision.conflictReason}
          </p>
        )}
      </div>

      {/* Per-item consequences */}
      {decision.items.map((item) => (
        <div
          key={item.productId}
          style={{
            marginTop: "9px",
            paddingTop: "8px",
            borderTop: "1px solid #edf0eb",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent:
                "space-between",
              fontSize: "10px",
              fontWeight: 700,
            }}
          >
            <span>{item.productName}</span>
            <span>
              {item.allocated}/{item.requested}
            </span>
          </div>

          {item.backordered > 0 && (
            <div
              style={{
                marginTop: "3px",
                color: "#a06f32",
                fontSize: "9px",
              }}
            >
              Backordered: {item.backordered}
            </div>
          )}

          {item.replenishment.required && (
            <div
              style={{
                marginTop: "4px",
                color:
                  item.replenishment.risk ===
                  "HIGH"
                    ? "#9e4c41"
                    : "#906d38",
                fontSize: "9px",
                fontWeight: 700,
              }}
            >
              Replenishment:{" "}
              {item.replenishment.risk} ·{" "}
              {item.replenishment.suggestedQuantity}{" "}
              suggested
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function BatchMetric({
  label,
  value,
  suffix,
  tone,
}: {
  label: string;
  value: string;
  suffix?: string;
  tone?: "green" | "amber" | "red";
}) {
  const color =
    tone === "green"
      ? "#4d7236"
      : tone === "amber"
      ? "#987038"
      : tone === "red"
      ? "#a35247"
      : "#303830";

  return (
    <div
      style={{
        padding: "10px",
        borderRadius: "7px",
        background: "#fff",
        border: "1px solid #dfe5da",
      }}
    >
      <span
        style={{
          display: "block",
          color: "#8b9289",
          fontSize: "8px",
          fontWeight: 800,
          letterSpacing: ".07em",
        }}
      >
        {label.toUpperCase()}
      </span>

      <strong
        style={{
          display: "block",
          marginTop: "4px",
          color,
          fontSize: "15px",
        }}
      >
        {value}
        {suffix && (
          <small
            style={{
              marginLeft: "3px",
              fontSize: "9px",
              color: "#8c938b",
            }}
          >
            {suffix}
          </small>
        )}
      </strong>
    </div>
  );
}

function MiniMetric({
  label,
  value,
  suffix,
}: {
  label: string;
  value: number;
  suffix?: string;
}) {
  return (
    <div>
      <span
        style={{
          display: "block",
          color: "#999",
          fontSize: "8px",
        }}
      >
        {label}
      </span>

      <strong
        style={{
          display: "block",
          marginTop: "2px",
          color: "#333",
          fontSize: "12px",
        }}
      >
        {value}
        {suffix && (
          <small
            style={{
              fontSize: "8px",
              color: "#888",
            }}
          >
            {suffix}
          </small>
        )}
      </strong>
    </div>
  );
}

function TraceMetric({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: number | string;
  strong?: boolean;
}) {
  return (
    <div>
      <span
        style={{
          display: "block",
          fontSize: "8px",
          color: "#999",
        }}
      >
        {label}
      </span>

      <strong
        style={{
          display: "block",
          marginTop: "2px",
          fontSize: "10px",
          color: strong ? "#365c1f" : "#444",
        }}
      >
        {value}
      </strong>
    </div>
  );
}

function TraceCell({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: number | string;
  strong?: boolean;
}) {
  return (
    <div>
      <span
        style={{
          display: "block",
          color: "#999",
          fontSize: "7px",
        }}
      >
        {label}
      </span>

      <strong
        style={{
          display: "block",
          marginTop: "2px",
          color: strong ? "#365c1f" : "#444",
          fontSize: "9px",
        }}
      >
        {value}
      </strong>
    </div>
  );
}