import express, { application, type Application } from "express";
import cookieParser from "cookie-parser";
import { notFoundHandler } from "./middleware/not-found";
import { globalErrorHandler } from "./middleware/global-error";
import authRouter from "./modules/auth/auth.routes";
import adminRouter from "./modules/admin/admin.routes";
import serviceRouter from "./modules/service/service.routes";
import categoryRouter from "./modules/category/category.routes";
import techniciaRouter from "./modules/technician/technician.routes";
import bookingRouter from "./modules/booking/booking.routes";
import userRouter from "./modules/user/user.route";
import reviewRouter from "./modules/review/review.routes";
import paymentRouter from "./modules/payment/payment.route";
import config from "./config";
import cors from "cors";

const app: Application = express();

// const allowedOrigins = [
//   "http://localhost:3000",
//   "http://localhost:5000",
//   "http://127.0.0.1:3000",
//   "https://assignment-04-rho.vercel.app/",
//   config.CLIENT_URL,
// ];
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  config.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "PUT", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use("/api/payment/webhook", express.raw({ type: "application/json" }));

app.use(express.json());

app.use(cookieParser());

app.get("/", (_req, res) => {
  res.send("Server is running");
});

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/services", serviceRouter);
app.use("/api/reviews", reviewRouter);
app.use("/api/technician", techniciaRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/user", userRouter);
app.use("/api/payment", paymentRouter);

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
