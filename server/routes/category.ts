import { RequestHandler } from "express";
import { getDB } from "../db";
import { Category, CategoryResponse } from "@shared/api";
import { ObjectId } from "mongodb";

export const createCategory: RequestHandler<unknown, CategoryResponse> = async (
  req,
  res
) => {
  try {
    const { name, description, status } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const db = getDB();
    const collection = db.collection<Category>("categories");

    // Check for duplicate
    const existingCategory = await collection.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Category with this name already exists",
      });
    }

    const now = new Date().toISOString();
    const newCategory: Category = {
      name: name.trim(),
      description: description || "",
      status: status || "active",
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(newCategory);

    return res.status(201).json({
      success: true,
      data: { ...newCategory, _id: result.insertedId.toString() },
      message: "Category created successfully",
    });
  } catch (error) {
    console.error("Create category error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create category",
    });
  }
};

export const getCategories: RequestHandler<unknown, CategoryResponse> = async (
  _req,
  res
) => {
  try {
    const db = getDB();
    const collection = db.collection<Category>("categories");

    const categories = await collection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return res.status(200).json({
      success: true,
      data: categories.map((cat) => ({
        ...cat,
        _id: cat._id?.toString(),
      })),
    });
  } catch (error) {
    console.error("Get categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

export const updateCategory: RequestHandler<unknown, CategoryResponse> = async (
  req,
  res
) => {
  try {
    const { id, name, description, status } = req.body;

    if (!id || !name) {
      return res.status(400).json({
        success: false,
        message: "Category ID and name are required",
      });
    }

    const db = getDB();
    const collection = db.collection<Category>("categories");

    // Check for duplicate
    const existingCategory = await collection.findOne({
      _id: { $ne: new ObjectId(id) },
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Category with this name already exists",
      });
    }

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          name: name.trim(),
          description: description || "",
          status: status || "active",
          updatedAt: new Date().toISOString(),
        },
      },
      { returnDocument: "after" }
    );

    if (!result.value) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.value,
      message: "Category updated successfully",
    });
  } catch (error) {
    console.error("Update category error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update category",
    });
  }
};

export const deleteCategory: RequestHandler<unknown, CategoryResponse> = async (
  req,
  res
) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Category ID is required",
      });
    }

    const db = getDB();
    const collection = db.collection<Category>("categories");

    const result = await collection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Delete category error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete category",
    });
  }
};
