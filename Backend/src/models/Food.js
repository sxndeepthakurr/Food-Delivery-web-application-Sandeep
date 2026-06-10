const mongoose=require("mongoose");

const FoodSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim: true,  //remove extra space
    },
    price:{
        type:Number,
        required:true,
    },
    image:{
        type:String,
        required:true,
    },
    category:{
        type:String,
        required:true,
    },
    description:{
        type:String,
    },
    isAvailable:{
        type:Boolean,
        default:true,
    },
    restaurant:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Restaurant",
        required:false
    }
},{
    timestamps:true,
});

module.exports=mongoose.model("Food",FoodSchema);