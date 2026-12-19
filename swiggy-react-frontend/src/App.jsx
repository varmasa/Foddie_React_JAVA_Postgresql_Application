
import { useEffect, useState } from "react";

import {
  Routes,
  Route,
  Link,
  useParams,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  ShoppingBag,
  UserRound,
  Plus,
  Minus,
  Star,
  Clock,
  ArrowLeft,
  LogOut,
} from "lucide-react";

import { restaurants, menuItems } from "./data";
import { useCart } from "./state/CartContext";
import { useAuth } from "./state/AuthContext";
import { orderService } from "./services/orderService";

import LocationSelector from "./components/LocationSelector";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

// ================= QUANTITY HELPER =================

const getItemQuantity = (item) =>
  item?.quantity ?? item?.qty ?? 0;

// ================= HEADER =================

function Header() {
  const { count } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      alert(error.message || "Logout failed");
    }
  };

  return (
    <header className="header">
      <Link className="brand" to="/">
        foodie<span>.</span>
      </Link>

      <LocationSelector />

      <nav>
        <Link to="/">Home</Link>

        <Link to="/orders">My Orders</Link>

        {isAuthenticated ? (
          <>
            <Link to="/profile">
              <UserRound size={18} />
              {user?.name || "Account"}
            </Link>

            <button
              type="button"
              className="header-logout"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Logout
            </button>
          </>
        ) : (
          <Link to="/login">
            <UserRound size={18} />
            Login
          </Link>
        )}

        <Link className="cart-link" to="/cart">
          <ShoppingBag size={19} />
          Cart
          <b>{count}</b>
        </Link>
      </nav>
    </header>
  );
}

// ================= PROTECTED ROUTE =================

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="container page">
        <p>Loading your account...</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
}

// ================= RESTAURANT DETAILS =================

