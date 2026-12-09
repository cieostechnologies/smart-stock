
import mongoose from "mongoose";
import { body, validationResult } from "express-validator";

export const businessOnboardingValidator = [
  // Business information
  body("information")
    .exists()
    .withMessage("Business information is required.")
    .bail()
    .isObject()
    .withMessage("Business information must be an object."),

  body("information.name")
    .exists()
    .withMessage("Business name is required.")
    .bail()
    .isString()
    .withMessage("Business name must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Business name is required.")
    .bail()
    .isLength({ max: 150 })
    .withMessage("Business name cannot exceed 150 characters."),

  body("information.phone")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Phone number must be text.")
    .bail()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Phone number cannot exceed 30 characters.")
    .bail()
    .matches(/^[+0-9()\-\s.]+$/)
    .withMessage("Phone number contains invalid characters."),

  body("information.alternativePhone")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Alternative phone number must be text.")
    .bail()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Alternative phone number cannot exceed 30 characters.")
    .bail()
    .matches(/^[+0-9()\-\s.]+$/)
    .withMessage("Alternative phone number contains invalid characters."),

  body("information.website")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Website must be text.")
    .bail()
    .trim()
    .isURL({
      protocols: ["http", "https"],
      require_protocol: true,
    })
    .withMessage(
      "Enter a valid website address starting with https:// or http://."
    ),

  body("information.description")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Description must be text.")
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description cannot exceed 1000 characters."),

  body("information.logo")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Logo must be a valid reference.")
    .bail()
    .trim()
    .isLength({ max: 2048 })
    .withMessage("Logo reference is too long."),

  // Business category
  body("category.categoryId")
    .exists()
    .withMessage("Please select a business category.")
    .bail()
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Please select a valid business category."),

  // Headquarters
  body("headquarters")
    .exists()
    .withMessage("Headquarters information is required.")
    .bail()
    .isObject()
    .withMessage("Headquarters information must be an object."),

  body("headquarters.address")
    .exists()
    .withMessage("Headquarters address is required.")
    .bail()
    .isString()
    .withMessage("Headquarters address must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Headquarters address is required.")
    .bail()
    .isLength({ max: 250 })
    .withMessage("Headquarters address cannot exceed 250 characters."),

  body("headquarters.city")
    .exists()
    .withMessage("Headquarters city is required.")
    .bail()
    .isString()
    .withMessage("Headquarters city must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Headquarters city is required.")
    .bail()
    .isLength({ max: 100 })
    .withMessage("City cannot exceed 100 characters."),

  body("headquarters.state")
    .exists()
    .withMessage("Headquarters state is required.")
    .bail()
    .isString()
    .withMessage("Headquarters state must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Headquarters state is required.")
    .bail()
    .isLength({ max: 100 })
    .withMessage("State cannot exceed 100 characters."),

  body("headquarters.country")
    .exists()
    .withMessage("Headquarters country is required.")
    .bail()
    .isString()
    .withMessage("Headquarters country must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Headquarters country is required.")
    .bail()
    .isLength({ max: 100 })
    .withMessage("Country cannot exceed 100 characters."),

  body("headquarters.postalCode")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Postal code must be text.")
    .bail()
    .trim()
    .isLength({ max: 20 })
    .withMessage("Postal code cannot exceed 20 characters."),

  // Settings
  body("settings")
    .optional()
    .isObject()
    .withMessage("Business settings must be an object."),

  // Staff
  body("staff")
    .optional()
    .isArray()
    .withMessage("Staff must be an array."),

  body("staff.*.fullName")
    .if(body("staff").isArray())
    .exists()
    .withMessage("Each staff member must have a name.")
    .bail()
    .isString()
    .withMessage("Staff name must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Staff name is required.")
    .bail()
    .isLength({ max: 150 })
    .withMessage("Staff name cannot exceed 150 characters."),

  body("staff.*.email")
    .if(body("staff").isArray())
    .exists()
    .withMessage("Each staff member must have an email.")
    .bail()
    .isEmail()
    .withMessage("Enter a valid staff email address.")
    .bail()
    .normalizeEmail(),

  body("staff.*.role")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Staff role must be text.")
    .bail()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Staff role cannot exceed 50 characters."),

  body("staff.*.phone")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Staff phone must be text.")
    .bail()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Staff phone cannot exceed 30 characters.")
    .bail()
    .matches(/^[+0-9()\-\s.]+$/)
    .withMessage("Staff phone contains invalid characters."),
];

export const validateBusinessRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: "Please check your onboarding information.",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};
