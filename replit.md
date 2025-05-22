# VisualFind Product Search Application

## Overview

VisualFind is a visual product search application that allows users to search for products across multiple affiliate stores by uploading images or using text search. The application matches products visually and provides affiliate links to the products.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The application uses React for the frontend with TypeScript for type safety. Key frontend technologies include:

- **React**: For building the UI components
- **TailwindCSS**: For styling with a utility-first approach
- **shadcn/ui**: For pre-built accessible UI components
- **React Query**: For data fetching, caching, and state management
- **Wouter**: For lightweight client-side routing

The frontend follows a component-based architecture with reusable UI components from shadcn/ui. State management is handled through React Query for server state and local React state for UI state.

### Backend Architecture

The backend is a Node.js Express server built with TypeScript that serves both the API and the static frontend assets. The key backend technologies include:

- **Express**: For handling HTTP requests and API routes
- **Drizzle ORM**: For database interactions with schema definitions
- **PostgreSQL**: The database will be used with Drizzle ORM
- **Multer**: For handling file uploads (images)

The backend follows a layered architecture with route handlers, services, and data access layers. The server also uses middleware for tasks like logging and error handling.

### Data Storage

The application uses Drizzle ORM with PostgreSQL for data persistence. The schema includes:

- Users: For authentication and user preferences
- Products: For storing product information and affiliation data
- SearchHistory: For tracking user search history
- Categories: For organizing products
- AffiliateSettings: For managing different affiliate sources

### Authentication and Authorization

The application includes a basic user authentication system, but it appears to be in development. The schema includes user records with passwords, suggesting a traditional username/password authentication system.

## Key Components

### Search Functionality

1. **Visual Search**: Allows users to upload images to find visually similar products
   - Implemented in `VisualSearchHero.tsx` and `useVisualSearch.ts` hook
   - Processes images on the client-side before sending to the server
   - The server extracts features from the image in `image-service.ts`

2. **Text Search**: Traditional keyword-based product search
   - Implemented in `SearchResults.tsx`

### Product Display

1. **Product Cards**: Reusable components for displaying product information
   - Implemented in `ProductCard.tsx`
   - Includes progressive image loading for better performance

2. **Category Navigation**: Horizontal scrollable navigation for product categories
   - Implemented in `CategoryNavigation.tsx`

3. **Product Detail**: Detailed view of a single product with related items
   - Implemented in `ProductDetail.tsx` and `ProductDetailModal.tsx`

### Affiliate Integration

The application integrates with multiple affiliate sources:

1. **Amazon**: Integration with Amazon's affiliate program
   - Implemented in `amazon.ts`

2. **Admitad**: Integration with Admitad affiliate network
   - Implemented in `admitad.ts`

3. **Impact**: Integration with Impact affiliate network
   - Implemented in `impact.ts`

### Admin Interface

A basic admin panel for managing affiliate settings and refreshing product data:
   - Implemented in `AdminPanel.tsx`

## Data Flow

1. **Visual Search Flow**:
   - User uploads an image through the UI
   - Frontend compresses and preprocesses the image
   - Image is sent to the server
   - Server extracts visual features and finds similar products
   - Results are returned to the frontend and displayed

2. **Text Search Flow**:
   - User enters search terms
   - Frontend sends query to the backend
   - Backend searches products by text
   - Results are returned to the frontend and displayed

3. **Product Data Flow**:
   - Products are sourced from affiliate networks
   - Admin can trigger refreshing of product data
   - Products are stored in the database
   - Frontend fetches and displays products

## External Dependencies

### Frontend Dependencies
- React and React DOM
- TailwindCSS for styling
- shadcn/ui components (built on Radix UI primitives)
- React Query for data fetching
- Wouter for routing
- Various utilities for image processing and UI enhancements

### Backend Dependencies
- Express for the web server
- Drizzle ORM for database operations
- Multer for file uploads
- Sharp for image processing
- Node-fetch for making HTTP requests to affiliate APIs

## Deployment Strategy

The application is configured for deployment through Replit with autoscaling enabled. The deployment process includes:

1. **Build Step**: `npm run build` compiles both the client and server code
   - Vite builds the frontend into static assets
   - esbuild bundles the server code

2. **Run Step**: `npm run start` starts the production server
   - The server serves both the API and the static frontend assets

3. **Development Mode**: `npm run dev` runs the application in development mode
   - Enables hot module reloading for frontend development

The application is configured to run on port 5000, which is mapped to port 80 for external access. The PostgreSQL database is included as a module in the Replit configuration.