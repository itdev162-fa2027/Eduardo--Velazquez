import "./CartItem.css";

function CartItem({ item, onUpdateQuantity, onRemove }) {
  const { product, quantity } = item;
  const price = product.isOnSale ? product.salePrice : product.price;

  return (
    <div className="cart-item">
      <img
        className="cart-item-image"
        src={product.imageUrl || "https://placehold.co/80x80?text=No+Image"}
        alt={product.name}
      />

      <div className="cart-item-details">
        <h3>{product.name}</h3>
        <p>
          ${price.toFixed(2)} each
          {product.isOnSale && <span className="cart-item-sale"> (On Sale!)</span>}
        </p>

        <div className="cart-item-quantity">
          <button
            type="button"
            aria-label={`Decrease quantity of ${product.name}`}
            disabled={quantity <= 1}
            onClick={() => onUpdateQuantity(product.id, quantity - 1)}
          >
            −
          </button>

          <span>{quantity}</span>

          <button
            type="button"
            aria-label={`Increase quantity of ${product.name}`}
            onClick={() => onUpdateQuantity(product.id, quantity + 1)}
          >
            +
          </button>
        </div>

        <p><strong>Subtotal: ${(price * quantity).toFixed(2)}</strong></p>
      </div>

      <button
        type="button"
        className="cart-item-remove"
        aria-label={`Remove ${product.name}`}
        onClick={() => onRemove(product.id)}
      >
        ×
      </button>
    </div>
  );
}

export default CartItem;