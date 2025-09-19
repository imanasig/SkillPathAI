import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { geminiService } from "@/lib/gemini";
import { insertResumeSchema, Resume } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Download,
  Eye,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Plus,
  Trash2,
  Edit,
  Save,
  Wand2,
  Target,
  Award,
  BookOpen
} from "lucide-react";

const resumeFormSchema = insertResumeSchema.extend({
  personalInfo: z.object({
    fullName: z.string().min(1, "Full name is required"),
    email: z.string().email("Valid email is required"),
    phone: z.string().min(10, "Valid phone number is required"),
    location: z.string().min(1, "Location is required"),
    linkedin: z.string().optional(),
    github: z.string().optional(),
    portfolio: z.string().optional(),
  }),
  summary: z.string().min(50, "Summary should be at least 50 characters"),
  experience: z.array(z.object({
    title: z.string().min(1, "Job title is required"),
    company: z.string().min(1, "Company name is required"),
    duration: z.string().min(1, "Duration is required"),
    description: z.string().min(1, "Description is required"),
  })),
  education: z.array(z.object({
    degree: z.string().min(1, "Degree is required"),
    institution: z.string().min(1, "Institution is required"),
    year: z.string().min(1, "Year is required"),
    gpa: z.string().optional(),
  })),
  skills: z.array(z.string()).min(1, "At least one skill is required"),
  projects: z.array(z.object({
    name: z.string().min(1, "Project name is required"),
    description: z.string().min(1, "Description is required"),
    technologies: z.string().min(1, "Technologies used is required"),
    link: z.string().optional(),
  })),
});

type ResumeFormData = z.infer<typeof resumeFormSchema>;

const templates = [
  { id: "modern", name: "Modern Professional", description: "Clean, ATS-friendly design" },
  { id: "creative", name: "Creative", description: "Eye-catching design for creative roles" },
  { id: "traditional", name: "Traditional", description: "Classic format for conservative industries" },
  { id: "tech", name: "Tech Focus", description: "Optimized for tech roles" },
];

