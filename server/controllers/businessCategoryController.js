
import mongoose from "mongoose";

import BusinessCategory from "../models/BusinessCategory.js";

import {
  BUSINESS_CATEGORY_TYPES,
  BUSINESS_CATEGORY_STATUS,
  PLATFORM_ROLES,
} from "../utils/constants.js";

import {
  successResponse,
  errorResponse,
} from "../utils/apiResponse.js";

const slugify = (value) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const isPlatformAdmin = (req) =>
  req.user?.platformRole === PLATFORM_ROLES.SUPER_ADMIN;

// GET AVAILABLE CATEGORIES
// Includes active categories and the current user's pending categories.
export const getBusinessCategories = async (req, res) => {
  const { search = "" } = req.query;

  const query = {
    isActive: true,
    $or: [
      { status: BUSINESS_CATEGORY_STATUS.ACTIVE },
      {
        status: BUSINESS_CATEGORY_STATUS.PENDING,
        createdBy: req.user.id,
      },
    ],
  };

  if (search.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    query.name = {
      $regex: escapedSearch,
      $options: "i",
    };
  }

  const categories = await BusinessCategory.find(query)
    .select(
      "name slug industryCode description type status"
    )
    .sort({ type: 1, name: 1 })
    .lean();

  return successResponse(
    res,
    "Business categories retrieved successfully.",
    categories
  );
};

// GET CATEGORIES SUBMITTED BY CURRENT USER
export const getMyBusinessCategories = async (req, res) => {
  const categories = await BusinessCategory.find({
    createdBy: req.user.id,
  })
    .select(
      "name slug description type status createdAt approvedAt"
    )
    .sort({ createdAt: -1 })
    .lean();

  return successResponse(
    res,
    "Your submitted categories retrieved successfully.",
    categories
  );
};

// CREATE CUSTOM CATEGORY
export const createBusinessCategory = async (req, res) => {
  const { name, description } = req.body;

  if (!name || typeof name !== "string" || !name.trim()) {
    return errorResponse(
      res,
      "Business category name is required.",
      400
    );
  }

  const trimmedName = name.trim();

  if (trimmedName.length > 100) {
    return errorResponse(
      res,
      "Category name cannot exceed 100 characters.",
      400
    );
  }

  if (
    description &&
    (typeof description !== "string" ||
      description.trim().length > 300)
  ) {
    return errorResponse(
      res,
      "Category description cannot exceed 300 characters.",
      400
    );
  }

  const slug = slugify(trimmedName);

  if (!slug) {
    return errorResponse(
      res,
      "Please provide a valid category name.",
      400
    );
  }

  const existingCategory = await BusinessCategory.findOne({
    slug,
  });

  if (existingCategory) {
    return errorResponse(
      res,
      "This category already exists. Please select it from the available categories.",
      409
    );
  }

  try {
    const category = await BusinessCategory.create({
      name: trimmedName,
      slug,
      description: description?.trim() || null,
      type: BUSINESS_CATEGORY_TYPES.CUSTOM,
      status: BUSINESS_CATEGORY_STATUS.PENDING,
      createdBy: req.user.id,
    });

    return successResponse(
      res,
      "Your custom category has been submitted for approval. You can use it for your business.",
      category,
      201
    );
  } catch (error) {
    if (error.code === 11000) {
      return errorResponse(
        res,
        "This category already exists. Please select it from the available categories.",
        409
      );
    }

    throw error;
  }
};

// APPROVE CUSTOM CATEGORY
export const approveBusinessCategory = async (req, res) => {
  if (!isPlatformAdmin(req)) {
    return errorResponse(
      res,
      "You are not authorized to approve categories.",
      403
    );
  }

  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return errorResponse(res, "Invalid category ID.", 400);
  }

  const category = await BusinessCategory.findOneAndUpdate(
    {
      _id: id,
      type: BUSINESS_CATEGORY_TYPES.CUSTOM,
      status: BUSINESS_CATEGORY_STATUS.PENDING,
    },
    {
      $set: {
        status: BUSINESS_CATEGORY_STATUS.ACTIVE,
        approvedBy: req.user.id,
        approvedAt: new Date(),
        isActive: true,
      },
    },
    { new: true, runValidators: true }
  );

  if (!category) {
    return errorResponse(
      res,
      "Pending custom category not found.",
      404
    );
  }

  return successResponse(
    res,
    "Business category approved successfully.",
    category
  );
};

// REJECT CUSTOM CATEGORY
export const rejectBusinessCategory = async (req, res) => {
  if (!isPlatformAdmin(req)) {
    return errorResponse(
      res,
      "You are not authorized to reject categories.",
      403
    );
  }

  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return errorResponse(res, "Invalid category ID.", 400);
  }

  const category = await BusinessCategory.findOneAndUpdate(
    {
      _id: id,
      type: BUSINESS_CATEGORY_TYPES.CUSTOM,
      status: BUSINESS_CATEGORY_STATUS.PENDING,
    },
    {
      $set: {
        status: BUSINESS_CATEGORY_STATUS.REJECTED,
        isActive: false,
      },
    },
    { new: true, runValidators: true }
  );

  if (!category) {
    return errorResponse(
      res,
      "Pending custom category not found.",
      404
    );
  }

  return successResponse(
    res,
    "Business category rejected.",
    category
  );
};