function Restaurant() {
  const { id } = useParams();
  const { add, items, change } = useCart();

  const restaurant = restaurants.find(
    (r) => String(r.id) === String(id)
  );

  if (!restaurant) {
    return (
      <main className="container page">
        <h2>Restaurant not found</h2>
        <Link to="/">Back to Home</Link>
      </main>
    );
  }

  const restaurantMenu = menuItems.filter(
    (item) =>
      String(item.restaurantId) === String(restaurant.id)
  );

  const getQuantity = (itemId) => {
    const cartItem = items.find(
      (item) => String(item.id) === String(itemId)
    );

    return getItemQuantity(cartItem);
  };

  return (
    <main className="container page">
      <Link to="/" className="back">
        <ArrowLeft size={16} />
        Back to restaurants
      </Link>

      <section className="restaurant-banner">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              "https://placehold.co/600x400/f5f5f5/555?text=Restaurant";
          }}
        />

        <div>
          <p className="eyebrow">RESTAURANT</p>
          <h1>{restaurant.name}</h1>
          <p>{restaurant.cuisine}</p>

          <div className="meta">
            <span className="rating">
              <Star size={14} fill="currentColor" />
              {restaurant.rating}
            </span>

            <span>
              <Clock size={14} />
              {restaurant.time}
            </span>

            <span>₹{restaurant.price} for two</span>
          </div>

          <p>{restaurant.area}, {restaurant.city}</p>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <p className="eyebrow">FRESHLY PREPARED</p>
          <h2>Recommended menu</h2>
        </div>
      </div>

      <div className="menu-list">
        {restaurantMenu.length > 0 ? (
          restaurantMenu.map((item) => {
            const quantity = getQuantity(item.id);

            return (
              <article className="menu-item" key={item.id}>
                <div className="menu-copy">
                  <span className={item.veg ? "veg" : "nonveg"}>
                    {item.veg ? "● VEG" : "◆ NON-VEG"}
                  </span>

                  <h3>{item.name}</h3>
                  <b>₹{item.price}</b>
                  <p>{item.description}</p>
                </div>

                <div className="menu-photo">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "https://placehold.co/600x400/f5f5f5/555?text=Food";
                    }}
                  />

                  {quantity === 0 ? (
                    <button
                      type="button"
                      className="menu-add-btn"
                      onClick={() =>
                        add({
                          ...item,
                          restaurantName: restaurant.name,
                          restaurantArea: restaurant.area,
                          restaurantCity: restaurant.city,
                          image: item.image,
                        })
                      }
                    >
                      <Plus size={16} />
                      ADD
                    </button>
                  ) : (
                    <div className="menu-quantity">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name}`}
                        onClick={() => change(item.id, -1)}
                      >
                        <Minus size={16} />
                      </button>

                      <span>{quantity}</span>

                      <button
                        type="button"
                        aria-label={`Increase ${item.name}`}
                        onClick={() => change(item.id, 1)}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })
        ) : (
          <p>No menu items available for this restaurant.</p>
        )}
      </div>
    </main>
  );
}

// ================= CART =================

function Cart() {
  const { items, change, subtotal, clear } = useCart();

  const delivery = subtotal ? 35 : 0;
  const tax = Math.round(subtotal * 0.05);

  return (
    <main className="container page">
      <h1>Your cart</h1>

      {!items.length ? (
        <div className="empty">
          <div>🛍️</div>
          <h2>Your cart is empty</h2>
          <p>Add something delicious from a restaurant.</p>

          <Link className="primary" to="/">
            Explore restaurants
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="panel">
            <h2>Order items</h2>

            {items.map((item) => {
              const quantity = getItemQuantity(item);

              return (
                <div className="cart-row" key={item.id}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="cart-item-image"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "https://placehold.co/200x200/f5f5f5/555?text=Food";
                    }}
                  />

                  <div className="cart-item-info">
                    <b>{item.name}</b>

                    <span className="cart-restaurant-name">
                      {item.restaurantName || "Restaurant"}
                    </span>

                    <small>
                      {[item.restaurantArea, item.restaurantCity]
                        .filter(Boolean)
                        .join(", ")}
                    </small>

                    <small>₹{item.price} each</small>
                  </div>

                  <div className="quantity">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => change(item.id, -1)}
                    >
                      <Minus size={14} />
                    </button>

                    <span>{quantity}</span>

                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => change(item.id, 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <b className="cart-item-total">
                    ₹{item.price * quantity}
                  </b>
                </div>
              );
            })}

            <button
              type="button"
              className="text-button"
              onClick={clear}
            >
              Clear cart
            </button>
          </section>

          <section className="panel bill">
            <h2>Bill details</h2>

            <p>
              <span>Item total</span>
              <b>₹{subtotal}</b>
            </p>

            <p>
              <span>Delivery fee</span>
              <b>₹{delivery}</b>
            </p>

            <p>
              <span>Taxes and charges</span>
              <b>₹{tax}</b>
            </p>

            <hr />

            <h3>
              <span>To pay</span>
              <b>₹{subtotal + delivery + tax}</b>
            </h3>

            <Link className="primary full" to="/checkout">
              Proceed to checkout
            </Link>
          </section>
        </div>
      )}
    </main>
  );
}

// ================= CHECKOUT =================

function Checkout() {
  const { items, subtotal, refreshCart } = useCart();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const delivery = 30;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const totalQuantity = items.reduce(
    (sum, item) => sum + getItemQuantity(item),
    0
  );

  // The backend reads the authenticated user's complete cart and only accepts
  // one restaurant per order. Check the visible cart before sending the request.
  const restaurantIds = [...new Set(items.map((item) => String(item.restaurantId)))];
  const hasMultipleRestaurants = restaurantIds.length > 1;

  const place = async () => {
    if (!items.length) return;
    if (hasMultipleRestaurants) {
      setError("Please keep items from one restaurant in your cart before placing an order.");
      return;
    }

    setPlacing(true);
    setError("");

    try {
      // No amount or payment details are sent. The backend calculates the bill
      // from cart.cart_items and records CASH_ON_DELIVERY.
      const order = await orderService.placeOrder();
      await refreshCart();
      navigate("/orders", { replace: true, state: { justPlacedOrder: order } });
    } catch (err) {
      setError(err.message || "Unable to place your order. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  if (!items.length) {
    return (
      <main className="container page empty">
        <h2>No items to checkout</h2>
        <Link to="/">Browse restaurants</Link>
      </main>
    );
  }

  return (
    <main className="container page">
      <h1>Checkout</h1>
      <div className="cart-layout">
        <section className="panel">
          <h2>Payment method</h2>
          <div className="radio">
            <input type="radio" checked readOnly aria-label="Cash on Delivery" />
            <span><b>Cash on Delivery</b> — Pay when your order arrives</span>
          </div>
          <p className="muted">No UPI, credit card or debit card payment is required.</p>
          {hasMultipleRestaurants && (
            <p className="error-message">
              Your cart contains items from multiple restaurants. This backend supports one restaurant per order.
              Please remove items from other restaurants before placing the order.
            </p>
          )}
          {error && <p className="error-message" role="alert">{error}</p>}
        </section>

        <section className="panel bill">
          <h2>Order summary</h2>
          <p><span>Items</span><b>{totalQuantity}</b></p>
          <p><span>Item subtotal</span><b>₹{subtotal.toFixed(2)}</b></p>
          <p><span>Delivery fee (estimate)</span><b>₹{delivery.toFixed(2)}</b></p>
          <p><span>Taxes (estimate)</span><b>₹{tax.toFixed(2)}</b></p>
          <hr />
          <h3><span>Estimated total</span><b>₹{(subtotal + delivery + tax).toFixed(2)}</b></h3>
          <small>The final bill is calculated by the backend using its configured delivery fee and tax rate.</small>
          <button
            type="button"
            className="primary full"
            onClick={place}
            disabled={placing || hasMultipleRestaurants}
          >
            {placing ? "Placing order..." : "Place order – Cash on Delivery"}
          </button>
        </section>
      </div>
    </main>
  );
}

// ================= ORDERS =================

function formatOrderDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// The order API stores restaurantId, while the frontend restaurant data
// contains the city. Use the saved restaurant ID to recover its city.
function getOrderCity(order) {
  const restaurant = restaurants.find(
    (item) => String(item.id) === String(order.restaurantId)
  );

  if (restaurant?.city) return restaurant.city;

  // Fallback for IDs formatted as "CityName-1".
  const cityFromId = String(order.restaurantId || "").split("-")[0];
  return cityFromId
    ? cityFromId.charAt(0).toUpperCase() + cityFromId.slice(1)
    : "City unavailable";
}

function Orders() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await orderService.getOrders();
        if (active) setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || "Unable to load your orders.");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadOrders();
    return () => { active = false; };
  }, []);

  const justPlacedOrder = location.state?.justPlacedOrder;

  return (
    <main className="container page">
      <style>{`
        .order-accordion-card { margin-bottom: 14px; padding: 0; overflow: hidden; transition: box-shadow .2s ease, transform .2s ease; }
        .order-accordion-card:hover { box-shadow: 0 8px 24px rgba(0,0,0,.09); transform: translateY(-1px); }
        .order-summary-button { width: 100%; border: 0; background: transparent; color: inherit; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 16px; text-align: left; padding: 18px 20px; }
        .order-summary-button:hover { background: rgba(0,0,0,.025); }
        .order-summary-main { min-width: 0; }
        .order-summary-main h2 { margin: 3px 0 5px; font-size: 18px; }
        .order-summary-meta { display: flex; flex-wrap: wrap; gap: 6px 14px; color: #686868; font-size: 13px; }
        .order-summary-side { display: flex; align-items: center; gap: 14px; flex-shrink: 0; }
        .order-summary-total { font-weight: 700; white-space: nowrap; }
        .order-expand-icon { font-size: 20px; transition: transform .2s ease; }
        .order-expand-icon.open { transform: rotate(180deg); }
        .order-expanded-details { border-top: 1px solid #eee; padding: 16px 20px 20px; }
        .order-expanded-details .order-items-list { margin-top: 0; }
        @media (max-width: 600px) {
          .order-summary-button { padding: 15px; align-items: flex-start; }
          .order-summary-side { gap: 8px; flex-direction: column-reverse; align-items: flex-end; }
          .order-expanded-details { padding: 14px 15px 17px; }
          .order-summary-main h2 { font-size: 16px; }
        }
      `}</style>

      <h1>My orders</h1>
      <p className="muted">Select an order to view its items and complete bill.</p>

      {justPlacedOrder && (
        <div className="panel order-success" role="status">
          <h2>🎉 Order placed successfully!</h2>
          <p>Your Cash on Delivery order <b>{justPlacedOrder.orderNumber}</b> has been saved.</p>
        </div>
      )}
      {loading && <div className="panel"><p>Loading your orders...</p></div>}
      {error && <div className="panel error-message" role="alert">{error}</div>}
      {!loading && !error && orders.length === 0 && (
        <div className="empty">
          <div>🛍️</div>
          <h2>No orders yet</h2>
          <p>Your placed orders will appear here.</p>
          <Link className="primary" to="/">Explore restaurants</Link>
        </div>
      )}

      {!loading && !error && orders.map((order) => {
        const isExpanded = String(expandedOrderId) === String(order.id);
        return (
          <article className="panel order-card order-accordion-card" key={order.id}>
            <button
              type="button"
              className="order-summary-button"
              aria-expanded={isExpanded}
              aria-controls={`order-details-${order.id}`}
              onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
            >
              <div className="order-summary-main">
                <p className="eyebrow">{order.orderNumber}</p>
                <h2>{order.restaurantName}</h2>
                <div className="order-summary-meta">
                  <span>📍 {getOrderCity(order)}</span>
                  <span>{formatOrderDate(order.createdAt)}</span>
                </div>
              </div>
              <div className="order-summary-side">
                <div>
                  <span className="order-status-badge">{String(order.orderStatus || "PLACED").replaceAll("_", " ")}</span>
                  <div className="order-summary-total">₹{Number(order.totalAmount || 0).toFixed(2)}</div>
                </div>
                <span className={`order-expand-icon${isExpanded ? " open" : ""}`} aria-hidden="true">⌄</span>
              </div>
            </button>

            {isExpanded && (
              <div className="order-expanded-details" id={`order-details-${order.id}`}>
                <div className="order-card-header">
                  <div>
                    <h3>Order details</h3>
                    <small>📍 {getOrderCity(order)}</small>
                  </div>
                  <span className="order-status-badge">{String(order.orderStatus || "PLACED").replaceAll("_", " ")}</span>
                </div>

                <div className="order-items-list">
                  {(order.items || []).map((item) => (
                    <div className="order-item-row" key={item.id || item.foodItemId}>
                      <img
                        src={item.image || "https://placehold.co/120x120/f5f5f5/555?text=Food"}
                        alt={item.foodName}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "https://placehold.co/120x120/f5f5f5/555?text=Food";
                        }}
                      />
                      <div className="order-item-copy">
                        <b>{item.foodName}</b>
                        <small>₹{Number(item.price || 0).toFixed(2)} × {item.quantity}</small>
                      </div>
                      <b>₹{Number(item.itemTotal || 0).toFixed(2)}</b>
                    </div>
                  ))}
                </div>

                <div className="order-bill">
                  <h3>Bill details</h3>
                  <p><span>Item total</span><b>₹{Number(order.itemTotal || 0).toFixed(2)}</b></p>
                  <p><span>Delivery fee</span><b>₹{Number(order.deliveryFee || 0).toFixed(2)}</b></p>
                  <p><span>Taxes and charges</span><b>₹{Number(order.taxAmount || 0).toFixed(2)}</b></p>
                  <p className="order-grand-total"><span>Total amount</span><b>₹{Number(order.totalAmount || 0).toFixed(2)}</b></p>
                </div>

                <div className="order-payment-info">
                  <span>Payment: <b>Cash on Delivery</b></span>
                  <span>Payment status: <b>{String(order.paymentStatus || "PENDING").replaceAll("_", " ")}</b></span>
                </div>
                <small className="order-date-label">Placed on: {formatOrderDate(order.createdAt)}</small>
              </div>
            )}
          </article>
        );
      })}
    </main>
  );
}

// ================= PROFILE =================

function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      alert(error.message || "Logout failed");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <main className="container page">
      <h1>Your account</h1>

      <div className="panel profile">
        <UserRound size={42} />

        <h2>Welcome, {user?.name || "Foodie user"}!</h2>

        <div className="profile-details">
          <p>
            <b>Name:</b> {user?.name || "Not available"}
          </p>

          <p>
            <b>Email:</b> {user?.email || "Not available"}
          </p>

          <p>
            <b>Phone:</b> {user?.phone || "Not available"}
          </p>
        </div>

        <button
          type="button"
          className="primary"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </main>
  );
}

// ================= MAIN APP =================

export default function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <main className="container page">
        <p>Loading Foodie...</p>
      </main>
    );
  }

  return (
    <>
      <Header />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/restaurant/:id"
          element={<Restaurant />}
        />

        <Route path="/cart" element={<Cart />} />

        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <footer>
        © 2026 Foodie · Fresh food, delivered with care
      </footer>
    </>
  );
}