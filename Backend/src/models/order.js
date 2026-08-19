const mongoose=require("mongoose");

const orderSchema=new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    items:[
        {
            food:{
                type:mongoose.Schema.Types.ObjectId,
                ref:"Food",
                required:true,
            },
            quantity:{
                type:Number,
                required:true
            }
        }
    ],
    totalAmount:{
        type:Number,
        required:true,
    },
    status:{
        type:String,
        enum:["pending","preparing","deliverd"],
        default:"pending"
    },
    deliveryDetails: {
        address: { type: String, required: false },
        contactNumber: { type: String, required: false },
        paymentMethod: { type: String, enum: ["CARD", "CASH", "RAZORPAY"], default: "CASH" }
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending"
    },
    razorpayOrderId: {
        type: String,
        required: false
    },
    razorpayPaymentId: {
        type: String,
        required: false
    },
    razorpaySignature: {
        type: String,
        required: false
    }
},{timestamps:true});

module.exports=mongoose.model("Order",orderSchema);