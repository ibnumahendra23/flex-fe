# Flexavi Frontend Application

![React 18+](https://img.shields.io/badge/React-18+-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5+-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3+-06B6D4?logo=tailwindcss&logoColor=white)

A modern, feature-rich SaaS frontend application built with React, TypeScript, and Vite. Provides comprehensive business management interfaces for lead tracking, project management, invoicing, and team collaboration.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Configuration](#configuration)
- [Project Structure](#project-structure)
- [Development](#development)
- [Building & Deployment](#building--deployment)

## 🎯 Overview

Flexavi is a comprehensive SaaS application designed for business management and team collaboration. The frontend provides intuitive interfaces for managing companies, teams, leads, projects, invoices, and more with role-based access control.

### Key Characteristics

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Role-Based UI**: Dynamic interfaces based on user permissions
- **Real-Time Updates**: WebSocket integration for live data synchronization
- **Multi-Language Support**: English and Dutch language options
- **Modern Architecture**: Built with latest React patterns and best practices

## ✨ Features

### Core Modules

- **Authentication**
  - User login and registration
  - Password management
  - Session persistence with token-based authentication
  - Multi-role support (Admin, Company, Employee, Customer)

- **Company Management**
  - Company profile and settings
  - Company information display
  - Subscription status and upgrade options

- **Team Management**
  - Team creation and configuration
  - Team member management
  - Feature access control per team
  - Role assignment within teams

- **Employee Management**
  - Employee directory
  - Employee invitations
  - Profile management
  - Team assignments

- **Lead Management**
  - Lead creation and tracking
  - Lead status updates
  - Lead assignment to team members
  - Lead search and filtering
  - Kanban board view for lead pipeline

- **Project Management**
  - Project creation and tracking
  - Project status management
  - Team-based project access
  - Project details and updates

- **Appointment Management**
  - Calendar-based appointment scheduling
  - Time slot management
  - Customer booking system
  - Appointment notifications

- **Quote Management**
  - Quote creation from templates
  - Quote to project/invoice conversion
  - PDF generation and email
  - Quote status tracking

- **Invoice Management**
  - Invoice creation and management
  - Invoice PDF generation
  - Payment tracking
  - Invoice history and search

- **Admin Dashboard**
  - System overview and analytics
  - User management
  - Company management
  - Subscription management
  - Feature configuration

- **Communication**
  - Real-time notifications
  - Email notifications
  - In-app messaging
  - Comment systems

### User Experience

- **Intuitive Navigation** - Clear menu structure and breadcrumbs
- **Responsive Tables** - Sortable, filterable data tables
- **Form Validation** - Real-time validation with helpful error messages
- **Dark Mode Support** - Theme toggling for user preference
- **Accessibility** - WCAG compliance and keyboard navigation

## 🛠 Tech Stack

### Core Framework
- **React 18+** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Lightning-fast build tool

### UI Components & Styling
- **shadcn-ui** - High-quality React component library
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Unstyled, accessible components
- **Lucide React** - Icon library

### State Management & Data
- **React Hook Form** - Form state management
- **React Query** - Server state management
- **Axios** - HTTP client

### Additional Libraries
- **i18next** - Internationalization (i18n)
- **React Router** - Client-side routing
- **Cloudinary** - Image and media management
- **Dnd Kit** - Drag and drop functionality
- **Emoji Mart** - Emoji picker
- **Full Page Scroll** - Scroll animations

### Development Tools
- **ESLint** - Code quality
- **TypeScript** - Type checking
- **Vite Plugins** - Build optimization

## 📦 Installation

### Prerequisites

- Node.js 16.0 or higher
- npm 7.0 or higher (or yarn/pnpm)

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd flexavi-fe
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment configuration**
   ```bash
   cp .env.example .env.local
   ```

4. **Configure API endpoint** (edit `.env.local` file)
   ```
   VITE_API_URL=http://localhost:8000/api/v1
   VITE_APP_NAME=Flexavi
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5173`

## ⚙️ Configuration

### Environment Variables

Key environment variables to configure in `.env.local`:

```env
# API Configuration
VITE_API_URL=http://localhost:8000/api/v1
VITE_API_TIMEOUT=30000

# Application Settings
VITE_APP_NAME=Flexavi
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_SENTRY=false

# Cloudinary (Media Management)
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_preset

# WebSocket Configuration (Real-time Updates)
VITE_WEBSOCKET_URL=ws://localhost:8080
```

## 🏗 Project Structure

```
src/
├── components/         # Reusable React components
│   ├── common/        # Shared components (buttons, modals, etc.)
│   ├── layouts/       # Layout components
│   └── modules/       # Feature-specific components
│
├── pages/             # Page components (route views)
│   ├── auth/         # Authentication pages
│   ├── admin/        # Admin panel pages
│   ├── company/      # Company management pages
│   ├── team/         # Team management pages
│   ├── leads/        # Lead management pages
│   ├── projects/     # Project management pages
│   └── dashboard/    # Dashboard pages
│
├── services/          # API and utility services
│   ├── api/          # API client functions
│   └── utils/        # Utility functions
│
├── types/             # TypeScript type definitions
│   └── index.d.ts    # Type declarations
│
├── hooks/             # Custom React hooks
│   ├── useAuth.ts    # Authentication hook
│   ├── useFetch.ts   # Data fetching hook
│   └── useQuery.ts   # Query hook
│
├── lib/               # Utilities and helpers
│   ├── api.ts        # API instance configuration
│   ├── constants.ts  # Application constants
│   └── utils.ts      # Helper functions
│
├── styles/            # Global styles
│   └── globals.css   # Tailwind configuration
│
└── App.tsx            # Root application component
```

## 🚀 Development

### Running the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173` with hot module replacement enabled.

### Available Scripts

```bash
# Start development server
npm run dev

# Type checking
npm run type:check

# ESLint code quality check
npm run lint

# Build for production
npm run build

# Preview production build locally
npm run serve

# Generate i18n type definitions
npm run type:generate-toc       # Generate table of contents
npm run type:generate-interface # Generate TypeScript interfaces
npm run type:generate-merge     # Merge translation files
```

## 🔨 Building & Deployment

### Production Build

```bash
# Build the application
npm run build

# Generate type-safe i18n resources (if needed)
npm run type:generate-interface

# Preview production build
npm run serve
```

The build output will be in the `dist/` directory.

### Deployment Options

#### Static Hosting (Vercel, Netlify, GitHub Pages)

1. Build the project: `npm run build`
2. Deploy the `dist/` folder to your hosting provider

#### Docker Deployment

```dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
```

#### Docker Compose

```bash
docker-compose up -d
```

## 🌍 Internationalization

The application supports multiple languages (currently English and Dutch). To add or modify translations:

1. Create language files in `public/locales/`
2. Generate type-safe i18n resources:
   ```bash
   npm run type:generate-interface
   ```

## 🔐 Authentication

The application uses token-based authentication:

1. User logs in and receives an API token
2. Token is stored in browser (localStorage/sessionStorage)
3. Token is sent with each API request in Authorization header
4. Token refresh automatically on expiration

## 🎨 UI Components

The application uses shadcn-ui components built on Radix UI:

- **Forms**: Input, TextArea, Select, Checkbox, Radio
- **Modals**: Dialog, AlertDialog, Sheet
- **Navigation**: Tabs, Breadcrumb, Sidebar
- **Display**: Card, Badge, Tooltip, Popover
- **Tables**: Data tables with sorting/filtering
- **Notifications**: Toast notifications

## 📱 Responsive Design

The application is fully responsive using Tailwind CSS breakpoints:

- Mobile (sm): 640px
- Tablet (md): 768px
- Desktop (lg): 1024px
- Large Desktop (xl): 1280px

## 🚀 Performance

- **Code Splitting**: Automatic route-based code splitting with Vite
- **Image Optimization**: Cloudinary integration for optimal image delivery
- **Lazy Loading**: Components and routes loaded on demand
- **Caching**: API response caching with React Query

## 📚 Documentation

- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn-ui Documentation](https://ui.shadcn.com)

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please ensure code follows project standards:

1. Follow TypeScript best practices
2. Use ESLint and format code accordingly
3. Create atomic, reusable components
4. Include proper TypeScript types
5. Test components before submitting

## 📞 Support

For issues and questions, please open an issue in the repository or contact the development team.
