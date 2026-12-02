import { useEffect, useState } from "react";
import { searchProducts } from "../services/api";
import ProductCard from "./ProductCard";
import "./ProductList.css";

function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const data = await searchProducts(activeSearch);
        if (active) setProducts(data);
      } catch (err) {
        console.error(err);
        if (active) setError("Failed to load products. Please try again later.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, [activeSearch]);

  function handleSearch(event) {
    event.preventDefault();
    setActiveSearch(searchInput.trim());
  }

  function handleClearSearch() {
    setSearchInput("");
    setActiveSearch("");
  }

  return (
    <div className="product-list-container">
      <form className="search-container" onSubmit={handleSearch}>
        <input
          className="search-input"
          type="text"
          aria-label="Search products by name"
          placeholder="Search products by name..."
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />

        <button type="submit" className="search-button">Search</button>

        {(searchInput || activeSearch) && (
          <button
            type="button"
            className="clear-search-button"
            onClick={handleClearSearch}
          >
            Clear
          </button>
        )}
      </form>

      {loading && <div className="loading">Loading products...</div>}

      {error && <div className="error">{error}</div>}

      {!loading && !error && products.length === 0 && (
        <div className="no-results">
          {activeSearch
            ? `No products found matching "${activeSearch}"`
            : "No products available"}
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          {activeSearch && (
            <p className="search-results-count">
              Found {products.length} {products.length === 1 ? "product" : "products"}
            </p>
          )}

          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default ProductList;