import { RequestHandler } from "express";
import { getDB } from "../db";
import { Unit, UnitResponse } from "@shared/api";
import { ObjectId } from "mongodb";

export const createUnit: RequestHandler<unknown, UnitResponse> = async (
  req,
  res
) => {
  try {
    const { name, shortCode } = req.body;

    if (!name || !shortCode) {
      return res.status(400).json({
        success: false,
        message: "Unit name and short code are required",
      });
    }

    const db = getDB();
    const collection = db.collection<Unit>("units");

    // Check for duplicate by shortCode
    const existing = await collection.findOne({
      shortCode: { $regex: `^${shortCode.trim()}$`, $options: "i" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Unit with this short code already exists",
      });
    }

    const now = new Date().toISOString();
    const newUnit: Unit = {
      name: name.trim(),
      shortCode: shortCode.trim(),
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(newUnit);

    return res.status(201).json({
      success: true,
      data: { ...newUnit, _id: result.insertedId.toString() },
      message: "Unit created successfully",
    });
  } catch (error) {
    console.error("Create unit error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create unit",
    });
  }
};

export const getUnits: RequestHandler<unknown, UnitResponse> = async (
  _req,
  res
) => {
  try {
    const db = getDB();
    const collection = db.collection<Unit>("units");

    const units = await collection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return res.status(200).json({
      success: true,
      data: units.map((unit) => ({
        ...unit,
        _id: unit._id?.toString(),
      })),
    });
  } catch (error) {
    console.error("Get units error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch units",
    });
  }
};

export const updateUnit: RequestHandler<unknown, UnitResponse> = async (
  req,
  res
) => {
  try {
    const { id, name, shortCode } = req.body;

    if (!id || !name || !shortCode) {
      return res.status(400).json({
        success: false,
        message: "Unit ID, name, and short code are required",
      });
    }

    const db = getDB();
    const collection = db.collection<Unit>("units");

    // Check for duplicate
    const existing = await collection.findOne({
      _id: { $ne: new ObjectId(id) },
      shortCode: { $regex: `^${shortCode.trim()}$`, $options: "i" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Unit with this short code already exists",
      });
    }

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          name: name.trim(),
          shortCode: shortCode.trim(),
          updatedAt: new Date().toISOString(),
        },
      },
      { returnDocument: "after" }
    );

    if (!result.value) {
      return res.status(404).json({
        success: false,
        message: "Unit not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.value,
      message: "Unit updated successfully",
    });
  } catch (error) {
    console.error("Update unit error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update unit",
    });
  }
};

export const deleteUnit: RequestHandler<unknown, UnitResponse> = async (
  req,
  res
) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Unit ID is required",
      });
    }

    const db = getDB();
    const collection = db.collection<Unit>("units");

    const result = await collection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Unit not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Unit deleted successfully",
    });
  } catch (error) {
    console.error("Delete unit error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete unit",
    });
  }
};
