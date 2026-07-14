import React, { useState } from "react";
import { X, Star, Clock, MapPin, Check, ShoppingBag } from "lucide-react";
import { API_BASE_URL } from "../config";
import "./FoodDetailsModal.css";

const FoodDetailsModal = ({ food, onClose, addToCart }) => {
  const [added, setAdded] = useState(false);

  if (!food) return null;

  // Handle overlay click to close
  const handleOverlayClick = (e) => {
    if (e.target.className === "food-modal-overlay") {
      onClose();
    }
  };

  const handleAddToCart = () => {
    addToCart(food);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
    }, 2000);
  };

  // Helper to fetch list of ingredients (materials) dynamically based on name
  const getIngredients = (foodName) => {
    const name = foodName.toLowerCase();
    if (name.includes("pizza")) {
      return ["Fresh Mozzarella", "San Marzano Tomatoes", "Wheat Flour Dough", "Extra Virgin Olive Oil", "Fresh Basil", "Oregano"];
    }
    if (name.includes("pasta")) {
      return ["Penne Pasta", "Cherry Tomatoes", "Garlic & Herbs", "Heavy Cream", "Parmesan Cheese", "Fresh Basil"];
    }
    if (name.includes("burger")) {
      return ["Toasted Brioche Bun", "Premium Crispy Patty", "Cheddar Cheese Slice", "Fresh Lettuce & Tomato", "Chef's Secret Sauce", "Pickles"];
    }
    if (name.includes("momo")) {
      return ["Refined Flour Dough", "Minced Fresh Vegetables", "Ginger & Garlic Paste", "Soy Sauce", "Spring Onions", "Himalayan Spices"];
    }
    if (name.includes("samosa")) {
      return ["Refined Wheat Flour Crust", "Spiced Mashed Potatoes", "Green Peas", "Coriander Seeds", "Garam Masala", "Indian Chutney"];
    }
    if (name.includes("sandwich")) {
      return ["Sliced Sandwich Bread", "Sliced Cucumbers & Tomatoes", "Spiced Potato Mash", "Fresh Mint Chutney", "Butter", "Sev Topping"];
    }
    if (name.includes("nacho")) {
      return ["Crunchy Corn Tortillas", "Melted Cheddar Cheese", "Sliced Jalapenos", "Fresh Tomato Salsa", "Black Olives", "Sour Cream"];
    }
    if (name.includes("cake") || name.includes("brownie") || name.includes("sundae")) {
      return ["Premium Cocoa Powder", "Dark Chocolate Chips", "Refined Flour", "Butter & Sugar", "Vanilla Ice Cream", "Walnuts"];
    }
    if (name.includes("rasmalai")) {
      return ["Soft Paneer Discs (Chenna)", "Saffron Infused Milk (Rabri)", "Crushed Pistachios", "Sliced Almonds", "Cardamom"];
    }
    return ["Chef's Selection of Fresh Ingredients", "Secret Herbs & Spices", "Local Seasonal Veggies", "Pure Vegetable Oil"];
  };

  // Helper to get nutrition values dynamically
  const getNutrition = (foodName) => {
    const name = foodName.toLowerCase();
    if (name.includes("pizza") || name.includes("nacho")) {
      return { cal: "620 kcal", protein: "24g", carbs: "78g", fat: "22g" };
    }
    if (name.includes("pasta")) {
      return { cal: "480 kcal", protein: "14g", carbs: "62g", fat: "18g" };
    }
    if (name.includes("burger")) {
      return { cal: "550 kcal", protein: "20g", carbs: "48g", fat: "24g" };
    }
    if (name.includes("momo") || name.includes("sandwich")) {
      return { cal: "310 kcal", protein: "9g", carbs: "45g", fat: "8g" };
    }
    if (name.includes("samosa")) {
      return { cal: "190 kcal", protein: "3g", carbs: "24g", fat: "10g" };
    }
    if (name.includes("cake") || name.includes("brownie") || name.includes("sundae")) {
      return { cal: "420 kcal", protein: "6g", carbs: "55g", fat: "20g" };
    }
    if (name.includes("rasmalai")) {
      return { cal: "220 kcal", protein: "5g", carbs: "30g", fat: "9g" };
    }
    return { cal: "350 kcal", protein: "10g", carbs: "40g", fat: "12g" };
  };

  const ingredients = getIngredients(food.name);
  const nutrition = getNutrition(food.name);
  const rest = food.restaurant;

  const imageSrc = food.image.startsWith("http") ? food.image : `${API_BASE_URL}${food.image}`;

  return (
    <div className="food-modal-overlay" onClick={handleOverlayClick}>
      <div className="food-modal-container glass">
        {/* Close button */}
        <button className="food-modal-close-btn" onClick={onClose}>
          <X size={18} />
        </button>

        {/* Left Side: Image */}
        <div className="food-modal-image-side">
          <img 
            src={imageSrc} 
            alt={food.name} 
            className="food-modal-img"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500";
            }}
          />
          <div className="food-modal-img-gradient"></div>
        </div>

        {/* Right Side: Details */}
        <div className="food-modal-details-side">
          <span className="food-modal-category">{food.category}</span>
          <h2 className="food-modal-title">{food.name}</h2>
          <div className="food-modal-price">₹{food.price}</div>

          <p className="food-modal-desc">
            {food.description || "A delicious meal prepared using only fresh, premium ingredients, custom seasonings, and cooked to perfection."}
          </p>

          {/* Restaurant Section */}
          {rest && (
            <>
              <h4 className="food-modal-section-title">Prepared By</h4>
              <div className="food-modal-restaurant-card">
                <div className="food-modal-rest-header">
                  <h4 className="food-modal-rest-name">{rest.name}</h4>
                  <span className="food-modal-rest-rating">
                    <Star size={12} fill="#854d0e" /> {rest.rating || "4.2"}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-light)' }}>{rest.address}</p>
                <div className="food-modal-rest-meta">
                  <span>
                    <Clock size={12} /> {rest.deliveryTime || "25"} mins
                  </span>
                  <span>
                    <MapPin size={12} /> {rest.distance || "1.8"} km away
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Ingredients Section */}
          <h4 className="food-modal-section-title">Ingredients / Materials</h4>
          <div className="food-modal-ingredients-container">
            {ingredients.map((ing, idx) => (
              <span key={idx} className="food-modal-ingredient-pill">
                {ing}
              </span>
            ))}
          </div>

          {/* Nutrition Section */}
          <h4 className="food-modal-section-title">Nutritional Information</h4>
          <div className="food-modal-nutrition-grid">
            <div className="food-modal-nutrition-card">
              <span className="food-modal-nut-val">{nutrition.cal}</span>
              <span className="food-modal-nut-lbl">Calories</span>
            </div>
            <div className="food-modal-nutrition-card">
              <span className="food-modal-nut-val">{nutrition.protein}</span>
              <span className="food-modal-nut-lbl">Protein</span>
            </div>
            <div className="food-modal-nutrition-card">
              <span className="food-modal-nut-val">{nutrition.carbs}</span>
              <span className="food-modal-nut-lbl">Carbs</span>
            </div>
            <div className="food-modal-nutrition-card">
              <span className="food-modal-nut-val">{nutrition.fat}</span>
              <span className="food-modal-nut-lbl">Fat</span>
            </div>
          </div>

          {/* Add to Cart Actions */}
          <div className="food-modal-footer">
            <button 
              className={`btn food-modal-add-btn ${added ? "added" : ""}`}
              onClick={handleAddToCart}
              style={{
                backgroundColor: added ? "#22c55e" : "var(--primary)"
              }}
            >
              {added ? (
                <>
                  <Check size={18} /> Added to Cart!
                </>
              ) : (
                <>
                  <ShoppingBag size={18} /> Add to Cart — ₹{food.price}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodDetailsModal;
