import { Router } from 'express';
import { getUser, registerUser } from '../controllers/user.controller.js';

const router = Router();

router.route("/user").get(getUser);
router.route("/auth/register").post(registerUser);


export default router;