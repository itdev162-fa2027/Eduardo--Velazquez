const API_BASE_URL = "http://localhost:5198";

export async function getProducts() {
  const response = await fetch(`${API_BASE_URL}/products`);

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return response.json();
}

export async function getProductById(id) {
  const response = await fetch(`${API_BASE_URL}/products/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch product");
  }

  return response.json();
}

export async function searchProducts(searchTerm) {
  const term = searchTerm.trim();

  const url = term
    ? `${API_BASE_URL}/products/search?name=${encodeURIComponent(term)}`
    : `${API_BASE_URL}/products`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Failed to search products");
  }

  return response.json();
}

export async function createOrder(customerEmail, cartItems) {
  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      customerEmail,
      items: cartItems.map(({ product, quantity }) => ({
        productId: product.id,
        quantity,
      })),
    }),
  });

  if (!response.ok) {
    const contentType = response.headers.get("Content-Type") || "";

    if (response.status === 400 && contentType.includes("text/plain")) {
      const message = await response.text();
      throw new Error(message || "Failed to create order");
    }

    throw new Error("Failed to create order. Please try again.");
  }

  return response.json();
}

export async function getOrderById(orderId) {
  const response = await fetch(
    `${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch order");
  }

  return response.json();
}