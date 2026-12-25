import "dotenv/config";
import pool from "./config/database.js";
import app from "./app.js";

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    await pool.query("SELECT 1");
    console.log("PostresSQL connected");

    app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.log("Failed to start server due to DB error: ", error);
    process.exit(1);
  }
};


start();
