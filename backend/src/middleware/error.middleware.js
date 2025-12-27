module.exports = (err, req, res, next) => {
  console.error(err);

  // PostgreSQL unique constraint error
  if (err.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "Subdomain or email already exists"
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
};