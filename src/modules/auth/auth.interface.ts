// import type { Role } from "../../../prisma/generated/prisma/enums";

export interface RegisterUserPayload {
  name: string;
  email: string;
  password: string;
  role: "CUSTOMER" | "TECHNICIAN";
}

export interface LoginUserPayload {
  email: string;
  password: string;
}
