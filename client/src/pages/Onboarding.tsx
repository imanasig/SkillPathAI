import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { geminiService } from "@/lib/gemini";
import { insertProfileSchema, Profile } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";
import {
  GraduationCap,
  MapPin,
  Target,
  Brain,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  User
} from "lucide-react";

const onboardingSchema = insertProfileSchema.extend({
  interests: z.array(z.string()).min(1, "Please select at least one interest"),
  skills: z.array(z.string()).min(1, "Please select at least one skill"),
});

type OnboardingData = z.infer<typeof onboardingSchema>;

const TOTAL_STEPS = 5;

const educationLevels = [
  "High School",
  "Diploma", 
  "Bachelor's Degree",
  "Master's Degree",
  "PhD",
  "Other"
];

const yearOptions = [
  "1st Year",
  "2nd Year", 
  "3rd Year",
  "4th Year",
  "Final Year",
  "Graduate",
  "Working Professional"
];

const locationOptions = [
  "Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Pune", "Kolkata",
  "Ahmedabad", "Surat", "Jaipur", "Lucknow", "Kanpur", "Nagpur", "Indore",
  "Bhopal", "Visakhapatnam", "Pimpri-Chinchwad", "Patna", "Vadodara", "Other"
];

const interestOptions = [
  "Technology", "Data Science", "Web Development", "Mobile Development",
  "AI/Machine Learning", "Cybersecurity", "Cloud Computing", "DevOps",
  "Product Management", "UI/UX Design", "Digital Marketing", "Content Creation",
  "Finance", "Consulting", "Healthcare", "Education", "Research",
  "Entrepreneurship", "Sales", "Human Resources"
];

const skillOptions = [
  "Python", "JavaScript", "Java", "C++", "React", "Node.js", "SQL", "HTML/CSS",
  "Git", "AWS", "Docker", "Kubernetes", "TensorFlow", "PyTorch", "Pandas",
  "NumPy", "Excel", "PowerBI", "Tableau", "Figma", "Adobe Creative Suite",
  "Communication", "Leadership", "Project Management", "Problem Solving",
  "Critical Thinking", "Team Collaboration"
];

