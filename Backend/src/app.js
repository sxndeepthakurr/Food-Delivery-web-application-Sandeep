const express=require("express");
const app=express();

const cors = require("cors");
app.use(cors());

const foodRoutes=require("./routes/FoodRoutes");
const userRoutes=require("./routes/userRoutes");
const orderRoutes=require("./routes/orderRoutes");
const restaurantRoutes=require("./routes/restaurantRoutes");
const aiRoutes=require("./routes/aiRoutes");

app.use(express.json());
app.use("/api/food",foodRoutes);
app.use("/api/user",userRoutes);
app.use("/api/order",orderRoutes);
app.use("/api/restaurant",restaurantRoutes);
app.use("/api/ai",aiRoutes);




module.exports=app;