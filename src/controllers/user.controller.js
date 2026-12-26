import pool from "../config/database.js";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const baseCookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  path: "/",
};

const accessCookieOption = {
  ...baseCookieOptions,
  maxAge: 15 * 60 * 1000,
};

const refreshCookieOption = {
  ...baseCookieOptions,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};
const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};
const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be atleast 2 characters"),
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(6, "Password must be atleast 6 characters"),
});

const loginSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  password: z.string().trim().min(6, "Password must be alteast 6 characters"),
});

const getUser = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email FROM users ORDER BY id ASC`,
    );

    return res.status(200).json({
      message: "fetched users successfully",
      data: rows,
    });
  } catch (error) {
    console.log("Error while fetching users", error);
    return res.status(500).json({
      message: "Error while fetching users",
    });
  }
};
const registerUser = async (req, res) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: result.error.flatten().fieldErrors,
    });
  }
  const { name, email, password } = result.data;

  const alreadyUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );
  if (alreadyUser.rows.length > 0) {
    return res.status(409).json({
      message: "A user with this email is already present",
    });
  }

  const hashed_password = await bcrypt.hash(password, 10);
  try {
    const user = await pool.query(
      "INSERT INTO users (name, email, hashed_password) VALUES ($1, $2, $3) RETURNING id, name, email",
      [name, email, hashed_password],
    );
    return res.status(201).json({
      message: "User registered successfully",
      data: user.rows[0],
    });
  } catch (error) {
    console.log("Error while reistering user", error);
    return res.status(500).json({
      message: error,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        error: result.error.flatten().fieldErrors,
      });
    }

    const { email, password } = result.data;

    const alreadyUser = await pool.query(
      "SELECT id, name, email, hashed_password FROM users WHERE email=$1",
      [email],
    );
    if (!alreadyUser.rows[0]) {
      return res.status(409).json({
        message: "User not found with this email",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      alreadyUser.rows[0].hashed_password,
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Incorrect password",
      });
    }

    const payload = {
      id: alreadyUser.rows[0].id,
      name: alreadyUser.rows[0].name,
      email: alreadyUser.rows[0].email,
    };

    const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
      expiresIn: "15m",
    });

    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
      expiresIn: "7d",
    });

    const hashedRefreshToken = hashToken(refreshToken);

    await pool.query("UPDATE users SET refresh_token_hash = $1 WHERE id = $2", [
      hashedRefreshToken,
      alreadyUser.rows[0].id,
    ]);

    return res
      .status(200)
      .cookie("accessToken", accessToken, accessCookieOption)
      .cookie("refreshToken", refreshToken, refreshCookieOption)
      .json({
        message: "Successfully logged in",
        data: payload,
      });
  } catch (error) {
    console.log("Error while log in: ", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const logoutUser = async (req, res) => {
  try {
    const { id } = req.user;
    await pool.query(
      "UPDATE users SET refresh_token_hash = NULL WHERE id = $1",
      [id],
    );

    res
      .status(200)
      .clearCookie("accessToken", baseCookieOptions)
      .clearCookie("refreshToken", baseCookieOptions)
      .json({
        message: "Successfully logged out",
      });
  } catch (error) {
    console.log("Error while logging out user", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
export { getUser, registerUser, loginUser, logoutUser };
