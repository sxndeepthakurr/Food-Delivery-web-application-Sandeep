import { useEffect, useState } from "react";
import FoodCard from "../components/foodCard";
import Cart from "../components/Cart";
import { API_BASE_URL } from "../config";

function Home({ cart, addToCart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, clearCart, onViewDetail }) {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    getFood();
  }, []);

  async function getFood() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/food`);
      const data = await response.json();
      setFoods(data.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  // Extract unique categories from food items
  const categories = ["All", ...new Set(foods.map((food) => food.category))];

  // Filter foods
  const filteredFoods = selectedCategory === "All" 
    ? foods 
    : foods.filter(food => food.category === selectedCategory);

  return (
    <div className="container">
      <div style={{ padding: '3rem 0', textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '3rem', color: 'var(--primary)', marginBottom: '1rem' }}>
          Delicious Food, <br /> Delivered to You
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-light)', maxWidth: '600px', margin: '0 auto' }}>
          Choose from our diverse menu featuring a delectable array of dishes. Our chefs use only the finest ingredients.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '2px solid var(--primary)', paddingBottom: '0.5rem' }}>
        <h2 style={{ margin: 0 }}>Top Dishes Near You</h2>
      </div>

      {/* Category Filters */}
      {!loading && foods.length > 0 && (
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem', justifyContent: 'center' }}>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              style={{
                padding: '0.5rem 1.5rem',
                borderRadius: '2rem',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                transition: 'all 0.2s',
                backgroundColor: selectedCategory === category ? 'var(--primary)' : 'var(--bg-color)',
                color: selectedCategory === category ? 'white' : 'var(--text-dark)',
                boxShadow: selectedCategory === category ? '0 4px 6px -1px rgba(239, 68, 68, 0.4)' : 'none'
              }}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>Loading...</div>
      ) : filteredFoods.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-light)' }}>No food available in this category.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredFoods.map((food) => (
            <FoodCard
              key={food._id}
              food={food}
              addToCart={addToCart}
              onViewDetail={onViewDetail}
            />
          ))}
        </div>
      )}

      <Cart 
        cart={cart}
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        removeFromCart={removeFromCart}
        updateQuantity={updateQuantity}
        clearCart={clearCart}
      />
    </div>
  );
}

export default Home;
