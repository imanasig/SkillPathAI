export interface CareerRecommendation {
  careerTitle: string;
  matchScore: number;
  reasoning: string;
  salaryRange: string;
  growthProspects: string;
  keySkillsNeeded: string[];
  timeToEntry: string;
}

export interface RoadmapStep {
  title: string;
  description: string;
  orderIndex: number;
  skillsToLearn: string[];
  resources: Array<{title: string, url: string, type: string}>;
  projects: Array<{title: string, description: string, difficulty: string}>;
  estimatedHours: number;
}

export interface GeneratedRoadmap {
  title: string;
  description: string;
  estimatedDuration: string;
  difficultyLevel: string;
  steps: RoadmapStep[];
}

export interface InterviewQuestion {
  question: string;
  category: string;
  expectedAnswer: string;
  difficulty: string;
}

export interface OptimizedResume {
  content: string;
  improvements: string[];
  atsScore: number;
  suggestions: string[];
}

export interface ChatResponse {
  message: string;
  timestamp: string;
  sessionId?: string;
}

export class GeminiService {
  private baseUrl = '';

  async getCareerRecommendations(data: {
    userId: string;
    interests: string[];
    skills: string[];
    education: string;
    goals: string;
  }): Promise<{ recommendations: CareerRecommendation[] }> {
    const response = await fetch('/api/ai/career-recommendations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': data.userId,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to get career recommendations');
    }

    return response.json();
  }

  async generateRoadmap(data: {
    userId: string;
    careerPath: string;
    currentSkills: string[];
    targetLevel: string;
    timeframe: string;
  }): Promise<{ roadmap: GeneratedRoadmap }> {
    const response = await fetch('/api/ai/generate-roadmap', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': data.userId,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to generate roadmap');
    }

    return response.json();
  }

  async optimizeResume(data: {
    userId: string;
    resumeContent: any;
    targetRole: string;
    jobDescription?: string;
  }): Promise<{ optimizedResume: OptimizedResume }> {
    const response = await fetch('/api/ai/optimize-resume', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': data.userId,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to optimize resume');
    }

    return response.json();
  }

  async generateInterviewQuestions(data: {
    userId: string;
    role: string;
    experienceLevel: string;
    skillsToTest: string[];
    numberOfQuestions: number;
  }): Promise<{ questions: InterviewQuestion[] }> {
    const response = await fetch('/api/ai/generate-interview-questions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': data.userId,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to generate interview questions');
    }

    return response.json();
  }

  async chatWithAI(data: {
    userId: string;
    message: string;
    sessionId?: string;
    userContext?: any;
  }): Promise<ChatResponse> {
    const response = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': data.userId,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to chat with AI');
    }

    return response.json();
  }
}

export const geminiService = new GeminiService();
