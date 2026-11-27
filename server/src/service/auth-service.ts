import * as dbActions from "../database/auth-actions.js";
import type { LoginData, SignupData } from "../types/auth-types.js";
import bcrypt from "bcrypt";
import AppError from "../errors/app-error.js";

export async function signup(data: SignupData){
    const user = await dbActions.getUserByEmail(data.email); // check email exist or not
    if(user){
        throw new AppError("User with same email already exists !", 409);
    }

    const hashedPass = await bcrypt.hash(data.password, 12); // hash password before store it into database

    const newUserId = await dbActions.insertUser({...data, password: hashedPass});

    return newUserId;
}

export async function login(data: LoginData){
    const user = await dbActions.getUserByEmail(data.email);

    if(!user || !(await bcrypt.compare(data.password, user.password))){
        throw new AppError("Invalid email or password !", 401);
    }

    return user.id;
}
