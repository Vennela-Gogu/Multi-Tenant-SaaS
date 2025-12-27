const express = require("express");
const authRoutes = require("./routes/auth.routes");
const testRoutes = require("./routes/test.routes");
const projectRoutes = require("./routes/project.routes");

const app = express();

// Built-in middleware
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/test", testRoutes);

const errorHandler = require("./middleware/error.middleware");
app.use(errorHandler);

const tenantRoutes = require("./routes/tenant.routes");
app.use("/api/tenants", tenantRoutes);

const userRoutes = require("./routes/user.routes");
app.use("/api/users", userRoutes);

app.use("/api/projects", projectRoutes);

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const app = express();

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// JSON parser
app.use(express.json());

// Import your routes
// app.use('/api/users', userRoutes);
// ...

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

app.use('/api/health', require('./routes/health.routes'));


// Export app
module.exports = app;