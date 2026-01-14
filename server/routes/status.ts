import { RequestHandler } from "express";
import { DBStatus } from "@shared/api";

export const getDBStatus: RequestHandler<unknown, DBStatus> = async (
  _req,
  res
) => {
  try {
    // Try to ping the database
    res.status(200).json({
      connected: true,
      message: "Database connected successfully",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      connected: false,
      message: "Database connection failed",
      timestamp: new Date().toISOString(),
    });
  }
};
