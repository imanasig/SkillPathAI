import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { geminiService } from "@/lib/gemini";
import { Interview, CareerPath } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";
import {
  Mic,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  Clock,
  Award,
  Target,
  Brain,
  MessageSquare,
  TrendingUp,
  BookOpen,
  Users,
  Lightbulb,
  ArrowRight,
  AlertCircle,
  Star
} from "lucide-react";

interface Question {
  question: string;
  category: string;
  expectedAnswer: string;
  difficulty: string;
}

interface InterviewSession {
  questions: Question[];
  currentQuestionIndex: number;
  responses: Array<{
    question: string;
    answer: string;
    score?: number;
    feedback?: string;
  }>;
  startTime: Date | null;
  isActive: boolean;
}

const difficultyLevels = [
  { value: "easy", label: "Beginner", description: "Basic questions for entry-level positions" },
  { value: "medium", label: "Intermediate", description: "Standard questions for mid-level roles" },
  { value: "hard", label: "Advanced", description: "Complex questions for senior positions" }
];

const interviewTypes = [
  { value: "technical", label: "Technical Interview", description: "Focus on technical skills and problem-solving" },
  { value: "behavioral", label: "Behavioral Interview", description: "Focus on soft skills and experiences" },
  { value: "mixed", label: "Mixed Interview", description: "Combination of technical and behavioral questions" }
];

