// Checks if the user is tenant_admin or super_admin
const authorizeTenantAdminOrSuperAdmin = (req, res, next) => {
  const user = req.user; // comes from auth.middleware

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized"
    });
  }

  if (user.role === "tenant_admin" || user.role === "super_admin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Forbidden: You do not have permission to perform this action"
  });
};

module.exports = { authorizeTenantAdminOrSuperAdmin };