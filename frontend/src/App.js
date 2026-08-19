import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Orders from "./pages/Orders";
import AdminDashboard from "./pages/AdminDashboard";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Restaurants from "./pages/Restaurants";
import RestaurantDetails from "./pages/RestaurantDetails";
import Profile from "./pages/Profile";
import AIAssistant from "./components/AIAssistant";
import FoodDetailsModal from "./components/FoodDetailsModal";
import { API_BASE_URL } from "./config";

function App() {
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("cart");
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [activeDetailFood, setActiveDetailFood] = useState(null);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Safely parse initial info from token
  const getInitialUser = () => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        role: payload.role,
        name: payload.name || "User"
      };
    } catch {
      return null;
    }
  };

  const initialUser = getInitialUser();
  const userRole = user ? user.role : (initialUser ? initialUser.role : null);

  // Fetch full profile dynamically on load
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      return;
    }

    // Set initial fallback from token
    const decoded = getInitialUser();
    if (decoded) {
      setUser(decoded);
    }

    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data);
        } else if (response.status === 401) {
          // Token expired or invalid
          localStorage.removeItem("token");
          setUser(null);
        }
      } catch (err) {
        console.log("Error loading user profile on app load:", err);
      }
    };

    fetchProfile();

    // Listen to storage events to keep token in sync
    const handleStorageChange = () => {
      const currentToken = localStorage.getItem("token");
      if (!currentToken) {
        setUser(null);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Cart operations
  const addToCart = (food) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.food._id === food._id);
      if (existing) {
        return prevCart.map(item =>
          item.food._id === food._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { food, quantity: 1 }];
    });
  };

  const removeFromCart = (foodId) => {
    setCart(prevCart => prevCart.filter(item => item.food._id !== foodId));
  };

  const updateQuantity = (foodId, delta) => {
    setCart(prevCart => prevCart.map(item => {
      if (item.food._id === foodId) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const clearCart = () => setCart([]);

  const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem("token");
    return token ? children : <Navigate to="/login" replace />;
  };

  const AdminRoute = ({ children }) => {
    return userRole === "admin" ? children : <Navigate to="/" replace />;
  };

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Running Glassmorphism Background Blobs */}
      <div className="glass-bg-container">
        <div className="glass-blob glass-blob-1"></div>
        <div className="glass-blob glass-blob-2"></div>
        <div className="glass-blob glass-blob-3"></div>
        <div className="glass-blob glass-blob-4"></div>
      </div>
      <Navbar 
        cartCount={cartItemCount} 
        onCartClick={() => setIsCartOpen(!isCartOpen)}
        userRole={userRole}
        user={user}
      />
      
      <main style={{ flex: 1, padding: '2rem 0' }}>
        <Routes>
          <Route path="/" element={<Home cart={cart} addToCart={addToCart} isCartOpen={isCartOpen} setIsCartOpen={setIsCartOpen} removeFromCart={removeFromCart} updateQuantity={updateQuantity} clearCart={clearCart} onViewDetail={setActiveDetailFood} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/orders" element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          } />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/restaurant/:id" element={<RestaurantDetails addToCart={addToCart} onViewDetail={setActiveDetailFood} />} />
        </Routes>
      </main>

      <AIAssistant addToCart={addToCart} onViewDetail={setActiveDetailFood} />

      {activeDetailFood && (
        <FoodDetailsModal 
          food={activeDetailFood} 
          onClose={() => setActiveDetailFood(null)} 
          addToCart={addToCart} 
        />
      )}
    </div>
  );
}

export default App;
