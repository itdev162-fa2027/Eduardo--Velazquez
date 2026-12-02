import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getOrderById } from "../../services/api";
import "./OrderSuccess.css";

const statusLabels = {
  0: "Pending",
  1: "Completed",
  2: "Failed",
};

function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) {
      setOrder(null);
      setError("No order ID found");
      setLoading(false);
      return;
    }

    let active = true;

    async function loadOrder() {
      setLoading(true);
      setError("");
      setOrder(null);

      try {
        const data = await getOrderById(orderId);
        if (active) setOrder(data);
      } catch {
        if (active) {
          setError("Failed to load order details. Please contact support.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrder();

    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return <p className="receipt-state" role="status">Loading order details...</p>;
  }

  if (error || !order) {
    return (
      <section className="receipt-state">
        <h2>Unable to Load Order</h2>
        <p role="alert">{error || "Order not found"}</p>
        <Link to="/" className="receipt-link">Return to Home</Link>
      </section>
    );
  }

  const status = statusLabels[order.status] || "Unknown";

  return (
    <div className="receipt-page">
      <header className="receipt-header">
        <h1>Order Placed Successfully!</h1>
        <p>
          Thank you. Your order has been placed for{" "}
          <strong>{order.customerEmail}</strong>.
        </p>
      </header>

      <section className="receipt-section">
        <h2>Order Details</h2>

        <dl className="receipt-details">
          <div>
            <dt>Order ID</dt>
            <dd>#{order.id}</dd>
          </div>

          <div>
            <dt>Status</dt>
            <dd>
              <span className={`receipt-status ${status.toLowerCase()}`}>
                {status}
              </span>
            </dd>
          </div>

          <div>
            <dt>Order Date</dt>
            <dd>{new Date(order.createdDate).toLocaleDateString()}</dd>
          </div>

          <div>
            <dt>Total Amount</dt>
            <dd>${order.totalAmount.toFixed(2)}</dd>
          </div>
        </dl>
      </section>

      <section className="receipt-section">
        <h2>Order Items</h2>

        {order.orderItems.map((item) => (
          <div key={item.id} className="receipt-item">
            <div>
              <h3>{item.productName}</h3>
              <p>Quantity: {item.quantity}</p>
            </div>

            <div className="receipt-price">
              <span>${item.priceAtPurchase.toFixed(2)} each</span>
              <strong>
                ${(item.priceAtPurchase * item.quantity).toFixed(2)}
              </strong>
            </div>
          </div>
        ))}
      </section>

      <Link to="/" className="receipt-link">Continue Shopping</Link>
    </div>
  );
}

export default OrderSuccess;