
export interface LoginData{
    email: string;
    password: string;
}

export interface SignupData{
    name: string;
    email: string;
    password: string;
}

export interface ApiResponse{
    success: boolean,
    msg: string
}