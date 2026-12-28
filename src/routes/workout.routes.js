import { Router } from 'express';
import { addWorkout } from '../controllers/workout.controller.js'
import { verifyJwt } from '../middlewares/auth.middleware.js';

const router = Router();

router.route("/workout").post(verifyJwt ,addWorkout);

export default router;