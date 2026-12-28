import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import type { ApiResponse, LoginData } from "@/types/auth-types";
import { useEffect, useRef, useState } from "react";
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { login } from "@/api/auth-api";
import useAuth from "@/hooks/useAuth";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const isRequesting = useRef(false);
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const redirect = useNavigate();
  const { setToken, setUser } = useAuth();

  const { register, handleSubmit, formState: {errors} } = useForm<LoginData>();

  async function handleLogin(data: LoginData){
    if(isRequesting.current) return;

    isRequesting.current = true;
    setLoading(true);

    const res = await login(data);

    isRequesting.current = false;
    setLoading(false);

    if(res.success && res.accessToken && res.user){
      setUser(res.user);
      setToken(res.accessToken);
      redirect("/");
      return;
    }

    setResponse(res);
  }
  
  useEffect(() => {
    if(!response) return;

    const timer = setTimeout(() => setResponse(null), 5000);
    return () => window.clearTimeout(timer);
  }, [response]);

  return (
    <main className="dark flex min-h-screen items-center justify-center bg-[#0b0d12] px-4 py-10 text-white">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#11141b] p-6 shadow-2xl shadow-black/20 sm:p-8">
        <a href="#" className="mb-8 flex w-fit items-center gap-2 text-sm font-semibold tracking-wide">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-400 font-black text-[#11121a]">D</span>
          DEBATE<span className="-ml-2 text-violet-300">GEEK</span>
        </a>

        <div className="mb-7">
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="mt-1.5 text-sm text-slate-400">Sign in to your account.</p>
        </div>

        <form onSubmit={ handleSubmit(handleLogin) }>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="login-email" className="text-slate-200">Email</FieldLabel>
              <Input id="login-email" type="email" placeholder="you@example.com" className="h-11 border-white/10 bg-[#0b0d12] px-3.5 text-white placeholder:text-slate-600 focus-visible:border-violet-400/70 focus-visible:ring-violet-400/15" {...register("email", {
                required: "Please enter your email !",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "* Invalid email address !"
                }
              })} />
              {errors.email && (
                <span className="text-xs text-red-700">* {errors.email.message}</span>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="login-password" className="text-slate-200">Password</FieldLabel>
              <InputGroup className="h-11 border-white/10 bg-[#0b0d12] focus-within:border-violet-400/70 focus-within:ring-2 focus-within:ring-violet-400/15">
                <InputGroupInput id="login-password" type={showPassword ? "text" : "password"} placeholder="Enter your password" className="h-11 px-3.5 text-white placeholder:text-slate-600" {...register("password", {
                required: "Please enter your password",
                minLength: {
                  value: 8,
                  message: "Password must be alteast 8 chatacter long !"
                },
                maxLength: {
                  value: 32,
                  message: "Password is too long !"
                }
                })} />
                <InputGroupButton type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)} className="mr-1 text-slate-400 hover:bg-white/10 hover:text-white">
                  {showPassword ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
                </InputGroupButton>
              </InputGroup>
              {errors.password && (
                <span className="text-xs text-red-700">* {errors.password.message}</span>
              )}
            </Field>
          </FieldGroup>

          {response && (
            <span className={`text-xs ${response.success ? 'text-green-500' : 'text-red-700'}`}>* {response.msg}</span>
          )}

          <Button type="submit" className="mt-6 h-11 w-full bg-violet-400 px-4 text-sm font-semibold text-[#11121a] hover:bg-violet-300 focus-visible:ring-violet-300/20" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        {/* <div className="mt-3 text-right">
          <a href="#" className="text-sm text-violet-300 hover:text-violet-200">Forgot password?</a>
        </div> */}
        <p className="mt-6 text-center text-sm text-slate-400">Don&apos;t have an account? <Link to={'/signup'} className="font-medium text-violet-300 hover:text-violet-200">Sign up</Link></p>
      </section>
    </main>
  )
}
