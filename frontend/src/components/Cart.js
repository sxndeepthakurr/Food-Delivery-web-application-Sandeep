import { X, Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { API_BASE_URL } from '../config';

const Cart = ({ cart, isOpen, onClose, removeFromCart, updateQuantity, clearCart }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  
  const [isCheckout, setIsCheckout] = useState(false);
  const [address, setAddress] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');

  const totalAmount = cart.reduce((total, item) => total + item.food.price * item.quantity, 0);

  const placeOrder = async () => {
    if (!token) {
      alert("Please login to place an order");
      navigate('/login');
      return;
    }

    try {
      const orderItems = cart.map(item => ({
        food: item.food._id,
        quantity: item.quantity
      }));

      const response = await fetch(`${API_BASE_URL}/api/order/place`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          items: orderItems,
          totalAmount,
          deliveryDetails: {
            address,
            contactNumber,
            paymentMethod
          }
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        alert("Order Placed Successfully!");
        setIsCheckout(false);
        setAddress('');
        setContactNumber('');
        setPaymentMethod('CASH');
        clearCart();
        onClose();
        navigate('/orders');
      } else {
        alert(data.message || "Failed to place order.");
      }

    } catch (error) {
      console.log(error);
      alert("An error occurred");
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 60
        }} 
        onClick={onClose}
      />
      <div className="glass" style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        maxWidth: '400px',
        backgroundColor: 'var(--white)',
        zIndex: 70,
        padding: '2rem',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: 'var(--shadow-lg)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>{isCheckout ? "Checkout" : "Your Cart"}</h2>
          <button onClick={() => { setIsCheckout(false); onClose(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)' }}>
            <X size={24} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {isCheckout ? (
            <form onSubmit={(e) => { e.preventDefault(); placeOrder(); }} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-dark)' }}>
                  Delivery Address
                </label>
                <textarea 
                  className="input-field" 
                  value={address} 
                  onChange={e => setAddress(e.target.value)} 
                  required 
                  rows="3"
                  placeholder="Enter your full home address"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-dark)' }}>
                  Contact Number
                </label>
                <input 
                  type="tel"
                  className="input-field" 
                  value={contactNumber} 
                  onChange={e => setContactNumber(e.target.value)} 
                  required 
                  placeholder="e.g. +91 98765 43210"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-dark)' }}>
                  Payment Method
                </label>
                <select 
                  className="input-field" 
                  value={paymentMethod} 
                  onChange={e => setPaymentMethod(e.target.value)}
                  style={{ cursor: 'pointer' }}
                >
                  <option value="CASH">Cash on Delivery (COD)</option>
                  <option value="CARD">Simulate Credit/Debit Card</option>
                </select>
              </div>

              <div style={{ marginTop: '1.5rem', borderTop: '1px solid #f1f5f9', paddingTop: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.25rem', fontWeight: 600 }}>
                  <span>Total</span>
                  <span>₹{totalAmount}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={() => setIsCheckout(false)}
                  style={{ flex: 1, padding: '0.75rem' }}
                >
                  Back
                </button>
                <button 
                  type="submit" 
                  className="btn" 
                  style={{ flex: 1, padding: '0.75rem' }}
                >
                  Place Order
                </button>
              </div>
            </form>
          ) : (
            cart.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-light)', marginTop: '4rem' }}>
                <ShoppingCart size={48} style={{ margin: '0 auto', marginBottom: '1rem', opacity: 0.2 }} />
                <p>Your cart is empty</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.food._id} style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
                  <img 
                    src={item.food.image || 'https://via.placeholder.com/80'} 
                    alt={item.food.name} 
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} 
                  />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <h4 style={{ margin: 0 }}>{item.food.name}</h4>
                    <p style={{ color: 'var(--primary)', fontWeight: 600, margin: '0.25rem 0' }}>₹{item.food.price}</p>
                    
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-md)', padding: '0.25rem' }}>
                        <button onClick={() => updateQuantity(item.food._id, -1)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}>
                          <Minus size={14} />
                        </button>
                        <span style={{ fontSize: '0.875rem', fontWeight: 600, minWidth: '1.5rem', textAlign: 'center' }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.food._id, 1)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}>
                          <Plus size={14} />
                        </button>
                      </div>

                      <button onClick={() => removeFromCart(item.food._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'red' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )
          )}
        </div>

        {!isCheckout && cart.length > 0 && (
          <div style={{ marginTop: 'auto', paddingTop: '2rem', borderTop: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.25rem', fontWeight: 600 }}>
              <span>Total</span>
              <span>₹{totalAmount}</span>
            </div>
            <button className="btn" style={{ width: '100%' }} onClick={() => setIsCheckout(true)}>
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
};

// We missed importing ShoppingCart, let's fix it by importing it at the top.
// I will actually replace this file content right after this just to make sure. I can't in this same call.
// Ah, let's add it right here: import { ShoppingCart } from 'lucide-react';
export default Cart;
