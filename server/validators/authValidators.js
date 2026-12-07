
import { body } from "express-validator";

export const registerValidator = [
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required.")
    .isLength({ max: 50 })
    .withMessage("First name cannot exceed 50 characters."),

  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required.")
    .isLength({ max: 50 })
    .withMessage("Last name cannot exceed 50 characters."),

  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email address is required.")
    .normalizeEmail(),

  body("password")
    .isString()
    .isLength({ min: 12, max: 128 })
    .withMessage("Password must be between 12 and 128 characters.")
    .matches(/[a-z]/)
    .withMessage("Password must contain a lowercase letter.")
    .matches(/[A-Z]/)
    .withMessage("Password must contain an uppercase letter.")
    .matches(/[0-9]/)
    .withMessage("Password must contain a number.")
    .matches(/[^A-Za-z0-9]/)
    .withMessage("Password must contain a special character."),

  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 25 })
    .withMessage("Phone number is too long."),
];

export const loginValidator = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email address is required.")
    .normalizeEmail(),

  body("password")
    .isString()
    .notEmpty()
    .withMessage("Password is required."),
];

export const verifyEmailValidator = [
  body("token")
    .isString()
    .notEmpty()
    .withMessage("Verification token is required."),
];

export const refreshValidator = [
  body("refreshToken")
    .optional()
    .isString()
    .withMessage("Invalid refresh token."),
];

export const forgotPasswordValidator = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email address is required.")
    .normalizeEmail(),
];

export const resetPasswordValidator = [
  body("token")
    .isString()
    .notEmpty()
    .withMessage("Reset token is required."),

  body("newPassword")
    .isString()
    .isLength({ min: 12, max: 128 })
    .withMessage("Password must be between 12 and 128 characters.")
    .matches(/[a-z]/)
    .withMessage("Password must contain a lowercase letter.")
    .matches(/[A-Z]/)
    .withMessage("Password must contain an uppercase letter.")
    .matches(/[0-9]/)
    .withMessage("Password must contain a number.")
    .matches(/[^A-Za-z0-9]/)
    .withMessage("Password must contain a special character."),
];
