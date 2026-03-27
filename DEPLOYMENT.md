# TNXBD Shortener: Deployment Guide 🚀

This document provides a comprehensive, step-by-step guide to deploying and configuring the **TNXBD Shortener** (Classic Edition).

---

## 1. Supabase Infrastructure (Database & Auth) 🗄️

### Project Initialization
1.  Go to [Supabase](https://supabase.com) and create a **New Project**.
2.  Store your **Database Password** securely.

### Database Schema Setup
1.  In your Supabase Dashboard, navigate to the **SQL Editor** (left sidebar).
2.  Click **New Query**.
3.  Copy and paste the entire contents of `supabase/schema.sql`:
    ```sql
    -- Create tables and RLS policies
    CREATE TABLE IF NOT EXISTS public.links (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        short_id TEXT NOT NULL UNIQUE,
        original_url TEXT NOT NULL,
        clicks INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
        user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS public.clicks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        link_id UUID REFERENCES public.links(id) ON DELETE CASCADE,
        user_agent TEXT,
        referrer TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
    );

    -- Enable RLS
    ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.clicks ENABLE ROW LEVEL SECURITY;

    -- Standard Policies
    CREATE POLICY "Allow public read-only access to links" ON public.links FOR SELECT USING (true);
    CREATE POLICY "Allow authenticated users to manage their own links" ON public.links FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Allow anonymous to insert clicks" ON public.clicks FOR INSERT WITH CHECK (true);
    CREATE POLICY "Allow authenticated users to view clicks for their links" ON public.clicks FOR SELECT USING (EXISTS (SELECT 1 FROM public.links WHERE public.links.id = public.clicks.link_id AND public.links.user_id = auth.uid()));

    -- Performance Indices
    CREATE INDEX IF NOT EXISTS idx_links_short_id ON public.links(short_id);
    CREATE INDEX IF NOT EXISTS idx_clicks_link_id ON public.clicks(link_id);
    ```
4.  Click **Run**.

### Admin Authentication Setup
1.  Go to **Authentication > Users**.
2.  Click **Add User > Create new user**.
3.  Enter the email and password you intend to use for the Admin Dashboard.
4.  **Critical**: Go to **Authentication > Providers > Email** and toggle **Confirm Email** to **OFF** to enable immediate login.

---

## 2. Environment Configuration 🔑

Rename `.env.local.example` to `.env.local` and populate it with the keys from **Project Settings > API**:

| Variable | Source |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (Admin only) |

---

## 3. Vercel Deployment ☁️

1.  **Prepare Repository**:
    ```bash
    git init
    git add .
    git commit -m "deploy: classic version"
    git branch -M main
    git remote add origin YOUR_GITHUB_REPO_URL
    git push -u origin main
    ```
2.  **Import to Vercel**:
    - Log in to [Vercel](https://vercel.com).
    - Select **Add New > Project**.
    - Import your GitHub repository.
3.  **Environment Variables**:
    - During the setup process, add the same variables from your `.env.local` to the Vercel **Environment Variables** section.
4.  **Deploy**: Click **Deploy**. Vercel will automatically build and host the application.

---

## 4. Post-Deployment Verification ✅

1.  **Redirection Test**: Navigate to your production URL and test the redirection of a short link.
2.  **Admin Portal**: Visit `/admin/login`.
    - Log in with your admin credentials.
    - Test link creation and verify hit tracking in the **Report** modal.

---
**Developed and Maintained by TNXBD IT SOLUTION** 🎩
