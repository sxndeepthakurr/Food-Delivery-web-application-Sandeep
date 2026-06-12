import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut, LayoutDashboard, User } from 'lucide-react';
import { API_BASE_URL } from '../config';

const Navbar = ({ cartCount, onCartClick, userRole, user }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/user/logout`, { method: 'POST' });
    } catch (err) {
      console.log('Error logging out:', err);
    }
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav className="glass" style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      borderBottom: '1px solid var(--glass-border)',
      padding: '1rem 0'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>
            FoodExpress
          </Link>
          <div style={{ display: 'flex', gap: '1.25rem' }}>
            <Link to="/" style={{ fontWeight: 600, color: 'var(--text-dark)', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = 'var(--primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--text-dark)'}>Home</Link>
            <Link to="/restaurants" style={{ fontWeight: 600, color: 'var(--text-dark)', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = 'var(--primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--text-dark)'}>Restaurants</Link>
          </div>
        </div>

        {token ? (
          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
            {userRole === 'admin' && (
              <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, color: 'var(--primary)', fontSize: '0.95rem' }}>
                <LayoutDashboard size={16} />
                <span>Admin</span>
              </Link>
            )}

            <Link to="/profile" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              fontWeight: 600, 
              color: 'var(--text-dark)', 
              backgroundColor: 'rgba(249, 115, 22, 0.08)', 
              padding: '0.4rem 0.9rem', 
              borderRadius: '50px', 
              border: '1px solid rgba(249, 115, 22, 0.15)', 
              transition: 'all 0.2s ease',
              textDecoration: 'none'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(249, 115, 22, 0.15)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(249, 115, 22, 0.08)'; }}>
              <User size={15} style={{ color: 'var(--primary)' }} />
              <span style={{ fontSize: '0.9rem' }}>Hi, {user ? user.name.split(' ')[0] : 'User'}</span>
            </Link>

            <Link to="/orders" style={{ fontWeight: 500, color: 'var(--text-dark)', transition: 'color 0.2s', fontSize: '0.95rem' }} onMouseEnter={(e) => e.target.style.color = 'var(--primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--text-dark)'}>
              My Orders
            </Link>

            <button className="btn btn-outline" onClick={onCartClick} style={{ padding: '0.4rem 0.9rem', display: 'flex', gap: '0.4rem', height: '36px', alignItems: 'center', fontSize: '0.9rem' }}>
              <ShoppingCart size={16} />
              <span>Cart ({cartCount})</span>
            </button>

            <button className="btn" onClick={handleLogout} style={{ 
              padding: '0.4rem 0.9rem', 
              display: 'flex', 
              gap: '0.4rem', 
              height: '36px', 
              alignItems: 'center', 
              fontSize: '0.9rem',
              backgroundColor: '#ef4444'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#dc2626'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#ef4444'}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Link to="/login" className="btn btn-outline" style={{ padding: '0.4rem 1rem', height: '36px', display: 'flex', alignItems: 'center', fontSize: '0.9rem' }}>Login</Link>
            <Link to="/signup" className="btn" style={{ padding: '0.4rem 1rem', height: '36px', display: 'flex', alignItems: 'center', fontSize: '0.9rem' }}>Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
