const express=require("express");

const router=express.Router();
const auth=require("../middleware/auth");
const isAdmin=require("../middleware/isAdmin");

const {placeOrder,getMyOrder,getAllorders, updateOrderStatus, verifyPayment}=require("../controllers/orderController");


//place order(only logged-in users )
router.post("/place",auth,placeOrder);

router.post("/verify-payment",auth,verifyPayment);

router.get("/",auth,getMyOrder);

router.get("/all",auth,isAdmin,getAllorders);

router.put("/update-status/:id",auth,isAdmin,updateOrderStatus);

module.exports=router;