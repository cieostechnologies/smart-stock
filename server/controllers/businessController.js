
import mongoose from "mongoose";

import {
  startBusinessOnboarding,
  getMyBusinesses,
  getBusinessById,
  completeBusinessOnboarding,
} from "../services/businessService.js";

import {
  successResponse,
  errorResponse,
} from "../utils/apiResponse.js";

// Start or resume onboarding.
export const startBusiness = async (req, res) => {
  const { business, created } = await startBusinessOnboarding(
    req.user.id
  );

  return successResponse(
    res,
    created
      ? "Business onboarding started successfully."
      : "Your existing business onboarding has been resumed.",
    { business },
    created ? 201 : 200
  );
};

// Get all businesses belonging to the logged-in user.
export const getMyBusinessesController = async (req, res) => {
  const businesses = await getMyBusinesses(req.user.id);

  return successResponse(
    res,
    "Businesses retrieved successfully.",
    { businesses }
  );
};

// Get one business.
export const getBusinessController = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, "Invalid business ID.", 400);
  }

  const business = await getBusinessById(req.user.id, id);

  return successResponse(
    res,
    "Business retrieved successfully.",
    { business }
  );
};

// Submit the complete onboarding form.
export const completeBusinessOnboardingController = async (
  req,
  res
) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, "Invalid business ID.", 400);
  }

  const business = await completeBusinessOnboarding(
    req.user.id,
    id,
    req.body
  );

  return successResponse(
    res,
    "Business onboarding completed successfully.",
    { business }
  );
};
