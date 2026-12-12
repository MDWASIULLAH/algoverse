import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, Loader2, Mail, Lock, User, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@components/ui/Button";
import { Input } from "@components/ui/Input";
import { useAuth } from "@hooks/useAuth";
import { useToast } from "@components/ui/Toast";

const passwordRequirements = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "One lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { label: "One number", test: (v: string) => /[0-9]/.test(v) },
  { label: "One special character", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
];

export function Register() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const { addToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [password, setPassword] = useState("");

  const { register, handleSubmit, watch, formState: { errors } } = useForm<{
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    fullName: string;
  }>();

  const watchedPassword = watch("password");

  const onSubmit = async (data: { username: string; email: string; password: string; fullName: string }) => {
    setIsLoading(true);
    try {
      await registerUser({ username: data.username, email: data.email, password: data.password, fullName: data.fullName });
      addToast({ type: "success", title: "Account created!" });
      navigate("/dashboard");
    } catch (error: any) {
      addToast({
        type: "error",
        title: "Registration failed",
        message: error.message ?? "An error occurred",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = (pwd: string) => {
    let score = 0;
    passwordRequirements.forEach((req) => { if (req.test(pwd)) score++; });
    return score;
  };

  const strength = getPasswordStrength(password);
  const strengthLabels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
  const strengthColors = ["bg-error-icon", "bg-error-icon", "bg-warning-icon", "bg-info-icon", "bg-success-icon"];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-text-primary">Create your account</h1>
        <p className="text-text-secondary mt-1">Start your algorithm learning journey</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="username" className="label">Username</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary" />
            <input
              id="username"
              type="text"
              autoComplete="username"
              className="input pl-10"
              placeholder="johndoe"
              {...register("username", {
                required: "Username is required",
                minLength: { value: 3, message: "Username must be at least 3 characters" },
                maxLength: { value: 50, message: "Username must be at most 50 characters" },
                pattern: { value: /^[a-zA-Z0-9_-]+$/, message: "Only letters, numbers, underscores and hyphens allowed" },
              })}
              aria-invalid={errors.username ? "true" : "false"}
              aria-describedby={errors.username ? "username-error" : "username-hint"}
            />
          </div>
          <p id="username-hint" className="form-hint">3-50 characters, letters, numbers, underscores, hyphens</p>
          {errors.username && (
            <p id="username-error" className="form-error flex items-center gap-1" role="alert">
              <AlertCircle className="w-4 h-4" />
              {errors.username.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="fullName" className="label">Full Name (optional)</label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            className="input"
            placeholder="John Doe"
            {...register("fullName", { maxLength: { value: 100, message: "Name too long" } })}
          />
        </div>

        <div>
          <label htmlFor="email" className="label">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="input pl-10"
              placeholder="you@example.com"
              {...register("email", {
                required: "Email is required",
                pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email address" },
              })}
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={errors.email ? "email-error" : undefined}
            />
          </div>
          {errors.email && (
            <p className="form-error flex items-center gap-1" role="alert">
              <AlertCircle className="w-4 h-4" />
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="label">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className="input pl-10 pr-10"
              placeholder="••••••••"
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "Password must be at least 8 characters" },
                validate: {
                  uppercase: (v) => /[A-Z]/.test(v) || "Must contain uppercase letter",
                  lowercase: (v) => /[a-z]/.test(v) || "Must contain lowercase letter",
                  number: (v) => /[0-9]/.test(v) || "Must contain number",
                  special: (v) => /[^A-Za-z0-9]/.test(v) || "Must contain special character",
                },
              })}
              onChange={(e) => {
                setPassword(e.target.value);
                register("password").onChange(e);
              }}
              aria-invalid={errors.password ? "true" : "false"}
              aria-describedby={errors.password ? "password-error" : "password-hint"}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <p id="password-hint" className="form-hint">At least 8 characters with uppercase, lowercase, number, and special character</p>
          {errors.password && (
            <p className="form-error flex items-center gap-1" role="alert">
              <AlertCircle className="w-4 h-4" />
              {errors.password.message}
            </p>
          )}

          {/* Password Strength Meter */}
          {password && (
            <div className="mt-2 space-y-1">
              <div className="h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${strengthColors[strength - 1] || "bg-error-icon"}`}
                  style={{ width: `${(strength / 5) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-xs">
                <span className={`text-text-tertiary ${strengthColors[strength - 1] || "text-error-icon"}`}>
                  {strengthLabels[strength - 1] || "Very Weak"}
                </span>
                <span className="text-text-tertiary">{strength}/5 requirements met</span>
              </div>
            </div>
          )}

          {/* Requirements Checklist */}
          <ul className="mt-2 space-y-1" role="list">
            {passwordRequirements.map((req) => (
              <li key={req.label} className="flex items-center gap-2 text-sm">
                {req.test(password) ? (
                  <CheckCircle className="w-4 h-4 text-success-icon flex-shrink-0" />
                ) : (
                  <span className="w-4 h-4 flex-shrink-0" />
                )}
                <span className={req.test(password) ? "text-success-text" : "text-text-tertiary"}>
                  {req.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="label">Confirm Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary" />
            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              className="input pl-10 pr-10"
              placeholder="••••••••"
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (v) => v === watchedPassword || "Passwords do not match",
              })}
              aria-invalid={errors.confirmPassword ? "true" : "false"}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary"
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="form-error flex items-center gap-1" role="alert">
              <AlertCircle className="w-4 h-4" />
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4" />}
          Create account
        </Button>
      </form>

      <p className="text-center text-sm text-text-tertiary">
        Already have an account? <Link to="/login" className="text-brand-primary hover:underline font-medium">Sign in</Link>
      </p>

      <p className="text-center text-xs text-text-tertiary">
        By creating an account, you agree to our <Link to="/terms" className="text-brand-primary hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-brand-primary hover:underline">Privacy Policy</Link>.
      </p>
    </div>
  );
}

