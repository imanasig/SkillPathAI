import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CareerPath } from "@shared/schema";
import { TrendingUp, Users, IndianRupee } from "lucide-react";

interface CareerCardProps {
  career: CareerPath;
  matchScore?: number;
  onExplore?: (career: CareerPath) => void;
  className?: string;
}

export function CareerCard({ career, matchScore, onExplore, className }: CareerCardProps) {
  const getIcon = () => {
    // Map icon strings to actual icons
    const iconMap: Record<string, React.ReactNode> = {
      "fas fa-chart-bar": <TrendingUp className="h-6 w-6" />,
      "fas fa-code": <Users className="h-6 w-6" />,
      "fas fa-lightbulb": <IndianRupee className="h-6 w-6" />,
    };
    return iconMap[career.icon || ""] || <TrendingUp className="h-6 w-6" />;
  };

  return (
    <Card 
      className={`group hover:shadow-lg hover:border-primary/50 transition-all duration-300 cursor-pointer ${className}`}
      data-testid={`career-card-${career.title.toLowerCase().replace(' ', '-')}`}
    >
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              {getIcon()}
            </div>
            <div>
              <CardTitle className="text-lg">{career.title}</CardTitle>
              <CardDescription>{career.industry}</CardDescription>
            </div>
          </div>
          {matchScore && (
            <div className="text-right">
              <div className="text-lg font-bold text-secondary">{matchScore}%</div>
              <div className="text-xs text-muted-foreground">Match</div>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Avg. Salary</span>
            <span className="font-medium text-foreground">{career.averageSalary}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Job Growth</span>
            <span className="font-medium text-secondary">{career.jobGrowth}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Open Positions</span>
            <span className="font-medium text-foreground">
              {career.openPositions?.toLocaleString() || "N/A"}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium text-foreground">Key Skills Required</div>
          <div className="flex flex-wrap gap-2">
            {career.requiredSkills?.slice(0, 4).map((skill, index) => (
              <Badge 
                key={skill}
                variant="outline" 
                className={`text-xs ${
                  index === 0 ? "bg-primary/10 text-primary border-primary/20" :
                  index === 1 ? "bg-secondary/10 text-secondary border-secondary/20" :
                  index === 2 ? "bg-accent/10 text-accent border-accent/20" :
                  "bg-muted/10 text-muted-foreground border-muted/20"
                }`}
                data-testid={`skill-${skill.toLowerCase().replace(' ', '-')}`}
              >
                {skill}
              </Badge>
            )) || []}
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <Button 
            className="w-full" 
            onClick={() => onExplore?.(career)}
            data-testid={`button-explore-${career.title.toLowerCase().replace(' ', '-')}`}
          >
            Explore Career Path
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
