import express from "express";
import pool from "./config/database.js";
import  userRouter  from "./routes/user.routes.js";
import cookieParser from "cookie-parser";

const app = express();

app.use(express.json());
app.use(cookieParser())

app.get("/health/db", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT NOW() AS now");
    res.status(200).json({
      ok: true,
      now: rows[0].now,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      ok: false,
      error: "Database unavailable",
    });
  }
});

app.use("/api/v1", userRouter);

export default app;
