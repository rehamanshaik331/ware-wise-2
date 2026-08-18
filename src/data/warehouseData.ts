export type OrderPriority = "Critical" | "High" | "Standard";

export type OrderStatus =
  | "Created"
  | "Allocated"
  | "Picking"
  | "Packing"
  | "Quality Check"
  | "Dispatch";

export type StockStatus =
  | "Optimal"
  | "Reorder Warning"
  | "Critical Stock"
  | "Out of Stock";

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  location: string;
  stock: number;
  reorderPoint: number;
  reserved: number;
  damaged: number;
  unitPrice: number;
}

export interface OrderItem {
  productId: string;
  quantity: number;
}

export interface WarehouseOrder {
  id: string;
  customer: string;
  items: OrderItem[];
  priority: OrderPriority;
  priorityScore: number;
  status: OrderStatus;
  slaMinutes: number;
  createdAt: string;
  shippingDestination?: string;
}

/*
 * DEMO SCENARIO
 *
 * WS-100 has only 7 usable units.
 *
 * Three pending orders compete for the same SKU:
 *
 * #1042 → Critical → 10 units → 18 min SLA
 * #1048 → High     → 5 units  → 35 min SLA
 * #1031 → Standard → 4 units  → 120 min SLA
 *
 * Total demand = 19
 * Available   = 7
 *
 * WareWise must decide who gets the scarce stock.
 */

export const initialProducts: Product[] = [
  {
    id: "P001",
    name: "Wireless Industrial Scanner",
    sku: "WS-100",
    category: "Hardware",
    location: "A-12-04",
    stock: 7,
    reorderPoint: 10,
    reserved: 0,
    damaged: 0,
    unitPrice: 249.99,
  },

  {
    id: "P002",
    name: "Heavy-Duty Packing Labels (500pk)",
    sku: "PL-220",
    category: "Consumables",
    location: "B-04-02",
    stock: 84,
    reorderPoint: 25,
    reserved: 12,
    damaged: 0,
    unitPrice: 29.5,
  },

  {
    id: "P003",
    name: "Thermal Barcode Printer X3",
    sku: "BP-310",
    category: "Hardware",
    location: "C-08-01",
    stock: 31,
    reorderPoint: 15,
    reserved: 8,
    damaged: 1,
    unitPrice: 480,
  },

  {
    id: "P004",
    name: "Standard Thermal Paper Rolls (50pk)",
    sku: "TP-450",
    category: "Consumables",
    location: "B-09-03",
    stock: 9,
    reorderPoint: 20,
    reserved: 4,
    damaged: 0,
    unitPrice: 45,
  },

  {
    id: "P005",
    name: "Rugged RFID Handheld Reader",
    sku: "RF-880",
    category: "Hardware",
    location: "A-02-11",
    stock: 14,
    reorderPoint: 8,
    reserved: 3,
    damaged: 0,
    unitPrice: 799,
  },

  {
    id: "P006",
    name: "Reinforced Pallet Wrap (6 Rolls)",
    sku: "PW-900",
    category: "Packaging",
    location: "D-15-02",
    stock: 120,
    reorderPoint: 40,
    reserved: 25,
    damaged: 2,
    unitPrice: 62,
  },

  {
    id: "P007",
    name: "Industrial Conveyance Sensor",
    sku: "CS-505",
    category: "Components",
    location: "C-03-09",
    stock: 12,
    reorderPoint: 8,
    reserved: 2,
    damaged: 1,
    unitPrice: 135,
  },

  {
    id: "P008",
    name: "Anti-Static Bubble Tubing Roll",
    sku: "BT-110",
    category: "Packaging",
    location: "D-06-04",
    stock: 42,
    reorderPoint: 15,
    reserved: 5,
    damaged: 0,
    unitPrice: 38,
  },
];

export const initialOrders: WarehouseOrder[] = [
  /*
   * PRIMARY COMPETING ORDER
   */
  {
    id: "#1042",
    customer: "Priority Retail Logistics",
    items: [{ productId: "P001", quantity: 10 }],
    priority: "Critical",
    priorityScore: 80,
    status: "Created",
    slaMinutes: 18,
    createdAt: "08:42 AM",
    shippingDestination: "Chicago, IL - Hub 4",
  },

  /*
   * SECOND COMPETING ORDER
   */
  {
    id: "#1048",
    customer: "Global Express Freight",
    items: [{ productId: "P001", quantity: 5 }],
    priority: "High",
    priorityScore: 88,
    status: "Created",
    slaMinutes: 35,
    createdAt: "09:14 AM",
    shippingDestination: "Atlanta, GA",
  },

  /*
   * THIRD COMPETING ORDER
   */
  {
    id: "#1031",
    customer: "Everyday Goods Direct",
    items: [{ productId: "P001", quantity: 4 }],
    priority: "Standard",
    priorityScore: 48,
    status: "Created",
    slaMinutes: 120,
    createdAt: "08:05 AM",
    shippingDestination: "Columbus, OH",
  },

  /*
   * OTHER ACTIVE FULFILLMENT WORK
   * These keep the rest of the warehouse looking realistic.
   */
  {
    id: "#1038",
    customer: "Northstar Department Stores",
    items: [{ productId: "P002", quantity: 6 }],
    priority: "High",
    priorityScore: 77,
    status: "Picking",
    slaMinutes: 46,
    createdAt: "08:31 AM",
    shippingDestination: "Minneapolis, MN",
  },

  {
    id: "#1035",
    customer: "Metro Supply Distributors",
    items: [{ productId: "P003", quantity: 3 }],
    priority: "High",
    priorityScore: 71,
    status: "Packing",
    slaMinutes: 61,
    createdAt: "08:18 AM",
    shippingDestination: "St. Louis, MO",
  },

  {
    id: "#1045",
    customer: "Apex Tech Fulfilment",
    items: [
      { productId: "P005", quantity: 4 },
      { productId: "P008", quantity: 2 },
    ],
    priority: "Critical",
    priorityScore: 88,
    status: "Picking",
    slaMinutes: 12,
    createdAt: "09:05 AM",
    shippingDestination: "Dallas, TX",
  },

  {
    id: "#1050",
    customer: "Summit Logistics Inc.",
    items: [{ productId: "P006", quantity: 15 }],
    priority: "Standard",
    priorityScore: 52,
    status: "Quality Check",
    slaMinutes: 140,
    createdAt: "09:20 AM",
    shippingDestination: "Denver, CO",
  },
];

export function getStockStatus(product: Product): StockStatus {
  const netAvailable =
    product.stock -
    product.reserved -
    product.damaged;

  if (netAvailable <= 0) {
    return "Out of Stock";
  }

  if (netAvailable < product.reorderPoint / 2) {
    return "Critical Stock";
  }

  if (netAvailable <= product.reorderPoint) {
    return "Reorder Warning";
  }

  return "Optimal";
}