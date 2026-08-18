import { ExceptionsView } from "./components/ExceptionsView";
import { useState, useEffect } from "react";
import {
  initialProducts,
  initialOrders,
  type Product,
  type WarehouseOrder,
  type OrderStatus,
} from "./data/warehouseData";
import {
  type AllocationDecision,
  type DecisionEngineConfig,
  defaultConfig,
} from "./logic/decisionEngine";
import { Sidebar, type ViewTab } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { OverviewView } from "./components/OverviewView";
import { DecisionEngineView } from "./components/DecisionEngineView";
import { InventoryView } from "./components/InventoryView";
import { OrdersView } from "./components/OrdersView";
import { AnalyticsView } from "./components/AnalyticsView";
import { SettingsView } from "./components/SettingsView";
import { NewOrderModal } from "./components/modals/NewOrderModal";
import { NewProductModal } from "./components/modals/NewProductModal";
import { StockEditModal } from "./components/modals/StockEditModal";

const STORAGE_PRODUCTS_KEY = "warewise_products_v2";
const STORAGE_ORDERS_KEY = "warewise_orders_v2";
const STORAGE_CONFIG_KEY = "warewise_config_v2";

const statusLifecycle: OrderStatus[] = [
  "Created",
  "Allocated",
  "Picking",
  "Packing",
  "Quality Check",
  "Dispatch",
];

