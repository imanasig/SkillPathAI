import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { RoadmapStep } from "@/components/roadmap/RoadmapStep";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { apiRequest } from "@/lib/queryClient";
import { Roadmap, RoadmapStep as RoadmapStepType, Profile } from "@shared/schema";
import {
  TrendingUp,
  Calendar,
  FileText,
  Search,
  Target,
  Clock,
  Award,
  BookOpen,
  Users,
  BarChart3
} from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch user profile
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['/api/profile', user?.id],
    enabled: !!user,
  });

  // Fetch user roadmaps
  const { data: roadmaps = [], isLoading: roadmapsLoading } = useQuery<Roadmap[]>({
    queryKey: ['/api/roadmaps', user?.id],
    enabled: !!user,
  });

  // Fetch roadmap steps for active roadmap
  const activeRoadmap = roadmaps.find(r => r.isActive);
  const { data: roadmapSteps = [], isLoading: stepsLoading } = useQuery<RoadmapStepType[]>({
    queryKey: ['/api/roadmap-steps', activeRoadmap?.id],
    enabled: !!activeRoadmap,
  });

  // Mark step as complete mutation
  const markCompleteMutation = useMutation({
    mutationFn: async (stepId: string) => {
      const response = await apiRequest('PUT', `/api/roadmap-steps/${stepId}`, {
        isCompleted: true,
        completedAt: new Date().toISOString(),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/roadmap-steps'] });
    },
  });

  const handleMarkComplete = (stepId: string) => {
    markCompleteMutation.mutate(stepId);
  };

  // Calculate progress stats
  const completedSteps = roadmapSteps.filter(step => step.isCompleted).length;
  const totalSteps = roadmapSteps.length;
  const progressPercentage = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

  // Mock skills progress - in real app this would come from assessments
  const skillsProgress = [
    { name: "Python", level: 85, category: "Programming" },
    { name: "SQL", level: 70, category: "Database" },
    { name: "Statistics", level: 60, category: "Mathematics" },
    { name: "Machine Learning", level: 25, category: "AI/ML" },
  ];

  const marketInsights = {
    targetRole: "Data Scientist",
    avgSalary: "₹8-15 LPA",
    jobOpenings: 2847,
    growthRate: "+12%",
    topSkills: ["Python", "SQL"],
  };

  if (profileLoading || roadmapsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8 text-center space-y-4">
              <Target className="h-16 w-16 text-muted-foreground mx-auto" />
              <h2 className="text-2xl font-bold text-foreground">Complete Your Profile</h2>
              <p className="text-muted-foreground">
                Let's get started by setting up your profile to provide personalized career recommendations.
              </p>
              <Link href="/onboarding">
                <Button size="lg" data-testid="button-complete-profile">
                  Complete Profile Setup
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-muted-foreground mt-2">
            Continue your journey towards becoming a {profile.goals || 'successful professional'}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Progress Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Your Progress Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary">{completedSteps}</div>
                    <div className="text-sm text-muted-foreground">Steps Completed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-secondary">{Math.round(progressPercentage)}%</div>
                    <div className="text-sm text-muted-foreground">Roadmap Progress</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-accent">{skillsProgress.length}</div>
                    <div className="text-sm text-muted-foreground">Skills Tracked</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Learning Roadmap */}
            {activeRoadmap ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      Your Learning Roadmap
                    </CardTitle>
                    <Badge variant="outline">{activeRoadmap.title}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Overall Progress</span>
                      <span className="font-medium">{Math.round(progressPercentage)}% Complete</span>
                    </div>
                    <Progress value={progressPercentage} className="h-3" />
                  </div>

                  {stepsLoading ? (
                    <div className="flex justify-center py-8">
                      <LoadingSpinner />
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {roadmapSteps.slice(0, 3).map((step, index) => (
                        <RoadmapStep
                          key={step.id}
                          step={step}
                          isLast={index === Math.min(2, roadmapSteps.length - 1)}
                          onMarkComplete={handleMarkComplete}
                        />
                      ))}
                      {roadmapSteps.length > 3 && (
                        <div className="text-center pt-4">
                          <Button variant="outline" data-testid="button-view-full-roadmap">
                            View Full Roadmap ({roadmapSteps.length} steps)
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-8 text-center space-y-4">
                  <BookOpen className="h-16 w-16 text-muted-foreground mx-auto" />
                  <h3 className="text-xl font-semibold">No Active Roadmap</h3>
                  <p className="text-muted-foreground">
                    Create your first learning roadmap to start your career journey.
                  </p>
                  <Link href="/careers">
                    <Button data-testid="button-explore-careers">
                      Explore Career Paths
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* Skills Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Skills Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-6">
                  {skillsProgress.map((skill) => (
                    <div key={skill.name} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="text-sm font-medium text-foreground">{skill.name}</span>
                          <div className="text-xs text-muted-foreground">{skill.category}</div>
                        </div>
                        <span className="text-sm text-muted-foreground">{skill.level}%</span>
                      </div>
                      <Progress value={skill.level} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* AI Assistant */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">AI Career Assistant</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ChatInterface 
                  className="h-[400px]"
                  initialMessage={`Hi ${user?.name?.split(' ')[0]}! I see you're working on ${activeRoadmap?.title || 'your career development'}. How can I help you today?`}
                />
              </CardContent>
            </Card>

            {/* Market Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Market Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-foreground">{marketInsights.targetRole}</div>
                    <div className="text-xs text-muted-foreground">Target Role</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-secondary">{marketInsights.avgSalary}</div>
                    <div className="text-xs text-muted-foreground">Avg. Salary</div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-foreground">Job Openings</div>
                    <div className="text-xs text-muted-foreground">This month</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-primary">{marketInsights.jobOpenings.toLocaleString()}</div>
                    <div className="text-xs text-secondary">↗ {marketInsights.growthRate} growth</div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-foreground">Top Skills</div>
                    <div className="text-xs text-muted-foreground">In demand</div>
                  </div>
                  <div className="text-right space-y-1">
                    {marketInsights.topSkills.map((skill) => (
                      <div key={skill} className="text-xs text-primary">{skill}</div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/interviews">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start hover:bg-primary/10"
                    data-testid="button-schedule-interview"
                  >
                    <Calendar className="h-4 w-4 mr-3 text-primary" />
                    Schedule Mock Interview
                  </Button>
                </Link>
                <Link href="/resume">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start hover:bg-secondary/10"
                    data-testid="button-update-resume"
                  >
                    <FileText className="h-4 w-4 mr-3 text-secondary" />
                    Update Resume
                  </Button>
                </Link>
                <Link href="/careers">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start hover:bg-accent/10"
                    data-testid="button-explore-paths"
                  >
                    <Search className="h-4 w-4 mr-3 text-accent" />
                    Explore New Paths
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-3 text-sm">
                  <div className="w-2 h-2 bg-secondary rounded-full"></div>
                  <span className="text-foreground">Completed Python Fundamentals</span>
                  <span className="text-muted-foreground ml-auto">2h ago</span>
                </div>
                <div className="flex items-center space-x-3 text-sm">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-foreground">Started Data Analysis module</span>
                  <span className="text-muted-foreground ml-auto">1d ago</span>
                </div>
                <div className="flex items-center space-x-3 text-sm">
                  <div className="w-2 h-2 bg-accent rounded-full"></div>
                  <span className="text-foreground">Updated career profile</span>
                  <span className="text-muted-foreground ml-auto">3d ago</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
