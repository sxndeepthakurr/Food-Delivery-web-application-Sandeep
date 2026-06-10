const express=require("express");

const router=express.Router();

const {signup,login,logout,forgotPassword,resetPassword,getProfile,updateProfile}=require("../controllers/userController");
const auth = require("../middleware/auth");

router.post("/signup",signup);

router.post("/login",login);

router.post("/logout",logout);

router.post("/forgot-password",forgotPassword);

router.post("/reset-password",resetPassword);

router.get("/profile", auth, getProfile);
router.put("/profile", auth, updateProfile);

module.exports=router;