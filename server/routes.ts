import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, insertProfileSchema, insertCareerPathSchema,
  insertRoadmapSchema, insertRoadmapStepSchema, insertUserSkillSchema,
  insertResumeSchema, insertInterviewSchema, insertChatSessionSchema
} from "@shared/schema";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware to get user from Firebase token
  const requireAuth = (req: any, res: any, next: any) => {
    // In a real app, verify Firebase token here
    // For now, we'll mock it with user ID from headers
    const userId = req.headers['x-user-id'];
    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    req.userId = userId;
    next();
  };

  // User routes
  app.post("/api/auth/user", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      let user = await storage.getUserByFirebaseUid(userData.firebaseUid);
      if (!user) {
        user = await storage.createUser(userData);
      }
      
      res.json(user);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/user/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Profile routes
  app.get("/api/profile/:userId", requireAuth, async (req, res) => {
    try {
      const profile = await storage.getProfile(req.params.userId);
      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/profile", requireAuth, async (req, res) => {
    try {
      const profileData = insertProfileSchema.parse(req.body);
      const profile = await storage.createProfile(profileData);
      res.json(profile);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/profile/:userId", requireAuth, async (req, res) => {
    try {
      const profileData = insertProfileSchema.partial().parse(req.body);
      const profile = await storage.updateProfile(req.params.userId, profileData);
      res.json(profile);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Career paths routes
  app.get("/api/career-paths", async (req, res) => {
    try {
      const { search, industry, experienceLevel } = req.query;
      let careerPaths;
      
      if (search || industry || experienceLevel) {
        careerPaths = await storage.searchCareerPaths(
          search as string,
          { 
            industry: industry as string,
            experienceLevel: experienceLevel as string
          }
        );
      } else {
        careerPaths = await storage.getAllCareerPaths();
      }
      
      res.json(careerPaths);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/career-paths/:id", async (req, res) => {
    try {
      const careerPath = await storage.getCareerPath(req.params.id);
      if (!careerPath) {
        return res.status(404).json({ message: "Career path not found" });
      }
      res.json(careerPath);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // AI Career Recommendations
  app.post("/api/ai/career-recommendations", requireAuth, async (req, res) => {
    try {
      const { userId, interests, skills, education, goals } = req.body;
      
      const systemPrompt = `You are a career advisor AI specializing in the Indian job market. 
Analyze the student's profile and recommend 3-5 most suitable career paths. 
Consider current market demand, salary prospects, and growth opportunities in India.
Respond with JSON in this format:
{
  "recommendations": [
    {
      "careerTitle": "string",
      "matchScore": number (0-100),
      "reasoning": "string",
      "salaryRange": "string",
      "growthProspects": "string",
      "keySkillsNeeded": ["string"],
      "timeToEntry": "string"
    }
  ]
}`;

      const userProfile = `
Profile:
- Interests: ${interests?.join(', ') || 'Not specified'}
- Current Skills: ${skills?.join(', ') || 'None'}
- Education: ${education || 'Not specified'}
- Career Goals: ${goals || 'Not specified'}
`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
        },
        contents: userProfile,
      });

      const recommendations = JSON.parse(response.text || '{}');
      res.json(recommendations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Roadmap routes
  app.get("/api/roadmaps/:userId", requireAuth, async (req, res) => {
    try {
      const roadmaps = await storage.getUserRoadmaps(req.params.userId);
      res.json(roadmaps);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/roadmaps", requireAuth, async (req, res) => {
    try {
      const roadmapData = insertRoadmapSchema.parse(req.body);
      const roadmap = await storage.createRoadmap(roadmapData);
      res.json(roadmap);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // AI Roadmap Generation
  app.post("/api/ai/generate-roadmap", requireAuth, async (req, res) => {
    try {
      const { careerPath, currentSkills, targetLevel, timeframe } = req.body;

      const systemPrompt = `You are a learning roadmap expert for Indian students. 
Create a detailed, step-by-step learning roadmap for the specified career path.
Include practical projects, resources available in India, and realistic timelines.
Respond with JSON in this format:
{
  "roadmap": {
    "title": "string",
    "description": "string",
    "estimatedDuration": "string",
    "difficultyLevel": "string",
    "steps": [
      {
        "title": "string",
        "description": "string",
        "orderIndex": number,
        "skillsToLearn": ["string"],
        "resources": [
          {"title": "string", "url": "string", "type": "string"}
        ],
        "projects": [
          {"title": "string", "description": "string", "difficulty": "string"}
        ],
        "estimatedHours": number
      }
    ]
  }
}`;

      const request = `
Career Path: ${careerPath}
Current Skills: ${currentSkills?.join(', ') || 'Beginner level'}
Target Level: ${targetLevel || 'Job ready'}
Timeframe: ${timeframe || '6 months'}

Create a roadmap suitable for Indian students with access to online resources, local training centers, and practical projects.
`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
        },
        contents: request,
      });

      const roadmapData = JSON.parse(response.text || '{}');
      res.json(roadmapData);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Roadmap steps routes
  app.get("/api/roadmap-steps/:roadmapId", requireAuth, async (req, res) => {
    try {
      const steps = await storage.getRoadmapSteps(req.params.roadmapId);
      res.json(steps);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/roadmap-steps/:id", requireAuth, async (req, res) => {
    try {
      const stepData = insertRoadmapStepSchema.partial().parse(req.body);
      const step = await storage.updateRoadmapStep(req.params.id, stepData);
      res.json(step);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Skills routes
  app.get("/api/skills", async (req, res) => {
    try {
      const skills = await storage.getAllSkills();
      res.json(skills);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/user-skills/:userId", requireAuth, async (req, res) => {
    try {
      const userSkills = await storage.getUserSkills(req.params.userId);
      res.json(userSkills);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Resume routes
  app.get("/api/resumes/:userId", requireAuth, async (req, res) => {
    try {
      const resumes = await storage.getUserResumes(req.params.userId);
      res.json(resumes);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/resumes", requireAuth, async (req, res) => {
    try {
      const resumeData = insertResumeSchema.parse(req.body);
      const resume = await storage.createResume(resumeData);
      res.json(resume);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // AI Resume Optimization
  app.post("/api/ai/optimize-resume", requireAuth, async (req, res) => {
    try {
      const { resumeContent, targetRole, jobDescription } = req.body;

      const systemPrompt = `You are an expert resume optimizer for the Indian job market.
Analyze the resume content and optimize it for the target role and job description.
Focus on ATS optimization, relevant keywords, and Indian hiring preferences.
Respond with JSON in this format:
{
  "optimizedResume": {
    "content": "optimized resume content",
    "improvements": ["list of improvements made"],
    "atsScore": number (0-100),
    "suggestions": ["additional suggestions"]
  }
}`;

      const request = `
Target Role: ${targetRole}
Job Description: ${jobDescription || 'General role requirements'}
Current Resume Content: ${JSON.stringify(resumeContent)}

Optimize this resume for better ATS compatibility and Indian job market standards.
`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
        },
        contents: request,
      });

      const optimizedResume = JSON.parse(response.text || '{}');
      res.json(optimizedResume);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Interview routes
  app.get("/api/interviews/:userId", requireAuth, async (req, res) => {
    try {
      const interviews = await storage.getUserInterviews(req.params.userId);
      res.json(interviews);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/interviews", requireAuth, async (req, res) => {
    try {
      const interviewData = insertInterviewSchema.parse(req.body);
      const interview = await storage.createInterview(interviewData);
      res.json(interview);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // AI Interview Questions Generation
  app.post("/api/ai/generate-interview-questions", requireAuth, async (req, res) => {
    try {
      const { role, experienceLevel, skillsToTest, numberOfQuestions } = req.body;

      const systemPrompt = `You are an interview expert for the Indian job market.
Generate relevant interview questions for the specified role and experience level.
Include technical, behavioral, and situational questions appropriate for Indian companies.
Respond with JSON in this format:
{
  "questions": [
    {
      "question": "string",
      "category": "string (technical/behavioral/situational)",
      "expectedAnswer": "string (key points to cover)",
      "difficulty": "string (easy/medium/hard)"
    }
  ]
}`;

      const request = `
Role: ${role}
Experience Level: ${experienceLevel}
Skills to Test: ${skillsToTest?.join(', ') || 'General skills'}
Number of Questions: ${numberOfQuestions || 10}

Generate interview questions suitable for Indian companies and job market expectations.
`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
        },
        contents: request,
      });

      const questions = JSON.parse(response.text || '{}');
      res.json(questions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Chat routes
  app.get("/api/chat-sessions/:userId", requireAuth, async (req, res) => {
    try {
      const sessions = await storage.getUserChatSessions(req.params.userId);
      res.json(sessions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/chat-sessions", requireAuth, async (req, res) => {
    try {
      const sessionData = insertChatSessionSchema.parse(req.body);
      const session = await storage.createChatSession(sessionData);
      res.json(session);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // AI Chat
  app.post("/api/ai/chat", requireAuth, async (req, res) => {
    try {
      const { message, sessionId, userContext } = req.body;

      const systemPrompt = `You are CareerPathAI, an expert career advisor for Indian students.
You provide personalized guidance on career paths, skills development, job market insights,
and learning roadmaps specifically for the Indian job market. Be encouraging, practical,
and always consider the unique aspects of the Indian education system and job market.

User Context:
${userContext ? JSON.stringify(userContext) : 'No additional context provided'}

Provide helpful, actionable advice. If asked about specific companies or salary data,
focus on general trends and publicly available information for the Indian market.
`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        config: {
          systemInstruction: systemPrompt,
        },
        contents: message,
      });

      const aiResponse = {
        message: response.text || "I'm sorry, I couldn't generate a response. Please try again.",
        timestamp: new Date().toISOString(),
        sessionId
      };

      res.json(aiResponse);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Job market data routes
  app.get("/api/job-market-data", async (req, res) => {
    try {
      const { careerPathId, region } = req.query;
      const data = await storage.getJobMarketData(
        careerPathId as string,
        region as string
      );
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
