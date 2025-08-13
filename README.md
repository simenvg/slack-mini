# Slack Mini

A TypeScript-based Slack clone built with React, Express, and PostgreSQL.

## Architecture

This project is structured as a monorepo with three main packages:

- **`/client`** - React + TypeScript frontend
- **`/server`** - Express + TypeScript backend with Prisma ORM
- **`/shared`** - Shared TypeScript types and utilities

## Database Schema

The application uses PostgreSQL with the following entities:

- **Users** - Global user identity
- **Organizations** - Workspaces/teams
- **Memberships** - User profiles within organizations
- **Conversations** - Unified channels and DMs
- **ConversationParticipants** - Access control for conversations
- **Messages** - All messages in the system
- **Reactions** - Emoji reactions to messages

## Getting Started

### Prerequisites

- Node.js >= 18
- PostgreSQL
- npm >= 9

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up your database:
   ```bash
   # Copy environment file
   cp server/.env.example server/.env
   
   # Edit server/.env with your database credentials
   
   # Generate Prisma client
   npm run db:generate
   
   # Run migrations
   npm run db:migrate
   ```

4. Start development servers:
   ```bash
   npm run dev
   ```

This will start both the client (React app) and server (Express API) concurrently.

### Available Scripts

- `npm run dev` - Start both client and server in development mode
- `npm run build` - Build all packages for production
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio
- `npm run type-check` - Run TypeScript type checking across all packages

## Development

- Client runs on http://localhost:3000
- Server runs on http://localhost:5001
- Database Studio available via `npm run db:studio`