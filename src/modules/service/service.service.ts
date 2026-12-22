import prisma from "../../lib/prisma";
import type { IServiceFilter } from "./service.interface";

export const getAllServicesFromDB = async (filters: IServiceFilter) => {
  const { searchTerm, categoryId, location, minPrice, maxPrice, rating } =
    filters;

  const andConditions: any[] = [];

  if (searchTerm) {
    andConditions.push({
      name: {
        contains: searchTerm,
        mode: "insensitive",
      },
    });
  }

  if (categoryId) {
    andConditions.push({ categoryId });
  }

  if (minPrice || maxPrice) {
    andConditions.push({
      price: {
        gte: minPrice ? parseFloat(minPrice) : undefined,
        lte: maxPrice ? parseFloat(maxPrice) : undefined,
      },
    });
  }

  if (location) {
    andConditions.push({
      technicianProfile: {
        location: {
          contains: location,
          mode: "insensitive",
        },
      },
    });
  }

  const whereConditions =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const services = await prisma.service.findMany({
    where: whereConditions,
    include: {
      category: true,

      technicianProfile: {
        select: {
          id: true,
          skills: true,
          experience: true,
          pricing: true,
          location: true,

          // Only public technician information
          user: {
            select: {
              name: true,
            },
          },

          // Only review ratings for calculation
          bookings: {
            select: {
              review: {
                select: {
                  rating: true,
                },
              },
            },
          },
        },
      },
    },
  });

  let result = services.map((service) => {
    const { bookings, ...technicianProfile } = service.technicianProfile;

    const bookingsWithReviews = bookings.filter(
      (booking) => booking.review !== null,
    );

    const totalRating = bookingsWithReviews.reduce(
      (sum, booking) => sum + (booking.review?.rating || 0),
      0,
    );

    const averageRating =
      bookingsWithReviews.length > 0
        ? totalRating / bookingsWithReviews.length
        : 0;

    return {
      ...service,
      technicianProfile,
      averageRating,
    };
  });

  if (rating) {
    const targetRating = parseFloat(rating);

    result = result.filter((service) => service.averageRating >= targetRating);
  }

  return result;
};
export const getSingleServiceFromDB = async (id: string) => {
  const result = await prisma.service.findUnique({
    where: {
      id,
    },
    include: {
      category: true,
      technicianProfile: {
        include: {
          availabilities: {
            where: {
              isAvailable: true,
            },
            orderBy: {
              createdAt: "asc",
            },
          },
        },
      },
    },
  });

  return result;
};

export const createServiceToDB = async (payload: {
  name: string;
  description?: string;
  price: number;
  categoryId: string;
  technicianProfileId: string;
}) => {
  const result = await prisma.service.create({
    data: {
      name: payload.name,
      description: payload.description ?? "",
      price: Number(payload.price),
      categoryId: payload.categoryId,
      technicianProfileId: payload.technicianProfileId,
    },
    include: {
      category: true,
      technicianProfile: true,
    },
  });
  return result;
};