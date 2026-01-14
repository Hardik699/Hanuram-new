import { RequestHandler } from "express";
import { getDB } from "../db";
import { Vendor, VendorResponse } from "@shared/api";
import { ObjectId } from "mongodb";

export const createVendor: RequestHandler<unknown, VendorResponse> = async (
  req,
  res
) => {
  try {
    const { name, personName, mobileNumber, email, address } = req.body;

    if (!name || !personName || !mobileNumber) {
      return res.status(400).json({
        success: false,
        message: "Vendor name, person name, and mobile number are required",
      });
    }

    const db = getDB();
    const collection = db.collection<Vendor>("vendors");

    // Check for duplicate name
    const existingName = await collection.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existingName) {
      return res.status(409).json({
        success: false,
        message: "Vendor with this name already exists",
      });
    }

    // Check for duplicate mobile
    const existingMobile = await collection.findOne({
      mobileNumber: mobileNumber.trim(),
    });

    if (existingMobile) {
      return res.status(409).json({
        success: false,
        message: "Vendor with this mobile number already exists",
      });
    }

    const now = new Date().toISOString();
    const newVendor: Vendor = {
      name: name.trim(),
      personName: personName.trim(),
      mobileNumber: mobileNumber.trim(),
      email: email || "",
      address: address || "",
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(newVendor);

    return res.status(201).json({
      success: true,
      data: { ...newVendor, _id: result.insertedId.toString() },
      message: "Vendor created successfully",
    });
  } catch (error) {
    console.error("Create vendor error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create vendor",
    });
  }
};

export const getVendors: RequestHandler<unknown, VendorResponse> = async (
  _req,
  res
) => {
  try {
    const db = getDB();
    const collection = db.collection<Vendor>("vendors");

    const vendors = await collection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return res.status(200).json({
      success: true,
      data: vendors.map((vendor) => ({
        ...vendor,
        _id: vendor._id?.toString(),
      })),
    });
  } catch (error) {
    console.error("Get vendors error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch vendors",
    });
  }
};

export const updateVendor: RequestHandler<unknown, VendorResponse> = async (
  req,
  res
) => {
  try {
    const { id, name, personName, mobileNumber, email, address } = req.body;

    if (!id || !name || !personName || !mobileNumber) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    const db = getDB();
    const collection = db.collection<Vendor>("vendors");

    // Check for duplicate name
    const existingName = await collection.findOne({
      _id: { $ne: new ObjectId(id) },
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existingName) {
      return res.status(409).json({
        success: false,
        message: "Vendor with this name already exists",
      });
    }

    // Check for duplicate mobile
    const existingMobile = await collection.findOne({
      _id: { $ne: new ObjectId(id) },
      mobileNumber: mobileNumber.trim(),
    });

    if (existingMobile) {
      return res.status(409).json({
        success: false,
        message: "Vendor with this mobile number already exists",
      });
    }

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          name: name.trim(),
          personName: personName.trim(),
          mobileNumber: mobileNumber.trim(),
          email: email || "",
          address: address || "",
          updatedAt: new Date().toISOString(),
        },
      },
      { returnDocument: "after" }
    );

    if (!result.value) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.value,
      message: "Vendor updated successfully",
    });
  } catch (error) {
    console.error("Update vendor error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update vendor",
    });
  }
};

export const deleteVendor: RequestHandler<unknown, VendorResponse> = async (
  req,
  res
) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Vendor ID is required",
      });
    }

    const db = getDB();
    const collection = db.collection<Vendor>("vendors");

    const result = await collection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor deleted successfully",
    });
  } catch (error) {
    console.error("Delete vendor error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete vendor",
    });
  }
};
