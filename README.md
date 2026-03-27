# ShortLink - Premium URL Shortener

A high-performance, premium URL shortener built with Next.js 15, Tailwind CSS, and Supabase.

## Features
- 🚀 **Next.js 15 App Router** for speed.
- 💎 **Premium UI** with Glassmorphism and animations.
- 📊 **Real-time Analytics** (Click tracking).
- 🔐 **Secure Admin Dashboard** with Supabase Auth.
- 📱 **Fully Responsive** design.

## Setup Instructions

### 1. Supabase Configuration
1. Create a new project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** and run the contents of [supabase/schema.sql](file:///d:/ShortLink/supabase/schema.sql).
3. Go to **Project Settings > API** and copy your:
   - `Project URL`
   - `anon public key`
   - `service_role key`
4. Rename [.env.local.example](file:///d:/ShortLink/.env.local.example) to `.env.local` and paste your keys.

### 2. Admin User Creation
Since there is no public sign-up for admins:
1. Go to your Supabase Dashboard > **Authentication** > **Users**.
2. Click **Add User** > **Create new user**.
3. Enter an email and password for your admin account.

### 3. Local Development
```bash
npm install
npm run dev
```

### 4. Deployment to Vercel
1. Push your code to a GitHub repository.
2. Connect the repository to Vercel.
3. Add your environment variables in the Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Deploy!

## Tech Stack
- **Framework:** Next.js
- **Database/Auth:** Supabase
- **Icons:** Lucide React
- **Short ID:** Nanoid
- **Styling:** Tailwind CSS & Glassmorphism
