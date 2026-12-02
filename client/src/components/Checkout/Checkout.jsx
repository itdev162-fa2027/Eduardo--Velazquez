import { startTransition, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createOrder } from "../../services/api";
import "./Checkout.css";

function Checkout({ cartItems, cartTotal, clearCart }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading || cartItems.length === 0) return;

    setLoading(true);
    setError("");

    try {
      const order = await createOrder(email.trim(), cartItems);

      startTransition(() => {
        clearCart();
        navigate(`/order/success?orderId=${order.id}`);
      });
    } catch (err) {
      setError(err.message || "Failed to create order. Please try again.");
      setLoading(false);
    }
  }

  if (cartItems.length === 0) {
    return (
      <section className="checkout-page">
        <div className="checkout-panel checkout-empty">
          <h2>Your cart is empty</h2>
          <p>Add some products before checking out.</p>
          <Link to="/" className="checkout-home-link">
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-layout">
        <section className="checkout-panel">
          <h2>Order Summary</h2>

          {cartItems.map(({ product, quantity }) => {
            const price =
              product.isOnSale && product.salePrice != null
                ? product.salePrice
                : product.price;

            return (
              <div className="checkout-item" key={product.id}>
                <img
                  src={
                    product.imageUrl ||
                    "https://placehold.co/60x60?text=No+Image"
                  }
                  alt={product.name}
                />

                <div className="checkout-item-details">
                  <h3>{product.name}</h3>
                  <p>${price.toFixed(2)} × {quantity}</p>
                </div>

                <strong>${(price * quantity).toFixed(2)}</strong>
              </div>
            );
          })}

          <div className="checkout-total">
            <span>Total:</span>
            <strong>${cartTotal.toFixed(2)}</strong>
          </div>
        </section>

        <section className="checkout-panel">
          <h2>Checkout</h2>

          <form className="checkout-form" onSubmit={handleSubmit}>
            <label htmlFor="checkout-email">Email Address</label>

            <input
              id="checkout-email"
              type="email"
              autoComplete="email"
              placeholder="your@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={loading}
              required
            />

            <p className="checkout-help">
              We’ll save this email with your order.
            </p>

            {error && (
              <p className="checkout-error" role="alert">{error}</p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Processing..." : "Place Order"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Checkout;