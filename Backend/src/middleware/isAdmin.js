const isAdmin = (req, res, next) => {
    try {
        console.log(req.user.role);

        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin only."
            });
        }

        next(); 

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "error in admin middleware"
        });
    }
};

module.exports = isAdmin;
