function FoodCard({ food, addToCart, onViewDetail }) {
  return (
    <div className="glass" style={{
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      cursor: onViewDetail ? 'pointer' : 'default'
    }} 
    onClick={() => onViewDetail && onViewDetail(food)}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-4px)';
      e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
    }} onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'none';
      e.currentTarget.style.boxShadow = 'none';
    }}>
      <div style={{ height: '200px', backgroundColor: '#f1f5f9', overflow: 'hidden' }}>
        <img 
          src={food.image || "https://via.placeholder.com/300x200"} 
          alt={food.name} 
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
      <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-dark)' }}>{food.name}</h3>
          <span style={{ backgroundColor: '#fff7ed', color: 'var(--primary)', padding: '0.25rem 0.5rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600 }}>
            {food.category}
          </span>
        </div>
        
        <p style={{ color: 'var(--text-light)', fontSize: '0.875rem', marginBottom: '1.5rem', flex: 1 }}>
          {food.description || "A delicious meal crafted with the finest ingredients and lots of love."}
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
          <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-dark)' }}>
            ₹{food.price}
          </p>
          <button className="btn" onClick={(e) => { e.stopPropagation(); addToCart(food); }}>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

export default FoodCard;
