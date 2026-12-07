
import { body, validationResult } from "express-validator";

export const businessInformationValidator = [
  body("name")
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

  body("phone")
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

  body("alternativePhone")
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

  body("website")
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

  body("description")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Description must be text.")
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description cannot exceed 1000 characters."),

  body("logo")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Logo must be a valid reference.")
    .bail()
    .trim()
    .isLength({ max: 2048 })
    .withMessage("Logo reference is too long."),
];

export const validateBusinessRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: "Please check your business information.",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};
