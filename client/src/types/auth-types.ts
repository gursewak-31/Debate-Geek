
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
    success: boolean;
    msg: string;
    accessToken?: string;
    user?: User;
}

export interface User{
    id: string;
    name: string;
    email: string;
    created_at: Date;
}

export interface AuthContext{
    user: User | null;
    setUser: React.Dispatch<React.SetStateAction<User | null>>;
    token: string | null;
    setToken: React.Dispatch<React.SetStateAction<string | null>>;
    isLoading: boolean;
    setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
}