const express = require("express");

const router = express.Router();

const Food = require("../models/Food");
const validateFood=require("../middleware/validateFood");
const auth=require("../middleware/auth");
const isAdmin=require("../middleware/isAdmin");

const {addFood,getFood,updateFood,deleteFood}=require("../controllers/foodController");

//add food 
router.post("/add",auth,isAdmin,validateFood,addFood);

//getFood
router.get("/",getFood);

//update food
router.put("/update/:id",auth,isAdmin,updateFood);

//delete food
router.delete("/delete/:id",auth,isAdmin,deleteFood);



module.exports = router;