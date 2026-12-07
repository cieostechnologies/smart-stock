
/*
|--------------------------------------------------------------------------
| PLATFORM ROLES
|--------------------------------------------------------------------------
*/

export const PLATFORM_ROLES = {
  USER: "USER",
  SUPER_ADMIN: "SUPER_ADMIN",
};

/*
|--------------------------------------------------------------------------
| BUSINESS ROLES
|--------------------------------------------------------------------------
*/

export const BUSINESS_ROLES = {
  OWNER: "OWNER",
  ADMIN: "ADMIN",
  MANAGER: "MANAGER",
  STAFF: "STAFF",
  VIEWER: "VIEWER",
};

/*
|--------------------------------------------------------------------------
| BUSINESS INDUSTRIES
|--------------------------------------------------------------------------
| These are predefined industry identifiers.
| Actual category records will be stored in MongoDB.
*/

export const BUSINESS_INDUSTRIES = [
  "RETAIL",
  "SUPERMARKET",
  "PHARMACY",
  "ELECTRONICS",
  "FASHION",
  "RESTAURANT",
  "WHOLESALE",
  "DISTRIBUTION",
  "PROVISION_STORE",
  "FOOD_AND_BEVERAGE",
  "BEAUTY_AND_COSMETICS",
  "HARDWARE",
  "AUTOMOTIVE",
  "AGRICULTURE",
  "MANUFACTURING",
  "OTHER",
];

/*
|--------------------------------------------------------------------------
| BUSINESS CATEGORY TYPES
|--------------------------------------------------------------------------
*/

export const BUSINESS_CATEGORY_TYPES = {
  SYSTEM: "SYSTEM",
  CUSTOM: "CUSTOM",
};

/*
|--------------------------------------------------------------------------
| BUSINESS CATEGORY STATUS
|--------------------------------------------------------------------------
*/

export const BUSINESS_CATEGORY_STATUS = {
  ACTIVE: "ACTIVE",
  PENDING: "PENDING",
  REJECTED: "REJECTED",
};

/*
|--------------------------------------------------------------------------
| STAFF RESPONSIBILITIES
|--------------------------------------------------------------------------
| A staff member can have multiple responsibilities.
*/

export const STAFF_RESPONSIBILITIES = [
  "CASHIER",
  "SALESPERSON",
  "STOREKEEPER",
  "INVENTORY_CLERK",
  "PURCHASING_OFFICER",
  "ACCOUNTANT",
  "CUSTOMER_SERVICE",
  "SUPERVISOR",
  "BRANCH_MANAGER",
  "INVENTORY_MANAGER",
  "AUDITOR",
];

/*
|--------------------------------------------------------------------------
| PERMISSIONS
|--------------------------------------------------------------------------
| Permissions control what users can do.
| Roles and responsibilities can be assigned multiple permissions.
*/

export const PERMISSIONS = [
  // Dashboard
  "dashboard.view",

  // Products
  "products.view",
  "products.create",
  "products.update",
  "products.delete",
  "products.import",
  "products.export",

  // Inventory
  "inventory.view",
  "inventory.adjust",
  "inventory.transfer",
  "inventory.count",
  "inventory.view_cost",

  // Purchases
  "purchases.view",
  "purchases.create",
  "purchases.update",
  "purchases.delete",
  "purchases.receive",

  // Sales
  "sales.view",
  "sales.create",
  "sales.update",
  "sales.delete",
  "sales.refund",
  "sales.discount",

  // Customers
  "customers.view",
  "customers.create",
  "customers.update",
  "customers.delete",

  // Suppliers
  "suppliers.view",
  "suppliers.create",
  "suppliers.update",
  "suppliers.delete",

  // Expenses
  "expenses.view",
  "expenses.create",
  "expenses.update",
  "expenses.delete",

  // Reports
  "reports.view",
  "reports.export",
  "reports.view_profit",

  // Staff
  "staff.view",
  "staff.invite",
  "staff.update",
  "staff.remove",
  "staff.assign_roles",

  // Branches
  "branches.view",
  "branches.create",
  "branches.update",
  "branches.delete",

  // Business settings
  "settings.view",
  "settings.update",

  // Business management
  "business.view",
  "business.update",
  "business.delete",
];