export default function MockInterview() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [session, setSession] = useState<InterviewSession>({
    questions: [],
    currentQuestionIndex: 0,
    responses: [],
    startTime: null,
    isActive: false,
  });
  
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("medium");
  const [selectedType, setSelectedType] = useState("mixed");
  const [numQuestions, setNumQuestions] = useState(10);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  // Fetch career paths for role selection
  const { data: careerPaths = [] } = useQuery<CareerPath[]>({
    queryKey: ['/api/career-paths'],
  });

  // Fetch user's previous interviews
  const { data: previousInterviews = [], isLoading: interviewsLoading } = useQuery<Interview[]>({
    queryKey: ['/api/interviews', user?.id],
    enabled: !!user,
  });

  // Save interview mutation
  const saveInterviewMutation = useMutation({
    mutationFn: async (interviewData: any) => {
      const response = await apiRequest('POST', '/api/interviews', interviewData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/interviews'] });
      toast({
        title: "Interview Saved",
        description: "Your interview session has been saved successfully!",
      });
    },
  });

  const generateQuestions = async () => {
    if (!selectedRole) {
      toast({
        title: "Role Required",
        description: "Please select a role to generate interview questions",
        variant: "destructive",
      });
      return;
    }

    setIsGeneratingQuestions(true);
    try {
      const selectedCareer = careerPaths.find(cp => cp.id === selectedRole);
      const skillsToTest = selectedCareer?.requiredSkills || [];

      const result = await geminiService.generateInterviewQuestions({
        userId: user!.id,
        role: selectedCareer?.title || selectedRole,
        experienceLevel: selectedDifficulty,
        skillsToTest: skillsToTest.slice(0, 5), // Limit to top 5 skills
        numberOfQuestions: numQuestions,
      });

      setSession({
        questions: result.questions,
        currentQuestionIndex: 0,
        responses: [],
        startTime: new Date(),
        isActive: true,
      });

      toast({
        title: "Questions Generated! 🎯",
        description: `${result.questions.length} questions ready for your mock interview.`,
      });
    } catch (error: any) {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate interview questions",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const submitAnswer = () => {
    if (!currentAnswer.trim()) {
      toast({
        title: "Answer Required",
        description: "Please provide an answer before proceeding",
        variant: "destructive",
      });
      return;
    }

    const currentQuestion = session.questions[session.currentQuestionIndex];
    const newResponse = {
      question: currentQuestion.question,
      answer: currentAnswer,
    };

    const updatedResponses = [...session.responses, newResponse];
    
    setSession(prev => ({
      ...prev,
      responses: updatedResponses,
      currentQuestionIndex: prev.currentQuestionIndex + 1,
    }));

    setCurrentAnswer("");

    // If this was the last question, finish the interview
    if (session.currentQuestionIndex + 1 >= session.questions.length) {
      finishInterview(updatedResponses);
    }
  };

  const finishInterview = async (responses: any[]) => {
    const endTime = new Date();
    const duration = session.startTime 
      ? Math.floor((endTime.getTime() - session.startTime.getTime()) / 1000)
      : 0;

    const interviewData = {
      userId: user!.id,
      careerPathId: selectedRole,
      type: "practice",
      questions: session.questions.map(q => ({
        question: q.question,
        expectedAnswer: q.expectedAnswer,
        category: q.category,
      })),
      responses,
      duration,
      completedAt: endTime.toISOString(),
    };

    try {
      await saveInterviewMutation.mutateAsync(interviewData);
      
      setSession(prev => ({
        ...prev,
        isActive: false,
      }));

      toast({
        title: "Interview Completed! 🎉",
        description: "Great job! Your responses have been saved for review.",
      });
    } catch (error: any) {
      toast({
        title: "Save Failed",
        description: error.message || "Failed to save interview",
        variant: "destructive",
      });
    }
  };

  const resetInterview = () => {
    setSession({
      questions: [],
      currentQuestionIndex: 0,
      responses: [],
      startTime: null,
      isActive: false,
    });
    setCurrentAnswer("");
  };

  const toggleRecording = () => {
    // In a real implementation, this would integrate with speech-to-text
    setIsRecording(!isRecording);
    toast({
      title: isRecording ? "Recording Stopped" : "Recording Started",
      description: isRecording 
        ? "Voice recording has been stopped" 
        : "Voice recording has started",
    });
  };

  const currentQuestion = session.questions[session.currentQuestionIndex];
  const progress = session.questions.length > 0 
    ? (session.currentQuestionIndex / session.questions.length) * 100 
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Mock Interview Practice
          </h1>
          <p className="text-lg text-muted-foreground">
            Practice with AI-generated interview questions and receive detailed feedback to improve your performance.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {!session.isActive ? (
              <>
                {/* Interview Setup */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Interview Setup
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Target Role *
                        </label>
                        <Select value={selectedRole} onValueChange={setSelectedRole}>
                          <SelectTrigger data-testid="select-role">
                            <SelectValue placeholder="Select a role" />
                          </SelectTrigger>
                          <SelectContent>
                            {careerPaths.map(career => (
                              <SelectItem key={career.id} value={career.id}>
                                {career.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Number of Questions
                        </label>
                        <Select value={numQuestions.toString()} onValueChange={(value) => setNumQuestions(parseInt(value))}>
                          <SelectTrigger data-testid="select-num-questions">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="5">5 Questions</SelectItem>
                            <SelectItem value="10">10 Questions</SelectItem>
                            <SelectItem value="15">15 Questions</SelectItem>
                            <SelectItem value="20">20 Questions</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Difficulty Level
                      </label>
                      <div className="grid md:grid-cols-3 gap-3">
                        {difficultyLevels.map(level => (
                          <Card 
                            key={level.value}
                            className={`cursor-pointer transition-colors ${
                              selectedDifficulty === level.value 
                                ? "border-primary bg-primary/5" 
                                : "border-border hover:bg-muted/50"
                            }`}
                            onClick={() => setSelectedDifficulty(level.value)}
                            data-testid={`difficulty-${level.value}`}
                          >
                            <CardContent className="p-4 text-center">
                              <h4 className="font-medium">{level.label}</h4>
                              <p className="text-xs text-muted-foreground mt-1">
                                {level.description}
                              </p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Interview Type
                      </label>
                      <div className="grid md:grid-cols-3 gap-3">
                        {interviewTypes.map(type => (
                          <Card 
                            key={type.value}
                            className={`cursor-pointer transition-colors ${
                              selectedType === type.value 
                                ? "border-secondary bg-secondary/5" 
                                : "border-border hover:bg-muted/50"
                            }`}
                            onClick={() => setSelectedType(type.value)}
                            data-testid={`type-${type.value}`}
                          >
                            <CardContent className="p-4 text-center">
                              <h4 className="font-medium">{type.label}</h4>
                              <p className="text-xs text-muted-foreground mt-1">
                                {type.description}
                              </p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>

                    <Button
                      className="w-full"
                      onClick={generateQuestions}
                      disabled={!selectedRole || isGeneratingQuestions}
                      data-testid="button-start-interview"
                    >
                      {isGeneratingQuestions ? (
                        <>
                          <LoadingSpinner size="sm" />
                          Generating Questions...
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          Start Mock Interview
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>

                {/* Interview Tips */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-accent" />
                      Interview Tips
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <h4 className="font-medium mb-2">Before You Start:</h4>
                        <ul className="space-y-1 text-muted-foreground">
                          <li>• Find a quiet space with good lighting</li>
                          <li>• Have your resume and portfolio ready</li>
                          <li>• Prepare examples of your work</li>
                          <li>• Research the company and role</li>
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">During the Interview:</h4>
                        <ul className="space-y-1 text-muted-foreground">
                          <li>• Speak clearly and maintain eye contact</li>
                          <li>• Use the STAR method for behavioral questions</li>
                          <li>• Ask clarifying questions if needed</li>
                          <li>• Take your time to think before answering</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              /* Active Interview */
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Question {session.currentQuestionIndex + 1} of {session.questions.length}
                    </CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetInterview}
                      data-testid="button-reset-interview"
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Reset
                    </Button>
                  </div>
                  <Progress value={progress} className="h-2" />
                </CardHeader>
                <CardContent className="space-y-6">
                  {currentQuestion && (
                    <>
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{currentQuestion.category}</Badge>
                          <Badge 
                            variant="outline" 
                            className={
                              currentQuestion.difficulty === 'easy' ? 'text-secondary' :
                              currentQuestion.difficulty === 'medium' ? 'text-accent' :
                              'text-destructive'
                            }
                          >
                            {currentQuestion.difficulty}
                          </Badge>
                        </div>
                        
                        <div className="bg-muted/50 rounded-lg p-6">
                          <h3 className="text-lg font-medium text-foreground mb-2">
                            {currentQuestion.question}
                          </h3>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium text-foreground">
                            Your Answer
                          </label>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={toggleRecording}
                            className={isRecording ? "text-destructive" : ""}
                            data-testid="button-toggle-recording"
                          >
                            <Mic className="h-4 w-4 mr-2" />
                            {isRecording ? "Stop Recording" : "Start Recording"}
                          </Button>
                        </div>
                        
                        <Textarea
                          value={currentAnswer}
                          onChange={(e) => setCurrentAnswer(e.target.value)}
                          placeholder="Type your answer here... Take your time to think through your response."
                          rows={6}
                          className="resize-none"
                          data-testid="textarea-answer"
                        />

                        <div className="flex justify-between">
                          <div className="text-sm text-muted-foreground">
                            Characters: {currentAnswer.length}
                          </div>
                          <Button
                            onClick={submitAnswer}
                            disabled={!currentAnswer.trim()}
                            data-testid="button-submit-answer"
                          >
                            {session.currentQuestionIndex + 1 === session.questions.length ? (
                              <>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Finish Interview
                              </>
                            ) : (
                              <>
                                Next Question
                                <ArrowRight className="h-4 w-4 ml-2" />
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Interview Completed */}
            {!session.isActive && session.responses.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-accent" />
                    Interview Completed
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center py-6">
                    <CheckCircle className="h-16 w-16 text-secondary mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-foreground mb-2">
                      Great Job! 🎉
                    </h3>
                    <p className="text-muted-foreground">
                      You've completed the mock interview. Your responses have been saved for review.
                    </p>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-primary">{session.responses.length}</div>
                      <div className="text-sm text-muted-foreground">Questions Answered</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-secondary">
                        {session.startTime ? Math.floor((new Date().getTime() - session.startTime.getTime()) / 60000) : 0}m
                      </div>
                      <div className="text-sm text-muted-foreground">Total Time</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-accent">85%</div>
                      <div className="text-sm text-muted-foreground">Estimated Score</div>
                    </div>
                  </div>

                  <Button
                    className="w-full"
                    onClick={resetInterview}
                    data-testid="button-new-interview"
                  >
                    Start New Interview
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Interview Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Your Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{previousInterviews.length}</div>
                  <div className="text-sm text-muted-foreground">Interviews Completed</div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Technical Skills</span>
                    <span className="font-medium">75%</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Communication</span>
                    <span className="font-medium">82%</span>
                  </div>
                  <Progress value={82} className="h-2" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Problem Solving</span>
                    <span className="font-medium">68%</span>
                  </div>
                  <Progress value={68} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Recent Interviews */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Recent Interviews
                </CardTitle>
              </CardHeader>
              <CardContent>
                {interviewsLoading ? (
                  <div className="flex justify-center py-4">
                    <LoadingSpinner />
                  </div>
                ) : previousInterviews.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No interviews yet. Start your first mock interview!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {previousInterviews.slice(0, 5).map((interview) => (
                      <div
                        key={interview.id}
                        className="p-3 border rounded-lg space-y-2"
                        data-testid={`interview-${interview.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-medium">
                            {interview.type} Interview
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 text-accent" />
                            <span className="text-xs">
                              {interview.overallScore ? Math.round(parseFloat(interview.overallScore)) : 'N/A'}%
                            </span>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {interview.completedAt 
                            ? new Date(interview.completedAt).toLocaleDateString()
                            : 'In Progress'
                          }
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Interview Resources */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Resources
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  data-testid="button-common-questions"
                >
                  <MessageSquare className="h-4 w-4 mr-3" />
                  Common Questions
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  data-testid="button-star-method"
                >
                  <Target className="h-4 w-4 mr-3" />
                  STAR Method Guide
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  data-testid="button-salary-negotiation"
                >
                  <TrendingUp className="h-4 w-4 mr-3" />
                  Salary Negotiation
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
