const jwt=require("jsonwebtoken");

const auth=(req,res,next)=>{
    try {
        const token=req.headers.authorization;
        if(!token){
            return res.status(401).json({
                success:false,
                message:"No token provided"
            })
        }
        
        let cleanToken = token;
        if (token.startsWith("Bearer ")) {
            cleanToken = token.split(" ")[1];
        }

        const decoded=jwt.verify(cleanToken,process.env.JWT_SECRET || "secretkey");

        req.user=decoded;

        next();


    } catch (error) {
        res.status(401).json({
            success: false,
            message:error.message,
            
    })   }
}

module.exports=auth;