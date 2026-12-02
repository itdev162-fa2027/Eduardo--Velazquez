import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProductById } from "../services/api";
import "./ProductDetail.css";

function ProductDetail({ addToCart }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const messageTimer = useRef(null);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setError("");
      setQuantity(1);
      setAddedToCart(false);

      try {
        const data = await getProductById(id);
        if (active) setProduct(data);
      } catch (err) {
        console.error(err);
        if (active) setError("Failed to load product. Please try again later.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();

    return () => {
      active = false;
      clearTimeout(messageTimer.current);
    };
  }, [id]);

  function handleQuantityChange(event) {
    const value = event.target.valueAsNumber;
    if (Number.isInteger(value) && value >= 1 && value <= 10) {
      setQuantity(value);
    }
  }

  function handleAddToCart() {
    if (!product || product.currentStock <= 0) return;

    addToCart(product, quantity);
    setAddedToCart(true);
    clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setAddedToCart(false), 2000);
  }

  if (loading) return <div className="loading">Loading product...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!product) return <div className="error">Product not found</div>;

  const price = product.isOnSale ? product.salePrice : product.price;
  const hasDiscount = product.isOnSale && product.salePrice < product.price;
  const outOfStock = product.currentStock <= 0;

  return (
    <div className="product-detail-container">
      <button className="back-button" onClick={() => navigate("/")}>
        ← Back to Products
      </button>

      <div className="product-detail">
        <div className="product-detail-image">
          <img
            src={product.imageUrl || "https://placehold.co/600x400?text=No+Image"}
            alt={product.name}
          />
          {hasDiscount && <span className="sale-badge-large">SALE</span>}
        </div>

        <div className="product-detail-info">
          <h1>{product.name}</h1>

          <div className="product-detail-pricing">
            {hasDiscount && (
              <span className="original-price-large">
                ${product.price.toFixed(2)}
              </span>
            )}
            <span className="current-price-large">${price.toFixed(2)}</span>
          </div>

          <div className="product-detail-stock">
            {outOfStock ? (
              <span className="out-of-stock-large">✗ Out of Stock</span>
            ) : (
              <span className="in-stock-large">
                ✓ In Stock ({product.currentStock} available)
              </span>
            )}
          </div>

          <div className="product-detail-description">
            <h2>Description</h2>
            <p>{product.description}</p>
          </div>

          <div className="add-to-cart-section">
            <div className="quantity-selector">
              <label htmlFor="quantity">Quantity:</label>
              <input
                id="quantity"
                type="number"
                min="1"
                max="10"
                value={quantity}
                onChange={handleQuantityChange}
                disabled={outOfStock}
              />
            </div>

            <button
              type="button"
              className="add-to-cart-button"
              onClick={handleAddToCart}
              disabled={outOfStock}
            >
              {outOfStock ? "Out of Stock" : "Add to Cart"}
            </button>

            {addedToCart && (
              <div className="added-to-cart-message" role="status">
                ✓ Added to cart!
              </div>
            )}
          </div>

          <div className="product-detail-meta">
            <p><strong>Product ID:</strong> {product.id}</p>
            <p>
              <strong>Added:</strong>{" "}
              {new Date(product.createdDate).toLocaleDateString()}
            </p>
            <p>
              <strong>Last Updated:</strong>{" "}
              {new Date(product.lastUpdatedDate).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;