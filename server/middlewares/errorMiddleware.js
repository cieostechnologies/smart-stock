
const errorMiddleware = (err, req, res, next) => {
  console.error(err.stack || err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error.";

  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this information already exists.";
  }

  if (err.name === "ValidationError") {
    statusCode = 422;
    message = "Database validation failed.";
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier.";
  }

  if (statusCode >= 500) {
    message = "Internal server error.";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default errorMiddleware;
