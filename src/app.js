document.addEventListener("alpine:init", () => {
  Alpine.data("products", () => ({
    items: [
      { id: 1, name: "Coffee Beans Brazil", img: "1.jpeg", price: 50000 },
      { id: 2, name: "Anomali Coffee Beans", img: "2.jpeg", price: 30000 },
      { id: 3, name: "Torabika Cappuccino", img: "3.jpeg", price: 50000 },
    ],
  }));
});
