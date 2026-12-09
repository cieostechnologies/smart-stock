
import { Router } from "express";

import authMiddleware from "../middlewares/authMiddleware.js";

import {
  startBusiness,
  getMyBusinessesController,
  getBusinessController,
  completeBusinessOnboardingController,
} from "../controllers/businessController.js";

import {
  businessOnboardingValidator,
  validateBusinessRequest,
} from "../validators/businessValidators.js";

const router = Router();

router.use(authMiddleware);

// Start or resume a draft business.
router.post("/start", startBusiness);

// Get all businesses owned by the logged-in user.
router.get("/mine", getMyBusinessesController);

// Get one business.
router.get("/:id", getBusinessController);

// Submit all six onboarding steps in one request.
router.patch(
  "/:id/complete",
  businessOnboardingValidator,
  validateBusinessRequest,
  completeBusinessOnboardingController
);

export default router;
