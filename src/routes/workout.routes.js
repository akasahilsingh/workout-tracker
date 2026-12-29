import { Router } from "express";
import {
  addWorkout,
  deleteWorkout,
  listWorkout,
  updateWorkout,
} from "../controllers/workout.controller.js";
import { verifyJwt } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/workout").post(verifyJwt, addWorkout).get(verifyJwt, listWorkout);
router.route("/workout/:id").patch(verifyJwt, updateWorkout).delete(verifyJwt, deleteWorkout)

export default router;
