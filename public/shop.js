"use strict";

(() => {
  const form = document.querySelector("#product-form");
  if (!form) return;

  const sizeError = document.querySelector("#size-error");
  const bagCount = document.querySelector("#bag-count");
  const bagStatus = document.querySelector("#bag-status");
  const bagItems = document.querySelector("#bag-items");
  const clearBag = document.querySelector("#clear-bag");
  const styleGoal = document.querySelector(".style-goal");
  const styleGoalSuggestion = document.querySelector("#style-goal-suggestion");

  const checkoutQuantity = document.querySelector("#checkout-quantity");
  const checkoutTotal = document.querySelector("#checkout-total");
  const checkoutMessage = document.querySelector("#checkout-message");
  const completeCheckout = document.querySelector("#complete-checkout");
  const confirmation = document.querySelector("#checkout-confirmation");
  const orderReference = document.querySelector("#order-reference");
  const orderTotal = document.querySelector("#order-total");
  const clearDemoOrder = document.querySelector("#clear-demo-order");

  const sizes = ["S", "M", "L", "XL"];
  const price = 28;
  const buildName = document.body.dataset.build;
  const storageKey = buildName
    ? `pureform-demo-order-${buildName}`
    : "pureform-demo-order";
  const bag = [];

  styleGoal?.addEventListener("change", (event) => {
    const suggestions = {
      simple: "Try the white tee with denim for a simple outfit.",
      match:
        "Try the white tee with a layer you already own to build around your wardrobe.",
    };

    const selectedGoal = event.target;
    if (selectedGoal.name !== "style-goal") return;

    styleGoalSuggestion.textContent = suggestions[selectedGoal.value];
    styleGoalSuggestion.hidden = false;
  });

  const getTotal = () => bag.length * price;

  const renderBag = () => {
    bagCount.textContent = String(bag.length);
    clearBag.disabled = bag.length === 0;
    bagItems.replaceChildren();

    sizes.forEach((size) => {
      const quantity = bag.filter((item) => item === size).length;
      if (!quantity) return;

      const item = document.createElement("li");
      item.textContent = `White T-shirt · Size ${size} · Quantity ${quantity}`;
      bagItems.append(item);
    });

    checkoutQuantity.textContent = `Quantity: ${bag.length}`;
    checkoutTotal.textContent = `Total: $${getTotal().toFixed(2)} USD`;
  };

  const showConfirmation = (order) => {
    checkoutQuantity.textContent = `Quantity: ${order.quantity}`;
    checkoutTotal.textContent = `Total: $${order.total.toFixed(2)} USD`;

    orderReference.textContent = `Order reference: ${order.reference}`;
    orderTotal.textContent = `Order total: $${order.total.toFixed(2)} USD`;

    confirmation.hidden = false;
    checkoutMessage.textContent =
      "Your fictional demo order has been saved in this browser.";
    completeCheckout.hidden = true;
  };

  const loadSavedOrder = () => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return;

      const order = JSON.parse(saved);

      if (
        typeof order.reference !== "string" ||
        typeof order.total !== "number" ||
        !Number.isFinite(order.total) ||
        !Array.isArray(order.items)
      ) {
        localStorage.removeItem(storageKey);
        return;
      }

      showConfirmation(order);
    } catch {
      checkoutMessage.textContent =
        "Your saved demo order could not be loaded.";
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const selected = form.querySelector('input[name="size"]:checked');

    if (!selected || !sizes.includes(selected.value)) {
      sizeError.hidden = false;

      form.querySelectorAll('input[name="size"]').forEach((input) => {
        input.setAttribute("aria-invalid", "true");
      });

      form.querySelector('input[name="size"]').focus();
      return;
    }

    sizeError.hidden = true;
    bag.push(selected.value);
    renderBag();

    const itemWord = bag.length === 1 ? "item" : "items";
    bagStatus.textContent = `Added a white T-shirt in size ${selected.value}. Your demo bag has ${bag.length} ${itemWord}.`;

    checkoutMessage.textContent = "Your demo bag is ready for checkout.";
  });

  form.addEventListener("change", () => {
    sizeError.hidden = true;

    form.querySelectorAll('input[name="size"]').forEach((input) => {
      input.removeAttribute("aria-invalid");
    });
  });

  clearBag.addEventListener("click", () => {
    bag.length = 0;
    renderBag();

    bagStatus.textContent =
      "Your demo bag is empty. Choose a size to try it again.";
    checkoutMessage.textContent = "Add a shirt to your demo bag to continue.";

    form.querySelector('input[name="size"]:checked')?.focus();
  });

  completeCheckout.addEventListener("click", () => {
    if (bag.length === 0) {
      checkoutMessage.textContent =
        "Your demo bag is empty. Add a shirt before checkout.";
      return;
    }

    const items = sizes
      .map((size) => ({
        size,
        quantity: bag.filter((item) => item === size).length,
      }))
      .filter((item) => item.quantity > 0);

    const order = {
      reference: `PF-${Date.now().toString(36).toUpperCase()}`,
      items,
      quantity: bag.length,
      total: getTotal(),
    };

    try {
      localStorage.setItem(storageKey, JSON.stringify(order));
      bag.length = 0;
      renderBag();
      bagStatus.textContent = "Your demo bag is now empty.";
      showConfirmation(order);
    } catch {
      checkoutMessage.textContent =
        "Your browser could not save the demo order. Please try again.";
    }
  });

  clearDemoOrder.addEventListener("click", () => {
    try {
      localStorage.removeItem(storageKey);
      confirmation.hidden = true;
      completeCheckout.hidden = false;
      checkoutMessage.textContent =
        "Your demo order was cleared. Add a shirt to try again.";
      bagStatus.textContent =
        "Your demo bag is empty. Choose a size to try it.";
    } catch {
      checkoutMessage.textContent =
        "The saved demo order could not be cleared.";
    }
  });

  renderBag();
  loadSavedOrder();
})();
