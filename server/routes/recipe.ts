import { RequestHandler } from "express";
import { getDB } from "../db";
import { Recipe, RecipeRM, RecipeResponse, RecipeHistory } from "@shared/api";
import { ObjectId } from "mongodb";

// Helper to generate Recipe code
async function generateRecipeCode(): Promise<string> {
  const db = getDB();
  const collection = db.collection<Recipe>("recipes");
  const lastRecipe = await collection
    .find({})
    .sort({ createdAt: -1 })
    .limit(1)
    .toArray();

  if (lastRecipe.length === 0) {
    return "RES001";
  }

  const lastCode = lastRecipe[0].code;
  const lastNumber = parseInt(lastCode.replace("RES", "")) || 0;
  const newNumber = lastNumber + 1;
  return `RES${String(newNumber).padStart(3, "0")}`;
}

// Helper to calculate recipe totals
function calculateRecipeTotals(
  rawMaterials: RecipeRM[],
  batchSize: number
): { totalCost: number; pricePerUnit: number } {
  const totalCost = rawMaterials.reduce((sum, rm) => sum + rm.totalPrice, 0);
  const pricePerUnit = batchSize > 0 ? totalCost / batchSize : 0;
  return { totalCost, pricePerUnit };
}

export const createRecipe: RequestHandler<
  unknown,
  RecipeResponse
> = async (req, res) => {
  try {
    const { name, batchSize, unit } = req.body;

    if (!name || !batchSize || !unit) {
      return res.status(400).json({
        success: false,
        message: "Recipe name, batch size, and unit are required",
      });
    }

    const db = getDB();
    const collection = db.collection<Recipe>("recipes");

    // Check for duplicate
    const existing = await collection.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Recipe with this name already exists",
      });
    }

    const code = await generateRecipeCode();
    const now = new Date().toISOString();

    const newRecipe: Recipe = {
      code,
      name: name.trim(),
      batchSize: parseFloat(batchSize),
      unit,
      rawMaterials: [],
      totalRawMaterialCost: 0,
      pricePerUnit: 0,
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(newRecipe);

    return res.status(201).json({
      success: true,
      data: { ...newRecipe, _id: result.insertedId.toString() },
      message: "Recipe created successfully",
    });
  } catch (error) {
    console.error("Create recipe error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create recipe",
    });
  }
};

export const getRecipes: RequestHandler<
  unknown,
  RecipeResponse
> = async (_req, res) => {
  try {
    const db = getDB();
    const collection = db.collection<Recipe>("recipes");

    const recipes = await collection
      .find({})
      .sort({ updatedAt: -1 })
      .toArray();

    return res.status(200).json({
      success: true,
      data: recipes.map((recipe) => ({
        ...recipe,
        _id: recipe._id?.toString(),
      })),
    });
  } catch (error) {
    console.error("Get recipes error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch recipes",
    });
  }
};

export const addRawMaterialToRecipe: RequestHandler<
  unknown,
  RecipeResponse
> = async (req, res) => {
  try {
    const {
      recipeId,
      rmId,
      rmName,
      quantity,
      unit,
      price,
      vendorName,
      moisture,
      yieldValue,
    } = req.body;

    if (!recipeId || !rmId || !quantity || !unit || !price) {
      return res.status(400).json({
        success: false,
        message: "All RM fields are required",
      });
    }

    const db = getDB();
    const collection = db.collection<Recipe>("recipes");

    const recipe = await collection.findOne({
      _id: new ObjectId(recipeId),
    });

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    // Check if RM already added
    if (recipe.rawMaterials.some((rm) => rm.rmId === rmId)) {
      return res.status(409).json({
        success: false,
        message: "This raw material is already added to the recipe",
      });
    }

    const totalPrice = parseFloat(quantity) * parseFloat(price);
    const pricePerKg = parseFloat(yieldValue)
      ? totalPrice / parseFloat(yieldValue)
      : totalPrice;

    const newRM: RecipeRM = {
      rmId,
      rmName,
      quantity: parseFloat(quantity),
      unit,
      price: parseFloat(price),
      vendorName,
      moisture: parseFloat(moisture) || 0,
      yield: parseFloat(yieldValue) || 0,
      totalPrice,
      pricePerKg,
    };

    recipe.rawMaterials.push(newRM);
    const { totalCost, pricePerUnit } = calculateRecipeTotals(
      recipe.rawMaterials,
      recipe.batchSize
    );

    const now = new Date().toISOString();

    await collection.updateOne(
      { _id: new ObjectId(recipeId) },
      {
        $set: {
          rawMaterials: recipe.rawMaterials,
          totalRawMaterialCost: totalCost,
          pricePerUnit,
          updatedAt: now,
        },
      }
    );

    // Create history snapshot
    const historyCollection = db.collection<RecipeHistory>("recipe_history");
    await historyCollection.insertOne({
      recipeId,
      recipeName: recipe.name,
      batchSize: recipe.batchSize,
      unit: recipe.unit,
      rawMaterials: recipe.rawMaterials,
      totalRawMaterialCost: totalCost,
      pricePerUnit,
      timestamp: Date.now(),
      createdAt: now,
    } as any);

    return res.status(200).json({
      success: true,
      message: "Raw material added to recipe successfully",
    });
  } catch (error) {
    console.error("Add RM to recipe error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add raw material to recipe",
    });
  }
};

