# 🏠 PropEase Client

A modern **Property Management** web application built with **Next.js 16**, **React 19**, and **Tailwind CSS 4**.

---

## 🚀 Overview

PropEase Client is the frontend application for the PropEase property management platform. It provides an intuitive interface for property owners to manage their listings, view tenants, and handle property-related operations.

---

## 🛠️ Tech Stack

| Category       | Technology                                    |
|----------------|-----------------------------------------------|
| Framework      | Next.js 16 (App Router)                       |
| UI Library     | React 19                                      |
| Language       | TypeScript 5                                  |
| Styling        | Tailwind CSS 4                                |
| UI Components  | shadcn/ui + Radix UI                          |
| Icons          | Lucide React                                  |
| Animation      | tw-animate-css                               |
| Package Manager| pnpm                                         |

---

## 📁 Project Structure

```
client/
├── app/                    # Next.js App Router
│   ├── (dashboard)/        # Dashboard routes (authenticated)
│   ├── auth/               # Authentication pages
│   ├── listings/           # Public property listings
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page
├── components/             # React components
│   ├── home-sections/      # Landing page sections
│   ├── navbar/             # Navigation components
│   ├── ui/                 # shadcn/ui components
│   └── render-if.tsx       # Conditional render utility
├── lib/                    # Utility functions
├── public/                 # Static assets
├── types/                  # TypeScript type definitions
├── next.config.ts          # Next.js configuration
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 22.x or later
- pnpm (recommended) or npm

### Installation

```bash
# Install dependencies
pnpm install

# Or with npm
npm install
```

### Development

```bash
# Start development server
pnpm dev

# Or with npm
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Build for Production

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

---

## 🔑 Environment Variables

Create a `.env.local` file:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## ✨ Key Features

- 🔐 **Authentication** – Secure login and registration flows
- 🏠 **Property Management** – Create, view, and manage property listings
- 🖼️ **Image Uploads** – Cloudinary integration for property photos
- 📊 **Dashboard** – Overview of properties and tenant information
- 📱 **Responsive Design** – Mobile-first with Tailwind CSS
- ⚡ **Fast Performance** – Next.js App Router with optimizations

---

## 🧩 Available Scripts

| Command          | Description                    |
|------------------|--------------------------------|
| `pnpm dev`       | Start development server       |
| `pnpm build`     | Build for production           |
| `pnpm start`     | Start production server        |
| `pnpm lint`      | Run ESLint                     |

---

## 🔗 Related

- [Server README](../server/README.md) – Backend API documentation

---

## 👨‍💻 Author

**Samuel Oziegbe** – Fullstack Developer
