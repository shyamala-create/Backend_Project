const jwt = require("jsonwebtoken");
const { SECRET_KEY } = require("../utils/config");

const authMiddleware = {
  isAuthenticated: (req, res, next) => {
    try {
      const token = req.cookies.token;

      if (!token) {
        return res.status(401).json({ message: "No token provided" });
      }

      jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) {
          return res.status(401).json({ message: "Invalid token" });
        }

        // attach user info from token
        req.userId = decoded.id;
        req.userRole = decoded.role; // role must be set at login when signing the token

        next();
      });
    } catch (err) {
      return res.status(401).json({ message: "Unauthorized" });
    }
  },

  hasRole: (roles) => {
    return (req, res, next) => {
      if (!roles.includes(req.userRole)) {
        return res.status(403).json({ message: "Forbidden: Insufficient role" });
      }
      next();
    };
  },
};

module.exports = authMiddleware;
