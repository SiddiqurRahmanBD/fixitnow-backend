import { Router } from "express";
import { createCategory, createService, deleteService, getAdminDashboardStats, getAllBookings, getAllCategories, getAllServices, getAllUsers, updateService, updateUserStatus, } from "./admin.controller";
import { auth } from "../../middleware/auth";
import { Role } from "../../../prisma/generated/prisma/enums";

const adminRouter = Router();

adminRouter.get("/users", auth(Role.ADMIN), getAllUsers);
adminRouter.patch("/users/:id", auth(Role.ADMIN), updateUserStatus);
adminRouter.get("/bookings", auth(Role.ADMIN), getAllBookings);
adminRouter.post("/categories", auth(Role.ADMIN), createCategory);
adminRouter.get("/categories", auth(Role.ADMIN), getAllCategories);
adminRouter.get("/stats", auth(Role.ADMIN), getAdminDashboardStats);
adminRouter.post("/services", auth(Role.ADMIN), createService );
adminRouter.get("/services", auth(Role.ADMIN), getAllServices);
adminRouter.patch("/services/:id", auth(Role.ADMIN), updateService);
adminRouter.delete("/services/:id", auth(Role.ADMIN), deleteService);

export default adminRouter;
