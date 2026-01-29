export function Badge({ 
  children, 
  className = "",
  variant = "default"
}: { 
  children: React.ReactNode; 
  className?: string;
  variant?: "default" | "secondary" | "outline";
}) {
  const variantClasses = {
    default: "bg-gray-900 text-white",
    secondary: "bg-gray-100 text-gray-900",
    outline: "border border-gray-200 bg-white text-gray-900"
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
}
