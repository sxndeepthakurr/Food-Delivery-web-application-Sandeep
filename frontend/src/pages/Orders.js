import { useEffect, useState } from "react";
import { Package, Clock } from 'lucide-react';
import { API_BASE_URL } from "../config";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const getOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE_URL}/api/order`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      const data = await response.json();
      setOrders(data.data || []);

    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOrders();
  }, []);

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Package size={32} color="var(--primary)" />
        <h2 style={{ margin: 0, fontSize: '2rem' }}>My Orders</h2>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="glass" style={{ textAlign: 'center', padding: '4rem 2rem', borderRadius: 'var(--radius-lg)' }}>
          <Package size={48} style={{ color: 'var(--text-light)', marginBottom: '1rem', opacity: 0.5 }} />
          <h3>No orders found</h3>
          <p style={{ color: 'var(--text-light)' }}>Looks like you haven't placed any orders yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {orders.map((order) => (
            <div key={order._id} className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <div>
                  <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-dark)' }}>Order #{order._id.substring(order._id.length - 8)}</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-light)', fontSize: '0.875rem' }}>
                    <Clock size={14} />
                    <span>{new Date(order.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <span style={{
                    display: 'inline-block',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '1rem',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    backgroundColor: order.status === 'deliverd' ? '#dcfce7' : order.status === 'preparing' ? '#fef08a' : '#ffedd5',
                    color: order.status === 'deliverd' ? '#166534' : order.status === 'preparing' ? '#854d0e' : '#9a3412',
                    textTransform: 'capitalize'
                  }}>
                    {order.status}
                  </span>
                  {order.deliveryDetails?.paymentMethod === 'RAZORPAY' && (
                    <span style={{
                      display: 'inline-block',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '1rem',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      backgroundColor: order.paymentStatus === 'paid' ? '#dcfce7' : order.paymentStatus === 'failed' ? '#fee2e2' : '#ffedd5',
                      color: order.paymentStatus === 'paid' ? '#166534' : order.paymentStatus === 'failed' ? '#991b1b' : '#9a3412',
                      textTransform: 'capitalize'
                    }}>
                      {order.paymentStatus || 'pending'}
                    </span>
                  )}
                </div>
              </div>

              {/* Visual Progress Tracker */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '2rem 0 1.5rem 0', position: 'relative', padding: '0 1rem' }}>
                {/* Progress background line */}
                <div style={{ position: 'absolute', top: '15px', left: '2rem', right: '2rem', height: '4px', backgroundColor: '#e2e8f0', zIndex: 1 }} />
                
                {/* Active progress fill line */}
                <div style={{ 
                  position: 'absolute', 
                  top: '15px', 
                  left: '2rem', 
                  width: order.status === 'pending' ? '0%' : order.status === 'preparing' ? '50%' : '100%', 
                  height: '4px', 
                  backgroundColor: 'var(--primary)', 
                  transition: 'width 0.5s ease',
                  zIndex: 1 
                }} />

                {/* Steps */}
                {[
                  { key: 'pending', label: 'Placed' },
                  { key: 'preparing', label: 'Preparing' },
                  { key: 'deliverd', label: 'Delivered' }
                ].map((step, idx) => {
                  const isCompleted = 
                    (order.status === 'pending' && idx === 0) ||
                    (order.status === 'preparing' && idx <= 1) ||
                    (order.status === 'deliverd' && idx <= 2);
                  
                  return (
                    <div key={step.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, position: 'relative' }}>
                      <div style={{ 
                        width: '32px', 
                        height: '32px', 
                        borderRadius: '50%', 
                        backgroundColor: isCompleted ? 'var(--primary)' : 'white', 
                        border: `3px solid ${isCompleted ? 'var(--primary)' : '#cbd5e1'}`,
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        color: isCompleted ? 'white' : '#64748b',
                        fontWeight: 'bold',
                        fontSize: '0.875rem',
                        transition: 'all 0.3s ease'
                      }}>
                        {isCompleted ? '✓' : idx + 1}
                      </div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '0.5rem', color: isCompleted ? 'var(--text-dark)' : 'var(--text-light)' }}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
                {order.items.map((item) => (
                  <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-dark)' }}>
                      <span style={{ fontWeight: 600, marginRight: '0.5rem' }}>{item.quantity}x</span>
                      {item.food ? item.food.name : <span style={{ fontStyle: 'italic', color: 'var(--text-light)' }}>Unavailable/Deleted Item</span>}
                    </span>
                  </div>
                ))}
              </div>

              {/* Delivery Details Block */}
              {order.deliveryDetails && (order.deliveryDetails.address || order.deliveryDetails.contactNumber) && (
                <div style={{ 
                  backgroundColor: '#f8fafc', 
                  padding: '1rem', 
                  borderRadius: 'var(--radius-md)', 
                  fontSize: '0.875rem', 
                  color: 'var(--text-light)', 
                  marginBottom: '1rem',
                  borderLeft: '4px solid var(--primary)',
                  textAlign: 'left'
                }}>
                  <p style={{ margin: '0 0 0.5rem 0', fontWeight: 700, color: 'var(--text-dark)', fontSize: '0.9rem' }}>Delivery Information</p>
                  {order.deliveryDetails.address && <p style={{ margin: '0 0 0.25rem 0' }}><b>Address:</b> {order.deliveryDetails.address}</p>}
                  {order.deliveryDetails.contactNumber && <p style={{ margin: '0 0 0.25rem 0' }}><b>Contact:</b> {order.deliveryDetails.contactNumber}</p>}
                  {order.deliveryDetails.paymentMethod && (
                    <p style={{ margin: 0 }}>
                      <b>Payment Mode:</b>{" "}
                      {order.deliveryDetails.paymentMethod === 'CARD'
                        ? 'Simulated Credit Card'
                        : order.deliveryDetails.paymentMethod === 'RAZORPAY'
                        ? `Razorpay Online Payment (${order.paymentStatus || 'pending'})`
                        : 'Cash on Delivery (COD)'}
                    </p>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '1rem', marginTop: '1rem' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-light)' }}>Total Amount</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>₹{order.totalAmount}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
