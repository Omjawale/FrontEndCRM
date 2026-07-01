# SalesVision CRM - Project Architecture & Manual Setup Guide

This document provides a comprehensive overview of the SalesVision CRM application, its technology stack, and detailed instructions for setting it up manually.

**This is a modern web application built for desktop and mobile browsers. It does not contain any code for native mobile apps (like iOS or Android).**

---

## 1. Technology Stack

This project uses a modern, full-stack JavaScript/TypeScript architecture chosen for performance, scalability, and a professional user experience.

### Core Technologies
- **Framework**: [Next.js 15](https://nextjs.org/) (with React 18) - A powerful React framework for building server-rendered and static web applications. We leverage its App Router and Server Components to ensure fast page loads and a smooth user experience.
- **Language**: [TypeScript](https://www.typescriptlang.org/) - A superset of JavaScript that adds static types. This enhances code quality, reduces bugs, and makes the application easier to maintain and scale over time.
- **Backend & Database**: [Firebase](https://firebase.google.com/) - Google's backend platform provides a secure and scalable foundation.
  - **Firestore**: A flexible, real-time NoSQL cloud database that stores all application data, including users, leads, tasks, and more. Its real-time nature means data updates are instantly reflected in the UI.
  - **Authentication**: Manages user login and registration securely with built-in features like email/password and OTP-based sign-in.
- **Generative AI**: [Genkit](https://firebase.google.com/docs/genkit)
  - Integrated with Google's powerful **Gemini** models, Genkit enables intelligent features like AI-powered task recommendations for sales leads, helping automate and optimize the sales workflow.

### UI & Styling
- **CSS Framework**: [Tailwind CSS](https://tailwindcss.com/) - A utility-first CSS framework that allows for rapid and consistent UI development, resulting in a clean and modern design.
- **Component Library**: [Shadcn/UI](https://ui.shadcn.com/) - A collection of beautifully designed, accessible, and reusable React components that form the building blocks of our user interface (buttons, forms, dialogs, etc.).
- **Icons**: [Lucide React](https://lucide.dev/) - Provides a clean, consistent, and professional icon set used throughout the application.
- **Charts**: [Recharts](https://recharts.org/) - A composable charting library used to create the data visualizations on the dashboard, such as the target and incentive monitor.
- **Fonts**: Inter (served via Google Fonts) for excellent readability.

### Key Dependencies & File Types
- **`react-hook-form` & `zod`**: A powerful combination for building robust, type-safe, and validated forms, ensuring data integrity from the start.
- **`papaparse`**: For parsing CSV files efficiently on the client-side (in the browser), enabling the seamless "Import Leads" functionality.
- **File Extensions Explained**:
  - `.tsx`: TypeScript files containing JSX (React components). This is where the UI is defined.
  - `.ts`: Standard TypeScript files for application logic, type definitions, and server-side code (like Genkit AI flows).
  - `.css`: Cascading Style Sheets. The main theme and color variables are defined in `src/app/globals.css`.
  - `.json`: Configuration files for the project (`package.json`), TypeScript (`tsconfig.json`), and backend structure (`docs/backend.json`).
  - `.md`: Markdown files used for documentation (like this one).
  - `.yaml`: Configuration files used for deployment settings (`apphosting.yaml`).

---

## 2. Manual Setup Guide

You can manually set up this project by following these steps. This involves creating the project structure, defining dependencies, and configuring the tools.

### Step 1: Create the Project Structure

Create the folders and files as laid out below. This structure is essential for Next.js and the project's organization.

```
/
├── .env
├── apphosting.yaml
├── components.json
├── next.config.ts
├── package.json
├── README.md
├── tailwind.config.ts
├── tsconfig.json
│
├── docs/
│   └── backend.json
│
└── src/
    ├── app/
    │   ├── login/page.tsx
    │   ├── register/page.tsx
    │   ├── page.tsx
    │   ├── leads/page.tsx
    │   ├── globals.css
    │   └── layout.tsx
    │
    ├── components/
    │   ├── dashboard/
    │   │   ├── lead-status.tsx
    │   │   ├── leaderboard.tsx
    │   │   ├── target-monitor.tsx
    │   │   └── team-status.tsx
    │   └── ui/
    │       ├── (numerous .tsx files for Shadcn components)
    │
    ├── firebase/
    │   ├── auth/use-user.tsx
    │   ├── firestore/
    │   │   ├── use-collection.tsx
    │   │   └── use-doc.tsx
    │   ├── client-provider.tsx
    │   ├── config.ts
    │   └── provider.tsx
    │
    ├── ai/
    │   ├── flows/generate-lead-tasks.ts
    │   └── genkit.ts
    │
    ├── hooks/
    │   └── use-toast.ts
    │
    └── lib/
        ├── data.ts
        ├── types.ts
        └── utils.ts
```

### Step 2: Populate `package.json` and Install Dependencies

Create the `package.json` file in your project's root directory with the exact content from this project. This file lists all the external libraries (`dependencies`) your project needs to run.

Once `package.json` is created, open your terminal in the project's root directory and run:

```bash
npm install
```
This command will download and install all the necessary packages into a `node_modules` folder.

### Step 3: Configure Environment Variables

Create a file named `.env` in the root of your project. This file holds sensitive information like API keys. You will need to populate this with your own Firebase project configuration, which you can get from the Firebase Console.

```
# Get these values from your Firebase project settings in the Firebase Console
NEXT_PUBLIC_FIREBASE_API_KEY="AIza..."
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="..."
NEXT_PUBLIC_FIREBASE_APP_ID="1:..."
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID="G-..."

# Genkit/Gemini Configuration
# Get this from Google AI Studio
GEMINI_API_KEY="AIza..."
```

### Step 4: Populate All Other Files

You will need to copy the content of every file from this project into the corresponding files you created in your manual setup. This includes all the `.tsx`, `.ts`, `.css`, and configuration files.

### Step 5: Run the Development Server

Once all files are in place and dependencies are installed, you can start the local development server:

```bash
npm run dev
```

This will start the Next.js application, typically on `http://localhost:9002`. You can now open this URL in your web browser to see the application running.