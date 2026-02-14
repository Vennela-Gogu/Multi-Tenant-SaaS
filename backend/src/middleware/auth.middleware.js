const jwt = require("jsonwebtoken");

/**
 * Authentication Middleware
 * Extracts and validates JWT tokens from Authorization header
 * Adds user context (userId, tenantId, role) to req.user
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication token missing"
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // For super_admin, tenantId may be null
    if (!decoded.userId || !decoded.role) {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload"
      });
    }

    // tenantId is required for all roles except super_admin
    if (decoded.role !== "super_admin" && !decoded.tenantId) {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload: tenantId missing"
      });
    }

    req.user = {
      userId: decoded.userId,
      tenantId: decoded.tenantId || null,
      role: decoded.role,
      email: decoded.email || null
    };

    next();
  } catch (err) {
    console.error("JWT verification error:", err);
    
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired"
      });
    }
    
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token"
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

module.exports = authenticate;
