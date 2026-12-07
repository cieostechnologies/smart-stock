
import { Router } from "express";

import authMiddleware from "../middlewares/authMiddleware.js";

import {
  getBusinessCategories,
  getMyBusinessCategories,
  createBusinessCategory,
  approveBusinessCategory,
  rejectBusinessCategory,
} from "../controllers/businessCategoryController.js";

const router = Router();

// All category operations require authentication.
router.use(authMiddleware);

router.get("/", getBusinessCategories);

router.get("/mine", getMyBusinessCategories);

router.post("/", createBusinessCategory);

router.patch("/:id/approve", approveBusinessCategory);

router.patch("/:id/reject", rejectBusinessCategory);

export default router;
