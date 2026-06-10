const Order=require("../models/order");

const placeOrder=async(req,res)=>{
    try {
        const userId=req.user.id; //auth middleware

        const {items,totalAmount,deliveryDetails}=req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No items in order"
            });
        }

        const newOrder=new Order({
            user:userId,
            items,
            totalAmount,
            deliveryDetails
        });

        await newOrder.save();

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            data: newOrder
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error placing order",
            error: error.message
        });
    }
}

const getMyOrder=async(req,res)=>{
    try {
        const userId=req.user.id;

        const orders=await Order.find({user:userId}).populate("items.food");

        return res.status(200).json({
            success: true,
            data: orders
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error fetching orders",
            error: error.message
        });
    }
}

const getAllorders=async(req,res)=>{
    try {
        const orders=await Order.find().populate("user","name email").populate("items.food");

        return res.status(200).json({
            success: true,
            data: orders
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error fetching all orders",
            error: error.message
        });
    }
}

const updateOrderStatus=async(req,res)=>{
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
        
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated",
            data: order
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error updating order status",
            error: error.message
        });
    }
}

module.exports={
    placeOrder,
    getMyOrder,
    getAllorders,
    updateOrderStatus
}