function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>("overview");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Load persistent or default data
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(STORAGE_PRODUCTS_KEY);
    return saved ? JSON.parse(saved) : initialProducts;
  });

  const [orders, setOrders] = useState<WarehouseOrder[]>(() => {
    const saved = localStorage.getItem(STORAGE_ORDERS_KEY);
    return saved ? JSON.parse(saved) : initialOrders;
  });

  const [config, setConfig] = useState<DecisionEngineConfig>(() => {
    const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
    return saved ? JSON.parse(saved) : defaultConfig;
  });

  const [decisionHistory, setDecisionHistory] = useState<AllocationDecision[]>([]);

  // Modals
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false);
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [selectedStockProduct, setSelectedStockProduct] = useState<Product | null>(null);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
  }, [config]);

  // Handlers
  const handleApplyDecision = (decision: AllocationDecision) => {
    // 1. Update Order Status
    setOrders((prevOrders) =>
      prevOrders.map((o) => {
        if (o.id === decision.orderId) {
          return {
            ...o,
            status: decision.action === "HOLD" ? "Created" : "Allocated",
          };
        }
        return o;
      })
    );

    // 2. Reserve stock in Products
    setProducts((prevProducts) =>
      prevProducts.map((product) => {
        const itemAlloc = decision.items.find((i) => i.productId === product.id);
        if (itemAlloc && itemAlloc.allocated > 0) {
          return {
            ...product,
            reserved: product.reserved + itemAlloc.allocated,
          };
        }
        return product;
      })
    );

    // 3. Add to Audit History
    setDecisionHistory((prev) => [decision, ...prev]);
  };

  const handleApplyBatchDecisions = (decisions: AllocationDecision[]) => {
    const allocatedOrderIds = new Set(
      decisions.filter((d) => d.action !== "HOLD").map((d) => d.orderId)
    );

    // Update orders
    setOrders((prevOrders) =>
      prevOrders.map((o) => {
        if (allocatedOrderIds.has(o.id)) {
          return { ...o, status: "Allocated" };
        }
        return o;
      })
    );

    // Aggregate allocated stock per product
    const allocMap = new Map<string, number>();
    decisions.forEach((d) => {
      d.items.forEach((item) => {
        if (item.allocated > 0) {
          const cur = allocMap.get(item.productId) || 0;
          allocMap.set(item.productId, cur + item.allocated);
        }
      });
    });

    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        const added = allocMap.get(p.id) || 0;
        if (added > 0) {
          return { ...p, reserved: p.reserved + added };
        }
        return p;
      })
    );

    setDecisionHistory((prev) => [...decisions, ...prev]);
  };

    const handleAdvanceOrderStatus = (orderId: string) => {
    setOrders((prevOrders) =>
      prevOrders.map((order) => {
        if (order.id !== orderId) return order;

        const currentIndex = statusLifecycle.indexOf(order.status);

        if (
          currentIndex < 0 ||
          currentIndex >= statusLifecycle.length - 1
        ) {
          return order;
        }

        const nextStatus = statusLifecycle[currentIndex + 1];

        return {
          ...order,
          status: nextStatus,
        };
      })
    );

    const currentOrder = orders.find((order) => order.id === orderId);

    if (!currentOrder) return;

    const currentIndex = statusLifecycle.indexOf(currentOrder.status);

    if (
      currentIndex < 0 ||
      currentIndex >= statusLifecycle.length - 1
    ) {
      return;
    }

    const nextStatus = statusLifecycle[currentIndex + 1];

    if (nextStatus === "Dispatch") {
      setProducts((prevProducts) =>
        prevProducts.map((product) => {
          const orderItem = currentOrder.items.find(
            (item) => item.productId === product.id
          );

          if (!orderItem) return product;

          return {
            ...product,
            stock: Math.max(
              0,
              product.stock - orderItem.quantity
            ),
            reserved: Math.max(
              0,
              product.reserved - orderItem.quantity
            ),
          };
        })
      );
    }
  };

  const handleCreateOrder = (newOrder: WarehouseOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
  };

  const handleCreateProduct = (newProduct: Product) => {
    setProducts((prev) => [...prev, newProduct]);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
  };
  const handleResolveDamagedItem = (orderId: string, productId: string) => {
    const product = products.find((p) => p.id === productId);
    const order = orders.find((o) => o.id === orderId);

    if (!product || !order) return;

    const replacementAvailable =
      product.stock - product.reserved - product.damaged;

    if (replacementAvailable <= 0) {
      setOrders((prevOrders) =>
        prevOrders.map((item) =>
          item.id === orderId
            ? { ...item, status: "Created" }
            : item
        )
      );
      return;
    }

    setProducts((prevProducts) =>
      prevProducts.map((item) =>
        item.id === productId
          ? {
              ...item,
              reserved: item.reserved + 1,
              damaged: Math.max(0, item.damaged - 1),
            }
          : item
      )
    );

    setOrders((prevOrders) =>
      prevOrders.map((item) =>
        item.id === orderId
          ? { ...item, status: "Quality Check" }
          : item
      )
    );

    setDecisionHistory((prev) => [
      {
        orderId: order.id,
        customerName: order.customer,
        items: [],
        totalRequested: 1,
        totalAllocated: 1,
        totalBackordered: 0,
        action: "FULL_ALLOCATE",
        priority: order.priority,
        priorityScore: order.priorityScore,
        priorityBreakdown: {
          baseScore: order.priorityScore,
          priorityBonus: 0,
          slaBonus: 0,
          finalScore: order.priorityScore,
        },
        reason: "Damaged unit replaced using available warehouse stock during quality control.",
        conflictReason: "QC exception resolved without delaying the order.",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
  };
  const handleResolveMissingItem = (orderId: string, productId: string) => {
    const product = products.find((p) => p.id === productId);
    const order = orders.find((o) => o.id === orderId);

    if (!product || !order) return;

    const available =
      product.stock -
      product.reserved -
      product.damaged;

    if (available <= 0) {
      setOrders((prev) =>
        prev.map((item) =>
          item.id === orderId
            ? { ...item, status: "Created" }
            : item
        )
      );
      return;
    }

    setProducts((prev) =>
      prev.map((item) =>
        item.id === productId
          ? { ...item, reserved: item.reserved + 1 }
          : item
      )
    );

    setOrders((prev) =>
      prev.map((item) =>
        item.id === orderId
          ? { ...item, status: "Picking" }
          : item
      )
    );
  };
  const handleResetData = () => {
    setProducts(initialProducts);
    setOrders(initialOrders);
    setConfig(defaultConfig);
    setDecisionHistory([]);
    localStorage.removeItem(STORAGE_PRODUCTS_KEY);
    localStorage.removeItem(STORAGE_ORDERS_KEY);
    localStorage.removeItem(STORAGE_CONFIG_KEY);
  };

  const pendingOrdersCount = orders.filter((o) => o.status === "Created").length;
  const criticalStockCount = products.filter(
    (p) => p.stock - p.reserved - p.damaged <= p.reorderPoint
  ).length;
  const exceptionCount = products.filter((p) => p.damaged > 0).length;

  const tabTitles: Record<ViewTab, { title: string; subtitle: string }> = {
    overview: { title: "Operations Console Overview", subtitle: "WAREWISE OPERATIONS" },
    decision: { title: "Decision Engine Console", subtitle: "ALLOCATION ENGINE" },
    orders: { title: "Order Queue & Fulfillment Lifecycle", subtitle: "FULFILLMENT PIPELINE" },
    inventory: { title: "Inventory & Bin Locations", subtitle: "STOCK MANAGEMENT" },
    exceptions: { title: "Exceptions & Resolution", subtitle: "EXCEPTION CONTROL" },
    analytics: { title: "Operational Analytics & Bottlenecks", subtitle: "SYSTEM DIAGNOSTICS" },
    settings: { title: "Engine Configuration & Rules", subtitle: "DECISION THRESHOLDS" },
  };

  return (
    <div className="app-shell">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingOrdersCount={pendingOrdersCount}
        criticalStockCount={criticalStockCount}
        exceptionCount={exceptionCount}
      />

      {/* Main App Workspace */}
      <div className="main-content">
        <Topbar
          title={tabTitles[activeTab].title}
          subtitle={tabTitles[activeTab].subtitle}
          onOpenNewOrder={() => setIsNewOrderModalOpen(true)}
          onOpenNewProduct={() => setIsNewProductModalOpen(true)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          notificationCount={pendingOrdersCount + criticalStockCount}
        />

        {activeTab === "overview" && (
          <OverviewView
            orders={orders}
            products={products}
            onApplyDecision={handleApplyDecision}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onNavigateToTab={setActiveTab}
          />
        )}

        {activeTab === "decision" && (
          <DecisionEngineView
            orders={orders}
            products={products}
            onApplyDecision={handleApplyDecision}
            onApplyBatchDecisions={handleApplyBatchDecisions}
            decisionHistory={decisionHistory}
            config={config}
          />
        )}

        {activeTab === "inventory" && (
          <InventoryView
            products={products}
            onOpenStockEdit={(p) => setSelectedStockProduct(p)}
            onOpenNewProduct={() => setIsNewProductModalOpen(true)}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        )}

        {activeTab === "orders" && (
          <OrdersView
            orders={orders}
            products={products}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onOpenNewOrder={() => setIsNewOrderModalOpen(true)}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        )}

        {activeTab === "exceptions" && (
          <ExceptionsView
            orders={orders}
            products={products}
            onResolveDamagedItem={handleResolveDamagedItem}
            onResolveMissingItem={handleResolveMissingItem}
          />
        )}
        {activeTab === "analytics" && (
          <AnalyticsView orders={orders} products={products} />
        )}

        {activeTab === "settings" && (
          <SettingsView
            config={config}
            setConfig={setConfig}
            onResetData={handleResetData}
          />
        )}
      </div>

      {/* Global Modals */}
      <NewOrderModal
        isOpen={isNewOrderModalOpen}
        onClose={() => setIsNewOrderModalOpen(false)}
        products={products}
        onCreateOrder={handleCreateOrder}
      />

      <NewProductModal
        isOpen={isNewProductModalOpen}
        onClose={() => setIsNewProductModalOpen(false)}
        onCreateProduct={handleCreateProduct}
      />

      <StockEditModal
        product={selectedStockProduct}
        isOpen={Boolean(selectedStockProduct)}
        onClose={() => setSelectedStockProduct(null)}
        onUpdateProduct={handleUpdateProduct}
      />
    </div>
  );
}

export default App;








