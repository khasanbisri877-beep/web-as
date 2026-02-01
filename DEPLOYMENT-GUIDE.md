# 🚀 Deployment Guide - Purchase Log

Complete step-by-step guide to deploy Purchase Log to Vercel with Supabase backend.

## 📋 Pre-Deployment Checklist

- [ ] Node.js 18+ installed locally
- [ ] Git repository created (GitHub/GitLab/Bitbucket)
- [ ] Supabase account created
- [ ] Vercel account created

## Part 1: Supabase Setup (15 minutes)

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click **"New Project"**
3. Fill in:
   - **Name**: `purchase-log` (or your preference)
   - **Database Password**: Save this securely
   - **Region**: Choose closest to your users
4. Click **"Create new project"**
5. Wait 2-3 minutes for setup to complete

### Step 2: Run Database Setup

1. In Supabase Dashboard, go to **SQL Editor**
2. Click **"New query"**
3. Open `supabase-setup.sql` from the project
4. Copy ALL contents and paste into the editor
5. Click **"Run"** (or press Cmd/Ctrl + Enter)
6. Verify success message appears
7. Check **Table Editor** to confirm tables exist:
   - `projects`
   - `purchases`

### Step 3: Create Storage Bucket

1. Go to **Storage** in sidebar
2. Click **"New bucket"**
3. Name it: `purchase-photos`
4. Make it **Public**
5. Click **"Create bucket"**

### Step 4: Set Storage Policies

1. Click on `purchase-photos` bucket
2. Go to **Policies** tab
3. Click **"New policy"**
4. For each operation, create a policy:

**INSERT Policy:**
```sql
Name: Allow authenticated users to upload
Target roles: authenticated
Policy definition: 
  (bucket_id = 'purchase-photos' AND auth.role() = 'authenticated')
```

**SELECT Policy:**
```sql
Name: Allow public access to view
Target roles: public
Policy definition: 
  (bucket_id = 'purchase-photos')
```

**UPDATE Policy:**
```sql
Name: Allow authenticated users to update
Target roles: authenticated
Policy definition: 
  (bucket_id = 'purchase-photos' AND auth.role() = 'authenticated')
```

**DELETE Policy:**
```sql
Name: Allow authenticated users to delete
Target roles: authenticated
Policy definition: 
  (bucket_id = 'purchase-photos' AND auth.role() = 'authenticated')
```

### Step 5: Get API Credentials

1. Go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (looks like: https://xxxxx.supabase.co)
   - **anon public** key (long string starting with eyJ...)
3. Save these for later

### Step 6: Enable Google OAuth (Optional)

1. Go to **Authentication** → **Providers**
2. Find **Google** and click **Enable**
3. Follow Google Cloud Console setup:
   - Create OAuth 2.0 credentials
   - Add authorized redirect URIs (we'll add Vercel URL later)
4. Paste Client ID and Client Secret
5. Click **Save**

## Part 2: Local Development (10 minutes)

### Step 1: Setup Local Environment

```bash
# Navigate to project directory
cd purchase-log

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local
```

### Step 2: Configure Environment Variables

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...your-key-here
```

Replace with your values from Supabase Step 5.

### Step 3: Test Locally

```bash
# Run development server
npm run dev
```

1. Open http://localhost:3000
2. Test registration with email
3. Test login
4. Try adding a purchase with photo
5. Verify all features work

## Part 3: Vercel Deployment (10 minutes)

### Step 1: Push to Git

```bash
# Initialize git (if not done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit"

# Add remote (GitHub example)
git remote add origin https://github.com/yourusername/purchase-log.git

# Push
git push -u origin main
```

### Step 2: Deploy to Vercel

#### Option A: Via Vercel Dashboard (Recommended)

1. Go to [vercel.com](https://vercel.com)
2. Click **"New Project"**
3. **Import** your Git repository
4. Configure:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

5. Click **"Environment Variables"**
6. Add variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJhbGc...
   ```

7. Click **"Deploy"**
8. Wait 2-3 minutes for deployment

#### Option B: Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts, add environment variables when asked
```

### Step 3: Get Production URL

After deployment completes, you'll get a URL like:
```
https://purchase-log-xxxxx.vercel.app
```

### Step 4: Update OAuth Redirect (if using Google)

1. Go back to Supabase Dashboard
2. **Authentication** → **Providers** → **Google**
3. Update **Authorized redirect URIs**:
   - Add: `https://your-vercel-url.vercel.app/auth/callback`
4. Save

5. Also update in Google Cloud Console:
   - APIs & Services → Credentials → Your OAuth Client
   - Add: `https://your-vercel-url.vercel.app/auth/callback`

## Part 4: Post-Deployment (5 minutes)

### Step 1: Test Production

1. Visit your Vercel URL
2. Register a new account
3. Test Google login (if enabled)
4. Add a purchase with photo
5. Test all features:
   - Filtering
   - PDF export
   - WhatsApp share
   - Edit/Delete

### Step 2: Install as PWA

**On Mobile:**
1. Open app in Chrome/Safari
2. Tap menu → "Add to Home Screen"
3. Confirm

**On Desktop:**
1. Open app in Chrome/Edge
2. Click install icon in address bar
3. Confirm

### Step 3: Custom Domain (Optional)

1. In Vercel Dashboard, go to **Settings** → **Domains**
2. Add your custom domain
3. Follow DNS configuration instructions
4. Update OAuth redirects with new domain

## 🔧 Troubleshooting

### Build Failed
- Check environment variables are set correctly
- Verify Node.js version (18+)
- Check build logs in Vercel

### Can't Upload Photos
- Verify storage bucket is public
- Check storage policies are set
- Verify bucket name is exactly `purchase-photos`

### OAuth Not Working
- Verify redirect URLs match exactly (including https)
- Check Google OAuth credentials
- Clear browser cache

### Database Queries Fail
- Verify RLS policies are enabled
- Check user is authenticated
- Review Supabase logs

## 📊 Monitoring

### Vercel Analytics
- Go to your project → **Analytics**
- Monitor performance and errors

### Supabase Logs
- **Database** → **Logs** for query logs
- **Storage** → **Logs** for upload logs
- **Auth** → **Logs** for authentication events

## 🔄 Updates & Redeployment

```bash
# Make changes to code
# Commit and push
git add .
git commit -m "Update feature X"
git push

# Vercel auto-deploys on push to main branch
# Or manually redeploy in Vercel dashboard
```

## 🎉 Success Checklist

- [ ] App accessible at production URL
- [ ] Can register new account
- [ ] Can login with email
- [ ] Can login with Google (if enabled)
- [ ] Can add purchase with photo
- [ ] Can view dashboard with stats
- [ ] Can filter by date/project
- [ ] Can export PDF
- [ ] Can share via WhatsApp
- [ ] Can edit/delete purchases
- [ ] PWA installable on mobile
- [ ] All features work offline (read-only)

## 📞 Need Help?

- Check Vercel deployment logs
- Review Supabase logs
- Check browser console for errors
- Verify all environment variables

---

**Congratulations! Your Purchase Log app is now live! 🎊**
