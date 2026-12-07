
import mongoose from "mongoose";

import {
  BUSINESS_STATUS,
  ONBOARDING_STATUS,
  ONBOARDING_STEPS,
} from "../utils/constants.js";

const businessSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: 150,
      default: null,
    },

    phone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: null,
    },

    alternativePhone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: null,
    },

    website: {
      type: String,
      trim: true,
      maxlength: 255,
      default: null,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: null,
    },

    logo: {
      type: String,
      trim: true,
      default: null,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BusinessCategory",
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: Object.values(BUSINESS_STATUS),
      default: BUSINESS_STATUS.INACTIVE,
    },

    onboardingStatus: {
      type: String,
      enum: Object.values(ONBOARDING_STATUS),
      default: ONBOARDING_STATUS.IN_PROGRESS,
    },

    currentOnboardingStep: {
      type: String,
      enum: Object.values(ONBOARDING_STEPS),
      default: ONBOARDING_STEPS.BUSINESS_INFORMATION,
    },

    onboardingStartedAt: {
      type: Date,
      default: Date.now,
    },

    onboardingCompletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

businessSchema.index({ createdBy: 1, createdAt: -1 });
businessSchema.index({ category: 1 });

const Business =
  mongoose.models.Business ||
  mongoose.model("Business", businessSchema);

export default Business;
