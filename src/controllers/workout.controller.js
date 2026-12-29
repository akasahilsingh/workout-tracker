import pool from "../config/database.js";
import { z } from "zod";

const workoutSchema = z.object({
  workout_name: z.string().trim().min(1, "Workout name is required").max(255),
  schedule_workout: z.coerce.date().optional().nullable(),
  is_pending: z.enum(["scheduled", "skipped", "completed", "cancelled"]),
  comment: z.string().trim().max(255).optional().nullable(),
});


const addWorkout = async (req, res) => {
  const result = workoutSchema.safeParse(req.body);
  const userId = req.user?.id;

  if (!result.success) {
    return res.status(400).json({
      error: "Invalid workout data",
      details: result.error.flatten().fieldErrors,
    });
  }

  const { workout_name, schedule_workout, is_pending, comment } = result.data;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `
    INSERT INTO workout_plan (workout_name, schedule_workout, is_pending, comment)
    VALUES ($1, $2, $3, $4) RETURNING *`,
      [workout_name, schedule_workout ?? null, is_pending, comment ?? null],
    );

    const workoutId = rows[0].id;
    await client.query(
      `INSERT INTO users_workout_plan_table (user_id, workout_id) VALUES ($1, $2)`,
      [userId, workoutId],
    );

    await client.query("COMMIT");
    return res.status(201).json({
      message: "Workout added sucecessfully",
      workout: rows[0],
      user_id: userId,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.log("Error while saving workout: ", error);
    return res.status(500).json({
      error: "Internal server error",
    });
  } finally {
    client.release();
  }
};

const updateWorkout = async (req, res) => {
  const result = workoutSchema.partial().safeParse(req.body);
  const userId = req.user?.id;
  
  const idCheck = z.coerce.number().int().positive().safeParse(req.params.id)
  if(!idCheck.success) {
    return res.status(400).json({ message: "Invalid workout ID"})
  }
  const workoutId = idCheck.data;
  if (!result.success) {
    return res.status(400).json({
      message: "Invalid inputs",
      error: result.error.flatten().fieldErrors,
    });
  }

  const updates = result.data;
  const keys = Object.keys(updates);

  if (keys.length === 0) {
    return res.status(400).json({
      message: "No fields provided to update",
    });
  }

  
  const values = [...Object.values(updates), workoutId, userId];
  const setClause = keys.map((key, index) => `${key} = $${index + 1}`);
  try {
   
    const { rows, rowCount } = await pool.query(
      `UPDATE workout_plan AS wp
      SET ${setClause.join(", ")}
      FROM users_workout_plan_table AS uwp
      WHERE wp.id = uwp.workout_id
        AND wp.id = $${keys.length + 1}
        AND uwp.user_id = $${keys.length + 2}
      RETURNING wp.*`,
      values,
    );

    if (rowCount === 0) {
      return res.status(404).json({
        message: "Workout not found or you do not have permission to edit it",
      });
    }

    return res.status(200).json({
      message: "Workout updated successfully",
      workout: rows[0],
    });
  } catch (error) {
    
    console.error("Error while updating workout: ", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
export { addWorkout, updateWorkout };
