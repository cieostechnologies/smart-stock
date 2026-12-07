
import Business from "../models/Business.js";

import {
  BUSINESS_STATUS,
  ONBOARDING_STATUS,
  ONBOARDING_STEPS,
} from "../utils/constants.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const normalizeOptionalString = (value) => {
  if (typeof value !== "string") return null;

  const normalized = value.trim();

  return normalized || null;
};

const getBusinessInformationFields = (data) => ({
  name: data.name.trim(),
  phone: normalizeOptionalString(data.phone),
  alternativePhone: normalizeOptionalString(data.alternativePhone),
  website: normalizeOptionalString(data.website),
  description: normalizeOptionalString(data.description),
  logo: normalizeOptionalString(data.logo),
});

const populateBusiness = (query) =>
  query
    .populate("createdBy", "firstName lastName email")
    .populate("category", "name slug industryCode type status");

// Start onboarding or resume an existing unfinished business.
export const startBusinessOnboarding = async (userId) => {
  let business = await Business.findOne({
    createdBy: userId,
    onboardingStatus: ONBOARDING_STATUS.IN_PROGRESS,
  }).sort({ createdAt: -1 });

  let created = false;

  if (!business) {
    business = await Business.create({
      createdBy: userId,
      status: BUSINESS_STATUS.INACTIVE,
      onboardingStatus: ONBOARDING_STATUS.IN_PROGRESS,
      currentOnboardingStep: ONBOARDING_STEPS.BUSINESS_INFORMATION,
      onboardingStartedAt: new Date(),
    });

    created = true;
  }

  await business.populate("createdBy", "firstName lastName email");

  return { business, created };
};

// Get all businesses created by the logged-in user.
export const getMyBusinesses = async (userId) => {
  return populateBusiness(
    Business.find({ createdBy: userId }).sort({ createdAt: -1 })
  );
};

// Get one business belonging to the logged-in user.
export const getBusinessById = async (userId, businessId) => {
  const business = await populateBusiness(
    Business.findOne({
      _id: businessId,
      createdBy: userId,
    })
  );

  if (!business) {
    throw createError("Business not found or access denied.", 404);
  }

  return business;
};

// Save or update the Business Information onboarding step.
export const updateBusinessInformation = async (
  userId,
  businessId,
  data
) => {
  const business = await Business.findOne({
    _id: businessId,
    createdBy: userId,
  });

  if (!business) {
    throw createError("Business not found or access denied.", 404);
  }

  if (business.onboardingStatus === ONBOARDING_STATUS.COMPLETED) {
    throw createError(
      "This onboarding process is already completed."
    );
  }

  const information = getBusinessInformationFields(data);

  Object.assign(business, information);

  // Move to the next onboarding stage after saving business information.
  business.currentOnboardingStep =
    ONBOARDING_STEPS.BUSINESS_CATEGORY;

  await business.save();

  return populateBusiness(
    Business.findById(business._id)
  );
};
