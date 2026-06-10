const validateFood = (req, res, next) => {
    const { name, price, category, description, image } = req.body;

    
    if (!name || typeof name !== "string") {
        return res.status(400).json({
            success: false,
            message: "Name is required and must be a string"
        });
    }

   
    if (price === undefined || typeof price !== "number" || price <= 0) {
        return res.status(400).json({
            success: false,
            message: "Price must be a positive number"
        });
    }

    if (!category || typeof category !== "string") {
        return res.status(400).json({
            success: false,
            message: "Category is required"
        });
    }

    
    if (description && typeof description !== "string") {
        return res.status(400).json({
            success: false,
            message: "Description must be a string"
        });
    }

    if (image && typeof image !== "string") {
        return res.status(400).json({
            success: false,
            message: "Image must be a string (URL or filename)"
        });
    }

    next();
};


module.exports=validateFood;