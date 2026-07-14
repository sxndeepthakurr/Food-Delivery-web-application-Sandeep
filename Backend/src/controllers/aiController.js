const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");

const chatWithAI = async (req, res) => {
    try {
        const { message, history } = req.body;

        if (!message) {
            return res.status(400).json({
                success: false,
                message: "Message is required"
            });
        }

        // 1. Fetch menu and restaurants to build dynamic context
        const foods = await Food.find({ isAvailable: true }).populate("restaurant");
        const restaurants = await Restaurant.find({ isWorking: true });

        const menuContext = foods.map(f => 
            `- [FoodCard:${f._id}] ${f.name} - ₹${f.price} (Category: ${f.category}, Restaurant: ${f.restaurant ? f.restaurant.name : "N/A"}): ${f.description || "No description available"}`
        ).join("\n");

        const restaurantContext = restaurants.map(r => 
            `- ${r.name}: Cuisine: ${r.cuisine.join(", ")}, Rating: ${r.rating}, Delivery Time: ${r.deliveryTime} mins, Address: ${r.address}`
        ).join("\n");

        const apiKey = process.env.GEMINI_API_KEY;

        if (apiKey && apiKey.trim() !== "" && apiKey !== "YOUR_GEMINI_API_KEY") {
            // --- GENERATIVE MODE (GEMINI API) ---
            const systemPrompt = `You are a helpful, enthusiastic, and premium AI Food Guide called "BiteBuddy" for our Food Delivery application.
Your goal is to help customers discover food, recommend dishes, and suggest restaurants from our menu based on their requirements (e.g. budget, taste, mood, dietary preferences).

Here is our live menu:
${menuContext}

Here are our active restaurants:
${restaurantContext}

CRITICAL RULES:
1. Recommend foods strictly from the live menu above. Do NOT make up items that are not in the list.
2. Whenever you recommend or mention a food item from the menu, you MUST append its exact card tag "[FoodCard:FOOD_ID]" immediately after its name so the user can add it to their cart. For example: "I highly recommend our Pasta [FoodCard:65e1c...] which is extremely creamy and delicious!"
3. Keep responses relatively brief, friendly, and formatted nicely with markdown.
4. If a user asks for something we do not have, politely state we don't have it and recommend a close alternative from our menu.`;

            // Prepare history in Gemini format
            const geminiContents = [];
            if (history && Array.isArray(history)) {
                history.forEach(h => {
                    geminiContents.push({
                        role: h.role === "user" ? "user" : "model",
                        parts: [{ text: h.text }]
                    });
                });
            }
            // Append current user message
            geminiContents.push({
                role: "user",
                parts: [{ text: message }]
            });

            // Call Gemini REST API
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: geminiContents,
                    systemInstruction: {
                        parts: [{ text: systemPrompt }]
                    },
                    generationConfig: {
                        maxOutputTokens: 800,
                        temperature: 0.7
                    }
                })
            });

            if (response.ok) {
                const data = await response.json();
                const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a recommendation right now.";
                return res.status(200).json({
                    success: true,
                    mode: "generative",
                    reply: aiText
                });
            } else {
                const errText = await response.text();
                console.error("Gemini API error status:", response.status, errText);
                // Fallback to demo mode if API call fails
            }
        }

        // --- INTERACTIVE DEMO MODE (FALLBACK/OFFLINE) ---
        const query = message.toLowerCase();
        let reply = "";
        let matched = [];

        // Check if there are matches in name, category, or description
        foods.forEach(f => {
            if (
                f.name.toLowerCase().includes(query) ||
                f.category.toLowerCase().includes(query) ||
                (f.description && f.description.toLowerCase().includes(query))
            ) {
                matched.push(f);
            }
        });

        // Smart responses based on search query
        if (matched.length > 0) {
            reply = `I found some delicious options matching your interest on our menu:\n\n` +
                matched.map(f => `* **${f.name}** (₹${f.price}) from *${f.restaurant ? f.restaurant.name : "our kitchen"}* - ${f.description || "Highly recommended!"} [FoodCard:${f._id}]`).join("\n\n") +
                `\n\nWould you like me to help you add any of these to your cart? Just click the button on the card!`;
        } else if (query.includes("hello") || query.includes("hi") || query.includes("hey")) {
            reply = `Hi there! I'm **BiteBuddy**, your AI Culinara Guide! 🍔🥗\n\n` +
                `I can help you explore our menu and recommend dishes. Try asking me for:\n` +
                `* *Italian* or *Pasta* 🍝\n` +
                `* *Spicy* or *Indian* 🌶️\n` +
                `* *Burgers* or *Fast Food* 🍔\n` +
                `* *Momos* 🥟\n\n` +
                `*Note: Add a \`GEMINI_API_KEY\` to your backend \`.env\` file to unlock full conversational AI!*`;
        } else if (query.includes("spicy") || query.includes("chili") || query.includes("pepper")) {
            const spicyFoods = foods.filter(f => f.name.toLowerCase().includes("pasta") || f.name.toLowerCase().includes("samosa"));
            reply = `Craving something spicy? 🌶️ I highly recommend these dishes:\n\n` +
                spicyFoods.map(f => `* **${f.name}** - ${f.description || "Spicy & delicious!"} [FoodCard:${f._id}]`).join("\n") +
                `\n\nEnjoy the heat!`;
        } else if (query.includes("healthy") || query.includes("diet") || query.includes("veg")) {
            const vegFoods = foods.filter(f => f.category.toLowerCase().includes("italian") || f.category.toLowerCase().includes("indian"));
            reply = `Here are some wonderful vegetarian/healthy choices from our menu:\n\n` +
                vegFoods.map(f => `* **${f.name}** - ${f.description || "Fresh and yummy."} [FoodCard:${f._id}]`).join("\n");
        } else {
            // Default random recommendation of 2 dishes
            const shuffled = [...foods].sort(() => 0.5 - Math.random());
            const recommendations = shuffled.slice(0, 2);
            
            reply = `I couldn't find an exact match for "${message}" on our menu, but here are some of our guest favorites that you might love:\n\n` +
                recommendations.map(f => `* **${f.name}** (₹${f.price}) - ${f.description || "A crowd favorite!"} [FoodCard:${f._id}]`).join("\n\n") +
                `\n\nWould you like to try one of these?`;
        }

        // Append demo warning
        reply += `\n\n*(Running in Demo Mode. To connect Gemini AI, set \`GEMINI_API_KEY\` in your \`.env\` file)*`;

        return res.status(200).json({
            success: true,
            mode: "demo",
            reply
        });

    } catch (error) {
        console.error("AI Controller Error:", error);
        return res.status(500).json({
            success: false,
            message: "Error processing request",
            error: error.message
        });
    }
};

module.exports = {
    chatWithAI
};
