import bcrypt from "bcryptjs";
import prisma from "../../lib/prisma";
import { AppError } from "../../utils/app-error";
import { createTokenPair } from "../../utils/jwt";
import type { LoginUserPayload, RegisterUserPayload } from "./auth.interface";
import httpStatus from "http-status";
import { Role } from "../../../prisma/generated/prisma/enums";

export async function registerUser(payload: RegisterUserPayload) {
  // Role validation
  if (payload.role !== Role.CUSTOMER && payload.role !== Role.TECHNICIAN) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      "You cannot register with this role",
    );
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (existingUser) {
    throw new AppError(httpStatus.BAD_REQUEST, "User already exists");
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const user = await prisma.user.create({
    data: {
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
      role: payload.role,
      status: "ACTIVE",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  if (user.role === Role.TECHNICIAN) {
    await prisma.technicianProfile.create({
      data: {
        userId: user.id,
        experience: "0 years",
        pricing: 0.0,
        skills: [],
      },
    });
  }
  return user;
}

export async function loginUser(payload: LoginUserPayload) {
  const user = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (!user) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Invalid Email and Password");
  }
  const isPasswordMatched = await bcrypt.compare(
    payload.password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Invalid Email and Password");
  }
  if (user.status === "BLOCKED") {
    throw new AppError(httpStatus.FORBIDDEN, "Your account is blocked");
  }
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
  return {
    user: safeUser,
    ...createTokenPair({ id: user.id, email: user.email, role: user.role }),
  };
}

export async function getmeUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
    },
  });
  if (!user) {
    throw new AppError(401, "User not found");
  }
  return user;
}
export async function updateMyProfile(
  userId: string,
  payload: {
    name?: string;
    email?: string;
  },
) {
  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!existingUser) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  if (payload.email && payload.email !== existingUser.email) {
    const emailExists = await prisma.user.findUnique({
      where: { email: payload.email },
    });

    if (emailExists) {
      throw new AppError(httpStatus.BAD_REQUEST, "Email already exists");
    }
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(payload.name !== undefined && { name: payload.name }),
      ...(payload.email !== undefined && { email: payload.email }),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return updatedUser;
}

export async function changeMyPassword(
  userId: string,
  payload: {
    currentPassword: string;
    newPassword: string;
  },
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  const isPasswordMatched = await bcrypt.compare(
    payload.currentPassword,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new AppError(httpStatus.BAD_REQUEST, "Current password is incorrect");
  }

  if (payload.newPassword.length < 8) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "New password must be at least 8 characters",
    );
  }

  if (payload.currentPassword === payload.newPassword) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "New password must be different from current password",
    );
  }

  const hashedPassword = await bcrypt.hash(payload.newPassword, 10);

  await prisma.user.update({
    where: { id: userId },
    data: {
      password: hashedPassword,
    },
  });

  return {
    message: "Password changed successfully",
  };
}