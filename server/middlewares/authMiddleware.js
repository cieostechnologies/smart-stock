
import User from "../models/User.js";
import { verifyAccessToken } from "../services/tokenService.js";

const authMiddleware = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const token = authorization.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    const decoded = verifyAccessToken(token);

    const user = await User.findById(decoded.sub);

    if (!user || user.accountStatus !== "ACTIVE") {
      return res.status(401).json({
        success: false,
        message: "Account unavailable. Please log in again.",
      });
    }

    if (
      user.passwordChangedAt &&
      decoded.iat * 1000 < user.passwordChangedAt.getTime()
    ) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again.",
      });
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      platformRole: user.platformRole,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? "Access token expired."
          : "Invalid or expired authentication token.",
    });
  }
};

export default authMiddleware;
