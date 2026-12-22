import { catchAsync } from "../../utils/catch-async";
import type { Request, Response } from "express";
import { sendResponse } from "../../utils/send-response";
import httpStatus from "http-status";
import {
    changeMyPassword,
  getmeUser,
  loginUser,
  registerUser,
  updateMyProfile,
} from "./auth.service";
import { AppError } from "../../utils/app-error";

export const register = catchAsync(async (req: Request, res: Response) => {
  const result = await registerUser(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "User registered successfully",
    data: result,
  });
});

// export const login = catchAsync(async (req: Request, res: Response) => {
//   const result = await loginUser(req.body);

//   sendResponse(res, {
//     success: true,
//     statusCode: httpStatus.OK,
//     message: "User Login Successfully",
//     data: result,
//   });
// });
// export const login = catchAsync(async (req: Request, res: Response) => {
//   const result = await loginUser(req.body);

//   const { accessToken, refreshToken, ...userData } = result;

//   res.cookie("accessToken", accessToken, {
//     httpOnly: true,
//     secure: true,
//     sameSite: "strict",
//     maxAge: 5 * 60 * 60 * 1000,
//     path: "/",
//   });

//   res.cookie("refreshToken", refreshToken, {
//     httpOnly: true,
//     secure: true,
//     sameSite:"strict",
//     maxAge: 7 * 24 * 60 * 60 * 1000,
//     path: "/",
//   });

//   sendResponse(res, {
//     success: true,
//     statusCode: httpStatus.OK,
//     message: "User Login Successfully",
//     data: userData,
//   });
// });
export const login = catchAsync(async (req: Request, res: Response) => {
  const result = await loginUser(req.body);

  const { accessToken, refreshToken, ...userData } = result;

  const isProduction = process.env.NODE_ENV === "production";

  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? ("none" as const) : ("lax" as const),
    path: "/",
  };

  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: 5 * 60 * 60 * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "User Login Successfully",
    data: userData,
  });
});
export const getme = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user!.id;
  const result = await getmeUser(userId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "User profile retrieved successfully",
    data: result,
  });
});

export const logout = catchAsync(async (req: Request, res: Response) => {
  const isProduction = process.env.NODE_ENV === "production";

  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? ("none" as const) : ("lax" as const),
    path: "/",
  };

  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "User logged out successfully",
    data: null,
  });
});

export const updateProfile = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    throw new AppError(httpStatus.UNAUTHORIZED, "User not authenticated");
  }

  const result = await updateMyProfile(userId, req.body);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Profile updated successfully",
    data: result,
  });
});

export const changePassword = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError(httpStatus.UNAUTHORIZED, "User not authenticated");
    }

    const result = await changeMyPassword(userId, req.body);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Password changed successfully",
      data: result,
    });
  },
);