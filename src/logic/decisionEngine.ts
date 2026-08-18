import type {
  Product,
  WarehouseOrder,
  OrderPriority,
} from "../data/warehouseData";

export interface PriorityBreakdown {
  baseScore: number;
  priorityBonus: number;
  slaBonus: number;
  finalScore: number;
}

export interface ReplenishmentSignal {
  required: boolean;
  currentAvailable: number;
  reorderPoint: number;
  suggestedQuantity: number;
  risk: "LOW" | "MEDIUM" | "HIGH";
}

export interface ItemAllocationDetail {
  productId: string;
  productName: string;
  requested: number;
  available: number;
  allocated: number;
  backordered: number;
  status: "FULL" | "PARTIAL" | "NONE";
  allocationReason: string;
  replenishment: ReplenishmentSignal;
}

export interface AllocationDecision {
  orderId: string;
  customerName: string;
  items: ItemAllocationDetail[];
  totalRequested: number;
  totalAllocated: number;
  totalBackordered: number;
  action: "FULL_ALLOCATE" | "PARTIAL_ALLOCATE" | "HOLD";
  priority: OrderPriority;
  priorityScore: number;
  priorityBreakdown: PriorityBreakdown;
  reason: string;
  conflictReason: string;
  timestamp: string;
}

export interface DecisionEngineConfig {
  criticalBonus: number;
  highBonus: number;
  urgentSlaThresholdMinutes: number;
  urgentSlaBonus: number;
  autoAllocateScoreThreshold: number;
}

export const defaultConfig: DecisionEngineConfig = {
  criticalBonus: 10,
  highBonus: 5,
  urgentSlaThresholdMinutes: 30,
  urgentSlaBonus: 10,
  autoAllocateScoreThreshold: 75,
};

export function calculateAvailableStock(product: Product): number {
  return Math.max(
    0,
    product.stock - product.reserved - product.damaged
  );
}

export function calculatePriorityBreakdown(
  order: WarehouseOrder,
  config: DecisionEngineConfig = defaultConfig
): PriorityBreakdown {
  const baseScore = order.priorityScore;

  let priorityBonus = 0;

  if (order.priority === "Critical") {
    priorityBonus = config.criticalBonus;
  } else if (order.priority === "High") {
    priorityBonus = config.highBonus;
  }

  let slaBonus = 0;

  if (order.slaMinutes <= config.urgentSlaThresholdMinutes) {
    slaBonus = config.urgentSlaBonus;
  } else if (order.slaMinutes <= 60) {
    slaBonus = Math.round(config.urgentSlaBonus / 2);
  }

  const finalScore = Math.min(
    baseScore + priorityBonus + slaBonus,
    100
  );

  return {
    baseScore,
    priorityBonus,
    slaBonus,
    finalScore,
  };
}

export function calculatePriorityScore(
  order: WarehouseOrder,
  config: DecisionEngineConfig = defaultConfig
): number {
  return calculatePriorityBreakdown(order, config).finalScore;
}

function calculateReplenishment(
  product: Product,
  available: number
): ReplenishmentSignal {
  const belowReorderPoint = available <= product.reorderPoint;

  if (!belowReorderPoint) {
    return {
      required: false,
      currentAvailable: available,
      reorderPoint: product.reorderPoint,
      suggestedQuantity: 0,
      risk: "LOW",
    };
  }

  const shortageToReorderPoint =
    product.reorderPoint - available;

  const risk =
    available === 0
      ? "HIGH"
      : available <= product.reorderPoint / 2
        ? "HIGH"
        : "MEDIUM";

  return {
    required: true,
    currentAvailable: available,
    reorderPoint: product.reorderPoint,
    suggestedQuantity: Math.max(shortageToReorderPoint, 1),
    risk,
  };
}

