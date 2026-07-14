import React, { useState, useEffect, useRef } from "react";
import { Send, X, Sparkles, ChefHat, Check } from "lucide-react";
import { API_BASE_URL } from "../config";
import "./AIAssistant.css";

const AIAssistant = ({ addToCart, onViewDetail }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! I'm **BiteBuddy**, your AI assistant! 🍕🥗\n\nI can help you explore our menu and recommend dishes. Ask me for recommendations like: \n* *'I want spicy Italian pasta'* \n* *'Recommend a healthy veg option'* \n* *'Surprise me!'*",
      time: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [foods, setFoods] = useState([]);
  const [addedMap, setAddedMap] = useState({});

  const messagesEndRef = useRef(null);

  // Load menu items to display interactive cards
  useEffect(() => {
    const fetchFoods = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/food`);
        if (response.ok) {
          const data = await response.json();
          setFoods(data.data || []);
        }
      } catch (err) {
        console.error("Error loading foods in AI Assistant:", err);
      }
    };
    fetchFoods();
  }, []);

  // Scroll to bottom whenever messages or loading changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const handleAddToCart = (food) => {
    addToCart(food);
    
    // Mark as added temporarily
    setAddedMap(prev => ({ ...prev, [food._id]: true }));
    setTimeout(() => {
      setAddedMap(prev => ({ ...prev, [food._id]: false }));
    }, 2000);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput("");
    
    // Append user message
    setMessages(prev => [...prev, { sender: "user", text: userMessage, time: new Date() }]);
    setLoading(true);

    try {
      // Prepare message history
      const history = messages
        .filter(m => !m.text.includes("Running in Demo Mode")) // filter out system warnings from history
        .map(m => ({
          role: m.sender === "user" ? "user" : "model",
          text: m.text
        }))
        .slice(-6); // Only send last 6 messages to keep payload small

      const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage,
          history
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, { sender: "bot", text: data.reply, time: new Date() }]);
      } else {
        setMessages(prev => [...prev, { 
          sender: "bot", 
          text: "Oops, I encountered a temporary connection issue. Please make sure the backend is running or try again later!", 
          time: new Date() 
        }]);
      }
    } catch (err) {
      console.error("Chat request failed:", err);
      setMessages(prev => [...prev, { 
        sender: "bot", 
        text: "I couldn't connect to my brain. Please check that the server is running on port 7000!", 
        time: new Date() 
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Helper to format text with bolding and bullet points
  const formatText = (txt) => {
    let escaped = txt
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
      
    // Replace markdown bolding (**text**) with <strong> tags
    escaped = escaped.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    
    // Format bullet points (* item)
    escaped = escaped.replace(/^\*\s(.*)$/gm, "&bull; $1");
    
    // Replace newlines with break tags
    escaped = escaped.replace(/\n/g, "<br />");
    return escaped;
  };

  // Parse text for [FoodCard:ID] tags and render inline React components
  const parseMessageContent = (text) => {
    if (!text) return null;
    
    const parts = text.split(/(\[FoodCard:[a-zA-Z0-9_-]+\])/g);
    
    return parts.map((part, index) => {
      const match = part.match(/\[FoodCard:([a-zA-Z0-9_-]+)\]/);
      if (match) {
        const foodId = match[1];
        const food = foods.find(f => f._id === foodId);
        
        if (food) {
          return (
            <div key={index} className="ai-food-card">
              <div 
                className="ai-food-card-header"
                onClick={() => onViewDetail && onViewDetail(food)}
                style={{ cursor: "pointer" }}
              >
                <img 
                  src={food.image.startsWith("http") ? food.image : `${API_BASE_URL}${food.image}`} 
                  alt={food.name} 
                  className="ai-food-card-img"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150";
                  }}
                />
                <div className="ai-food-card-info">
                  <h4 className="ai-food-card-name">{food.name}</h4>
                  <span className="ai-food-card-price">₹{food.price}</span>
                  <p className="ai-food-card-desc">{food.description}</p>
                </div>
              </div>
              <div className="ai-food-card-actions">
                <span className="ai-food-card-category">{food.category}</span>
                <button 
                  onClick={() => handleAddToCart(food)} 
                  className={`ai-add-cart-btn ${addedMap[food._id] ? 'added' : ''}`}
                >
                  {addedMap[food._id] ? (
                    <>
                      <Check size={12} /> Added
                    </>
                  ) : (
                    "Add to Cart"
                  )}
                </button>
              </div>
            </div>
          );
        }
        return null;
      }
      
      return (
        <span 
          key={index} 
          dangerouslySetInnerHTML={{ __html: formatText(part) }} 
        />
      );
    });
  };

  return (
    <div className="ai-assistant-container">
      {/* Floating Action Button (FAB) */}
      {!isOpen && (
        <button className="ai-fab" onClick={() => setIsOpen(true)}>
          <div className="ai-fab-pulse"></div>
          <Sparkles size={24} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="ai-chat-window glass">
          {/* Header */}
          <div className="ai-chat-header">
            <div className="ai-chat-header-info">
              <div className="ai-chat-header-avatar">
                <ChefHat size={20} />
              </div>
              <div className="ai-chat-header-text">
                <h3>BiteBuddy AI</h3>
                <p>AI Culinara Guide</p>
              </div>
            </div>
            <button className="ai-close-btn" onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="ai-chat-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`ai-message ${m.sender}`}>
                {parseMessageContent(m.text)}
              </div>
            ))}
            
            {loading && (
              <div className="ai-typing-indicator">
                <div className="ai-typing-dot"></div>
                <div className="ai-typing-dot"></div>
                <div className="ai-typing-dot"></div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form className="ai-chat-input-form" onSubmit={handleSend}>
            <input 
              type="text" 
              className="ai-chat-input" 
              placeholder="Ask for recommendations..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button type="submit" className="ai-send-btn" disabled={loading || !input.trim()}>
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
