/**
 * Shared code between client and server
 * Database schemas and API types
 */

// ============= AUTH TYPES =============
export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

// ============= CATEGORY TYPES =============
export interface Category {
  _id?: string;
  name: string;
  description?: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface CategoryResponse {
  success: boolean;
  data?: Category | Category[];
  message?: string;
}

// ============= SUB CATEGORY TYPES =============
export interface SubCategory {
  _id?: string;
  categoryId: string;
  categoryName: string;
  name: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface SubCategoryResponse {
  success: boolean;
  data?: SubCategory | SubCategory[];
  message?: string;
}

// ============= UNIT TYPES =============
export interface Unit {
  _id?: string;
  name: string;
  shortCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface UnitResponse {
  success: boolean;
  data?: Unit | Unit[];
  message?: string;
}

// ============= VENDOR TYPES =============
export interface Vendor {
  _id?: string;
  name: string;
  personName: string;
  mobileNumber: string;
  email?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VendorResponse {
  success: boolean;
  data?: Vendor | Vendor[];
  message?: string;
}

// ============= PRICE LOG TYPES =============
export interface PriceLog {
  _id?: string;
  rmId: string;
  vendorId: string;
  vendorName: string;
  oldPrice: number;
  newPrice: number;
  date: string;
  timestamp: number;
}

// ============= RAW MATERIAL TYPES =============
export interface RawMaterial {
  _id?: string;
  code: string;
  name: string;
  categoryId: string;
  categoryName: string;
  subCategoryId: string;
  subCategoryName: string;
  unit: string;
  hsnCode?: string;
  lastAddedPrice: number;
  lastVendorName: string;
  lastAddedDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface RawMaterialVendorInfo {
  vendorId: string;
  vendorName: string;
  quantity: number;
  unit: string;
  price: number;
  date: string;
  timestamp: number;
}

export interface RawMaterialResponse {
  success: boolean;
  data?: RawMaterial | RawMaterial[];
  message?: string;
}

// ============= RECIPE TYPES =============
export interface RecipeRM {
  rmId: string;
  rmName: string;
  quantity: number;
  unit: string;
  price: number;
  vendorName: string;
  moisture: number;
  yield: number;
  totalPrice: number;
  pricePerKg: number;
}

export interface Recipe {
  _id?: string;
  code: string;
  name: string;
  batchSize: number;
  unit: string;
  rawMaterials: RecipeRM[];
  totalRawMaterialCost: number;
  pricePerUnit: number;
  createdAt: string;
  updatedAt: string;
}

export interface RecipeHistory {
  _id?: string;
  recipeId: string;
  recipeName: string;
  batchSize: number;
  unit: string;
  rawMaterials: RecipeRM[];
  totalRawMaterialCost: number;
  pricePerUnit: number;
  timestamp: number;
  createdAt: string;
}

export interface RecipeResponse {
  success: boolean;
  data?: Recipe | Recipe[] | RecipeHistory[];
  message?: string;
}

// ============= DATABASE STATUS =============
export interface DBStatus {
  connected: boolean;
  message: string;
  timestamp: string;
}

export interface DemoResponse {
  message: string;
}