export default function ResumeBuilder() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState("modern");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationResults, setOptimizationResults] = useState<any>(null);
  const [activeResume, setActiveResume] = useState<Resume | null>(null);

  // Fetch user resumes
  const { data: resumes = [], isLoading: resumesLoading } = useQuery<Resume[]>({
    queryKey: ['/api/resumes', user?.id],
    enabled: !!user,
  });

  const form = useForm<ResumeFormData>({
    resolver: zodResolver(resumeFormSchema),
    defaultValues: {
      userId: user?.id || "",
      title: "",
      template: selectedTemplate,
      targetRole: "",
      isActive: true,
      content: {},
      personalInfo: {
        fullName: "",
        email: "",
        phone: "",
        location: "",
        linkedin: "",
        github: "",
        portfolio: "",
      },
      summary: "",
      experience: [],
      education: [],
      skills: [],
      projects: [],
    },
  });

  // Create/Update resume mutation
  const resumeMutation = useMutation({
    mutationFn: async (data: ResumeFormData) => {
      const resumeData = {
        ...data,
        content: {
          personalInfo: data.personalInfo,
          summary: data.summary,
          experience: data.experience,
          education: data.education,
          skills: data.skills,
          projects: data.projects,
        },
      };

      if (activeResume) {
        const response = await apiRequest('PUT', `/api/resumes/${activeResume.id}`, resumeData);
        return response.json();
      } else {
        const response = await apiRequest('POST', '/api/resumes', resumeData);
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/resumes'] });
      toast({
        title: "Resume Saved",
        description: "Your resume has been successfully saved!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save resume",
        variant: "destructive",
      });
    },
  });

  const optimizeResume = async () => {
    const formData = form.getValues();
    if (!formData.targetRole) {
      toast({
        title: "Target Role Required",
        description: "Please specify a target role to optimize your resume",
        variant: "destructive",
      });
      return;
    }

    setIsOptimizing(true);
    try {
      const result = await geminiService.optimizeResume({
        userId: user!.id,
        resumeContent: {
          personalInfo: formData.personalInfo,
          summary: formData.summary,
          experience: formData.experience,
          education: formData.education,
          skills: formData.skills,
          projects: formData.projects,
        },
        targetRole: formData.targetRole,
      });

      setOptimizationResults(result.optimizedResume);
      toast({
        title: "Resume Optimized! ✨",
        description: `ATS Score: ${result.optimizedResume.atsScore}%. Check the suggestions below.`,
      });
    } catch (error: any) {
      toast({
        title: "Optimization Failed",
        description: error.message || "Failed to optimize resume",
        variant: "destructive",
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  const loadResume = (resume: Resume) => {
    setActiveResume(resume);
    const content = resume.content as any;
    form.reset({
      userId: resume.userId,
      title: resume.title,
      template: resume.template,
      targetRole: resume.targetRole || "",
      isActive: resume.isActive,
      content: resume.content,
      personalInfo: content.personalInfo || {},
      summary: content.summary || "",
      experience: content.experience || [],
      education: content.education || [],
      skills: content.skills || [],
      projects: content.projects || [],
    });
    setSelectedTemplate(resume.template);
  };

  const createNewResume = () => {
    setActiveResume(null);
    form.reset();
    setOptimizationResults(null);
  };

  const addExperience = () => {
    const currentExperience = form.getValues("experience");
    form.setValue("experience", [
      ...currentExperience,
      { title: "", company: "", duration: "", description: "" }
    ]);
  };

  const removeExperience = (index: number) => {
    const currentExperience = form.getValues("experience");
    form.setValue("experience", currentExperience.filter((_, i) => i !== index));
  };

  const addEducation = () => {
    const currentEducation = form.getValues("education");
    form.setValue("education", [
      ...currentEducation,
      { degree: "", institution: "", year: "", gpa: "" }
    ]);
  };

  const removeEducation = (index: number) => {
    const currentEducation = form.getValues("education");
    form.setValue("education", currentEducation.filter((_, i) => i !== index));
  };

  const addProject = () => {
    const currentProjects = form.getValues("projects");
    form.setValue("projects", [
      ...currentProjects,
      { name: "", description: "", technologies: "", link: "" }
    ]);
  };

  const removeProject = (index: number) => {
    const currentProjects = form.getValues("projects");
    form.setValue("projects", currentProjects.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: ResumeFormData) => {
    await resumeMutation.mutateAsync(data);
  };

  if (resumesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Resume Builder
          </h1>
          <p className="text-lg text-muted-foreground">
            Create ATS-friendly resumes optimized for Indian job market with AI-powered suggestions.
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar - Resume List & Templates */}
          <div className="lg:col-span-1 space-y-6">
            {/* Resume List */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">My Resumes</CardTitle>
                  <Button
                    size="sm"
                    onClick={createNewResume}
                    data-testid="button-new-resume"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {resumes.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No resumes yet. Create your first one!
                  </p>
                ) : (
                  resumes.map((resume) => (
                    <div
                      key={resume.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        activeResume?.id === resume.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-muted/50"
                      }`}
                      onClick={() => loadResume(resume)}
                      data-testid={`resume-item-${resume.id}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-sm">{resume.title}</h4>
                          <p className="text-xs text-muted-foreground">
                            {resume.targetRole || "No target role"}
                          </p>
                        </div>
                        {resume.isActive && (
                          <Badge variant="secondary" className="text-xs">Active</Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Templates */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Templates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedTemplate === template.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-muted/50"
                    }`}
                    onClick={() => {
                      setSelectedTemplate(template.id);
                      form.setValue("template", template.id);
                    }}
                    data-testid={`template-${template.id}`}
                  >
                    <h4 className="font-medium text-sm">{template.name}</h4>
                    <p className="text-xs text-muted-foreground">{template.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* ATS Score */}
            {optimizationResults && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Award className="h-5 w-5 text-accent" />
                    ATS Score
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center space-y-3">
                    <div className="text-3xl font-bold text-accent">
                      {optimizationResults.atsScore}%
                    </div>
                    <Progress value={optimizationResults.atsScore} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {optimizationResults.atsScore >= 80 ? "Excellent!" :
                       optimizationResults.atsScore >= 60 ? "Good" : "Needs Improvement"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Main Content - Resume Form */}
          <div className="lg:col-span-3">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Resume Header */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Resume Details</span>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={optimizeResume}
                          disabled={isOptimizing}
                          data-testid="button-optimize-resume"
                        >
                          {isOptimizing ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            <Wand2 className="h-4 w-4 mr-2" />
                          )}
                          AI Optimize
                        </Button>
                        <Button
                          type="submit"
                          disabled={resumeMutation.isPending}
                          data-testid="button-save-resume"
                        >
                          {resumeMutation.isPending ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            <Save className="h-4 w-4 mr-2" />
                          )}
                          Save Resume
                        </Button>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Resume Title *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Software Engineer Resume"
                              {...field}
                              data-testid="input-resume-title"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="targetRole"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Role</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Frontend Developer"
                              {...field}
                              data-testid="input-target-role"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Personal Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="personalInfo.fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="Your full name" {...field} data-testid="input-full-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="personalInfo.email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input placeholder="your.email@example.com" {...field} data-testid="input-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="personalInfo.phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone *</FormLabel>
                          <FormControl>
                            <Input placeholder="+91 9876543210" {...field} data-testid="input-phone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="personalInfo.location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location *</FormLabel>
                          <FormControl>
                            <Input placeholder="City, State" {...field} data-testid="input-location" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="personalInfo.linkedin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>LinkedIn Profile</FormLabel>
                          <FormControl>
                            <Input placeholder="https://linkedin.com/in/yourprofile" {...field} data-testid="input-linkedin" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="personalInfo.github"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>GitHub Profile</FormLabel>
                          <FormControl>
                            <Input placeholder="https://github.com/yourusername" {...field} data-testid="input-github" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Professional Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle>Professional Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="summary"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Summary *</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Write a compelling summary that highlights your key achievements and career goals..."
                              rows={4}
                              {...field}
                              data-testid="textarea-summary"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Skills */}
                <Card>
                  <CardHeader>
                    <CardTitle>Skills</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="skills"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Skills * (comma-separated)</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="React, JavaScript, Node.js, Python, SQL, Git..."
                              rows={3}
                              value={field.value.join(", ")}
                              onChange={(e) => {
                                const skills = e.target.value.split(",").map(s => s.trim()).filter(Boolean);
                                field.onChange(skills);
                              }}
                              data-testid="textarea-skills"
                            />
                          </FormControl>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {field.value.map((skill, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Experience */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Work Experience</CardTitle>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addExperience}
                        data-testid="button-add-experience"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Experience
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {form.watch("experience").map((_, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">Experience {index + 1}</h4>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeExperience(index)}
                            data-testid={`button-remove-experience-${index}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name={`experience.${index}.title`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Job Title *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Software Engineer" {...field} data-testid={`input-experience-title-${index}`} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`experience.${index}.company`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Company *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Company Name" {...field} data-testid={`input-experience-company-${index}`} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`experience.${index}.duration`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Duration *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Jan 2023 - Present" {...field} data-testid={`input-experience-duration-${index}`} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={form.control}
                          name={`experience.${index}.description`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Description *</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Describe your responsibilities and achievements..."
                                  rows={3}
                                  {...field}
                                  data-testid={`textarea-experience-description-${index}`}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Education */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Education</CardTitle>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addEducation}
                        data-testid="button-add-education"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Education
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {form.watch("education").map((_, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">Education {index + 1}</h4>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeEducation(index)}
                            data-testid={`button-remove-education-${index}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name={`education.${index}.degree`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Degree *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Bachelor of Technology" {...field} data-testid={`input-education-degree-${index}`} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`education.${index}.institution`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Institution *</FormLabel>
                                <FormControl>
                                  <Input placeholder="University Name" {...field} data-testid={`input-education-institution-${index}`} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`education.${index}.year`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Year *</FormLabel>
                                <FormControl>
                                  <Input placeholder="2023" {...field} data-testid={`input-education-year-${index}`} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`education.${index}.gpa`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>GPA/Percentage</FormLabel>
                                <FormControl>
                                  <Input placeholder="8.5/10 or 85%" {...field} data-testid={`input-education-gpa-${index}`} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Projects */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Projects</CardTitle>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addProject}
                        data-testid="button-add-project"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Project
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {form.watch("projects").map((_, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">Project {index + 1}</h4>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeProject(index)}
                            data-testid={`button-remove-project-${index}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name={`projects.${index}.name`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Project Name *</FormLabel>
                                <FormControl>
                                  <Input placeholder="E-commerce Website" {...field} data-testid={`input-project-name-${index}`} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`projects.${index}.technologies`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Technologies *</FormLabel>
                                <FormControl>
                                  <Input placeholder="React, Node.js, MongoDB" {...field} data-testid={`input-project-technologies-${index}`} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={form.control}
                          name={`projects.${index}.description`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Description *</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Describe the project and your contributions..."
                                  rows={3}
                                  {...field}
                                  data-testid={`textarea-project-description-${index}`}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`projects.${index}.link`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Project Link</FormLabel>
                              <FormControl>
                                <Input placeholder="https://github.com/username/project" {...field} data-testid={`input-project-link-${index}`} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* AI Optimization Results */}
                {optimizationResults && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary" />
                        AI Optimization Results
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Improvements */}
                      {optimizationResults.improvements.length > 0 && (
                        <div>
                          <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-secondary" />
                            Improvements Made
                          </h4>
                          <ul className="space-y-1">
                            {optimizationResults.improvements.map((improvement: string, index: number) => (
                              <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                                <span className="w-1 h-1 bg-secondary rounded-full mt-2 flex-shrink-0" />
                                {improvement}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Suggestions */}
                      {optimizationResults.suggestions.length > 0 && (
                        <div>
                          <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-accent" />
                            Additional Suggestions
                          </h4>
                          <ul className="space-y-1">
                            {optimizationResults.suggestions.map((suggestion: string, index: number) => (
                              <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                                <span className="w-1 h-1 bg-accent rounded-full mt-2 flex-shrink-0" />
                                {suggestion}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
