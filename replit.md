# CareerPathAI - Personalized Career & Skills Advisor

## Overview

CareerPathAI is a cloud-native web application designed to provide personalized career guidance and skills development for Indian students. The platform leverages AI-powered recommendations to map student profiles to relevant career paths and generate customized learning roadmaps. Built as a full-stack TypeScript application, it combines modern web technologies with AI services to deliver an interactive career advisory experience.

The application addresses the persistent skill gap between graduates and employer requirements in India by providing actionable, market-grounded career guidance rather than generic advice.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and developer experience
- **Styling**: Tailwind CSS with a comprehensive design system using shadcn/ui components
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for robust form handling
- **UI Components**: Radix UI primitives wrapped with custom styling for accessibility

### Backend Architecture
- **Runtime**: Node.js with Express.js for the web server
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful endpoints with structured error handling and logging middleware
- **Authentication**: Firebase Authentication for secure user management
- **Session Management**: Express sessions with PostgreSQL storage

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Schema Management**: Drizzle Kit for migrations and schema evolution
- **Data Modeling**: Comprehensive schema covering users, profiles, career paths, roadmaps, skills, resumes, and chat sessions

### AI Integration
- **AI Provider**: Google Gemini AI through the @google/genai SDK
- **Capabilities**: Career recommendations, personalized roadmap generation, resume optimization, mock interview questions, and conversational career advice
- **Architecture Pattern**: Service layer abstraction for AI operations with structured interfaces

### Development Architecture
- **Build Tool**: Vite for fast development and optimized production builds
- **Bundling**: ESBuild for server-side bundling with external package handling
- **Development Environment**: Hot module replacement with Replit-specific plugins for cloud development
- **Type Safety**: Shared TypeScript schemas between client and server using Zod validation

## External Dependencies

### Core Infrastructure
- **Database**: Neon Database (PostgreSQL) for persistent data storage
- **Authentication**: Firebase Auth for user authentication and session management
- **AI Services**: Google Gemini AI for natural language processing and career recommendations

### Development Services
- **Deployment**: Replit platform with integrated development environment
- **Build Pipeline**: Vite development server with production build optimization
- **Package Management**: npm with lockfile for dependency stability

### Third-Party Libraries
- **UI Components**: Radix UI for accessible component primitives
- **Styling**: Tailwind CSS for utility-first styling approach
- **Validation**: Zod for runtime type validation and schema definition
- **Date Handling**: date-fns for date manipulation and formatting
- **Utilities**: Class Variance Authority for component variant management

### Potential Integrations
- **Job Market Data**: LinkedIn APIs, government job portals, and NASSCOM reports for real-time market insights
- **Learning Resources**: Course catalog APIs and local training center databases
- **Assessment Tools**: Psychometric testing services and skill evaluation platforms