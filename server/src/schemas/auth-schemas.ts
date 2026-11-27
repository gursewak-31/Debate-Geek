import { z } from "zod";

const signupSchema = z.object({
    name: z.string().trim().min(1, "Please enter your name !"),
    email: z.email("Invalid email address !"),
    password: z.string().trim().min(8, "Password must be atleast 8 character long !").max(32, "Password is too long !")
});

const loginSchema = z.object({
    email: z.email("Invalid email address !"),
    password: z.string().trim().min(8, "Password must be atleast 8 character long !").max(32, "password is too long !")
});

export { signupSchema, loginSchema };