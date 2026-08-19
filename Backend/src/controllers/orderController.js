const Order=require("../models/order");
const Razorpay=require("razorpay");

// Initialize Razorpay
const razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholderKey",
    key_secret: process.env.RAZORPAY_KEY_SECRET || "placeholderSecret"
});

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
            deliveryDetails,
            paymentStatus: deliveryDetails.paymentMethod === "CARD" ? "paid" : "pending"
        });

        await newOrder.save();

        let razorpayOrderData = null;

        if (deliveryDetails && deliveryDetails.paymentMethod === "RAZORPAY") {
            const isPlaceholderKey = !process.env.RAZORPAY_KEY_ID || 
                                     process.env.RAZORPAY_KEY_ID.includes("placeholder") ||
                                     process.env.RAZORPAY_KEY_ID === "rzp_test_placeholderKey";

            if (isPlaceholderKey) {
                const mockOrderId = `order_mock_${Math.random().toString(36).substring(2, 11)}`;
                newOrder.razorpayOrderId = mockOrderId;
                await newOrder.save();
                razorpayOrderData = {
                    id: mockOrderId,
                    amount: Math.round(totalAmount * 100),
                    currency: "INR",
                    key_id: "rzp_test_placeholderKey",
                    isMock: true
                };
            } else {
                const options = {
                    amount: Math.round(totalAmount * 100), // amount in paisa
                    currency: "INR",
                    receipt: `receipt_order_${newOrder._id}`,
                };
                try {
                    const razorpayOrder = await razorpayInstance.orders.create(options);
                    newOrder.razorpayOrderId = razorpayOrder.id;
                    await newOrder.save();
                    razorpayOrderData = {
                        id: razorpayOrder.id,
                        amount: razorpayOrder.amount,
                        currency: razorpayOrder.currency,
                        key_id: process.env.RAZORPAY_KEY_ID
                    };
                } catch (rzpError) {
                    console.error("Razorpay order creation failed:", rzpError);
                    return res.status(500).json({
                        success: false,
                        message: "Failed to initialize Razorpay payment. Please check your RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET in .env, or use placeholder keys to test in mock payment mode.",
                        error: rzpError.message
                    });
                }
            }
        }

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            data: newOrder,
            razorpayOrder: razorpayOrderData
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

        const orders=await Order.find({user:userId}).populate("items.food").sort({ createdAt: -1 });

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
        const orders=await Order.find().populate("user","name email").populate("items.food").sort({ createdAt: -1 });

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
        
        const updateFields = { status };
        
        // If the order status is being updated to "delivered", payment is now collected/done
        if (status === "deliverd") {
            updateFields.paymentStatus = "paid";
        }

        const order = await Order.findByIdAndUpdate(id, updateFields, { new: true });
        
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Order status and payment status updated",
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

const verifyPayment=async(req,res)=>{
    try {
        const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;

        if (!orderId || !razorpayPaymentId || !razorpayOrderId || !razorpaySignature) {
            return res.status(400).json({
                success: false,
                message: "Missing payment verification parameters"
            });
        }

        const isPlaceholderKey = !process.env.RAZORPAY_KEY_SECRET || 
                                 process.env.RAZORPAY_KEY_SECRET.includes("placeholder") ||
                                 process.env.RAZORPAY_KEY_SECRET === "placeholderSecret";

        let isSignatureValid = false;

        if (isPlaceholderKey && razorpayOrderId.startsWith("order_mock_")) {
            isSignatureValid = razorpaySignature === "mock_signature_success";
        } else {
            const crypto = require("crypto");
            const body = razorpayOrderId + "|" + razorpayPaymentId;
            const expectedSignature = crypto
                .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "placeholderSecret")
                .update(body.toString())
                .digest("hex");
            isSignatureValid = expectedSignature === razorpaySignature;
        }

        if (isSignatureValid) {
            const order = await Order.findById(orderId);
            if (!order) {
                return res.status(404).json({ success: false, message: "Order not found" });
            }

            order.paymentStatus = "paid";
            order.razorpayPaymentId = razorpayPaymentId;
            order.razorpaySignature = razorpaySignature;
            await order.save();

            return res.status(200).json({
                success: true,
                message: "Payment verified successfully",
                data: order
            });
        } else {
            const order = await Order.findById(orderId);
            if (order) {
                order.paymentStatus = "failed";
                await order.save();
            }
            return res.status(400).json({
                success: false,
                message: "Payment verification failed. Invalid signature."
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error verifying payment",
            error: error.message
        });
    }
}

module.exports={
    placeOrder,
    getMyOrder,
    getAllorders,
    updateOrderStatus,
    verifyPayment
}