import type { UserStatus } from "../../../prisma/generated/prisma/enums";
import prisma from "../../lib/prisma";
import { AppError } from "../../utils/app-error";

export const getAllUsersFromDB = async () => {
  return await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const updateUserStatusInDB = async (id: string, status: UserStatus) => {
  const user = await prisma.user.findUnique({
    where: { id },
  });
  if (!user) {
    throw new AppError(404, "User not found");
  }
  if (user.role === "ADMIN") {
    throw new AppError(400, "Admin can't be Banned");
  }

  const result = await prisma.user.update({
    where: { id },
    data: { status },
    omit: {
      password: true,
    },
  });
  return result;
};

export const getAllBookingsFromDB = async () => {
  return await prisma.booking.findMany({
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      technician: {
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },
      service: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const createCategoryInDB = async (payload: {
  name: string;
  description?: string;
}) => {
  const result = await prisma.category.create({
    data: {
      name: payload.name,
      description: payload.description || "",
    },
  });
  return result;
};

export const getAllCategoriesFromDB = async () => {
  return await prisma.category.findMany({
    orderBy: {
      name: "asc",
    },
  });
};

export const getAdminDashboardStatsFromDB = async () => {
  const [totalUsers, totalTechnicians, totalBookings, totalServices] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({
        where: {
          role: "TECHNICIAN",
        },
      }),
      prisma.booking.count(),
      prisma.service.count(),
    ]);

  return {
    totalUsers,
    totalTechnicians,
    totalBookings,
    totalServices,
  };
};

export const createServiceInDB = async (payload: {
  name: string;
  description?: string;
  price: number;
  categoryId: string;
  technicianProfileId: string;
}) => {
  const result = await prisma.service.create({
    data: {
      name: payload.name,
      description: payload.description || "",
      price: Number(payload.price),
      categoryId: payload.categoryId,
      technicianProfileId: payload.technicianProfileId,
    },
    include: {
      category: true,
      technicianProfile: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  return result;
};

export const getAllServicesFromDB = async () => {
  const result = await prisma.service.findMany({
    include: {
      category: true,
      technicianProfile: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return result;
};

// Update Service
export const updateServiceInDB = async (
  id: string,
  payload: {
    name?: string;
    description?: string;
    price?: number;
    categoryId?: string;
    technicianProfileId?: string;
  },
) => {
  const existingService = await prisma.service.findUnique({
    where: { id },
  });

  if (!existingService) {
    throw new AppError(404, "Service not found");
  }

  const result = await prisma.service.update({
    where: { id },
    data: {
      ...(payload.name !== undefined && { name: payload.name }),
      ...(payload.description !== undefined && {
        description: payload.description,
      }),
      ...(payload.price !== undefined && {
        price: Number(payload.price),
      }),
      ...(payload.categoryId !== undefined && {
        categoryId: payload.categoryId,
      }),
      ...(payload.technicianProfileId !== undefined && {
        technicianProfileId: payload.technicianProfileId,
      }),
    },
    include: {
      category: true,
      technicianProfile: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  return result;
};

// Delete Service
export const deleteServiceFromDB = async (id: string) => {
  const existingService = await prisma.service.findUnique({
    where: { id },
  });

  if (!existingService) {
    throw new AppError(404, "Service not found");
  }

  const result = await prisma.service.delete({
    where: { id },
  });

  return result;
};
