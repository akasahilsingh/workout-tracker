import pool from "../config/database.js";
import { z } from 'zod';
import bcrypt from 'bcrypt';

const userSchema = z.object({
  name: z.string().trim().min(2, "Name must be atleast 2 characters"),
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(6, "Password must be atleast 6 characters")
})

const getUser = async (req, res) => {
  try {
      const { rows } = await pool.query(`SELECT id, name, email FROM users ORDER BY id ASC`)

    return res.status(200).json({
        message: "fetched users successfully",
        data: rows
    })
  } catch (error) {
    console.log("Error while fetching users", error)
    return res.status(500).json({
        message: "Error while fetching users"
    })
  }
}
const registerUser = async (req, res) => {

  const result = userSchema.safeParse(req.body);
  if(!result.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: result.error.flatten().fieldErrors
    });
  }
  const { name, email, password } = result.data;

  const alreadyUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if(alreadyUser.rows.length>0) {
    return res.status(409).json({
      message: "A user with this email is already present"
    })
  }

  const hashed_password = await bcrypt.hash(password, 10);
  try {
    const user = await pool.query('INSERT INTO users (name, email, hashed_password) VALUES ($1, $2, $3) RETURNING id, name, email', [name, email, hashed_password]);
    return res.status(201).json({
      message: "User registered successfully",
      data: user.rows[0]
    })
  } catch(error) {
    console.log("Error while reistering user", error);
    return res.status(500).json({
      message: error
    })
  }
  
  
  
}

export { getUser, registerUser }