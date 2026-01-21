import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import registrationsRoutes from "./modules/registrations/registrations.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import packagesRoutes from "./modules/packages/packages.routes.js";
import productsRoutes from "./modules/products/products.routes.js";
import eventsRoutes from "./modules/events/events.routes.js";
import bookingsRoutes from "./modules/bookings/bookings.routes.js";
import ordersRoutes from "./modules/orders/orders.routes.js";
import reviewsRoutes from "./modules/reviews/reviews.routes.js";
import paymentsRoutes from "./modules/payments/payments.routes.js";
import { stripeWebhookHandler } from "./modules/payments/stripeWebhook.js";
import { notFound, errorHandler } from "./middleware/error.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, cb) => {
        const allowed = [process.env.CLIENT_URL].filter(Boolean);
        if (!origin || allowed.includes(origin)) return cb(null, true);
        return cb(null, true); // relax for dev; tighten in prod
      },
      credentials: true
    })
  );
  app.use(morgan("dev"));

  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      limit: 200,
      standardHeaders: "draft-7",
      legacyHeaders: false
    })
  );

  // Stripe webhook MUST use raw body
  app.post(
    "/api/payments/webhook",
    express.raw({ type: "application/json" }),
    stripeWebhookHandler
  );

  // Standard JSON parser for other routes
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (req, res) => res.json({ ok: true }));

  app.use("/api/registrations", registrationsRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/packages", packagesRoutes);
  app.use("/api/products", productsRoutes);
  app.use("/api/events", eventsRoutes);
  app.use("/api/bookings", bookingsRoutes);
  app.use("/api/orders", ordersRoutes);
  app.use("/api/reviews", reviewsRoutes);
  app.use("/api/payments", paymentsRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
