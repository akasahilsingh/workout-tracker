import jwt from "jsonwebtoken";

const verifyJwt = async (req, res, next) => {
  try {
    const accessToken =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");

    if (!accessToken) {
      return res.status(401).json({
        message: "Unauthorized access",
      });
    }

    const decoded = jwt.verify(accessToken, process.env.JWT_ACCESS_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.log("Error while verifying jwt: ", error);
    return res.status(401).json({
      message: "Unauthorized: Invalid or expired token",
    });
  }
};

export { verifyJwt };
