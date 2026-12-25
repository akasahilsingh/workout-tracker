import jwt from 'jsonwebtoken';

const verifyJwt = async(req, res, next) => {
    try {
        const accessToken = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");

        if(!accessToken) {
            return res.status(401, "Unauthorized access");
        }

        const descoded = jwt.verify(accessToken, process.env.JWT_SECRET);
        req.user = descoded;
        next();
    } catch (error) {
        console.log("Error while verifying jwt: ", error)
    }
}