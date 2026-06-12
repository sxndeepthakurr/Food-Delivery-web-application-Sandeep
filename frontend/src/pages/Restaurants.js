import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { MapPin, Search, Star, Clock, Navigation, SlidersHorizontal } from "lucide-react";
import { API_BASE_URL } from "../config";

// Haversine formula to calculate distance in km
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c;
  return parseFloat(d.toFixed(1));
}

function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [maxDistance, setMaxDistance] = useState(10); // default max distance 10km
  const [sortBy, setSortBy] = useState("proximity"); // proximity, rating, speed
  const [selectedCuisine, setSelectedCuisine] = useState("All");

  // User simulated location (Delhi Connaught Place as default center)
  const [userLocation, setUserLocation] = useState({ lat: 28.6304, lng: 77.2177 });
  const [userAddress, setUserAddress] = useState("Connaught Place, New Delhi");

  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);
  const userMarkerRef = useRef(null);

  // Fetch restaurants
  useEffect(() => {
    async function fetchRestaurants() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/restaurant`);
        const data = await res.json();
        setRestaurants(data.data || []);
      } catch (err) {
        console.error("Error fetching restaurants:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchRestaurants();
  }, []);

  // Recalculate distances for all restaurants based on current userLocation
  const restaurantsWithDistance = restaurants.map(r => {
    const dist = calculateDistance(
      userLocation.lat,
      userLocation.lng,
      r.coordinates.lat,
      r.coordinates.lng
    );
    // delivery fee is ₹30 base + ₹10 per km after 1.5km
    const deliveryFee = dist <= 1.5 ? 20 : Math.round(20 + (dist - 1.5) * 10);
    return { ...r, calculatedDistance: dist, deliveryFee };
  });

  // Extract unique cuisines for filtering
  const cuisines = ["All", ...new Set(restaurants.flatMap(r => r.cuisine))];

  // Filter restaurants
  const filteredRestaurants = restaurantsWithDistance.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase()) || 
                          r.cuisine.some(c => c.toLowerCase().includes(search.toLowerCase()));
    const matchesCuisine = selectedCuisine === "All" || r.cuisine.includes(selectedCuisine);
    const matchesDistance = r.calculatedDistance <= maxDistance;
    return matchesSearch && matchesCuisine && matchesDistance;
  });

  // Sort restaurants
  const sortedRestaurants = [...filteredRestaurants].sort((a, b) => {
    if (sortBy === "proximity") return a.calculatedDistance - b.calculatedDistance;
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "speed") return a.deliveryTime - b.deliveryTime;
    return 0;
  });

  // Initialize Map
  useEffect(() => {
    if (loading || !window.L || !mapRef.current) return;

    // Create map instance if not created
    if (!mapInstanceRef.current) {
      const map = window.L.map(mapRef.current).setView([userLocation.lat, userLocation.lng], 13);
      
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      mapInstanceRef.current = map;
      markersGroupRef.current = window.L.layerGroup().addTo(map);
    } else {
      // If map exists, update center view if user location updates
      mapInstanceRef.current.setView([userLocation.lat, userLocation.lng]);
    }

    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;

    // Clear previous markers
    markersGroup.clearLayers();

    // Custom Icons using divIcon to avoid asset resolution bugs
    const userIcon = window.L.divIcon({
      html: `<div style="background-color: #3b82f6; width: 18px; height: 18px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(59, 130, 246, 0.6); position: relative;">
               <div style="position: absolute; top: -35px; left: -50px; width: 118px; text-align: center; background: #1e293b; color: white; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
                 Drag me to move!
               </div>
             </div>`,
      className: 'custom-user-marker',
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });

    // Add draggable user marker
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }

    const userMarker = window.L.marker([userLocation.lat, userLocation.lng], {
      icon: userIcon,
      draggable: true
    }).addTo(map);

    userMarker.on('dragend', (event) => {
      const marker = event.target;
      const position = marker.getLatLng();
      setUserLocation({ lat: position.lat, lng: position.lng });
      setUserAddress(`Simulated Location (${position.lat.toFixed(4)}, ${position.lng.toFixed(4)})`);
    });

    userMarkerRef.current = userMarker;

    // Add markers for filtered restaurants
    sortedRestaurants.forEach(r => {
      const restIcon = window.L.divIcon({
        html: `<div style="background-color: #f97316; width: 32px; height: 32px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 6px rgba(249, 115, 22, 0.4); display: flex; align-items: center; justify-content: center; color: white;">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
               </div>`,
        className: 'custom-restaurant-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const popupContent = `
        <div style="font-family: 'Outfit', sans-serif; padding: 4px; min-width: 150px;">
          <h4 style="margin: 0 0 4px 0; color: #0f172a; font-size: 14px;">${r.name}</h4>
          <p style="margin: 0 0 8px 0; color: #64748b; font-size: 12px;">${r.cuisine.join(', ')}</p>
          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11px; margin-bottom: 8px;">
            <span style="color: #eab308; font-weight: bold;">★ ${r.rating}</span>
            <span style="color: #64748b;">${r.calculatedDistance} km away</span>
          </div>
          <a href="/restaurant/${r._id}" style="display: block; text-align: center; background-color: #f97316; color: white; padding: 4px 8px; border-radius: 4px; text-decoration: none; font-size: 11px; font-weight: 600;">
            View Menu
          </a>
        </div>
      `;

      window.L.marker([r.coordinates.lat, r.coordinates.lng], { icon: restIcon })
        .bindPopup(popupContent)
        .addTo(markersGroup);
    });

  }, [loading, sortedRestaurants, userLocation.lat, userLocation.lng]);

  const handleGeolocate = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setUserLocation({ lat, lng });
          setUserAddress("Your Current Geolocation");
        },
        (error) => {
          alert("Geolocation failed: " + error.message + ". Keeping simulated location.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem' }}>
      
      {/* Header section */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', color: 'var(--text-dark)', marginBottom: '0.5rem' }}>Nearby Restaurants</h1>
          <p style={{ color: 'var(--text-light)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <MapPin size={18} color="var(--primary)" />
            Delivering to: <span style={{ fontWeight: 600, color: 'var(--text-dark)' }}>{userAddress}</span>
          </p>
        </div>

        <button onClick={handleGeolocate} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem' }}>
          <Navigation size={18} />
          Use Current Location
        </button>
      </div>

      {/* Main Interactive Map and Search controls */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', lgGridTemplateColumns: '1fr 1.2fr', gap: '2rem', marginBottom: '3rem' }}>
        
        {/* Map Container */}
        <div className="glass" style={{ 
          borderRadius: 'var(--radius-lg)', 
          overflow: 'hidden', 
          height: '400px', 
          border: '1px solid var(--glass-border)',
          zIndex: 10
        }}>
          <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
        </div>

        {/* Filters and List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Search and Filters box */}
          <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', mdGridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
              
              <div style={{ position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
                <input
                  type="text"
                  placeholder="Search restaurants or cuisines..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: '2.8rem' }}
                />
              </div>

              <div>
                <select 
                  className="input-field"
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ cursor: 'pointer' }}
                >
                  <option value="proximity">Sort by: Proximity</option>
                  <option value="rating">Sort by: High Rating</option>
                  <option value="speed">Sort by: Delivery Speed</option>
                </select>
              </div>

            </div>

            {/* Slider and Cuisine selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: '0.875rem' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-dark)' }}>Maximum Distance</span>
                  <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{maxDistance} km</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="20" 
                  value={maxDistance} 
                  onChange={(e) => setMaxDistance(parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }} 
                />
              </div>

              {/* Cuisine pills */}
              <div>
                <span style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Cuisine Types</span>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {cuisines.map(c => (
                    <button
                      key={c}
                      onClick={() => setSelectedCuisine(c)}
                      style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '1rem',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: selectedCuisine === c ? 'var(--primary)' : '#e2e8f0',
                        color: selectedCuisine === c ? 'white' : 'var(--text-dark)',
                        transition: 'all 0.2s'
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Restaurant List Section */}
      <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem', color: 'var(--text-dark)' }}>
        Available Restaurants ({sortedRestaurants.length})
      </h2>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem 0' }}>Loading restaurants...</div>
      ) : sortedRestaurants.length === 0 ? (
        <div className="glass" style={{ textAlign: 'center', padding: '3rem', borderRadius: 'var(--radius-lg)' }}>
          <p style={{ color: 'var(--text-light)', margin: 0 }}>No restaurants found within {maxDistance}km matching your criteria.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
          {sortedRestaurants.map(r => (
            <div key={r._id} className="glass" style={{ 
              borderRadius: 'var(--radius-lg)', 
              overflow: 'hidden', 
              display: 'flex', 
              flexDirection: 'column',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = 'none';
            }}>
              
              <div style={{ height: '180px', position: 'relative' }}>
                <img src={r.image} alt={r.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ 
                  position: 'absolute', 
                  top: '0.75rem', 
                  right: '0.75rem', 
                  backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                  padding: '0.25rem 0.5rem', 
                  borderRadius: '0.5rem', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.25rem',
                  fontWeight: 700,
                  fontSize: '0.875rem'
                }}>
                  <Star size={14} fill="#eab308" color="#eab308" />
                  <span style={{ color: '#0f172a' }}>{r.rating}</span>
                </div>
              </div>

              <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{r.name}</h3>
                
                <p style={{ color: 'var(--text-light)', fontSize: '0.875rem', margin: '0 0 1rem 0' }}>
                  {r.cuisine.join(" • ")}
                </p>

                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  borderTop: '1px solid #f1f5f9', 
                  paddingTop: '0.75rem', 
                  marginBottom: '1.25rem', 
                  fontSize: '0.875rem',
                  color: 'var(--text-light)' 
                }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={16} color="var(--primary)" />
                    {r.deliveryTime} mins
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600, color: 'var(--text-dark)' }}>
                    {r.calculatedDistance} km away
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-light)' }}>Delivery Fee</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-dark)' }}>₹{r.deliveryFee}</span>
                  </div>

                  <Link to={`/restaurant/${r._id}`} className="btn">
                    View Menu
                  </Link>
                </div>

              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default Restaurants;
