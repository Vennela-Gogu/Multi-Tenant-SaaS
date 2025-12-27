const { validationResult } = require("express-validator");
const authService = require("../services/auth.service");

exports.registerTenant = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  try {
    const data = await authService.registerTenant(req.body);

    res.status(201).json({
      success: true,
      message: "Tenant registered successfully",
      data: {
        tenantId: data.tenantId,
        subdomain: req.body.subdomain, // fixed
        adminUser: {
          id: data.admin.id, // fixed
          email: data.admin.email,
          fullName: data.admin.full_name, // fixed
          role: data.admin.role
        }
      }
    });
  } catch (err) {
    next(err);
  }
};
exports.login = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  try {
    const data = await authService.login(req.body);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: data.user.id,
          email: data.user.email,
          fullName: data.user.fullName,
          role: data.user.role
        },
        token: data.token,
        expiresIn: 86400
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.getCurrentUser = async (req, res, next) => {
  try {
    const data = await authService.getCurrentUser(req.user.userId); // userId from JWT
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    // If you had a session table, delete session record here
    // For JWT only:
    res.status(200).json({ success: true, message: 'Logged out successfully' });

    // Optionally log action in audit_logs table
  } catch (err) {
    next(err);
  }
};