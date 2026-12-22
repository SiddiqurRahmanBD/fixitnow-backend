import { catchAsync } from "../../utils/catch-async";
import type { Request, Response } from "express";
import { sendResponse } from "../../utils/send-response";
import httpStatus from "http-status";
import {
  createCategoryInDB,
  createServiceInDB,
  deleteServiceFromDB,
  getAdminDashboardStatsFromDB,
  getAllBookingsFromDB,
  getAllCategoriesFromDB,
  getAllServicesFromDB,
  getAllUsersFromDB,
  updateServiceInDB,
  updateUserStatusInDB,
} from "./admin.service";
import { AppError } from "../../utils/app-error";

export const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const result = await getAllUsersFromDB();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Users profile retrieved successfully",
    data: result,
  });
});

export const updateUserStatus = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (!id || typeof id !== "string") {
      throw new AppError(httpStatus.BAD_REQUEST, "Valid User ID is required!");
    }
    const { status } = req.body;

    const result = await updateUserStatusInDB(id, status);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "User status updated successfully",
      data: result,
    });
  },
);

export const getAllBookings = catchAsync(
  async (req: Request, res: Response) => {
    const result = await getAllBookingsFromDB();

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "All bookings retrieved successfully",
      data: result,
    });
  },
);

export const createCategory = catchAsync(
  async (req: Request, res: Response) => {
    const result = await createCategoryInDB(req.body);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "Category created successfully",
      data: result,
    });
  },
);

export const getAllCategories = catchAsync(
  async (req: Request, res: Response) => {
    const result = await getAllCategoriesFromDB();

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Categories retrieved successfully",
      data: result,
    });
  },
);

export const getAdminDashboardStats = catchAsync(
  async (req: Request, res: Response) => {
    const result = await getAdminDashboardStatsFromDB();

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Admin dashboard statistics retrieved successfully",
      data: result,
    });
  },
);


export const createService = catchAsync(
  async (req: Request, res: Response) => {
    const result = await createServiceInDB(req.body);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "Service created successfully",
      data: result,
    });
  },
);

export const getAllServices = catchAsync(
  async (req: Request, res: Response) => {
    const result = await getAllServicesFromDB();

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Services retrieved successfully",
      data: result,
    });
  },
);

// Update Service
export const updateService = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (!id || typeof id !== "string") {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Valid Service ID is required!",
      );
    }

    const result = await updateServiceInDB(id, req.body);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Service updated successfully",
      data: result,
    });
  },
);

// Delete Service
export const deleteService = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (!id || typeof id !== "string") {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Valid Service ID is required!",
      );
    }

    const result = await deleteServiceFromDB(id);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Service deleted successfully",
      data: result,
    });
  },
);