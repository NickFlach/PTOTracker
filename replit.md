# PTO Tracker Application

## Overview

This is a full-stack PTO (Paid Time Off) tracking application built with a modern tech stack. The application allows users to register, login, and manage their PTO requests with a comprehensive dashboard interface. It features a React frontend with shadcn/ui components, an Express.js backend, and uses Drizzle ORM with PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack Architecture
The application follows a monorepo structure with clear separation between client and server code:
- **Frontend**: React with TypeScript, built with Vite
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Shared**: Common schemas and types between frontend and backend

### Directory Structure
- `client/`: React frontend application
- `server/`: Express.js backend API
- `shared/`: Shared TypeScript schemas and types
- Root level configuration files for build tools and database

## Key Components

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom configuration for development and production

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Authentication**: Passport.js with local strategy and session-based auth
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **API Design**: RESTful endpoints with proper error handling
- **Database Layer**: Drizzle ORM for type-safe database operations

### Database Schema
Two main entities:
- **Users**: Authentication and PTO settings (annual hours, reset dates, preferences)
- **PTO Requests**: Individual time-off requests with status tracking

The schema includes:
- User management with encrypted passwords
- PTO request tracking with different types (vacation, sick, personal, family_emergency)
- Status management (pending, approved, denied)
- Configurable annual PTO hours and reset dates per user

## Data Flow

### Authentication Flow
1. User registers/logs in through frontend forms
2. Backend validates credentials using Passport.js local strategy
3. Sessions are stored in PostgreSQL for persistence
4. Frontend maintains auth state through TanStack Query

### PTO Request Flow
1. User submits PTO request through modal form
2. Frontend validates data using Zod schemas
3. Backend creates request record in database
4. Dashboard updates to show new request status
5. Real-time updates through query invalidation

### Data Synchronization
- TanStack Query handles caching and synchronization
- Optimistic updates for better user experience
- Automatic query invalidation on mutations

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI component primitives
- **passport**: Authentication middleware
- **express-session**: Session management

### Development Tools
- **Vite**: Frontend build tool with HMR
- **TypeScript**: Type safety across the stack
- **Tailwind CSS**: Utility-first styling
- **Zod**: Runtime type validation
- **React Hook Form**: Form state management

### Replit Integration
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Development tooling

## Deployment Strategy

### Development Environment
- Vite dev server for frontend with HMR
- Express server with tsx for TypeScript execution
- Database migrations handled by Drizzle Kit
- Environment variables for database connection

### Production Build
- Frontend: Vite builds static assets to `dist/public`
- Backend: esbuild bundles server code to `dist/index.js`
- Single deployment artifact with static file serving
- PostgreSQL database with connection pooling

### Configuration Management
- Environment variables for sensitive data (DATABASE_URL, SESSION_SECRET)
- TypeScript path mapping for clean imports
- Shared schema validation between client and server
- PostCSS configuration for Tailwind processing

The application is designed to be deployed on platforms like Replit, with automatic database provisioning and environment variable management. The build process creates a production-ready Express server that serves both the API and static frontend assets.