import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { Star, Clock, MapPin, ArrowLeft, Heart } from "lucide-react";
import FoodCard from "../components/foodCard";
import { API_BASE_URL } from "../config";

function RestaurantDetails({ addToCart, onViewDetail }) {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    async function fetchDetails() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/restaurant/${id}`);
        const result = await res.json();
        setData(result.data || null);
      } catch (err) {
        console.error("Error fetching restaurant details:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetails();
  }, [id]);

  // Initialize Small Map
  useEffect(() => {
    if (loading || !data || !window.L || !mapRef.current) return;

    const { coordinates, name } = data.restaurant;

    if (!mapInstanceRef.current) {
      const map = window.L.map(mapRef.current, {
        zoomControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false
      }).setView([coordinates.lat, coordinates.lng], 15);

      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

      // Custom icon
      const restIcon = window.L.divIcon({
        html: `<div style="background-color: #f97316; width: 28px; height: 28px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white;">
                 <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
               </div>`,
        className: 'custom-restaurant-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      window.L.marker([coordinates.lat, coordinates.lng], { icon: restIcon })
        .bindPopup(`<b>${name}</b>`)
        .addTo(map);

      mapInstanceRef.current = map;
    }
  }, [loading, data]);

  if (loading) {
    return <div style={{ textAlign: "center", padding: "5rem 0" }}>Loading Restaurant details...</div>;
  }

  if (!data) {
    return (
      <div className="container" style={{ textAlign: "center", padding: "5rem 0" }}>
        <h2>Restaurant Not Found</h2>
        <Link to="/restaurants" className="btn" style={{ marginTop: "1rem" }}>
          Back to Restaurants
        </Link>
      </div>
    );
  }

  const { restaurant, menu } = data;

  // Extract unique categories from this restaurant's menu
  const menuCategories = ["All", ...new Set(menu.map(item => item.category))];

  // Filter menu items
  const filteredMenu = selectedCategory === "All"
    ? menu
    : menu.filter(item => item.category === selectedCategory);

  return (
    <div className="container" style={{ padding: "2rem 1.5rem" }}>
      {/* Back button */}
      <Link to="/restaurants" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--text-light)", marginBottom: "1.5rem", fontWeight: 600 }}>
        <ArrowLeft size={18} />
        Back to Restaurants
      </Link>

      {/* Hero Header Card */}
      <div className="glass" style={{ 
        borderRadius: "var(--radius-lg)", 
        overflow: "hidden", 
        marginBottom: "3rem",
        border: "1px solid var(--glass-border)"
      }}>
        
        {/* Banner Image */}
        <div style={{ height: "250px", position: "relative" }}>
          <img 
            src={restaurant.image} 
            alt={restaurant.name} 
            style={{ width: "100%", height: "100%", objectFit: "cover" }} 
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)" }} />
          
          <div style={{ position: "absolute", bottom: "1.5rem", left: "1.5rem", color: "white" }}>
            <h1 style={{ margin: "0 0 0.5rem 0", color: "white", fontSize: "2.5rem" }}>{restaurant.name}</h1>
            <p style={{ margin: 0, opacity: 0.9, fontSize: "1.1rem" }}>{restaurant.cuisine.join(" • ")}</p>
          </div>
        </div>

        {/* Info Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr", mdGridTemplateColumns: "2fr 1fr", padding: "1.5rem", gap: "1.5rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            
            <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ backgroundColor: "#fef08a", color: "#854d0e", padding: "0.25rem 0.5rem", borderRadius: "8px", fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <Star size={16} fill="#854d0e" />
                  {restaurant.rating}
                </span>
                <span style={{ color: "var(--text-light)", fontSize: "0.875rem" }}>Customer Rating</span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-dark)", fontWeight: 500 }}>
                <Clock size={18} color="var(--primary)" />
                <span>{restaurant.deliveryTime} mins delivery time</span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-dark)", fontWeight: 500 }}>
                <MapPin size={18} color="var(--primary)" />
                <span>{restaurant.distance} km away</span>
              </div>
            </div>

            <p style={{ color: "var(--text-light)", margin: 0, display: "flex", alignItems: "flex-start", gap: "0.5rem" }}>
              <MapPin size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
              <span>{restaurant.address}</span>
            </p>

          </div>

          {/* Mini map */}
          <div style={{ height: "120px", borderRadius: "var(--radius-md)", overflow: "hidden", border: "1px solid #cbd5e1" }}>
            <div ref={mapRef} style={{ width: "100%", height: "100%" }} />
          </div>
        </div>

      </div>

      {/* Menu Header and Filter */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid var(--primary)", paddingBottom: "0.5rem", marginBottom: "2rem" }}>
        <h2 style={{ margin: 0 }}>Restaurant Menu</h2>
      </div>

      {/* Category Pills */}
      {menuCategories.length > 1 && (
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "2.5rem" }}>
          {menuCategories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              style={{
                padding: "0.5rem 1.5rem",
                borderRadius: "2rem",
                border: "none",
                cursor: "pointer",
                fontWeight: 600,
                transition: "all 0.2s",
                backgroundColor: selectedCategory === category ? "var(--primary)" : "#f1f5f9",
                color: selectedCategory === category ? "white" : "var(--text-dark)",
              }}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {/* Foods Grid */}
      {filteredMenu.length === 0 ? (
        <div className="glass" style={{ textAlign: "center", padding: "4rem 0", borderRadius: "var(--radius-lg)" }}>
          <p style={{ color: "var(--text-light)", margin: 0 }}>No menu items available in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredMenu.map(food => (
            <FoodCard
              key={food._id}
              food={food}
              addToCart={addToCart}
              onViewDetail={onViewDetail}
            />
          ))}
        </div>
      )}

    </div>
  );
}

export default RestaurantDetails;