/*
|--------------------------------------------------------------------------
| ACCOUNT STATUS
|--------------------------------------------------------------------------
*/

export const ACCOUNT_STATUS = {
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
  DEACTIVATED: "DEACTIVATED",
};

/*
|--------------------------------------------------------------------------
| BUSINESS STATUS
|--------------------------------------------------------------------------
*/

export const BUSINESS_STATUS = {
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
  INACTIVE: "INACTIVE",
};

/*
|--------------------------------------------------------------------------
| MEMBERSHIP STATUS
|--------------------------------------------------------------------------
*/

export const MEMBERSHIP_STATUS = {
  ACTIVE: "ACTIVE",
  INVITED: "INVITED",
  SUSPENDED: "SUSPENDED",
  REVOKED: "REVOKED",
};

/*
|--------------------------------------------------------------------------
| BRANCH STATUS
|--------------------------------------------------------------------------
*/

export const BRANCH_STATUS = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
};

/*
|--------------------------------------------------------------------------
| ONBOARDING STATUS
|--------------------------------------------------------------------------
*/

export const ONBOARDING_STATUS = {
  NOT_STARTED: "NOT_STARTED",
  IN_PROGRESS: "IN_PROGRESS",
  SKIPPED: "SKIPPED",
  COMPLETED: "COMPLETED",
};

/*
|--------------------------------------------------------------------------
| ONBOARDING STEPS
|--------------------------------------------------------------------------
*/

export const ONBOARDING_STEPS = {
  BUSINESS_INFORMATION: "BUSINESS_INFORMATION",
  BUSINESS_CATEGORY: "BUSINESS_CATEGORY",
  HEADQUARTERS: "HEADQUARTERS",
  BUSINESS_SETTINGS: "BUSINESS_SETTINGS",
  STAFF_SETUP: "STAFF_SETUP",
  REVIEW: "REVIEW",
  COMPLETED: "COMPLETED",
};

/*
|--------------------------------------------------------------------------
| INVITATION STATUS
|--------------------------------------------------------------------------
*/

export const INVITATION_STATUS = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  EXPIRED: "EXPIRED",
  REVOKED: "REVOKED",
};

/*
|--------------------------------------------------------------------------
| INVITATION METHODS
|--------------------------------------------------------------------------
*/

export const INVITATION_METHODS = {
  EMAIL: "EMAIL",
  LINK: "LINK",
  CODE: "CODE",
};

/*
|--------------------------------------------------------------------------
| INVENTORY COSTING METHODS
|--------------------------------------------------------------------------
*/

export const INVENTORY_COSTING_METHODS = {
  FIFO: "FIFO",
  WEIGHTED_AVERAGE: "WEIGHTED_AVERAGE",
};

/*
|--------------------------------------------------------------------------
| PRODUCT SKU GENERATION
|--------------------------------------------------------------------------
*/

export const SKU_GENERATION_METHODS = {
  AUTOMATIC: "AUTOMATIC",
  MANUAL: "MANUAL",
};

/*
|--------------------------------------------------------------------------
| STOCK TRACKING OPTIONS
|--------------------------------------------------------------------------
*/

export const STOCK_TRACKING_OPTIONS = {
  ENABLED: "ENABLED",
  DISABLED: "DISABLED",
};

/*
|--------------------------------------------------------------------------
| BUSINESS DEFAULTS
|--------------------------------------------------------------------------
*/

export const BUSINESS_DEFAULTS = {
  CURRENCY: "NGN",
  TIMEZONE: "Africa/Lagos",
  LOW_STOCK_ALERTS: true,
  EXPIRY_TRACKING: false,
  BATCH_TRACKING: false,
  TAX_ENABLED: false,
  SKU_GENERATION: SKU_GENERATION_METHODS.AUTOMATIC,
  INVENTORY_COSTING_METHOD: INVENTORY_COSTING_METHODS.FIFO,
};

/*
|--------------------------------------------------------------------------
| PAGINATION DEFAULTS
|--------------------------------------------------------------------------
*/

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};
