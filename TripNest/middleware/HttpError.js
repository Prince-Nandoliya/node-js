class HttpError extends Error {
  constructor(message, StatusCode = 500) {
    super(message);
    this.StatusCode = StatusCode;
  }
}

export function requireAdmin(req, res, next) {
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) {
    return res.status(503).json({
      success: false,
      message: "Admin endpoint disabled: ADMIN_API_KEY is not configured.",
    });
  }

  const providedKey = req.headers["x-admin-key"];
  if (!providedKey || providedKey !== adminKey) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: valid admin key required.",
    });
  }

  next();
}

export default HttpError;