export const removeRawMaterialFromRecipe: RequestHandler<
  unknown,
  RecipeResponse
> = async (req, res) => {
  try {
    const { recipeId, rmId } = req.body;

    if (!recipeId || !rmId) {
      return res.status(400).json({
        success: false,
        message: "Recipe ID and RM ID are required",
      });
    }

    const db = getDB();
    const collection = db.collection<Recipe>("recipes");

    const recipe = await collection.findOne({
      _id: new ObjectId(recipeId),
    });

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    recipe.rawMaterials = recipe.rawMaterials.filter((rm) => rm.rmId !== rmId);
    const { totalCost, pricePerUnit } = calculateRecipeTotals(
      recipe.rawMaterials,
      recipe.batchSize
    );

    const now = new Date().toISOString();

    await collection.updateOne(
      { _id: new ObjectId(recipeId) },
      {
        $set: {
          rawMaterials: recipe.rawMaterials,
          totalRawMaterialCost: totalCost,
          pricePerUnit,
          updatedAt: now,
        },
      }
    );

    // Create history snapshot
    const historyCollection = db.collection<RecipeHistory>("recipe_history");
    await historyCollection.insertOne({
      recipeId,
      recipeName: recipe.name,
      batchSize: recipe.batchSize,
      unit: recipe.unit,
      rawMaterials: recipe.rawMaterials,
      totalRawMaterialCost: totalCost,
      pricePerUnit,
      timestamp: Date.now(),
      createdAt: now,
    } as any);

    return res.status(200).json({
      success: true,
      message: "Raw material removed from recipe",
    });
  } catch (error) {
    console.error("Remove RM from recipe error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to remove raw material",
    });
  }
};

export const updateRMInRecipe: RequestHandler<
  unknown,
  RecipeResponse
> = async (req, res) => {
  try {
    const {
      recipeId,
      rmId,
      quantity,
      price,
      moisture,
      yieldValue,
      vendorName,
    } = req.body;

    if (!recipeId || !rmId || !quantity || !price) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    const db = getDB();
    const collection = db.collection<Recipe>("recipes");

    const recipe = await collection.findOne({
      _id: new ObjectId(recipeId),
    });

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    const rmIndex = recipe.rawMaterials.findIndex((rm) => rm.rmId === rmId);
    if (rmIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Raw material not found in recipe",
      });
    }

    const totalPrice = parseFloat(quantity) * parseFloat(price);
    const pricePerKg = parseFloat(yieldValue)
      ? totalPrice / parseFloat(yieldValue)
      : totalPrice;

    recipe.rawMaterials[rmIndex] = {
      ...recipe.rawMaterials[rmIndex],
      quantity: parseFloat(quantity),
      price: parseFloat(price),
      vendorName,
      moisture: parseFloat(moisture) || 0,
      yield: parseFloat(yieldValue) || 0,
      totalPrice,
      pricePerKg,
    };

    const { totalCost, pricePerUnit } = calculateRecipeTotals(
      recipe.rawMaterials,
      recipe.batchSize
    );

    const now = new Date().toISOString();

    await collection.updateOne(
      { _id: new ObjectId(recipeId) },
      {
        $set: {
          rawMaterials: recipe.rawMaterials,
          totalRawMaterialCost: totalCost,
          pricePerUnit,
          updatedAt: now,
        },
      }
    );

    // Create history snapshot
    const historyCollection = db.collection<RecipeHistory>("recipe_history");
    await historyCollection.insertOne({
      recipeId,
      recipeName: recipe.name,
      batchSize: recipe.batchSize,
      unit: recipe.unit,
      rawMaterials: recipe.rawMaterials,
      totalRawMaterialCost: totalCost,
      pricePerUnit,
      timestamp: Date.now(),
      createdAt: now,
    } as any);

    return res.status(200).json({
      success: true,
      message: "Raw material updated in recipe",
    });
  } catch (error) {
    console.error("Update RM in recipe error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update raw material in recipe",
    });
  }
};

export const getRecipeHistory: RequestHandler<
  unknown,
  RecipeResponse
> = async (req, res) => {
  try {
    const { recipeId } = req.query;

    if (!recipeId) {
      return res.status(400).json({
        success: false,
        message: "Recipe ID is required",
      });
    }

    const db = getDB();
    const historyCollection = db.collection<RecipeHistory>("recipe_history");

    const history = await historyCollection
      .find({ recipeId: recipeId as string })
      .sort({ timestamp: -1 })
      .toArray();

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error("Get recipe history error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch recipe history",
    });
  }
};

export const deleteRecipe: RequestHandler<
  unknown,
  RecipeResponse
> = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Recipe ID is required",
      });
    }

    const db = getDB();
    const collection = db.collection<Recipe>("recipes");

    const result = await collection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Recipe deleted successfully",
    });
  } catch (error) {
    console.error("Delete recipe error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete recipe",
    });
  }
};
