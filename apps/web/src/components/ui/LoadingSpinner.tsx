import { CSSProperties } from "react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  style?: CSSProperties;
  label?: string;
}

const sizeClasses = {
  sm: "w-4 h-4 border-2",
  md: "w-6 h-6 border-2",
  lg: "w-8 h-8 border-3",
  xl: "w-12 h-12 border-4",
};

export function LoadingSpinner({
  size = "md",
  className = "",
  style,
  label,
}: LoadingSpinnerProps) {
  return (
    <div
      className={`flex flex-col items-center gap-2 ${className}`}
      style={style}
      role="status"
      aria-live="polite"
      aria-label={label ?? "Loading"}
    >
      <svg
        className={`animate-spin text-brand-primary ${sizeClasses[size]}`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      {label && <span className="text-sm text-text-tertiary">{label}</span>}
    </div>
  );
}

interface LoadingOverlayProps {
  isLoading: boolean;
  children: React.ReactNode;
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function LoadingOverlay({
  isLoading,
  children,
  label,
  size = "md",
}: LoadingOverlayProps) {
  return (
    <div className="relative" style={{ minHeight: 100 }}>
      {children}
      {isLoading && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-bg-primary/80 backdrop-blur-sm z-50"
          aria-busy="true"
          aria-label={label ?? "Loading"}
        >
          <div className="bg-bg-primary rounded-lg shadow-lg p-6 flex flex-col items-center gap-3 min-w-[160px]">
            <LoadingSpinner size={size} label={label} />
          </div>
        </div>
      )}
    </div>
  );
}

interface SkeletonProps {
  className?: string;
  variant?: "text" | "circular" | "rectangular";
  width?: string | number;
  height?: string | number;
  animation?: "pulse" | "wave" | "none";
}

export function Skeleton({
  className = "",
  variant = "text",
  width,
  height,
  animation = "pulse",
}: SkeletonProps) {
  const baseStyles: React.CSSProperties = {
    background: "linear-gradient(90deg, var(--tw-bg-tertiary) 25%, var(--tw-bg-secondary) 50%, var(--tw-bg-tertiary) 75%)",
    backgroundSize: "200% 100%",
    borderRadius: variant === "circular" ? "9999px" : variant === "rectangular" ? "0.5rem" : "0.25rem",
  };

  if (width) baseStyles.width = typeof width === "number" ? `${width}px` : width;
  if (height) baseStyles.height = typeof height === "number" ? `${height}px` : height;

  const animationClass = animation === "pulse" ? "animate-pulse" : animation === "wave" ? "animate-[wave_1.5s_ease-in-out_infinite]" : "";

  return (
    <div
      className={`${animationClass} ${className}`}
      style={baseStyles}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({ lines = 3, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          variant="text"
          width={i === lines - 1 ? "60%" : "100%"}
          height="1rem"
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div className={`card card-padded space-y-4 ${className}`}>
      <Skeleton variant="circular" width={48} height={48} />
      <SkeletonText lines={2} />
      <Skeleton variant="rectangular" width="100%" height={120} />
      <div className="flex gap-2">
        <Skeleton variant="rectangular" width={80} height={36} />
        <Skeleton variant="rectangular" width={80} height={36} />
      </div>
    </div>
  );
}

