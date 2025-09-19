import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SkillChipProps {
  skill: string;
  variant?: "default" | "primary" | "secondary" | "accent" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
}

export function SkillChip({ 
  skill, 
  variant = "outline", 
  size = "md",
  className,
  onClick 
}: SkillChipProps) {
  const sizeClasses = {
    sm: "text-xs px-2 py-1",
    md: "text-sm px-3 py-1", 
    lg: "text-base px-4 py-2",
  };

  const variantClasses = {
    default: "bg-background text-foreground border-border",
    primary: "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20",
    secondary: "bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/20", 
    accent: "bg-accent/10 text-accent border-accent/20 hover:bg-accent/20",
    outline: "border-border hover:bg-muted",
  };

  return (
    <Badge
      variant="outline"
      className={cn(
        "transition-all duration-200 cursor-pointer",
        sizeClasses[size],
        variantClasses[variant],
        onClick && "hover:scale-105",
        className
      )}
      onClick={onClick}
      data-testid={`skill-chip-${skill.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
    >
      {skill}
    </Badge>
  );
}
