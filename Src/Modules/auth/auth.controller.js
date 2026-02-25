import { Router } from "express";
import { authorization, role, success, validation } from "../../index.js";
import { signInSchema, signUpSchema } from "./auth.validation.js";
import { signIn, signUp } from "./index.js";
export const router = Router();

router.post("/signIn", validation(signInSchema), async (req, res, next) => {
  try {
    const user = await signIn(req.body);
    success(res, 200, user);
  } catch (error) {
    next(error);
  }
});

router.post("/signUp", validation(signUpSchema), async (req, res, next) => {
  try {
    const user = await signUp(req.body);
    success(res, 201, user);
  } catch (error) {
    next(error);
  }
});

router.post("/logout",authorization([role.User,role.Admin],"logout"), async (req,res,next) => {
  try {
    success(res,200,{message:"Logout successful"})
  } catch (error) {
    next(error)
  }
})

