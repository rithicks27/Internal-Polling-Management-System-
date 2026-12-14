
const jwt = require("jsonwebtoken");

// ======================================
// VERIFY JWT TOKEN
// ======================================
const authMiddleware = (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        // Check whether token exists
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access denied. Please login first."
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Store user information in request
        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token. Please login again."
        });

    }
};

// ======================================
// CHECK ADMIN ROLE
// ======================================
const authorizeAdmin = (req, res, next) => {

    if (!req.user || req.user.role !== "ADMIN") {
        return res.status(403).json({
            message: "Access denied. Admin permission required."
        });
    }

    next();
};

module.exports = {
    authMiddleware,
    authorizeAdmin
};
