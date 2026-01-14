import { RequestHandler } from "express";
import { getDB } from "../db";
import {
  RawMaterial,
  RawMaterialResponse,
  RawMaterialVendorInfo,
  PriceLog,
} from "@shared/api";
import { ObjectId } from "mongodb";

// Helper to generate RM code
async function generateRMCode(): Promise<string> {
  const db = getDB();
  const collection = db.collection<RawMaterial>("rawmaterials");
  const lastRM = await collection
    .find({})
    .sort({ createdAt: -1 })
    .limit(1)
    .toArray();

  if (lastRM.length === 0) {
    return "RM001";
  }

  const lastCode = lastRM[0].code;
  const lastNumber = parseInt(lastCode.replace("RM", "")) || 0;
  const newNumber = lastNumber + 1;
  return `RM${String(newNumber).padStart(3, "0")}`;
}

export const createRawMaterial: RequestHandler<
  unknown,
  RawMaterialResponse
> = async (req, res) => {
  try {
    const {
      name,
      categoryId,
      categoryName,
      subCategoryId,
      subCategoryName,
      unit,
      hsnCode,
      vendorId,
      vendorName,
      quantity,
      price,
    } = req.body;

    if (
      !name ||
      !categoryId ||
      !subCategoryId ||
      !unit ||
      !vendorId ||
      !quantity ||
      !price
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    const db = getDB();
    const collection = db.collection<RawMaterial>("rawmaterials");

    // Check for duplicate name
    const existing = await collection.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Raw Material with this name already exists",
      });
    }

    const code = await generateRMCode();
    const now = new Date().toISOString();

    const newRM: RawMaterial = {
      code,
      name: name.trim(),
      categoryId,
      categoryName,
      subCategoryId,
      subCategoryName,
      unit,
      hsnCode: hsnCode || "",
      lastAddedPrice: parseFloat(price),
      lastVendorName: vendorName,
      lastAddedDate: now,
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(newRM);
    const rmId = result.insertedId.toString();

    // Create vendor info entry
    const vendorInfoCollection =
      db.collection<RawMaterialVendorInfo>("rm_vendor_info");
    await vendorInfoCollection.insertOne({
      rmId,
      vendorId,
      vendorName,
      quantity: parseFloat(quantity),
      unit,
      price: parseFloat(price),
      date: now,
      timestamp: Date.now(),
    } as any);

    // Create price log
    const logCollection = db.collection<PriceLog>("price_logs");
    await logCollection.insertOne({
      rmId,
      vendorId,
      vendorName,
      oldPrice: 0,
      newPrice: parseFloat(price),
      date: now,
      timestamp: Date.now(),
    } as any);

    return res.status(201).json({
      success: true,
      data: { ...newRM, _id: rmId },
      message: "Raw Material created successfully",
    });
  } catch (error) {
    console.error("Create raw material error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create raw material",
    });
  }
};

export const getRawMaterials: RequestHandler<
  unknown,
  RawMaterialResponse
> = async (req, res) => {
  try {
    const { categoryId, subCategoryId, vendorId } = req.query;
    const db = getDB();
    const collection = db.collection<RawMaterial>("rawmaterials");

    let query: any = {};
    if (categoryId) query.categoryId = categoryId;
    if (subCategoryId) query.subCategoryId = subCategoryId;

    let rawMaterials = await collection
      .find(query)
      .sort({ updatedAt: -1 })
      .toArray();

    // If vendorId filter is applied, filter by vendor in vendor info
    if (vendorId) {
      const vendorInfoCollection =
        db.collection<RawMaterialVendorInfo>("rm_vendor_info");
      const rmIds = await vendorInfoCollection
        .find({ vendorId: vendorId as string })
        .distinct("rmId");

      rawMaterials = rawMaterials.filter((rm) =>
        rmIds.includes(rm._id?.toString() || "")
      );
    }

    return res.status(200).json({
      success: true,
      data: rawMaterials.map((rm) => ({
        ...rm,
        _id: rm._id?.toString(),
      })),
    });
  } catch (error) {
    console.error("Get raw materials error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch raw materials",
    });
  }
};

