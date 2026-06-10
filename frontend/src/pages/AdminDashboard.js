import { useEffect, useState } from "react";
import { Plus, Trash2, Package, LayoutDashboard, CheckCircle, Store, Phone, MapPin } from 'lucide-react';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("inventory"); // "inventory", "orders", or "restaurants"
  
  // Inventory state
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [isAdding, setIsAdding] = useState(false);
  const [newFood, setNewFood] = useState({
    name: "", price: "", category: "", image: "", description: "", restaurant: ""
  });

  // Restaurants state
  const [restaurants, setRestaurants] = useState([]);
  const [restaurantsLoading, setRestaurantsLoading] = useState(true);
  const [isAddingRestaurant, setIsAddingRestaurant] = useState(false);
  const [newRestaurant, setNewRestaurant] = useState({
    name: "", image: "", cuisine: "", deliveryTime: "", distance: "", address: "", lat: "", lng: ""
  });

  // Orders state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Focus effect based on tab
  useEffect(() => {
    if (activeTab === "inventory") {
      getFood();
      getRestaurantsList();
    } else if (activeTab === "orders") {
      getOrders();
    } else if (activeTab === "restaurants") {
      getRestaurantsList();
    }
  }, [activeTab]);

  const getFood = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:7000/api/food");
      const data = await response.json();
      setFoods(data.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const getRestaurantsList = async () => {
    try {
      setRestaurantsLoading(true);
      const response = await fetch("http://localhost:7000/api/restaurant");
      const data = await response.json();
      setRestaurants(data.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setRestaurantsLoading(false);
    }
  };

  const getOrders = async () => {
    try {
      setOrdersLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:7000/api/order/all", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      setOrders(data.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:7000/api/order/update-status/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (response.ok) {
        // Refresh orders 
        getOrders();
      } else {
        alert("Failed to update order status");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this food item?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:7000/api/food/delete/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (response.ok) {
        alert("Food deleted successfully");
        getFood(); // Refresh
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete");
      }
    } catch (error) {
      console.log(error);
      alert("Error deleting food");
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const submitData = {
        ...newFood,
        price: Number(newFood.price),
        isAvailable: true
      };

      const response = await fetch("http://localhost:7000/api/food/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(submitData)
      });
      
      const data = await response.json();

      if (response.ok) {
        alert("Food added successfully");
        setIsAdding(false);
        setNewFood({ name: "", price: "", category: "", image: "", description: "", restaurant: "" });
        getFood(); // Refresh
      } else {
        alert(data.message || "Failed to add food");
      }
    } catch (error) {
      console.log(error);
      alert("Error adding food");
    }
  };

  const handleAddRestaurantSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const submitData = {
        name: newRestaurant.name,
        image: newRestaurant.image,
        cuisine: newRestaurant.cuisine,
        deliveryTime: Number(newRestaurant.deliveryTime),
        distance: Number(newRestaurant.distance),
        address: newRestaurant.address,
        coordinates: {
          lat: Number(newRestaurant.lat) || 28.6139,
          lng: Number(newRestaurant.lng) || 77.2090
        }
      };

      const response = await fetch("http://localhost:7000/api/restaurant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(submitData)
      });

      const data = await response.json();

      if (response.ok) {
        alert("Restaurant added successfully");
        setIsAddingRestaurant(false);
        setNewRestaurant({ name: "", image: "", cuisine: "", deliveryTime: "", distance: "", address: "", lat: "", lng: "" });
        getRestaurantsList();
      } else {
        alert(data.message || "Failed to add restaurant");
      }
    } catch (error) {
      console.log(error);
      alert("Error adding restaurant");
    }
  };

  const handleDeleteRestaurant = async (id) => {
    if (!window.confirm("Are you sure you want to delete this restaurant? All menu items linked to this restaurant will be dissociated.")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:7000/api/restaurant/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (response.ok) {
        alert("Restaurant deleted successfully");
        getRestaurantsList();
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete restaurant");
      }
    } catch (error) {
      console.log(error);
      alert("Error deleting restaurant");
    }
  };

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      
      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem', flexWrap: 'wrap' }}>
        <button 
          onClick={() => setActiveTab('inventory')}
          style={{ 
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            fontSize: '1.25rem', fontWeight: 600,
            color: activeTab === 'inventory' ? 'var(--primary)' : 'var(--text-light)',
            borderBottom: activeTab === 'inventory' ? '2px solid var(--primary)' : '2px solid transparent',
            paddingBottom: '0.5rem', marginBottom: '-1rem'
          }}>
          <LayoutDashboard size={24} />
          Inventory Management
        </button>
        <button 
          onClick={() => setActiveTab('orders')}
          style={{ 
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            fontSize: '1.25rem', fontWeight: 600,
            color: activeTab === 'orders' ? 'var(--primary)' : 'var(--text-light)',
            borderBottom: activeTab === 'orders' ? '2px solid var(--primary)' : '2px solid transparent',
            paddingBottom: '0.5rem', marginBottom: '-1rem'
          }}>
          <Package size={24} />
          Incoming Orders
        </button>
        <button 
          onClick={() => setActiveTab('restaurants')}
          style={{ 
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            fontSize: '1.25rem', fontWeight: 600,
            color: activeTab === 'restaurants' ? 'var(--primary)' : 'var(--text-light)',
            borderBottom: activeTab === 'restaurants' ? '2px solid var(--primary)' : '2px solid transparent',
            paddingBottom: '0.5rem', marginBottom: '-1rem'
          }}>
          <Store size={24} />
          Restaurants
        </button>
      </div>

      {activeTab === 'inventory' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <p style={{ color: 'var(--text-light)', margin: 0 }}>Add and manage items on your active menu.</p>
            </div>
            
            <button className="btn" onClick={() => setIsAdding(!isAdding)}>
              <Plus size={20} />
              {isAdding ? "Cancel" : "Add New Food"}
            </button>
          </div>

          {isAdding && (
            <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', marginBottom: '2rem' }}>
              <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>Add New Dish</h3>
              <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="grid sm:grid-cols-2">
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Name</label>
                    <input className="input-field" type="text" value={newFood.name} onChange={e => setNewFood({...newFood, name: e.target.value})} required placeholder="e.g. Pasta Bolognese" />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Price (₹)</label>
                    <input className="input-field" type="number" value={newFood.price} onChange={e => setNewFood({...newFood, price: e.target.value})} required placeholder="250" />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2">
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Category</label>
                    <input className="input-field" type="text" value={newFood.category} onChange={e => setNewFood({...newFood, category: e.target.value})} required placeholder="e.g. Italian" />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Image URL</label>
                    <input className="input-field" type="text" value={newFood.image} onChange={e => setNewFood({...newFood, image: e.target.value})} required placeholder="/images/pizza.png or http://..." />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Description</label>
                  <textarea className="input-field" value={newFood.description} onChange={e => setNewFood({...newFood, description: e.target.value})} rows="3" placeholder="A rich, meaty tomato sauce..."></textarea>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Assign to Restaurant</label>
                  <select 
                    className="input-field" 
                    value={newFood.restaurant} 
                    onChange={e => setNewFood({...newFood, restaurant: e.target.value})}
                    required
                    style={{ cursor: 'pointer' }}
                  >
                    <option value="">-- Select Restaurant --</option>
                    {restaurants.map(r => (
                      <option key={r._id} value={r._id}>{r.name}</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn">Publish Food</button>
                </div>
              </form>
            </div>
          )}

          <div className="glass" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            {loading ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>Loading inventory...</div>
            ) : foods.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>No active inventory found.</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <tr>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-light)' }}>Image</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-light)' }}>Dish Info</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-light)' }}>Category</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-light)' }}>Price</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-light)', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {foods.map((food) => (
                    <tr key={food._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '1rem' }}>
                        <img src={food.image} alt={food.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-dark)' }}>{food.name}</p>
                        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: 'var(--text-light)', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{food.description}</p>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ backgroundColor: '#f1f5f9', padding: '0.25rem 0.5rem', borderRadius: '1rem', fontSize: '0.875rem', fontWeight: 500 }}>
                          {food.category}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-dark)' }}>
                        ₹{food.price}
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <button onClick={() => handleDelete(food._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '0.5rem' }} title="Delete">
                          <Trash2 size={20} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {activeTab === 'orders' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {ordersLoading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>Loading incoming orders from database...</div>
          ) : orders.length === 0 ? (
            <div className="glass" style={{ padding: '4rem', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
              <CheckCircle size={48} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
              <h3 style={{ margin: 0, color: 'var(--text-dark)' }}>All Caught Up!</h3>
              <p style={{ color: 'var(--text-light)', marginTop: '0.5rem' }}>No orders have been placed yet.</p>
            </div>
          ) : (
            orders.map(order => (
              <div key={order._id} className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', borderLeft: `6px solid ${order.status === 'pending' ? '#f59e0b' : order.status === 'preparing' ? '#3b82f6' : '#10b981'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <h4 style={{ margin: '0 0 0.25rem 0' }}>Order #{order._id.substring(18)}</h4>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-light)' }}>
                      Customer: <span style={{ color: 'var(--text-dark)', fontWeight: 500 }}>{order.user?.name || "Unknown"}</span> ({order.user?.email || "N/A"})
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>₹{order.totalAmount}</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: 'var(--text-light)' }}>
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                  {order.items.map(item => (
                    <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-dark)' }}>
                        <span style={{ fontWeight: 600, marginRight: '0.5rem' }}>{item.quantity}x</span>
                        {item.food ? item.food.name : "Unavailable/Deleted Item"}
                      </span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', marginTop: '1rem' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-dark)' }}>Update Status:</span>
                  <button 
                    onClick={() => handleUpdateOrderStatus(order._id, 'pending')}
                    className="btn btn-outline" 
                    style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem', background: order.status === 'pending' ? '#fef3c7' : 'transparent', color: order.status === 'pending' ? '#b45309' : 'inherit', border: order.status === 'pending' ? '1px solid #fcd34d' : '1px solid #cbd5e1' }}>
                    Pending
                  </button>
                  <button 
                    onClick={() => handleUpdateOrderStatus(order._id, 'preparing')}
                    className="btn btn-outline" 
                    style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem', background: order.status === 'preparing' ? '#dbeafe' : 'transparent', color: order.status === 'preparing' ? '#1d4ed8' : 'inherit', border: order.status === 'preparing' ? '1px solid #93c5fd' : '1px solid #cbd5e1' }}>
                    Preparing
                  </button>
                  <button 
                    onClick={() => handleUpdateOrderStatus(order._id, 'deliverd')}
                    className="btn" 
                    style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem', background: order.status === 'deliverd' ? '#dcfce7' : 'transparent', color: order.status === 'deliverd' ? '#15803d' : '#888', border: order.status === 'deliverd' ? '1px solid #86efac' : '1px solid transparent' }}>
                    Delivered
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'restaurants' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <p style={{ color: 'var(--text-light)', margin: 0 }}>Add and manage registered restaurants.</p>
            </div>
            
            <button className="btn" onClick={() => setIsAddingRestaurant(!isAddingRestaurant)}>
              <Plus size={20} />
              {isAddingRestaurant ? "Cancel" : "Add New Restaurant"}
            </button>
          </div>

          {isAddingRestaurant && (
            <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', marginBottom: '2rem' }}>
              <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>Register New Restaurant</h3>
              <form onSubmit={handleAddRestaurantSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="grid sm:grid-cols-2">
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Restaurant Name</label>
                    <input className="input-field" type="text" value={newRestaurant.name} onChange={e => setNewRestaurant({...newRestaurant, name: e.target.value})} required placeholder="e.g. Sushi House" />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Image URL</label>
                    <input className="input-field" type="text" value={newRestaurant.image} onChange={e => setNewRestaurant({...newRestaurant, image: e.target.value})} required placeholder="e.g. https://images.unsplash.com/..." />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3">
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Cuisines (Comma-separated)</label>
                    <input className="input-field" type="text" value={newRestaurant.cuisine} onChange={e => setNewRestaurant({...newRestaurant, cuisine: e.target.value})} required placeholder="Japanese, Sushi, Seafood" />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Avg Delivery Time (mins)</label>
                    <input className="input-field" type="number" value={newRestaurant.deliveryTime} onChange={e => setNewRestaurant({...newRestaurant, deliveryTime: e.target.value})} required placeholder="e.g. 30" />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Base Distance (km)</label>
                    <input className="input-field" type="number" step="0.1" value={newRestaurant.distance} onChange={e => setNewRestaurant({...newRestaurant, distance: e.target.value})} required placeholder="e.g. 2.5" />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Full Address</label>
                  <input className="input-field" type="text" value={newRestaurant.address} onChange={e => setNewRestaurant({...newRestaurant, address: e.target.value})} required placeholder="e.g. 12 Main St, Sector 5, New Delhi" />
                </div>

                <div className="grid sm:grid-cols-2">
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Latitude Coordinate (lat)</label>
                    <input className="input-field" type="number" step="0.000001" value={newRestaurant.lat} onChange={e => setNewRestaurant({...newRestaurant, lat: e.target.value})} required placeholder="e.g. 28.6139" />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Longitude Coordinate (lng)</label>
                    <input className="input-field" type="number" step="0.000001" value={newRestaurant.lng} onChange={e => setNewRestaurant({...newRestaurant, lng: e.target.value})} required placeholder="e.g. 77.2090" />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button type="submit" className="btn">Register Restaurant</button>
                </div>
              </form>
            </div>
          )}

          <div className="glass" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            {restaurantsLoading ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>Loading restaurants...</div>
            ) : restaurants.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>No registered restaurants found.</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <tr>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-light)' }}>Image</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-light)' }}>Restaurant Name</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-light)' }}>Cuisines</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-light)' }}>Address / Coordinates</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-light)', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {restaurants.map((r) => (
                    <tr key={r._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '1rem' }}>
                        <img src={r.image} alt={r.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-dark)' }}>{r.name}</p>
                        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: 'var(--text-light)' }}>⭐ {r.rating} • ⏰ {r.deliveryTime} mins</p>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                          {r.cuisine.map(c => (
                            <span key={c} style={{ backgroundColor: '#e2e8f0', padding: '0.15rem 0.4rem', borderRadius: '0.5rem', fontSize: '0.75rem', fontWeight: 600 }}>
                              {c}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td style={{ padding: '1rem', fontSize: '0.875rem', color: 'var(--text-light)' }}>
                        <p style={{ margin: 0, fontWeight: 500, color: 'var(--text-dark)' }}>{r.address}</p>
                        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem' }}>📍 {r.coordinates?.lat?.toFixed(4)}, {r.coordinates?.lng?.toFixed(4)}</p>
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <button onClick={() => handleDeleteRestaurant(r._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '0.5rem' }} title="Delete">
                          <Trash2 size={20} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

    </div>
  );
}

export default AdminDashboard;
