
import { Router } from "express";

import authMiddleware from "../middlewares/authMiddleware.js";

import {
  startBusiness,
  getMyBusinessesController,
  getBusinessController,
  saveBusinessInformation,
} from "../controllers/businessController.js";

import {
  businessInformationValidator,
  validateBusinessRequest,
} from "../validators/businessValidators.js";

const router = Router();

router.use(authMiddleware);

// Start or resume business onboarding.
router.post("/start", startBusiness);

// Get all businesses owned by the logged-in user.
router.get("/mine", getMyBusinessesController);

// Get a specific business.
router.get("/:id", getBusinessController);

// Save business information.
router.patch(
  "/:id/information",
  businessInformationValidator,
  validateBusinessRequest,
  saveBusinessInformation
);

export default router;
