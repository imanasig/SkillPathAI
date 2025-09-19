import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { 
  TrendingUp, 
  Route, 
  FileText, 
  Mic, 
  BarChart3, 
  Users, 
  ArrowRight, 
  Play,
  CheckCircle,
  Lightbulb,
  Database,
  GraduationCap,
  MapPin,
  Code,
  Palette,
  Settings,
  Shield
} from "lucide-react";

export default function Home() {
  const { user, signIn } = useAuth();

  const stats = [
    { value: "50K+", label: "Students Guided" },
    { value: "500+", label: "Career Paths" },
    { value: "95%", label: "Success Rate" }
  ];

  const features = [
    {
      icon: <MapPin className="h-6 w-6" />,
      title: "AI Career Mapping",
      description: "Get personalized career recommendations based on your skills, interests, and market demand using advanced AI algorithms.",
      badges: ["Gemini AI", "Skills Analysis", "Market Trends"],
      bgColor: "bg-primary/10",
      iconColor: "text-primary",
      hoverColor: "group-hover:bg-primary group-hover:text-primary-foreground"
    },
    {
      icon: <Route className="h-6 w-6" />,
      title: "Dynamic Learning Roadmaps",
      description: "Receive step-by-step learning paths with micro-projects, courses, and skill assessments tailored to your goals.",
      badges: ["Micro-learning", "Projects", "Progress Tracking"],
      bgColor: "bg-secondary/10",
      iconColor: "text-secondary",
      hoverColor: "group-hover:bg-secondary group-hover:text-secondary-foreground"
    },
    {
      icon: <FileText className="h-6 w-6" />,
      title: "Smart Resume Builder",
      description: "Create ATS-friendly resumes optimized for specific roles with AI-powered content suggestions and formatting.",
      badges: ["ATS Optimized", "AI Writing", "Templates"],
      bgColor: "bg-accent/10",
      iconColor: "text-accent",
      hoverColor: "group-hover:bg-accent group-hover:text-accent-foreground"
    },
    {
      icon: <Mic className="h-6 w-6" />,
      title: "AI Mock Interviews",
      description: "Practice with AI-generated interview questions and receive detailed feedback on your responses and delivery.",
      badges: ["Voice Analysis", "Feedback", "Practice"],
      bgColor: "bg-chart-4/10",
      iconColor: "text-chart-4",
      hoverColor: "group-hover:bg-chart-4 group-hover:text-white"
    },
    {
      icon: <BarChart3 className="h-6 w-6" />,
      title: "Market Intelligence",
      description: "Access real-time job market data, salary trends, and in-demand skills specific to the Indian job market.",
      badges: ["Live Data", "Salary Insights", "Trends"],
      bgColor: "bg-chart-5/10",
      iconColor: "text-chart-5",
      hoverColor: "group-hover:bg-chart-5 group-hover:text-white"
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: "Expert Mentorship",
      description: "Connect with industry professionals and get personalized guidance from experienced mentors in your field.",
      badges: ["1:1 Sessions", "Industry Experts", "Networking"],
      bgColor: "bg-secondary/10",
      iconColor: "text-secondary",
      hoverColor: "group-hover:bg-secondary group-hover:text-secondary-foreground"
    }
  ];

  const careers = [
    {
      title: "Data Scientist",
      industry: "Technology",
      icon: <BarChart3 className="h-6 w-6 text-primary" />,
      match: 95,
      salary: "₹8-15 LPA",
      growth: "+22% YoY",
      positions: "2,847",
      skills: ["Python", "SQL", "Statistics", "ML"]
    },
    {
      title: "Frontend Developer", 
      industry: "Technology",
      icon: <Code className="h-6 w-6 text-secondary" />,
      match: 88,
      salary: "₹6-12 LPA",
      growth: "+18% YoY",
      positions: "4,123",
      skills: ["React", "JavaScript", "CSS", "TypeScript"]
    },
    {
      title: "Product Manager",
      industry: "Technology", 
      icon: <Lightbulb className="h-6 w-6 text-accent" />,
      match: 82,
      salary: "₹12-25 LPA",
      growth: "+15% YoY",
      positions: "1,234",
      skills: ["Strategy", "Analytics", "Communication", "Agile"]
    },
    {
      title: "UX Designer",
      industry: "Design",
      icon: <Palette className="h-6 w-6 text-chart-4" />,
      match: 75,
      salary: "₹7-14 LPA", 
      growth: "+20% YoY",
      positions: "987",
      skills: ["Figma", "Research", "Prototyping", "Testing"]
    },
    {
      title: "DevOps Engineer",
      industry: "Technology",
      icon: <Settings className="h-6 w-6 text-chart-5" />,
      match: 78,
      salary: "₹9-18 LPA",
      growth: "+25% YoY", 
      positions: "1,654",
      skills: ["AWS", "Docker", "Kubernetes", "CI/CD"]
    },
    {
      title: "Cybersecurity Analyst",
      industry: "Security",
      icon: <Shield className="h-6 w-6 text-destructive" />,
      match: 72,
      salary: "₹8-16 LPA",
      growth: "+30% YoY",
      positions: "896", 
      skills: ["Network Security", "Ethical Hacking", "Risk Assessment", "SIEM"]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
                  Your Personalized{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                    Career Journey
                  </span>
                  {" "}Starts Here
                </h1>
                <p className="text-xl text-muted-foreground max-w-2xl">
                  Discover your ideal career path with AI-powered guidance tailored for Indian students. Get personalized roadmaps, skill assessments, and real-time job market insights.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                {user ? (
                  <Link href="/dashboard">
                    <Button 
                      size="lg" 
                      className="floating-action"
                      data-testid="button-start-journey"
                    >
                      Continue Your Journey
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                ) : (
                  <Button 
                    size="lg" 
                    onClick={signIn}
                    className="floating-action"
                    data-testid="button-start-journey"
                  >
                    Start Your Journey
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  size="lg"
                  data-testid="button-watch-demo"
                >
                  Watch Demo
                  <Play className="ml-2 h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center space-x-8 pt-8">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="relative mx-auto w-full max-w-lg">
                <Card className="glassmorphism shadow-2xl">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <GraduationCap className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground">AI Career Advisor</div>
                        <div className="text-xs text-muted-foreground">Analyzing your profile...</div>
                      </div>
                    </div>

                    <Card className="bg-primary/10">
                      <CardContent className="p-4">
                        <div className="text-sm text-foreground">
                          "Based on your Computer Science background and interest in AI, I recommend 3 career paths..."
                        </div>
                      </CardContent>
                    </Card>

                    <div className="space-y-2">
                      <Card>
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 rounded bg-secondary/20 flex items-center justify-center">
                                <Code className="h-4 w-4 text-secondary" />
                              </div>
                              <div>
                                <div className="text-sm font-medium text-foreground">Data Scientist</div>
                                <div className="text-xs text-muted-foreground">95% match</div>
                              </div>
                            </div>
                            <div className="text-xs text-secondary font-medium">Explore →</div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 rounded bg-accent/20 flex items-center justify-center">
                                <Lightbulb className="h-4 w-4 text-accent" />
                              </div>
                              <div>
                                <div className="text-sm font-medium text-foreground">ML Engineer</div>
                                <div className="text-xs text-muted-foreground">88% match</div>
                              </div>
                            </div>
                            <div className="text-xs text-secondary font-medium">Explore →</div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-24 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              Everything You Need for Career Success
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From skill assessment to job placement, our AI-powered platform guides you through every step of your career journey.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card 
                key={index}
                className="group hover:shadow-lg transition-all duration-300 floating-action"
                data-testid={`feature-${feature.title.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <CardContent className="p-6 space-y-4">
                  <div className={`w-12 h-12 rounded-lg ${feature.bgColor} flex items-center justify-center ${feature.hoverColor} transition-colors`}>
                    <div className={feature.iconColor}>
                      {feature.icon}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-card-foreground">{feature.title}</h3>
                    <p className="text-muted-foreground mt-2">{feature.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {feature.badges.map((badge, badgeIndex) => (
                      <Badge 
                        key={badgeIndex}
                        variant="outline" 
                        className={`text-xs ${
                          badgeIndex === 0 ? "bg-primary/10 text-primary border-primary/20" :
                          badgeIndex === 1 ? "bg-secondary/10 text-secondary border-secondary/20" :
                          "bg-accent/10 text-accent border-accent/20"
                        }`}
                      >
                        {badge}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Preview Section */}
      <section className="py-16 sm:py-24 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              Your Personal Career Dashboard
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Track your progress, explore opportunities, and stay motivated with our intuitive dashboard designed for Indian students.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {/* Learning Roadmap */}
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-card-foreground">Your Learning Roadmap</h3>
                    <Badge variant="outline">Data Science Path</Badge>
                  </div>

                  <div className="space-y-6">
                    {/* Step 1 - Completed */}
                    <div className="roadmap-step relative pl-16">
                      <div className="absolute left-0 top-0 w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                        <CheckCircle className="h-5 w-5 text-secondary-foreground" />
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-medium text-foreground">Python Fundamentals</h4>
                        <p className="text-sm text-muted-foreground">Master Python programming basics and data structures</p>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 h-2 bg-secondary rounded-full"></div>
                          <span className="text-xs text-muted-foreground">Completed</span>
                        </div>
                      </div>
                    </div>

                    {/* Step 2 - In Progress */}
                    <div className="roadmap-step relative pl-16">
                      <div className="absolute left-0 top-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                        <Play className="h-5 w-5 text-primary-foreground" />
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-medium text-foreground">Data Analysis with Pandas</h4>
                        <p className="text-sm text-muted-foreground">Learn data manipulation and analysis techniques</p>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                            <div className="w-3/4 h-full bg-primary"></div>
                          </div>
                          <span className="text-xs text-muted-foreground">75% Complete</span>
                        </div>
                      </div>
                    </div>

                    {/* Step 3 - Locked */}
                    <div className="relative pl-16">
                      <div className="absolute left-0 top-0 w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-muted-foreground"></div>
                      </div>
                      <div className="space-y-2 opacity-60">
                        <h4 className="font-medium text-muted-foreground">Machine Learning Basics</h4>
                        <p className="text-sm text-muted-foreground">Introduction to ML algorithms and libraries</p>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 h-2 bg-muted rounded-full"></div>
                          <span className="text-xs text-muted-foreground">Not Started</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* AI Assistant */}
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <GraduationCap className="h-4 w-4 text-primary" />
                    </div>
                    <h3 className="font-semibold text-card-foreground">AI Career Assistant</h3>
                  </div>
                  
                  <Card className="bg-primary/10">
                    <CardContent className="p-3">
                      <p className="text-sm text-foreground">
                        Great progress on Python! Ready for your next pandas project?
                      </p>
                    </CardContent>
                  </Card>
                  
                  <div className="flex space-x-2">
                    <Button size="sm" className="flex-1">Yes, let's go!</Button>
                    <Button size="sm" variant="outline" className="flex-1">Ask question</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Market Insights */}
              <Card>
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-semibold text-card-foreground">Market Insights</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-foreground">Data Scientist</div>
                        <div className="text-xs text-muted-foreground">Avg. Salary</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-secondary">₹8-15 LPA</div>
                        <div className="text-xs text-muted-foreground">Entry Level</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-foreground">Job Openings</div>
                        <div className="text-xs text-muted-foreground">This month</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-primary">2,847</div>
                        <div className="text-xs text-secondary">↗ 12% growth</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-semibold text-card-foreground">Quick Actions</h3>
                  <div className="space-y-3">
                    <Link href="/interviews">
                      <Button variant="outline" className="w-full justify-start">
                        <Mic className="h-4 w-4 mr-3" />
                        Schedule Mock Interview
                      </Button>
                    </Link>
                    <Link href="/resume">
                      <Button variant="outline" className="w-full justify-start">
                        <FileText className="h-4 w-4 mr-3" />
                        Update Resume
                      </Button>
                    </Link>
                    <Link href="/careers">
                      <Button variant="outline" className="w-full justify-start">
                        <TrendingUp className="h-4 w-4 mr-3" />
                        Explore New Paths
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Career Explorer Section */}
      <section className="py-16 sm:py-24 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              Explore Career Opportunities
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover trending career paths in India's job market with real-time data and AI-powered insights.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {careers.map((career, index) => (
              <Card 
                key={index}
                className="group hover:shadow-lg hover:border-primary/50 transition-all duration-300 floating-action"
                data-testid={`career-preview-${career.title.toLowerCase().replace(' ', '-')}`}
              >
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        {career.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold text-card-foreground">{career.title}</h3>
                        <p className="text-sm text-muted-foreground">{career.industry}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-secondary">{career.match}%</div>
                      <div className="text-xs text-muted-foreground">Match</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Avg. Salary</span>
                      <span className="font-medium text-foreground">{career.salary}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Job Growth</span>
                      <span className="font-medium text-secondary">{career.growth}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Open Positions</span>
                      <span className="font-medium text-foreground">{career.positions}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-foreground">Key Skills Required</div>
                    <div className="flex flex-wrap gap-2">
                      {career.skills.map((skill, skillIndex) => (
                        <Badge 
                          key={skill}
                          variant="outline" 
                          className={`text-xs ${
                            skillIndex === 0 ? "bg-primary/10 text-primary border-primary/20" :
                            skillIndex === 1 ? "bg-secondary/10 text-secondary border-secondary/20" :
                            skillIndex === 2 ? "bg-accent/10 text-accent border-accent/20" :
                            "bg-chart-4/10 text-chart-4 border-chart-4/20"
                          }`}
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <Link href="/careers">
                      <Button className="w-full">
                        Explore Career Path
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/careers">
              <Button variant="outline" size="lg">
                View All Career Paths
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* AI Assistant Section */}
      <section className="py-16 sm:py-24 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center space-y-4 mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
                AI-Powered Career Guidance
              </h2>
              <p className="text-lg text-muted-foreground">
                Chat with our AI assistant for personalized career advice, learning recommendations, and market insights.
              </p>
            </div>

            <ChatInterface 
              initialMessage="Hi! I'm your AI career advisor. I can help you explore career paths, understand skill requirements, create learning roadmaps, and provide market insights. What would you like to know about your career journey?"
            />

            {/* AI Features */}
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Lightbulb className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">Smart Recommendations</h3>
                <p className="text-sm text-muted-foreground">AI analyzes your profile to suggest the best career matches and learning paths.</p>
              </div>
              <div className="text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-secondary/10 flex items-center justify-center">
                  <Database className="h-8 w-8 text-secondary" />
                </div>
                <h3 className="font-semibold text-foreground">Real-time Data</h3>
                <p className="text-sm text-muted-foreground">Access to live job market data and industry trends across India.</p>
              </div>
              <div className="text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-accent/10 flex items-center justify-center">
                  <GraduationCap className="h-8 w-8 text-accent" />
                </div>
                <h3 className="font-semibold text-foreground">Personalized Learning</h3>
                <p className="text-sm text-muted-foreground">Customized study plans and project recommendations based on your goals.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-24 gradient-bg">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary-foreground">
                Ready to Shape Your Future?
              </h2>
              <p className="text-lg text-primary-foreground/90 max-w-2xl mx-auto">
                Join thousands of Indian students who have successfully navigated their career journey with AI-powered guidance. Start your personalized roadmap today.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {user ? (
                <Link href="/dashboard">
                  <Button 
                    size="lg"
                    variant="secondary"
                    className="floating-action shadow-lg"
                    data-testid="button-continue-journey"
                  >
                    Continue Your Journey
                    <ArrowRight className="ml-3 h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Button 
                  size="lg"
                  variant="secondary"
                  onClick={signIn}
                  className="floating-action shadow-lg"
                  data-testid="button-start-with-google"
                >
                  <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Start with Google Login
                </Button>
              )}
              <Button 
                size="lg"
                variant="outline"
                className="text-primary-foreground border-primary-foreground hover:bg-primary-foreground hover:text-primary"
                data-testid="button-watch-stories"
              >
                Watch Success Stories
                <Play className="ml-3 h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center justify-center space-x-8 pt-8 text-primary-foreground/80">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">Free to Start</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">No Credit Card</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">Instant Access</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
