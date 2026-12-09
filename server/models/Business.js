
import mongoose from "mongoose";

import {
  BUSINESS_STATUS,
  ONBOARDING_STATUS,
  ONBOARDING_STEPS,
} from "../utils/constants.js";

const headquartersSchema = new mongoose.Schema(
  {
    address: {
      type: String,
      trim: true,
      default: null,
    },
    city: {
      type: String,
      trim: true,
      default: null,
    },
    state: {
      type: String,
      trim: true,
      default: null,
    },
    country: {
      type: String,
      trim: true,
      default: "Nigeria",
    },
    postalCode: {
      type: String,
      trim: true,
      default: null,
    },
  },
  { _id: false }
);

const staffSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      trim: true,
      maxlength: 150,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
    },
    role: {
      type: String,
      trim: true,
      default: "staff",
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
    invitationStatus: {
      type: String,
      enum: ["not_invited", "pending"],
      default: "not_invited",
    },
  },
  { timestamps: true }
);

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

    headquarters: {
      type: headquartersSchema,
      default: () => ({}),
    },

    // Flexible business preferences, e.g. currency and inventory settings.
    settings: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },

    // These are onboarding staff records, not authenticated user accounts.
    staff: {
      type: [staffSchema],
      default: [],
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