export const updateRMPrice: RequestHandler<
  unknown,
  RawMaterialResponse
> = async (req, res) => {
  try {
    const { rmId, vendorId, vendorName, quantity, newPrice } = req.body;

    if (!rmId || !vendorId || !newPrice) {
      return res.status(400).json({
        success: false,
        message: "Raw Material ID, vendor ID, and price are required",
      });
    }

    const db = getDB();
    const rmCollection = db.collection<RawMaterial>("rawmaterials");

    const rm = await rmCollection.findOne({
      _id: new ObjectId(rmId),
    });

    if (!rm) {
      return res.status(404).json({
        success: false,
        message: "Raw Material not found",
      });
    }

    const now = new Date().toISOString();
    const oldPrice = rm.lastAddedPrice;

    // Update RM with new price
    await rmCollection.updateOne(
      { _id: new ObjectId(rmId) },
      {
        $set: {
          lastAddedPrice: parseFloat(newPrice),
          lastVendorName: vendorName,
          lastAddedDate: now,
          updatedAt: now,
        },
      }
    );

    // Add vendor info
    const vendorInfoCollection =
      db.collection<RawMaterialVendorInfo>("rm_vendor_info");
    await vendorInfoCollection.insertOne({
      rmId,
      vendorId,
      vendorName,
      quantity: parseFloat(quantity),
      unit: rm.unit,
      price: parseFloat(newPrice),
      date: now,
      timestamp: Date.now(),
    } as any);

    // Create price log
    const logCollection = db.collection<PriceLog>("price_logs");
    await logCollection.insertOne({
      rmId,
      vendorId,
      vendorName,
      oldPrice,
      newPrice: parseFloat(newPrice),
      date: now,
      timestamp: Date.now(),
    } as any);

    return res.status(200).json({
      success: true,
      message: "Price updated successfully",
    });
  } catch (error) {
    console.error("Update RM price error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update price",
    });
  }
};

export const getRMVendorInfo: RequestHandler<
  unknown,
  RawMaterialResponse
> = async (req, res) => {
  try {
    const { rmId } = req.query;

    if (!rmId) {
      return res.status(400).json({
        success: false,
        message: "Raw Material ID is required",
      });
    }

    const db = getDB();
    const vendorInfoCollection =
      db.collection<RawMaterialVendorInfo>("rm_vendor_info");

    const vendorInfos = await vendorInfoCollection
      .find({ rmId: rmId as string })
      .sort({ timestamp: -1 })
      .toArray();

    return res.status(200).json({
      success: true,
      data: vendorInfos as any,
    });
  } catch (error) {
    console.error("Get RM vendor info error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch vendor info",
    });
  }
};

export const getPriceLogs: RequestHandler<
  unknown,
  RawMaterialResponse
> = async (req, res) => {
  try {
    const { rmId } = req.query;

    if (!rmId) {
      return res.status(400).json({
        success: false,
        message: "Raw Material ID is required",
      });
    }

    const db = getDB();
    const logCollection = db.collection<PriceLog>("price_logs");

    const logs = await logCollection
      .find({ rmId: rmId as string })
      .sort({ timestamp: -1 })
      .toArray();

    return res.status(200).json({
      success: true,
      data: logs as any,
    });
  } catch (error) {
    console.error("Get price logs error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch price logs",
    });
  }
};

export const deleteRawMaterial: RequestHandler<
  unknown,
  RawMaterialResponse
> = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Raw Material ID is required",
      });
    }

    const db = getDB();
    const collection = db.collection<RawMaterial>("rawmaterials");

    const result = await collection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Raw Material not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Raw Material deleted successfully",
    });
  } catch (error) {
    console.error("Delete raw material error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete raw material",
    });
  }
};
