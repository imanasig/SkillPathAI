import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  firebaseUid: varchar("firebase_uid").notNull().unique(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  photoUrl: text("photo_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const profiles = pgTable("profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  education: text("education"),
  institution: text("institution"),
  year: integer("year"),
  location: text("location"),
  interests: jsonb("interests").$type<string[]>(),
  skills: jsonb("skills").$type<string[]>(),
  experience: text("experience"),
  goals: text("goals"),
  assessmentResults: jsonb("assessment_results").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const careerPaths = pgTable("career_paths", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  industry: text("industry").notNull(),
  description: text("description").notNull(),
  averageSalary: text("average_salary"),
  jobGrowth: text("job_growth"),
  openPositions: integer("open_positions"),
  requiredSkills: jsonb("required_skills").$type<string[]>(),
  keyResponsibilities: jsonb("key_responsibilities").$type<string[]>(),
  educationRequirements: text("education_requirements"),
  experienceLevel: text("experience_level"),
  icon: text("icon"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const roadmaps = pgTable("roadmaps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  careerPathId: varchar("career_path_id").notNull().references(() => careerPaths.id),
  title: text("title").notNull(),
  description: text("description"),
  estimatedDuration: text("estimated_duration"),
  difficultyLevel: text("difficulty_level"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const roadmapSteps = pgTable("roadmap_steps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roadmapId: varchar("roadmap_id").notNull().references(() => roadmaps.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  orderIndex: integer("order_index").notNull(),
  skillsToLearn: jsonb("skills_to_learn").$type<string[]>(),
  resources: jsonb("resources").$type<Array<{title: string, url: string, type: string}>>(),
  projects: jsonb("projects").$type<Array<{title: string, description: string, difficulty: string}>>(),
  estimatedHours: integer("estimated_hours"),
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const skills = pgTable("skills", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  category: text("category").notNull(),
  description: text("description"),
  demandLevel: text("demand_level"),
  averageSalary: text("average_salary"),
  relatedCareers: jsonb("related_careers").$type<string[]>(),
  learningResources: jsonb("learning_resources").$type<Array<{title: string, url: string, type: string}>>(),
});

export const userSkills = pgTable("user_skills", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  skillId: varchar("skill_id").notNull().references(() => skills.id),
  proficiencyLevel: integer("proficiency_level").notNull(), // 1-100
  assessedAt: timestamp("assessed_at").defaultNow().notNull(),
});

export const resumes = pgTable("resumes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: jsonb("content").$type<Record<string, any>>(),
  template: text("template").notNull(),
  targetRole: text("target_role"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const interviews = pgTable("interviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  careerPathId: varchar("career_path_id").references(() => careerPaths.id),
  type: text("type").notNull(), // "practice", "assessment"
  questions: jsonb("questions").$type<Array<{question: string, expectedAnswer?: string, category: string}>>(),
  responses: jsonb("responses").$type<Array<{question: string, answer: string, score?: number, feedback?: string}>>(),
  overallScore: decimal("overall_score"),
  feedback: text("feedback"),
  duration: integer("duration"), // in seconds
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const jobMarketData = pgTable("job_market_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  careerPathId: varchar("career_path_id").references(() => careerPaths.id),
  region: text("region").notNull(),
  averageSalary: text("average_salary"),
  jobOpenings: integer("job_openings"),
  growthRate: decimal("growth_rate"),
  topEmployers: jsonb("top_employers").$type<string[]>(),
  inDemandSkills: jsonb("in_demand_skills").$type<string[]>(),
  dataSource: text("data_source"),
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
});

export const chatSessions = pgTable("chat_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title"),
  messages: jsonb("messages").$type<Array<{role: string, content: string, timestamp: string}>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProfileSchema = createInsertSchema(profiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCareerPathSchema = createInsertSchema(careerPaths).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRoadmapSchema = createInsertSchema(roadmaps).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRoadmapStepSchema = createInsertSchema(roadmapSteps).omit({
  id: true,
  createdAt: true,
});

export const insertSkillSchema = createInsertSchema(skills).omit({
  id: true,
});

export const insertUserSkillSchema = createInsertSchema(userSkills).omit({
  id: true,
  assessedAt: true,
});

export const insertResumeSchema = createInsertSchema(resumes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInterviewSchema = createInsertSchema(interviews).omit({
  id: true,
  createdAt: true,
});

export const insertJobMarketDataSchema = createInsertSchema(jobMarketData).omit({
  id: true,
  lastUpdated: true,
});

export const insertChatSessionSchema = createInsertSchema(chatSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type CareerPath = typeof careerPaths.$inferSelect;
export type InsertCareerPath = z.infer<typeof insertCareerPathSchema>;
export type Roadmap = typeof roadmaps.$inferSelect;
export type InsertRoadmap = z.infer<typeof insertRoadmapSchema>;
export type RoadmapStep = typeof roadmapSteps.$inferSelect;
export type InsertRoadmapStep = z.infer<typeof insertRoadmapStepSchema>;
export type Skill = typeof skills.$inferSelect;
export type InsertSkill = z.infer<typeof insertSkillSchema>;
export type UserSkill = typeof userSkills.$inferSelect;
export type InsertUserSkill = z.infer<typeof insertUserSkillSchema>;
export type Resume = typeof resumes.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;
export type Interview = typeof interviews.$inferSelect;
export type InsertInterview = z.infer<typeof insertInterviewSchema>;
export type JobMarketData = typeof jobMarketData.$inferSelect;
export type InsertJobMarketData = z.infer<typeof insertJobMarketDataSchema>;
export type ChatSession = typeof chatSessions.$inferSelect;
export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
