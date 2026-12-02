import "./CartButton.css";

function CartButton({ itemCount, total, onClick }) {
  return (
    <button
      type="button"
      className="cart-button"
      onClick={onClick}
      aria-label={`Open cart, ${itemCount} items, $${total.toFixed(2)}`}
    >
      <span className="cart-icon" aria-hidden="true">🛒</span>

      {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}

      <span className="cart-button-info">
        <span className="cart-button-label">Cart</span>
        <strong>${total.toFixed(2)}</strong>
      </span>
    </button>
  );
}

export default CartButton;