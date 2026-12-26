import { Router } from 'express';
import { getUser, registerUser, loginUser, logoutUser } from '../controllers/user.controller.js';
import { verifyJwt } from '../middlewares/auth.middleware.js';

const router = Router();

router.route("/user").get(getUser);
router.route("/auth/register").post(registerUser);
router.route("/auth/login").post(loginUser);
router.route("/auth/logout").post(verifyJwt, logoutUser)


export default router;