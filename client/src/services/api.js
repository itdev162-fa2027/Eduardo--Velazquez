const API_BASE_URL = "http://localhost:5198";

export const getProducts = async () => {
  const response = await fetch(`${API_BASE_URL}/products`);

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return await response.json();
};

export const getProductById = async (id) => {
  const response = await fetch(`${API_BASE_URL}/products/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch product");
  }

  return await response.json();
};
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