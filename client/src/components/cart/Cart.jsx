import CartItem from "./CartItem";
import "./Cart.css";

function Cart({ items, total, onUpdateQuantity, onRemove, onClear, onClose }) {
  return (
    <div className="cart-overlay" onClick={onClose}>
      <aside
        className="cart-drawer"
        aria-label="Shopping cart"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cart-header">
          <h2>Shopping Cart</h2>
          <button type="button" onClick={onClose} aria-label="Close cart">
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty</p>
            <button type="button" onClick={onClose}>Continue Shopping</button>
          </div>
        ) : (
          <>
            <div className="cart-content">
              {items.map((item) => (
                <CartItem
                  key={item.product.id}
                  item={item}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemove}
                />
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <strong>Total:</strong>
                <strong>${total.toFixed(2)}</strong>
              </div>

              <button type="button" onClick={onClear}>Clear Cart</button>

              <button type="button" disabled>
                Proceed to Checkout
                <small>Available in Activity 10</small>
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export default Cart;