export default function Onboarding() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);
  const [isGeneratingRecommendations, setIsGeneratingRecommendations] = useState(false);

  // Check if profile already exists
  const { data: existingProfile, isLoading: profileLoading } = useQuery<Profile>({
    queryKey: ['/api/profile', user?.id],
    enabled: !!user,
  });

  const form = useForm<OnboardingData>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      userId: user?.id || "",
      education: "",
      institution: "",
      year: undefined,
      location: "",
      interests: [],
      skills: [],
      experience: "",
      goals: "",
      assessmentResults: {},
    },
  });

  // Pre-fill form with existing profile data
  useEffect(() => {
    if (existingProfile) {
      form.reset({
        ...existingProfile,
        interests: existingProfile.interests || [],
        skills: existingProfile.skills || [],
        goals: existingProfile.goals || '',
        experience: existingProfile.experience || '',
        education: existingProfile.education || '',
        institution: existingProfile.institution || '',
        location: existingProfile.location || '',
      });
    }
  }, [existingProfile, form]);

  // Create/Update profile mutation
  const profileMutation = useMutation({
    mutationFn: async (data: OnboardingData) => {
      if (existingProfile) {
        const response = await apiRequest('PUT', `/api/profile/${user!.id}`, data);
        return response.json();
      } else {
        const response = await apiRequest('POST', '/api/profile', data);
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: OnboardingData) => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
      return;
    }

    // Final submission
    setIsGeneratingRecommendations(true);
    
    try {
      // Save profile
      await profileMutation.mutateAsync(data);

      // Generate AI recommendations
      await geminiService.getCareerRecommendations({
        userId: user!.id,
        interests: data.interests,
        skills: data.skills,
        education: data.education || "",
        goals: data.goals || "",
      });

      toast({
        title: "Welcome to CareerPathAI! 🎉",
        description: "Your profile is complete. Let's start your career journey!",
      });
      
      setLocation("/dashboard");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to complete onboarding",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingRecommendations(false);
    }
  };

  const nextStep = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const getStepIcon = (step: number) => {
    const icons = [
      <User className="h-5 w-5" />,
      <GraduationCap className="h-5 w-5" />,
      <MapPin className="h-5 w-5" />,
      <Brain className="h-5 w-5" />,
      <Target className="h-5 w-5" />,
    ];
    return icons[step - 1];
  };

  const getStepTitle = (step: number) => {
    const titles = [
      "Welcome",
      "Education",
      "Location & Experience", 
      "Skills & Interests",
      "Goals & Aspirations"
    ];
    return titles[step - 1];
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isGeneratingRecommendations) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center space-y-4">
            <Sparkles className="h-16 w-16 text-primary mx-auto animate-pulse" />
            <h2 className="text-2xl font-bold text-foreground">Generating Your Career Path</h2>
            <p className="text-muted-foreground">
              Our AI is analyzing your profile to create personalized recommendations...
            </p>
            <LoadingSpinner size="lg" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Progress Header */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-foreground mb-4">
              {existingProfile ? "Update Your Profile" : "Complete Your Profile"}
            </h1>
            <div className="space-y-2">
              <Progress value={(currentStep / TOTAL_STEPS) * 100} className="h-2" />
              <p className="text-sm text-muted-foreground">
                Step {currentStep} of {TOTAL_STEPS}: {getStepTitle(currentStep)}
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  {getStepIcon(currentStep)}
                </div>
                {getStepTitle(currentStep)}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Step 1: Welcome */}
                  {currentStep === 1 && (
                    <div className="space-y-4 text-center">
                      <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center">
                        <Sparkles className="h-10 w-10 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-foreground">
                        Welcome to CareerPathAI! 👋
                      </h3>
                      <p className="text-muted-foreground max-w-lg mx-auto">
                        Let's get to know you better so we can provide personalized career recommendations 
                        tailored specifically for the Indian job market.
                      </p>
                      <div className="grid sm:grid-cols-3 gap-4 mt-8">
                        <div className="text-center">
                          <CheckCircle className="h-8 w-8 text-primary mx-auto mb-2" />
                          <div className="font-medium">AI-Powered</div>
                          <div className="text-sm text-muted-foreground">Smart recommendations</div>
                        </div>
                        <div className="text-center">
                          <CheckCircle className="h-8 w-8 text-secondary mx-auto mb-2" />
                          <div className="font-medium">Personalized</div>
                          <div className="text-sm text-muted-foreground">Just for you</div>
                        </div>
                        <div className="text-center">
                          <CheckCircle className="h-8 w-8 text-accent mx-auto mb-2" />
                          <div className="font-medium">Indian Market</div>
                          <div className="text-sm text-muted-foreground">Local insights</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Education */}
                  {currentStep === 2 && (
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="education"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Education Level *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value || ""}>
                              <FormControl>
                                <SelectTrigger data-testid="select-education">
                                  <SelectValue placeholder="Select your education level" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {educationLevels.map(level => (
                                  <SelectItem key={level} value={level}>{level}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="institution"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Institution/College Name</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="e.g., Indian Institute of Technology, Delhi"
                                value={field.value || ""}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                                data-testid="input-institution"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="year"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Current Year/Status</FormLabel>
                            <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value?.toString()}>
                              <FormControl>
                                <SelectTrigger data-testid="select-year">
                                  <SelectValue placeholder="Select your current year" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {yearOptions.map((year, index) => (
                                  <SelectItem key={year} value={index.toString()}>{year}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {/* Step 3: Location & Experience */}
                  {currentStep === 3 && (
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value || ""}>
                              <FormControl>
                                <SelectTrigger data-testid="select-location">
                                  <SelectValue placeholder="Select your location" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {locationOptions.map(location => (
                                  <SelectItem key={location} value={location}>{location}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="experience"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Previous Experience (if any)</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Describe any internships, projects, or work experience..."
                                value={field.value || ""}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                                rows={4}
                                data-testid="textarea-experience"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {/* Step 4: Skills & Interests */}
                  {currentStep === 4 && (
                    <div className="space-y-6">
                      <FormField
                        control={form.control}
                        name="interests"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Areas of Interest * (Select at least 3)</FormLabel>
                            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto custom-scrollbar p-2 border rounded-md">
                              {interestOptions.map((interest) => (
                                <div key={interest} className="flex items-center space-x-2">
                                  <Checkbox
                                    id={`interest-${interest}`}
                                    checked={field.value.includes(interest)}
                                    onCheckedChange={(checked) => {
                                      const updatedInterests = checked
                                        ? [...field.value, interest]
                                        : field.value.filter(i => i !== interest);
                                      field.onChange(updatedInterests);
                                    }}
                                    data-testid={`checkbox-interest-${interest.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                                  />
                                  <label 
                                    htmlFor={`interest-${interest}`}
                                    className="text-sm text-foreground cursor-pointer"
                                  >
                                    {interest}
                                  </label>
                                </div>
                              ))}
                            </div>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {field.value.map(interest => (
                                <Badge key={interest} variant="secondary" className="text-xs">
                                  {interest}
                                </Badge>
                              ))}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="skills"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Current Skills * (Select at least 3)</FormLabel>
                            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto custom-scrollbar p-2 border rounded-md">
                              {skillOptions.map((skill) => (
                                <div key={skill} className="flex items-center space-x-2">
                                  <Checkbox
                                    id={`skill-${skill}`}
                                    checked={field.value.includes(skill)}
                                    onCheckedChange={(checked) => {
                                      const updatedSkills = checked
                                        ? [...field.value, skill]
                                        : field.value.filter(s => s !== skill);
                                      field.onChange(updatedSkills);
                                    }}
                                    data-testid={`checkbox-skill-${skill.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                                  />
                                  <label 
                                    htmlFor={`skill-${skill}`}
                                    className="text-sm text-foreground cursor-pointer"
                                  >
                                    {skill}
                                  </label>
                                </div>
                              ))}
                            </div>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {field.value.map(skill => (
                                <Badge key={skill} variant="outline" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {/* Step 5: Goals */}
                  {currentStep === 5 && (
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="goals"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Career Goals & Aspirations</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="What are your career goals? What type of role do you want to achieve in the next 2-5 years?"
                                value={field.value || ""}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                                rows={6}
                                data-testid="textarea-goals"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                        <h4 className="font-medium text-foreground flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-primary" />
                          What happens next?
                        </h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-secondary" />
                            AI analyzes your profile for career matches
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-secondary" />
                            Generate personalized learning roadmaps
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-secondary" />
                            Access to resume builder and mock interviews
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-secondary" />
                            Real-time job market insights for India
                          </li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Navigation */}
                  <div className="flex justify-between pt-6 border-t">
                    {currentStep > 1 ? (
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={prevStep}
                        data-testid="button-previous"
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Previous
                      </Button>
                    ) : (
                      <div />
                    )}

                    <Button 
                      type="submit" 
                      disabled={profileMutation.isPending}
                      data-testid="button-next"
                    >
                      {profileMutation.isPending ? (
                        <LoadingSpinner size="sm" />
                      ) : currentStep === TOTAL_STEPS ? (
                        <>
                          Complete Setup
                          <Sparkles className="h-4 w-4 ml-2" />
                        </>
                      ) : (
                        <>
                          Next Step
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
