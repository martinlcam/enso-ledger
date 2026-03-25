import "reflect-metadata";
import express, { Express } from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { authenticate } from "./middleware/auth.middleware";

const app: Express = express();
const PORT = process.env.PORT || 3002;
const WEB_URL = process.env.WEB_URL || "http://localhost:3000";

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: WEB_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply auth middleware to all routes except health and docs
app.use((req, res, next) => {
  if (req.path === "/health" || req.path.startsWith("/api-docs")) {
    return next();
  }
  return authenticate(req, res, next);
});

// Swagger UI - load dynamically to avoid build-time errors
try {
  const swaggerDocument = require("./generated/swagger.json");
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} catch (error) {
  console.warn("Swagger docs not generated yet. Run 'bun run tsoa:spec' first.");
}

// Register TSOA routes
function registerRoutes() {
  try {
    const routesModule = require("./generated/routes");
    if (routesModule.RegisterRoutes && typeof routesModule.RegisterRoutes === "function") {
      routesModule.RegisterRoutes(app);
      console.log("✓ TSOA routes registered");
      return true;
    } else {
      console.warn("RegisterRoutes function not found in generated routes.");
      return false;
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes("Class extends value undefined")) {
      console.error("TSOA Controller import error. Make sure @tsoa/runtime is installed.");
      console.error(error.message);
    } else {
      console.warn("TSOA routes not available. Run 'bun run tsoa:routes' first.");
      if (error instanceof Error) {
        console.error(error.message);
      }
    }
    return false;
  }
}

// Try to register routes immediately, retry after a short delay if it fails
if (!registerRoutes()) {
  setTimeout(() => {
    registerRoutes();
  }, 500);
}

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 API server running on http://localhost:${PORT}`);
  console.log(`📚 API docs available at http://localhost:${PORT}/api-docs`);
});
