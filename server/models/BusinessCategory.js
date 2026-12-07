
import mongoose from "mongoose";

import {
  BUSINESS_INDUSTRIES,
  BUSINESS_CATEGORY_TYPES,
  BUSINESS_CATEGORY_STATUS,
} from "../utils/constants.js";

const businessCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    industryCode: {
      type: String,
      enum: BUSINESS_INDUSTRIES,
      default: null,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: null,
    },

    type: {
      type: String,
      enum: Object.values(BUSINESS_CATEGORY_TYPES),
      default: BUSINESS_CATEGORY_TYPES.SYSTEM,
      required: true,
    },

    status: {
      type: String,
      enum: Object.values(BUSINESS_CATEGORY_STATUS),
      default: BUSINESS_CATEGORY_STATUS.ACTIVE,
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

businessCategorySchema.index(
  { slug: 1 },
  { unique: true }
);

businessCategorySchema.index({
  status: 1,
  isActive: 1,
  type: 1,
});

businessCategorySchema.index({
  createdBy: 1,
  status: 1,
});

const BusinessCategory =
  mongoose.models.BusinessCategory ||
  mongoose.model("BusinessCategory", businessCategorySchema);

export default BusinessCategory;
