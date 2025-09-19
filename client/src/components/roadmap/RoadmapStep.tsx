import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RoadmapStep as RoadmapStepType } from "@shared/schema";
import { CheckCircle, Clock, Lock, Play, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoadmapStepProps {
  step: RoadmapStepType;
  isLast?: boolean;
  onMarkComplete?: (stepId: string) => void;
  onStartStep?: (stepId: string) => void;
  className?: string;
}

export function RoadmapStep({ 
  step, 
  isLast = false, 
  onMarkComplete, 
  onStartStep,
  className 
}: RoadmapStepProps) {
  const getStepIcon = () => {
    if (step.isCompleted) {
      return <CheckCircle className="h-5 w-5 text-secondary" />;
    }
    if (step.orderIndex === 0) {
      return <Play className="h-5 w-5 text-primary" />;
    }
    return <Lock className="h-5 w-5 text-muted-foreground" />;
  };

  const getStepStatus = () => {
    if (step.isCompleted) return "completed";
    if (step.orderIndex === 0) return "current";
    return "locked";
  };

  const status = getStepStatus();
  const progressPercentage = step.isCompleted ? 100 : 0;

  return (
    <div className={cn("relative", className)}>
      {/* Connection line */}
      {!isLast && (
        <div className="absolute left-6 top-16 bottom-0 w-0.5 bg-gradient-to-b from-primary via-secondary to-muted" />
      )}

      <div className={`roadmap-step relative pl-16 ${!isLast ? 'pb-8' : ''}`}>
        {/* Step indicator */}
        <div className="absolute left-0 top-0 w-12 h-12 rounded-full bg-card border-2 border-border flex items-center justify-center">
          {getStepIcon()}
        </div>

        <Card 
          className={cn(
            "transition-all duration-300",
            status === "current" && "border-primary shadow-md",
            status === "completed" && "border-secondary bg-secondary/5",
            status === "locked" && "opacity-60"
          )}
          data-testid={`roadmap-step-${step.orderIndex}`}
        >
          <CardHeader className="pb-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{step.title}</CardTitle>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{step.estimatedHours}h</span>
                </div>
              </div>
              <CardDescription>{step.description}</CardDescription>
            </div>

            {/* Progress bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">
                  {step.isCompleted ? "Completed" : status === "current" ? "In Progress" : "Not Started"}
                </span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Skills to learn */}
            {step.skillsToLearn && step.skillsToLearn.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">Skills to Learn</h4>
                <div className="flex flex-wrap gap-2">
                  {step.skillsToLearn.map((skill, index) => (
                    <Badge 
                      key={skill}
                      variant="outline"
                      className={`text-xs ${
                        index % 3 === 0 ? "bg-primary/10 text-primary border-primary/20" :
                        index % 3 === 1 ? "bg-secondary/10 text-secondary border-secondary/20" :
                        "bg-accent/10 text-accent border-accent/20"
                      }`}
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Resources */}
            {step.resources && step.resources.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">Learning Resources</h4>
                <div className="space-y-2">
                  {step.resources.slice(0, 3).map((resource, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between p-2 bg-muted/50 rounded-md"
                    >
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {resource.type}
                        </Badge>
                        <span className="text-sm text-foreground">{resource.title}</span>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => window.open(resource.url, '_blank')}
                        data-testid={`resource-${index}`}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {step.projects && step.projects.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">Practice Projects</h4>
                <div className="space-y-2">
                  {step.projects.slice(0, 2).map((project, index) => (
                    <div key={index} className="p-3 border border-border rounded-md space-y-1">
                      <div className="flex items-center justify-between">
                        <h5 className="text-sm font-medium text-foreground">{project.title}</h5>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${
                            project.difficulty === 'easy' ? 'text-secondary' :
                            project.difficulty === 'medium' ? 'text-accent' :
                            'text-destructive'
                          }`}
                        >
                          {project.difficulty}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{project.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="pt-4 border-t border-border">
              <div className="flex gap-2">
                {status === "current" && !step.isCompleted && (
                  <Button 
                    onClick={() => onMarkComplete?.(step.id)}
                    className="flex-1"
                    data-testid={`button-complete-step-${step.orderIndex}`}
                  >
                    Mark as Complete
                  </Button>
                )}
                {status === "locked" && (
                  <Button 
                    variant="outline" 
                    disabled 
                    className="flex-1"
                  >
                    Complete Previous Steps
                  </Button>
                )}
                {step.isCompleted && (
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    data-testid={`button-review-step-${step.orderIndex}`}
                  >
                    Review Materials
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
