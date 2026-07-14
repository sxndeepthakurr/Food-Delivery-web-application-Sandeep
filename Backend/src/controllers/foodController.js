
const Food = require("../models/Food");

const addFood = async (req, res) => {
    try {
        const { name, price, description, image, category, restaurant } = req.body;

        const newFood = new Food({
            name,
            price,
            description,
            image,
            category,
            restaurant: restaurant || null
        });

        await newFood.save();

       return res.status(201).json({
            success: true,
            message: "Food added successfully",
            data: newFood,
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error adding food",
            error: error.message
        });
    }
}

//get food 
const getFood = async (req, res) => {
    try {
        const foods = await Food.find().populate("restaurant");
       return res.status(201).json({
            success: true,
            data: foods
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "error fetching food",
            error: error.message
        })
    }
}

const updateFood=async(req,res)=>{
    try {
        const {id}=req.params;

        const updatedData=req.body;

        const updateFood=await Food.findByIdAndUpdate(
            id,
            updatedData,
            {new:true} //return updated Data
        )
        if(!updateFood){
           return res.status(404).json({
                success:false,
                message:"Food not found"
            })
        }

        return res.status(201).json({
            success:true,
            message:"Food updated successfully",
            data:updatedData
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error updating food",
            error: error.message
        });
    }
}

const deleteFood=async(req,res)=>{
    try {
        const {id} =req.params;

        const deletedFood=await Food.findByIdAndDelete(id);

        if(!deletedFood){
           return res.status(404).json({
            success:false,
            message:"Food not found"
           })
        }

        return res.status(200).json({
            success: true,
            message: "Food deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error deleting food",
            error: error.message
        });
    }
}

module.exports={
    addFood,
    getFood,
    updateFood,
    deleteFood,
}