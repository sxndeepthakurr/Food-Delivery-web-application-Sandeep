
require("dotenv").config();

const app=require("./src/app");

const PORT=process.env.PORT || 7000;
const connectDB=require("./src/config/db");

//connect database
connectDB();

app.listen(PORT,()=>{
    console.log(`Server is running on Port:${PORT}`);
})
