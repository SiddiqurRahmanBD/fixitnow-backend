import { Router } from "express";
import { changePassword, getme, login, logout, register, updateProfile } from "./auth.controller";
import { auth } from "../../middleware/auth";

const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/me", auth(), getme);
authRouter.patch("/me", auth(), updateProfile);
authRouter.patch("/change-password", auth(), changePassword);
authRouter.post("/logout", logout);

export default authRouter;
