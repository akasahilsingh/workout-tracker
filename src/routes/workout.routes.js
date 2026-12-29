import { Router } from "express";
import {
  addWorkout,
  updateWorkout,
} from "../controllers/workout.controller.js";
import { verifyJwt } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/workout").post(verifyJwt, addWorkout);
router.route("/workout/:id").patch(verifyJwt, updateWorkout);

export default router;
