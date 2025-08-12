# Overview

AnonChat is a real-time anonymous chat application that enables strangers to connect and communicate through text and video chat modes. The application provides a secure platform for users to engage in conversations while maintaining their anonymity, with built-in moderation features and safety mechanisms.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**React + TypeScript SPA**: Built using React 18 with TypeScript for type safety, utilizing Vite as the build tool and development server. The application follows a component-based architecture with clear separation of concerns.

**State Management**: Uses React Query (TanStack Query) for server state management and caching, with local React state for UI components. Custom hooks encapsulate complex logic for WebSocket connections and WebRTC functionality.

**UI Framework**: Implements shadcn/ui components built on top of Radix UI primitives and styled with Tailwind CSS. Supports both light and dark themes through a custom theme provider.

**Routing**: Uses Wouter for lightweight client-side routing, with a simple route structure focused on the main chat interface.

## Backend Architecture

**Express.js REST API**: Provides RESTful endpoints for user management, reporting, and queue operations. Implements middleware for request logging and error handling.

**WebSocket Integration**: Real-time communication through WebSocket connections using the 'ws' library, handling chat messages, user presence, and WebRTC signaling.

**In-Memory Storage**: Currently uses an in-memory storage system with an interface design that allows for easy migration to persistent databases. Manages users, chat sessions, messages, and reports.

## Real-Time Communication

**WebSocket Protocol**: Handles authentication, chat messaging, typing indicators, and WebRTC signaling between clients.

**WebRTC Implementation**: Peer-to-peer video chat using WebRTC with STUN servers for NAT traversal. Includes media stream management and connection state handling.

**Queue System**: Implements a matching algorithm to pair users based on preferences and chat modes, with support for different matching criteria.

## Security and Moderation

**Content Filtering**: Basic inappropriate content detection with expandable word filtering system.

**User Reporting**: Comprehensive reporting system allowing users to report inappropriate behavior with categorized reasons.

**Session Management**: Unique session-based user identification without requiring personal information registration.

**CAPTCHA Verification**: Custom mathematical CAPTCHA system to prevent automated abuse.

## Data Models

**User System**: Session-based user identification with preferences for safe mode, adult mode, language, and interests.

**Chat Sessions**: Tracks active conversations between users with support for different chat modes (text, video, hybrid).

**Message Handling**: Stores chat messages with support for different message types and session association.

**Reporting System**: Maintains reports with detailed categorization and user tracking for moderation purposes.

# External Dependencies

**Database**: Configured to use PostgreSQL with Drizzle ORM for schema management and migrations, though currently running with in-memory storage.

**Cloud Services**: Neon Database serverless PostgreSQL for production data persistence.

**Real-Time Services**: WebSocket server integration for real-time messaging and presence management.

**Media Services**: WebRTC with Google STUN servers for peer-to-peer video communication and NAT traversal.

**UI Libraries**: 
- Radix UI primitives for accessible component foundations
- Tailwind CSS for styling and design system
- Lucide React for iconography

**Development Tools**:
- Vite for fast development and optimized builds
- TypeScript for type safety across the application
- ESBuild for server-side bundling

**Fonts**: Google Fonts integration with multiple font families (DM Sans, Fira Code, Geist Mono, Architects Daughter) for varied typography needs.