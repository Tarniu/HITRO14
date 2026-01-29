import { cn } from "./utils";

export function buttonVariants({ 
  variant = "default",
  size = "default" 
}: { 
  variant?: "default" | "outline" | "destructive" | "ghost";
  size?: "default" | "sm";
} = {}) {
  const variantClasses = {
    default: "bg-blue-600 text-white hover:bg-blue-700",
    outline: "border border-gray-300 bg-white text-gray-900 hover:bg-gray-100",
    destructive: "bg-red-600 text-white hover:bg-red-700",
    ghost: "bg-transparent text-gray-900 hover:bg-gray-100"
  };

  const sizeClasses = {
    default: "px-4 py-2 text-sm",
    sm: "px-3 py-1.5 text-xs"
  };

  return cn(
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    variantClasses[variant],
    sizeClasses[size]
  );
}

export function Button({ 
  children, 
  className = "",
  variant = "default",
  size = "default",
  disabled = false,
  onClick
}: { 
  children: React.ReactNode; 
  className?: string;
  variant?: "default" | "outline" | "destructive" | "ghost";
  size?: "default" | "sm";
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      {children}
    </button>
  );
}