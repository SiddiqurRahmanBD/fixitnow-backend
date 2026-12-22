import { Router } from "express";
import {
  getAllTechnicians,
  getMyBookings,
  getMyProfile,
  getMyServices,
  getSingleTechnician,
  updateAvailability,
  updateBookingStatus,
  updateProfile,
} from "./technician.controller";
import { auth } from "../../middleware/auth";

const techniciaRouter = Router();

techniciaRouter.get("/", getAllTechnicians);

// Technician protected routes
techniciaRouter.get("/bookings", auth("TECHNICIAN"), getMyBookings);
techniciaRouter.get("/services", auth("TECHNICIAN"), getMyServices);
techniciaRouter.get("/profile", auth("TECHNICIAN"), getMyProfile);

techniciaRouter.put("/profile", auth("TECHNICIAN"), updateProfile);
techniciaRouter.put("/availability", auth("TECHNICIAN"), updateAvailability);

techniciaRouter.patch("/bookings/:id", auth("TECHNICIAN"), updateBookingStatus);

// Public route - keep dynamic route last
techniciaRouter.get("/:id", getSingleTechnician);

export default techniciaRouter;
