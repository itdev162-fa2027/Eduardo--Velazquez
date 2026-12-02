import { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ProductList from "./components/ProductList";
import ProductDetail from "./components/ProductDetail";
import CartButton from "./components/Cart/CartButton";
import Cart from "./components/Cart/Cart";
import Checkout from "./components/Checkout/Checkout";
import OrderSuccess from "./components/Checkout/OrderSuccess";
import "./App.css";

function App() {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
      return Array.isArray(savedCart) ? savedCart : [];
    } catch (error) {
      console.error("Could not load the cart:", error);
      return [];
    }
  });

  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(cartItems));
    } catch (error) {
      console.error("Could not save the cart:", error);
    }
  }, [cartItems]);

  function addToCart(product, quantity) {
    setCartItems((items) => {
      const existingItem = items.find((item) => item.product.id === product.id);

      if (!existingItem) {
        return [...items, { product, quantity }];
      }

      return items.map((item) =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    });
  }

  function removeFromCart(productId) {
    setCartItems((items) =>
      items.filter((item) => item.product.id !== productId)
    );
  }

  function updateQuantity(productId, newQuantity) {
    if (!Number.isInteger(newQuantity) || newQuantity < 1) return;

    setCartItems((items) =>
      items.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  }

  function clearCart() {
    setCartItems([]);
  }

  function getCartItemCount() {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  }

  function getCartTotal() {
    return cartItems.reduce((total, { product, quantity }) => {
      const price =
        product.isOnSale && product.salePrice != null
          ? product.salePrice
          : product.price;

      return total + price * quantity;
    }, 0);
  }

  const total = getCartTotal();

  return (
    <Router>
      <div className="app">
        <header className="app-header">
          <div className="header-content">
            <div>
              <h1>Blogbox Store</h1>
              <p>Your E-Commerce Solution</p>
            </div>

            <CartButton
              itemCount={getCartItemCount()}
              total={total}
              onClick={() => setShowCart(true)}
            />
          </div>
        </header>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<ProductList />} />

            <Route
              path="/products/:id"
              element={<ProductDetail addToCart={addToCart} />}
            />

            <Route
              path="/checkout"
              element={
                <Checkout
                  cartItems={cartItems}
                  cartTotal={total}
                  clearCart={clearCart}
                />
              }
            />

            <Route path="/order/success" element={<OrderSuccess />} />
          </Routes>
        </main>

        <footer className="app-footer">
          <p>© Blogbox Store. Built with React &amp; ASP.NET Core</p>
        </footer>

        {showCart && (
          <Cart
            items={cartItems}
            total={total}
            onUpdateQuantity={updateQuantity}
            onRemove={removeFromCart}
            onClear={clearCart}
            onClose={() => setShowCart(false)}
          />
        )}
      </div>
    </Router>
  );
}

export default App;