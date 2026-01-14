import { RequestHandler } from "express";
import { AuthResponse, LoginRequest } from "@shared/api";

const DEFAULT_USERNAME = process.env.ADMIN_USERNAME || "admin";
const DEFAULT_PASSWORD = process.env.ADMIN_PASSWORD || "admin";

export const handleLogin: RequestHandler<
  unknown,
  AuthResponse,
  LoginRequest
> = (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: "Username and password are required",
    });
  }

  if (username === DEFAULT_USERNAME && password === DEFAULT_PASSWORD) {
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token: "admin_token_" + Date.now(),
    });
  }

  return res.status(401).json({
    success: false,
    message: "Invalid username or password",
  });
};

export const handleLogout: RequestHandler = (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};
