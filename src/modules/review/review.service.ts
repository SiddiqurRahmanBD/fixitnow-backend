import { Role } from "../../../prisma/generated/prisma/enums";
import prisma from "../../lib/prisma";
import { AppError } from "../../utils/app-error";
import type { IReview } from "./review.interface";
import httpStatus from "http-status";

// Create Review
export const createReviewIntoDB = async (userId: string, payload: IReview) => {
  const { bookingId, rating, comment } = payload;

  const booking = await prisma.booking.findUniqueOrThrow({
    where: { id: bookingId },
  });

  if (booking.customerId !== userId) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      "You are not authorized to review this booking!",
    );
  }

  if (booking.status !== "COMPLETED") {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "You can only leave a review after the job is completed!",
    );
  }

  const existingReview = await prisma.review.findUnique({
    where: { bookingId },
  });

  if (existingReview) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "You have already reviewed this booking!",
    );
  }

  const result = await prisma.review.create({
    data: {
      rating,
      comment,
      bookingId,
      customerId: userId,
      technicianProfileId: booking.technicianProfileId,
    },
    include: {
      customer: true,
      technicianProfile: {
        include: {
          user: true,
        },
      },
      booking: {
        include: {
          technician: {
            include: {
              user: true,
            },
          },
          service: true,
        },
      },
    },
  });

  return result;
};

// Get All Reviews
export const getAllReviewsFromDB = async () => {
  return await prisma.review.findMany({
    include: {
      customer: true,

      // Technician Profile Information
      technicianProfile: {
        include: {
          user: true,
        },
      },

      // Booking Information
      booking: {
        include: {
          technician: {
            include: {
              user: true,
            },
          },
          service: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Delete Review
export const deleteReviewFromDB = async (
  reviewId: string,
  userId: string,
  role: string,
) => {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
  });

  if (!review) {
    throw new AppError(httpStatus.NOT_FOUND, "Review not found!");
  }

  if (role === Role.CUSTOMER && review.customerId !== userId) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      "You are not authorized to delete this review!",
    );
  }

  return await prisma.review.delete({
    where: { id: reviewId },
  });
};
