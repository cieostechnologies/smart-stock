
import mongoose from "mongoose";
import dotenv from "dotenv";

import BusinessCategory from "../models/BusinessCategory.js";

import {
  BUSINESS_CATEGORY_TYPES,
  BUSINESS_CATEGORY_STATUS,
} from "../utils/constants.js";

dotenv.config();

const categories = [
  {
    name: "Retail & General Merchandise",
    industryCode: "RETAIL",
    description: "General retail shops and merchandise stores.",
  },
  {
    name: "Supermarket",
    industryCode: "SUPERMARKET",
    description: "Supermarkets, grocery stores and mini-marts.",
  },
  {
    name: "Pharmacy & Healthcare",
    industryCode: "PHARMACY",
    description: "Pharmacies, medical supplies and healthcare products.",
  },
  {
    name: "Electronics & Gadgets",
    industryCode: "ELECTRONICS",
    description: "Electronics, computers, phones and accessories.",
  },
  {
    name: "Fashion & Clothing",
    industryCode: "FASHION",
    description: "Clothing, footwear, fashion and accessories.",
  },
  {
    name: "Restaurant & Food Services",
    industryCode: "RESTAURANT",
    description: "Restaurants, cafes, catering and food services.",
  },
  {
    name: "Wholesale",
    industryCode: "WHOLESALE",
    description: "Wholesale trading and bulk product sales.",
  },
  {
    name: "Distribution",
    industryCode: "DISTRIBUTION",
    description: "Product distribution and supply businesses.",
  },
  {
    name: "Provision Store",
    industryCode: "PROVISION_STORE",
    description: "Provision shops and everyday household essentials.",
  },
  {
    name: "Food & Beverage",
    industryCode: "FOOD_AND_BEVERAGE",
    description: "Food products, drinks and beverage businesses.",
  },
  {
    name: "Hardware & Building Materials",
    industryCode: "HARDWARE",
    description: "Hardware shops, tools and building materials.",
  },
  {
    name: "Automotive & Spare Parts",
    industryCode: "AUTOMOTIVE",
    description: "Vehicle parts, accessories and automotive supplies.",
  },
  {
    name: "Agriculture & Farm Supplies",
    industryCode: "AGRICULTURE",
    description: "Agricultural products, farm inputs and equipment.",
  },
  {
    name: "Manufacturing",
    industryCode: "MANUFACTURING",
    description: "Manufacturing, production and factory businesses.",
  },
  {
    name: "Books & Stationery",
    industryCode: "OTHER",
    description: "Bookshops, stationery and office supplies.",
  },
  {
    name: "Furniture & Home Appliances",
    industryCode: "OTHER",
    description: "Furniture, home appliances and household products.",
  },
  {
    name: "Sports & Fitness",
    industryCode: "OTHER",
    description: "Sports equipment, fitness products and accessories.",
  },
  {
    name: "Other Business",
    industryCode: "OTHER",
    description: "Businesses that do not fit into the listed categories.",
  },
];

const createSlug = (name) =>
  name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const seedBusinessCategories = async () => {
  try {
    console.log("Starting business category seeder...");

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from your .env file.");
    }

    console.log("Connecting to MongoDB...");

    const connection = await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log("MongoDB connected successfully.");
    console.log("Database:", connection.connection.name);
    console.log("Host:", connection.connection.host);
    console.log("Collection:", BusinessCategory.collection.name);

    console.log(`Preparing ${categories.length} categories...`);

    let created = 0;
    let updated = 0;

    for (const category of categories) {
      const slug = createSlug(category.name);

      const existing = await BusinessCategory.findOne({
        slug,
      });

      const data = {
        ...category,
        slug,
        type: BUSINESS_CATEGORY_TYPES.SYSTEM,
        status: BUSINESS_CATEGORY_STATUS.ACTIVE,
        isActive: true,
        createdBy: null,
        approvedBy: null,
        approvedAt: null,
      };

      if (existing) {
        Object.assign(existing, data);
        await existing.save();
        updated++;

        console.log(`UPDATED: ${category.name}`);
      } else {
        await BusinessCategory.create(data);
        created++;

        console.log(`CREATED: ${category.name}`);
      }
    }

    const total = await BusinessCategory.countDocuments();

    console.log("--------------------------------");
    console.log("SEEDING COMPLETED");
    console.log("Created:", created);
    console.log("Updated:", updated);
    console.log("Total categories in collection:", total);
    console.log("--------------------------------");
  } catch (error) {
    console.error("SEEDER ERROR:", error);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log("MongoDB disconnected.");
    }
  }
};

seedBusinessCategories();
