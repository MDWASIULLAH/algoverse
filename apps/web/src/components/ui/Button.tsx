import { ButtonHTMLAttributes, forwardRef, ReactNode } from "react";
import { clsx } from "clsx";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className = "",
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

    const variantStyles = {
      primary: "bg-brand-primary text-brand-on-primary hover:bg-brand-primary-hover active:bg-brand-primary-active focus-visible:ring-brand-primary",
      secondary: "bg-bg-tertiary text-text-primary hover:bg-bg-secondary border border-border-primary focus-visible:ring-border-primary",
      outline: "bg-transparent border-2 border-brand-primary text-brand-primary hover:bg-brand-primary-light focus-visible:ring-brand-primary",
      ghost: "bg-transparent text-text-secondary hover:bg-bg-tertiary hover:text-text-primary focus-visible:ring-border-primary",
      danger: "bg-error-icon text-white hover:bg-error/90 active:bg-error focus-visible:ring-error-icon",
      success: "bg-success-icon text-white hover:bg-success/90 active:bg-success focus-visible:ring-success-icon",
    };

    const sizeStyles = {
      sm: "px-3 py-1.5 text-xs",
      md: "px-4 py-2 text-sm",
      lg: "px-6 py-3 text-base",
    };

    const widthStyle = fullWidth ? "w-full" : "";

    return (
      <button
        ref={ref}
        className={clsx(baseStyles, variantStyles[variant], sizeStyles[size], widthStyle, className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <svg
            className="animate-spin w-4 h-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        ) : leftIcon ? (
          <span className="flex-shrink-0">{leftIcon}</span>
        ) : null}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = "Button";

export interface ButtonGroupProps {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}

export function ButtonGroup({ children, className = "", ariaLabel }: ButtonGroupProps) {
  return (
    <div className={`inline-flex rounded-md ${className}`} role="group" aria-label={ariaLabel}>
      {children}
    </div>
  );
}