function buildAllocationReason(
  requested: number,
  available: number,
  allocated: number,
  priorityScore: number,
  threshold: number
): string {
  if (allocated === requested) {
    return "Sufficient stock is available. The full quantity can be safely allocated.";
  }

  if (allocated > 0 && priorityScore >= threshold) {
    return `Only ${available} of ${requested} units are available. The order qualifies for priority protection with a score of ${priorityScore}/100, so the available stock is allocated and the remainder is backordered.`;
  }

  if (allocated > 0) {
    return `Some stock is available, but the order does not meet the auto-allocation threshold of ${threshold}/100.`;
  }

  return "No usable stock remains for this order, so allocation is held until replenishment.";
}

export function decideAllocation(
  order: WarehouseOrder,
  products: Product[],
  config: DecisionEngineConfig = defaultConfig
): AllocationDecision {
  const priorityBreakdown = calculatePriorityBreakdown(
    order,
    config
  );

  const priorityScore = priorityBreakdown.finalScore;

  const itemDetails: ItemAllocationDetail[] = order.items.map(
    (item) => {
      const product = products.find(
        (p) => p.id === item.productId
      );

      const available = product
        ? calculateAvailableStock(product)
        : 0;

      const requested = item.quantity;
      const productName = product
        ? product.name
        : item.productId;

      let allocated = 0;
      let backordered = requested;

      let status: "FULL" | "PARTIAL" | "NONE" = "NONE";

      if (available >= requested) {
        allocated = requested;
        backordered = 0;
        status = "FULL";
      } else if (
        available > 0 &&
        priorityScore >= config.autoAllocateScoreThreshold
      ) {
        allocated = available;
        backordered = requested - available;
        status = "PARTIAL";
      }

      const replenishment = product
        ? calculateReplenishment(product, available)
        : {
            required: true,
            currentAvailable: 0,
            reorderPoint: 0,
            suggestedQuantity: requested,
            risk: "HIGH" as const,
          };

      const allocationReason = buildAllocationReason(
        requested,
        available,
        allocated,
        priorityScore,
        config.autoAllocateScoreThreshold
      );

      return {
        productId: item.productId,
        productName,
        requested,
        available,
        allocated,
        backordered,
        status,
        allocationReason,
        replenishment,
      };
    }
  );

  const totalRequested = itemDetails.reduce(
    (sum, item) => sum + item.requested,
    0
  );

  const totalAllocated = itemDetails.reduce(
    (sum, item) => sum + item.allocated,
    0
  );

  const totalBackordered =
    totalRequested - totalAllocated;

  let action:
    | "FULL_ALLOCATE"
    | "PARTIAL_ALLOCATE"
    | "HOLD" = "HOLD";

  let reason = "";
  let conflictReason = "";

  if (
    totalAllocated === totalRequested &&
    totalRequested > 0
  ) {
    action = "FULL_ALLOCATE";

    reason =
      "All requested items have sufficient stock available. Allocate the complete order and release it to the picking queue.";

    conflictReason = "No allocation conflict detected.";
  } else if (totalAllocated > 0) {
    action = "PARTIAL_ALLOCATE";

    reason =
      `Priority score ${priorityScore}/100 qualifies the order for protected partial allocation. ${totalAllocated} of ${totalRequested} requested units can be secured now.`;

    conflictReason =
      `Inventory shortage detected. ${totalBackordered} unit(s) remain unresolved and should stay backordered while replenishment is considered.`;
  } else {
    action = "HOLD";

    reason =
      `Available inventory cannot support this order under the current priority policy. Hold the order until stock is replenished.`;

    conflictReason =
      "No usable stock remains for the requested items.";
  }

  return {
    orderId: order.id,
    customerName: order.customer,
    items: itemDetails,
    totalRequested,
    totalAllocated,
    totalBackordered,
    action,
    priority: order.priority,
    priorityScore,
    priorityBreakdown,
    reason,
    conflictReason,
    timestamp: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export function decideBatchAllocations(
  orders: WarehouseOrder[],
  products: Product[],
  config: DecisionEngineConfig = defaultConfig
): AllocationDecision[] {
  const pendingOrders = [...orders]
    .filter((order) => order.status === "Created")
    .sort(
      (a, b) =>
        calculatePriorityScore(b, config) -
        calculatePriorityScore(a, config)
    );

  const decisions: AllocationDecision[] = [];

  const productStockMap = new Map<string, number>();

  products.forEach((product) => {
    productStockMap.set(
      product.id,
      calculateAvailableStock(product)
    );
  });

  for (const order of pendingOrders) {
    const priorityBreakdown = calculatePriorityBreakdown(
      order,
      config
    );

    const priorityScore = priorityBreakdown.finalScore;

    const itemDetails: ItemAllocationDetail[] =
      order.items.map((item) => {
        const product = products.find(
          (p) => p.id === item.productId
        );

        const available =
          productStockMap.get(item.productId) ?? 0;

        const requested = item.quantity;

        const productName = product
          ? product.name
          : item.productId;

        let allocated = 0;
        let backordered = requested;

        let status:
          | "FULL"
          | "PARTIAL"
          | "NONE" = "NONE";

        if (available >= requested) {
          allocated = requested;
          backordered = 0;
          status = "FULL";
        } else if (
          available > 0 &&
          priorityScore >=
            config.autoAllocateScoreThreshold
        ) {
          allocated = available;
          backordered =
            requested - available;
          status = "PARTIAL";
        }

        productStockMap.set(
          item.productId,
          Math.max(0, available - allocated)
        );

        const replenishment = product
          ? calculateReplenishment(product, available)
          : {
              required: true,
              currentAvailable: 0,
              reorderPoint: 0,
              suggestedQuantity: requested,
              risk: "HIGH" as const,
            };

        let allocationReason =
          buildAllocationReason(
            requested,
            available,
            allocated,
            priorityScore,
            config.autoAllocateScoreThreshold
          );

        if (
          allocated === 0 &&
          available === 0
        ) {
          allocationReason =
            "Held because no stock remains after higher-priority allocation decisions.";
        }

        return {
          productId: item.productId,
          productName,
          requested,
          available,
          allocated,
          backordered,
          status,
          allocationReason,
          replenishment,
        };
      });

    const totalRequested =
      itemDetails.reduce(
        (sum, item) => sum + item.requested,
        0
      );

    const totalAllocated =
      itemDetails.reduce(
        (sum, item) => sum + item.allocated,
        0
      );

    const totalBackordered =
      totalRequested - totalAllocated;

    let action:
      | "FULL_ALLOCATE"
      | "PARTIAL_ALLOCATE"
      | "HOLD" = "HOLD";

    let reason = "";
    let conflictReason = "";

    if (
      totalAllocated === totalRequested &&
      totalRequested > 0
    ) {
      action = "FULL_ALLOCATE";

      reason =
        `Order priority score ${priorityScore}/100 secured enough inventory for full allocation.`;

      conflictReason =
        "No competing stock conflict remained after priority evaluation.";
    } else if (totalAllocated > 0) {
      action = "PARTIAL_ALLOCATE";

      reason =
        `${totalAllocated}/${totalRequested} units were protected for this order based on its priority score of ${priorityScore}/100.`;

      conflictReason =
        `Partial allocation occurred because available stock was insufficient for total demand. ${totalBackordered} unit(s) remain backordered.`;
    } else {
      action = "HOLD";

      reason =
        `Order held because higher-priority demand consumed the remaining shared inventory.`;

      conflictReason =
        "Stock conflict resolved in favor of higher-priority orders.";
    }

    decisions.push({
      orderId: order.id,
      customerName: order.customer,
      items: itemDetails,
      totalRequested,
      totalAllocated,
      totalBackordered,
      action,
      priority: order.priority,
      priorityScore,
      priorityBreakdown,
      reason,
      conflictReason,
      timestamp: new Date().toLocaleTimeString(
        [],
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      ),
    });
  }

  return decisions;
}