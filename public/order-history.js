"use strict";

(() => {
  const historyList = document.querySelector("#order-history-list");
  if (!historyList) return;

  const historyKey = "pureform-demo-orders";
  const buildName = document.body.dataset.build;
  const latestKey = buildName
    ? `pureform-demo-order-${buildName}`
    : "pureform-demo-order";

  const getOrders = () => {
    try {
      const orders = JSON.parse(localStorage.getItem(historyKey) || "[]");
      return Array.isArray(orders) ? orders : [];
    } catch {
      return [];
    }
  };

  const renderHistory = () => {
    const orders = getOrders();
    historyList.replaceChildren();

    if (!orders.length) {
      const empty = document.createElement("li");
      empty.textContent = "No demo orders saved yet.";
      historyList.append(empty);
      return;
    }

    orders.forEach((order) => {
      const item = document.createElement("li");
      item.textContent =
        `${order.build} — ${order.reference} — ` +
        `$${Number(order.total).toFixed(2)} USD`;
      historyList.append(item);
    });
  };

  document
    .querySelector("#complete-checkout")
    ?.addEventListener("click", () => {
      window.setTimeout(() => {
        try {
          const saved = JSON.parse(localStorage.getItem(latestKey) || "null");
          if (!saved || !saved.reference) return;

          const orders = getOrders();
          if (orders.some((order) => order.reference === saved.reference))
            return;

          orders.push({
            ...saved,
            build: document.body.dataset.build === "b" ? "Build B" : "Build A",
          });

          localStorage.setItem(historyKey, JSON.stringify(orders));
          renderHistory();
        } catch {
          historyList.textContent = "Order history could not be saved.";
        }
      }, 0);
    });

  renderHistory();
})();
