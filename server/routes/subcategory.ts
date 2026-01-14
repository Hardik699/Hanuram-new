import { RequestHandler } from "express";
import { getDB } from "../db";
import { SubCategory, SubCategoryResponse } from "@shared/api";
import { ObjectId } from "mongodb";

export const createSubCategory: RequestHandler<
  unknown,
  SubCategoryResponse
> = async (req, res) => {
  try {
    const { categoryId, categoryName, name, status } = req.body;

    if (!categoryId || !name) {
      return res.status(400).json({
        success: false,
        message: "Category and sub-category name are required",
      });
    }

    const db = getDB();
    const collection = db.collection<SubCategory>("subcategories");

    // Check for duplicate
    const existing = await collection.findOne({
      categoryId,
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Sub-category with this name already exists in this category",
      });
    }

    const now = new Date().toISOString();
    const newSubCategory: SubCategory = {
      categoryId,
      categoryName: categoryName || "",
      name: name.trim(),
      status: status || "active",
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(newSubCategory);

    return res.status(201).json({
      success: true,
      data: { ...newSubCategory, _id: result.insertedId.toString() },
      message: "Sub-category created successfully",
    });
  } catch (error) {
    console.error("Create sub-category error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create sub-category",
    });
  }
};

export const getSubCategories: RequestHandler<
  unknown,
  SubCategoryResponse
> = async (req, res) => {
  try {
    const { categoryId } = req.query;
    const db = getDB();
    const collection = db.collection<SubCategory>("subcategories");

    let query: any = {};
    if (categoryId) {
      query.categoryId = categoryId;
    }

    const subCategories = await collection
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return res.status(200).json({
      success: true,
      data: subCategories.map((sub) => ({
        ...sub,
        _id: sub._id?.toString(),
      })),
    });
  } catch (error) {
    console.error("Get sub-categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch sub-categories",
    });
  }
};

export const updateSubCategory: RequestHandler<
  unknown,
  SubCategoryResponse
> = async (req, res) => {
  try {
    const { id, categoryId, categoryName, name, status } = req.body;

    if (!id || !categoryId || !name) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const db = getDB();
    const collection = db.collection<SubCategory>("subcategories");

    // Check for duplicate
    const existing = await collection.findOne({
      _id: { $ne: new ObjectId(id) },
      categoryId,
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Sub-category with this name already exists in this category",
      });
    }

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          categoryId,
          categoryName: categoryName || "",
          name: name.trim(),
          status: status || "active",
          updatedAt: new Date().toISOString(),
        },
      },
      { returnDocument: "after" }
    );

    if (!result.value) {
      return res.status(404).json({
        success: false,
        message: "Sub-category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.value,
      message: "Sub-category updated successfully",
    });
  } catch (error) {
    console.error("Update sub-category error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update sub-category",
    });
  }
};

export const deleteSubCategory: RequestHandler<
  unknown,
  SubCategoryResponse
> = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Sub-category ID is required",
      });
    }

    const db = getDB();
    const collection = db.collection<SubCategory>("subcategories");

    const result = await collection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Sub-category not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sub-category deleted successfully",
    });
  } catch (error) {
    console.error("Delete sub-category error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete sub-category",
    });
  }
};
