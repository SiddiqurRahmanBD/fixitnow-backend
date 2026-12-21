import { Router } from "express";
import { getme, login, logout, register } from "./auth.controller";
import { auth } from "../../middleware/auth";

const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/me", auth(), getme);
authRouter.post("/logout", logout);

export default authRouter;
