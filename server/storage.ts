import { 
  type User, type InsertUser,
  type Profile, type InsertProfile,
  type CareerPath, type InsertCareerPath,
  type Roadmap, type InsertRoadmap,
  type RoadmapStep, type InsertRoadmapStep,
  type Skill, type InsertSkill,
  type UserSkill, type InsertUserSkill,
  type Resume, type InsertResume,
  type Interview, type InsertInterview,
  type JobMarketData, type InsertJobMarketData,
  type ChatSession, type InsertChatSession
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;

  // Profile operations
  getProfile(userId: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(userId: string, profile: Partial<InsertProfile>): Promise<Profile>;

  // Career Path operations
  getAllCareerPaths(): Promise<CareerPath[]>;
  getCareerPath(id: string): Promise<CareerPath | undefined>;
  searchCareerPaths(query: string, filters?: { industry?: string, experienceLevel?: string }): Promise<CareerPath[]>;
  createCareerPath(careerPath: InsertCareerPath): Promise<CareerPath>;

  // Roadmap operations
  getUserRoadmaps(userId: string): Promise<Roadmap[]>;
  getRoadmap(id: string): Promise<Roadmap | undefined>;
  createRoadmap(roadmap: InsertRoadmap): Promise<Roadmap>;
  updateRoadmap(id: string, roadmap: Partial<InsertRoadmap>): Promise<Roadmap>;

  // Roadmap Step operations
  getRoadmapSteps(roadmapId: string): Promise<RoadmapStep[]>;
  createRoadmapStep(step: InsertRoadmapStep): Promise<RoadmapStep>;
  updateRoadmapStep(id: string, step: Partial<InsertRoadmapStep>): Promise<RoadmapStep>;

  // Skill operations
  getAllSkills(): Promise<Skill[]>;
  getSkill(id: string): Promise<Skill | undefined>;
  getUserSkills(userId: string): Promise<UserSkill[]>;
  createUserSkill(userSkill: InsertUserSkill): Promise<UserSkill>;
  updateUserSkill(id: string, userSkill: Partial<InsertUserSkill>): Promise<UserSkill>;

  // Resume operations
  getUserResumes(userId: string): Promise<Resume[]>;
  getResume(id: string): Promise<Resume | undefined>;
  createResume(resume: InsertResume): Promise<Resume>;
  updateResume(id: string, resume: Partial<InsertResume>): Promise<Resume>;

  // Interview operations
  getUserInterviews(userId: string): Promise<Interview[]>;
  getInterview(id: string): Promise<Interview | undefined>;
  createInterview(interview: InsertInterview): Promise<Interview>;
  updateInterview(id: string, interview: Partial<InsertInterview>): Promise<Interview>;

  // Job Market Data operations
  getJobMarketData(careerPathId?: string, region?: string): Promise<JobMarketData[]>;
  createJobMarketData(data: InsertJobMarketData): Promise<JobMarketData>;

  // Chat Session operations
  getUserChatSessions(userId: string): Promise<ChatSession[]>;
  getChatSession(id: string): Promise<ChatSession | undefined>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  updateChatSession(id: string, session: Partial<InsertChatSession>): Promise<ChatSession>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private profiles: Map<string, Profile> = new Map();
  private careerPaths: Map<string, CareerPath> = new Map();
  private roadmaps: Map<string, Roadmap> = new Map();
  private roadmapSteps: Map<string, RoadmapStep> = new Map();
  private skills: Map<string, Skill> = new Map();
  private userSkills: Map<string, UserSkill> = new Map();
  private resumes: Map<string, Resume> = new Map();
  private interviews: Map<string, Interview> = new Map();
  private jobMarketData: Map<string, JobMarketData> = new Map();
  private chatSessions: Map<string, ChatSession> = new Map();

  constructor() {
    this.initializeCareerPaths();
    this.initializeSkills();
  }

  private initializeCareerPaths() {
    const careerPaths: CareerPath[] = [
      {
        id: randomUUID(),
        title: "Data Scientist",
        industry: "Technology",
        description: "Analyze complex data to help companies make data-driven decisions using statistical analysis, machine learning, and data visualization.",
        averageSalary: "₹8-15 LPA",
        jobGrowth: "+22% YoY",
        openPositions: 2847,
        requiredSkills: ["Python", "SQL", "Statistics", "Machine Learning", "Data Visualization", "R", "Pandas", "NumPy"],
        keyResponsibilities: ["Data analysis and modeling", "Statistical research", "Machine learning implementation", "Data visualization", "Report generation"],
        educationRequirements: "Bachelor's in Computer Science, Statistics, or related field",
        experienceLevel: "Entry Level",
        icon: "fas fa-chart-bar",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        title: "Frontend Developer",
        industry: "Technology",
        description: "Create user interfaces and user experiences for web applications using modern frameworks and technologies.",
        averageSalary: "₹6-12 LPA",
        jobGrowth: "+18% YoY",
        openPositions: 4123,
        requiredSkills: ["React", "JavaScript", "CSS", "HTML", "TypeScript", "Redux", "Tailwind CSS", "Git"],
        keyResponsibilities: ["UI/UX development", "Component architecture", "Performance optimization", "Cross-browser compatibility", "Responsive design"],
        educationRequirements: "Bachelor's in Computer Science or related field",
        experienceLevel: "Entry Level",
        icon: "fas fa-code",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        title: "Product Manager",
        industry: "Technology",
        description: "Lead product development from conception to launch, working with cross-functional teams to deliver successful products.",
        averageSalary: "₹12-25 LPA",
        jobGrowth: "+15% YoY",
        openPositions: 1234,
        requiredSkills: ["Strategy", "Analytics", "Communication", "Agile", "Market Research", "User Experience", "Leadership", "Project Management"],
        keyResponsibilities: ["Product roadmap planning", "Stakeholder management", "Market research", "Feature prioritization", "Team coordination"],
        educationRequirements: "Bachelor's degree, MBA preferred",
        experienceLevel: "Mid Level",
        icon: "fas fa-lightbulb",
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    careerPaths.forEach(cp => this.careerPaths.set(cp.id, cp));
  }

  private initializeSkills() {
    const skills: Skill[] = [
      {
        id: randomUUID(),
        name: "Python",
        category: "Programming",
        description: "High-level programming language widely used in data science, web development, and automation.",
        demandLevel: "High",
        averageSalary: "₹8-15 LPA",
        relatedCareers: ["Data Scientist", "Backend Developer", "ML Engineer"],
        learningResources: [
          { title: "Python Official Tutorial", url: "https://docs.python.org/3/tutorial/", type: "documentation" },
          { title: "Python for Everybody", url: "https://www.coursera.org/specializations/python", type: "course" }
        ]
      },
      {
        id: randomUUID(),
        name: "React",
        category: "Frontend Framework",
        description: "JavaScript library for building user interfaces, particularly single-page applications.",
        demandLevel: "High",
        averageSalary: "₹6-12 LPA",
        relatedCareers: ["Frontend Developer", "Full Stack Developer"],
        learningResources: [
          { title: "React Official Docs", url: "https://react.dev/", type: "documentation" },
          { title: "React - The Complete Guide", url: "https://www.udemy.com/course/react-the-complete-guide-incl-redux/", type: "course" }
        ]
      }
    ];

    skills.forEach(skill => this.skills.set(skill.id, skill));
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.firebaseUid === firebaseUid);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const now = new Date();
    const user: User = { 
      ...insertUser, 
      id, 
      photoUrl: insertUser.photoUrl || null,
      createdAt: now, 
      updatedAt: now 
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, insertUser: Partial<InsertUser>): Promise<User> {
    const existing = this.users.get(id);
    if (!existing) throw new Error("User not found");
    
    const updated: User = { 
      ...existing, 
      ...insertUser, 
      updatedAt: new Date() 
    };
    this.users.set(id, updated);
    return updated;
  }

  // Profile operations
  async getProfile(userId: string): Promise<Profile | undefined> {
    return Array.from(this.profiles.values()).find(profile => profile.userId === userId);
  }

  async createProfile(insertProfile: InsertProfile): Promise<Profile> {
    const id = randomUUID();
    const now = new Date();
    const profile: Profile = { 
      ...insertProfile, 
      id, 
      education: insertProfile.education || null,
      institution: insertProfile.institution || null,
      year: insertProfile.year || null,
      location: insertProfile.location || null,
      interests: insertProfile.interests || null,
      skills: insertProfile.skills || null,
      experience: insertProfile.experience || null,
      goals: insertProfile.goals || null,
      assessmentResults: insertProfile.assessmentResults || null,
      createdAt: now, 
      updatedAt: now 
    };
    this.profiles.set(id, profile);
    return profile;
  }

  async updateProfile(userId: string, insertProfile: Partial<InsertProfile>): Promise<Profile> {
    const existing = Array.from(this.profiles.values()).find(p => p.userId === userId);
    if (!existing) throw new Error("Profile not found");
    
    const updated: Profile = { 
      ...existing, 
      ...insertProfile,
      education: insertProfile.education !== undefined ? insertProfile.education : existing.education,
      institution: insertProfile.institution !== undefined ? insertProfile.institution : existing.institution,
      year: insertProfile.year !== undefined ? insertProfile.year : existing.year,
      location: insertProfile.location !== undefined ? insertProfile.location : existing.location,
      interests: insertProfile.interests !== undefined ? insertProfile.interests : existing.interests,
      skills: insertProfile.skills !== undefined ? insertProfile.skills : existing.skills,
      experience: insertProfile.experience !== undefined ? insertProfile.experience : existing.experience,
      goals: insertProfile.goals !== undefined ? insertProfile.goals : existing.goals,
      assessmentResults: insertProfile.assessmentResults !== undefined ? insertProfile.assessmentResults : existing.assessmentResults,
      updatedAt: new Date() 
    };
    this.profiles.set(existing.id, updated);
    return updated;
  }

  // Career Path operations
  async getAllCareerPaths(): Promise<CareerPath[]> {
    return Array.from(this.careerPaths.values());
  }

  async getCareerPath(id: string): Promise<CareerPath | undefined> {
    return this.careerPaths.get(id);
  }

  async searchCareerPaths(query: string, filters?: { industry?: string, experienceLevel?: string }): Promise<CareerPath[]> {
    let results = Array.from(this.careerPaths.values());
    
    if (query) {
      const lowerQuery = query.toLowerCase();
      results = results.filter(cp => 
        cp.title.toLowerCase().includes(lowerQuery) ||
        cp.description.toLowerCase().includes(lowerQuery) ||
        cp.requiredSkills?.some(skill => skill.toLowerCase().includes(lowerQuery))
      );
    }

    if (filters?.industry) {
      results = results.filter(cp => cp.industry === filters.industry);
    }

    if (filters?.experienceLevel) {
      results = results.filter(cp => cp.experienceLevel === filters.experienceLevel);
    }

    return results;
  }

  async createCareerPath(insertCareerPath: InsertCareerPath): Promise<CareerPath> {
    const id = randomUUID();
    const now = new Date();
    const careerPath: CareerPath = { 
      ...insertCareerPath, 
      id, 
      averageSalary: insertCareerPath.averageSalary || null,
      jobGrowth: insertCareerPath.jobGrowth || null,
      openPositions: insertCareerPath.openPositions || null,
      requiredSkills: insertCareerPath.requiredSkills || null,
      keyResponsibilities: insertCareerPath.keyResponsibilities || null,
      educationRequirements: insertCareerPath.educationRequirements || null,
      experienceLevel: insertCareerPath.experienceLevel || null,
      icon: insertCareerPath.icon || null,
      createdAt: now, 
      updatedAt: now 
    };
    this.careerPaths.set(id, careerPath);
    return careerPath;
  }

  // Roadmap operations
  async getUserRoadmaps(userId: string): Promise<Roadmap[]> {
    return Array.from(this.roadmaps.values()).filter(roadmap => roadmap.userId === userId);
  }

  async getRoadmap(id: string): Promise<Roadmap | undefined> {
    return this.roadmaps.get(id);
  }

  async createRoadmap(insertRoadmap: InsertRoadmap): Promise<Roadmap> {
    const id = randomUUID();
    const now = new Date();
    const roadmap: Roadmap = { 
      ...insertRoadmap, 
      id, 
      description: insertRoadmap.description || null,
      estimatedDuration: insertRoadmap.estimatedDuration || null,
      difficultyLevel: insertRoadmap.difficultyLevel || null,
      isActive: insertRoadmap.isActive || null,
      createdAt: now, 
      updatedAt: now 
    };
    this.roadmaps.set(id, roadmap);
    return roadmap;
  }

  async updateRoadmap(id: string, insertRoadmap: Partial<InsertRoadmap>): Promise<Roadmap> {
    const existing = this.roadmaps.get(id);
    if (!existing) throw new Error("Roadmap not found");
    
    const updated: Roadmap = { 
      ...existing, 
      ...insertRoadmap, 
      updatedAt: new Date() 
    };
    this.roadmaps.set(id, updated);
    return updated;
  }

  // Roadmap Step operations
  async getRoadmapSteps(roadmapId: string): Promise<RoadmapStep[]> {
    return Array.from(this.roadmapSteps.values())
      .filter(step => step.roadmapId === roadmapId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async createRoadmapStep(insertStep: InsertRoadmapStep): Promise<RoadmapStep> {
    const id = randomUUID();
    const step: RoadmapStep = { 
      ...insertStep, 
      id, 
      description: insertStep.description || null,
      skillsToLearn: insertStep.skillsToLearn || null,
      resources: insertStep.resources || null,
      projects: insertStep.projects || null,
      estimatedHours: insertStep.estimatedHours || null,
      isCompleted: insertStep.isCompleted || null,
      completedAt: insertStep.completedAt || null,
      createdAt: new Date() 
    };
    this.roadmapSteps.set(id, step);
    return step;
  }

  async updateRoadmapStep(id: string, insertStep: Partial<InsertRoadmapStep>): Promise<RoadmapStep> {
    const existing = this.roadmapSteps.get(id);
    if (!existing) throw new Error("Roadmap step not found");
    
    const updated: RoadmapStep = { 
      ...existing, 
      ...insertStep 
    };
    this.roadmapSteps.set(id, updated);
    return updated;
  }

  // Skill operations
  async getAllSkills(): Promise<Skill[]> {
    return Array.from(this.skills.values());
  }

  async getSkill(id: string): Promise<Skill | undefined> {
    return this.skills.get(id);
  }

  async getUserSkills(userId: string): Promise<UserSkill[]> {
    return Array.from(this.userSkills.values()).filter(us => us.userId === userId);
  }

  async createUserSkill(insertUserSkill: InsertUserSkill): Promise<UserSkill> {
    const id = randomUUID();
    const userSkill: UserSkill = { 
      ...insertUserSkill, 
      id, 
      assessedAt: new Date() 
    };
    this.userSkills.set(id, userSkill);
    return userSkill;
  }

  async updateUserSkill(id: string, insertUserSkill: Partial<InsertUserSkill>): Promise<UserSkill> {
    const existing = this.userSkills.get(id);
    if (!existing) throw new Error("User skill not found");
    
    const updated: UserSkill = { 
      ...existing, 
      ...insertUserSkill 
    };
    this.userSkills.set(id, updated);
    return updated;
  }

  // Resume operations
  async getUserResumes(userId: string): Promise<Resume[]> {
    return Array.from(this.resumes.values()).filter(resume => resume.userId === userId);
  }

  async getResume(id: string): Promise<Resume | undefined> {
    return this.resumes.get(id);
  }

  async createResume(insertResume: InsertResume): Promise<Resume> {
    const id = randomUUID();
    const now = new Date();
    const resume: Resume = { 
      ...insertResume, 
      id, 
      isActive: insertResume.isActive || null,
      content: insertResume.content || null,
      targetRole: insertResume.targetRole || null,
      createdAt: now, 
      updatedAt: now 
    };
    this.resumes.set(id, resume);
    return resume;
  }

  async updateResume(id: string, insertResume: Partial<InsertResume>): Promise<Resume> {
    const existing = this.resumes.get(id);
    if (!existing) throw new Error("Resume not found");
    
    const updated: Resume = { 
      ...existing, 
      ...insertResume, 
      updatedAt: new Date() 
    };
    this.resumes.set(id, updated);
    return updated;
  }

  // Interview operations
  async getUserInterviews(userId: string): Promise<Interview[]> {
    return Array.from(this.interviews.values()).filter(interview => interview.userId === userId);
  }

  async getInterview(id: string): Promise<Interview | undefined> {
    return this.interviews.get(id);
  }

  async createInterview(insertInterview: InsertInterview): Promise<Interview> {
    const id = randomUUID();
    const interview: Interview = { 
      ...insertInterview, 
      id, 
      careerPathId: insertInterview.careerPathId || null,
      completedAt: insertInterview.completedAt || null,
      questions: insertInterview.questions || null,
      responses: insertInterview.responses || null,
      overallScore: insertInterview.overallScore || null,
      feedback: insertInterview.feedback || null,
      duration: insertInterview.duration || null,
      createdAt: new Date() 
    };
    this.interviews.set(id, interview);
    return interview;
  }

  async updateInterview(id: string, insertInterview: Partial<InsertInterview>): Promise<Interview> {
    const existing = this.interviews.get(id);
    if (!existing) throw new Error("Interview not found");
    
    const updated: Interview = { 
      ...existing, 
      ...insertInterview 
    };
    this.interviews.set(id, updated);
    return updated;
  }

  // Job Market Data operations
  async getJobMarketData(careerPathId?: string, region?: string): Promise<JobMarketData[]> {
    let results = Array.from(this.jobMarketData.values());
    
    if (careerPathId) {
      results = results.filter(data => data.careerPathId === careerPathId);
    }
    
    if (region) {
      results = results.filter(data => data.region === region);
    }
    
    return results;
  }

  async createJobMarketData(insertData: InsertJobMarketData): Promise<JobMarketData> {
    const id = randomUUID();
    const data: JobMarketData = { 
      ...insertData, 
      id, 
      averageSalary: insertData.averageSalary || null,
      careerPathId: insertData.careerPathId || null,
      jobOpenings: insertData.jobOpenings || null,
      growthRate: insertData.growthRate || null,
      topEmployers: insertData.topEmployers || null,
      inDemandSkills: insertData.inDemandSkills || null,
      dataSource: insertData.dataSource || null,
      lastUpdated: new Date() 
    };
    this.jobMarketData.set(id, data);
    return data;
  }

  // Chat Session operations
  async getUserChatSessions(userId: string): Promise<ChatSession[]> {
    return Array.from(this.chatSessions.values()).filter(session => session.userId === userId);
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    return this.chatSessions.get(id);
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = randomUUID();
    const now = new Date();
    const session: ChatSession = { 
      ...insertSession, 
      id, 
      title: insertSession.title || null,
      messages: insertSession.messages || null,
      createdAt: now, 
      updatedAt: now 
    };
    this.chatSessions.set(id, session);
    return session;
  }

  async updateChatSession(id: string, insertSession: Partial<InsertChatSession>): Promise<ChatSession> {
    const existing = this.chatSessions.get(id);
    if (!existing) throw new Error("Chat session not found");
    
    const updated: ChatSession = { 
      ...existing, 
      ...insertSession,
      title: insertSession.title !== undefined ? insertSession.title : existing.title,
      messages: insertSession.messages !== undefined ? insertSession.messages : existing.messages,
      updatedAt: new Date() 
    };
    this.chatSessions.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
