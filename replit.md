# Overview

SecureVault is a secure, multi-tenant VAPT (Vulnerability Assessment and Penetration Testing) reporting portal designed for security analysts and clients to collaborate on vulnerability management. The application enables analysts to publish vulnerability findings, track remediation progress, and manage retest workflows through a client-facing interface with role-based access control.

The system follows OWASP-compliant security practices and implements a complete vulnerability lifecycle from discovery to remediation verification, with comprehensive asset inventory management and real-time dashboards.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **UI Framework**: Shadcn/ui components with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with CSS variables for theming support
- **State Management**: TanStack Query for server state management and caching
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Authentication**: Replit Auth integration with OpenID Connect (OIDC)
- **Session Management**: Express sessions with PostgreSQL store for persistence
- **File Uploads**: Multer middleware for handling evidence attachments
- **API Design**: RESTful endpoints with structured error handling

## Database Design
- **Multi-tenancy**: Organization-scoped data with proper isolation
- **RBAC Implementation**: Role-based access through organization memberships (analyst, client_admin, remediator, read_only)
- **Audit Trail**: Timestamps and user tracking across all entities
- **Relational Structure**: Proper foreign key relationships between organizations, projects, assets, findings, and evidence

## Security Architecture
- **Authentication**: OIDC-based authentication with Replit integration
- **Authorization**: Role-based access control with least privilege principles
- **Session Security**: HTTP-only, secure cookies with configurable TTL
- **File Security**: Restricted file types and size limits for uploads
- **CORS Protection**: Proper origin validation and credential handling

## Multi-Tenant Design
- **Organization Isolation**: All data scoped to organization context
- **Project Hierarchy**: Projects belong to organizations with proper access controls
- **Asset Management**: Assets linked to projects with type classification (web, mobile, infrastructure, cloud)
- **Finding Lifecycle**: Complete vulnerability workflow from draft to verified/closed

## Key Features Implementation
- **Vulnerability Management**: CVSS scoring, CWE/OWASP mapping, severity classification
- **Collaboration Tools**: Comments system, file attachments, status tracking
- **Retest Workflow**: Client request → Analyst validation → Evidence attachment
- **Dashboard Metrics**: Real-time KPIs, severity distribution, asset health monitoring
- **Asset Inventory**: Comprehensive tracking with tags, ownership, and health status

# External Dependencies

## Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection with serverless compatibility
- **drizzle-orm**: Type-safe ORM for database operations and schema management
- **@tanstack/react-query**: Server state management and data fetching
- **express**: Web framework for REST API implementation
- **passport**: Authentication middleware framework

## UI and Styling
- **@radix-ui/***: Accessible UI component primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe component variants
- **lucide-react**: Icon library for consistent UI elements

## Development and Build
- **vite**: Fast build tool and development server
- **typescript**: Type safety and enhanced developer experience
- **tsx**: TypeScript execution for server development
- **@replit/vite-plugin-cartographer**: Replit-specific development tooling

## Authentication and Session
- **openid-client**: OIDC implementation for Replit Auth
- **connect-pg-simple**: PostgreSQL session store
- **express-session**: Session management middleware

## File Handling and Validation
- **multer**: File upload middleware
- **zod**: Runtime type validation and schema definition
- **@hookform/resolvers**: Form validation integration

## Utilities
- **date-fns**: Date manipulation and formatting
- **memoizee**: Function memoization for performance
- **wouter**: Lightweight routing library