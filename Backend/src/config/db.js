const mongoose=require("mongoose");

const connectDB=async()=>{
    try {
        await mongoose.connect(process.env.Mongo_URI);
        console.log("MongoDb Connected Successfully");
        
    } catch (error) {
        console.log("DB error:", error);
    }
}

module.exports= connectDB ;