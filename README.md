# Purchase Log - Modern PWA Purchase Tracker

A futuristic, production-ready Progressive Web App (PWA) for tracking daily purchases with photo documentation, built with Next.js 14, TypeScript, Tailwind CSS, and Supabase.

## ✨ Features

- 🔐 **Authentication**: Email/Password registration + Google OAuth login
- 📊 **Dashboard**: Real-time statistics and analytics
- 📸 **Photo Upload**: Required photo documentation for each purchase
- 🏗️ **Project Management**: Organize purchases by projects
- 📅 **Date Filtering**: Filter by date, project, or search items
- 📄 **PDF Export**: Generate professional purchase reports
- 📱 **WhatsApp Share**: Quick sharing via WhatsApp
- 🌙 **Dark Mode**: Futuristic glassmorphism design
- 📱 **PWA**: Installable, works offline
- 🔒 **Secure**: Row Level Security (RLS) enabled

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (Auth, Database, Storage)
- **PDF**: jsPDF
- **Icons**: Lucide React
- **PWA**: next-pwa

## 📋 Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Supabase account (free tier works)
- Git

## 🛠️ Setup Instructions

### 1. Clone or Download

```bash
# If using git
git clone <your-repo-url>
cd purchase-log

# Or extract the zip file and navigate to the folder
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Supabase Setup

#### A. Create a New Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in project details
4. Wait for project to be ready

#### B. Run SQL Setup

1. Go to SQL Editor in Supabase Dashboard
2. Create a new query
3. Copy and paste the contents of `supabase-setup.sql`
4. Run the query

#### C. Setup Storage Bucket

1. Go to Storage in Supabase Dashboard
2. Create a new bucket named `purchase-photos`
3. Make it **public**
4. Set the following policies:
   - **INSERT**: `(bucket_id = 'purchase-photos' AND auth.role() = 'authenticated')`
   - **SELECT**: `(bucket_id = 'purchase-photos')`
   - **UPDATE**: `(bucket_id = 'purchase-photos' AND auth.role() = 'authenticated')`
   - **DELETE**: `(bucket_id = 'purchase-photos' AND auth.role() = 'authenticated')`

#### D. Enable Google OAuth (Optional)

1. Go to Authentication > Providers
2. Enable Google provider
3. Add your Google OAuth credentials
4. Add authorized redirect URLs:
   - `http://localhost:3000/auth/callback` (development)
   - `https://your-domain.vercel.app/auth/callback` (production)

### 4. Environment Variables

Create `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Get these values from:
- Supabase Dashboard → Settings → API

### 5. Run Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🚢 Deployment to Vercel

### Option 1: Deploy via Vercel Dashboard

1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your repository
5. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Click "Deploy"

### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables when prompted
# or add them in the Vercel dashboard
```

### Post-Deployment

1. Update Google OAuth redirect URLs in Supabase (if using)
2. Test the PWA installation on mobile devices

## 📱 PWA Installation

### On Mobile (Android/iOS)

1. Open the app in browser
2. Tap the browser menu
3. Select "Add to Home Screen" or "Install App"
4. The app will appear on your home screen

### On Desktop (Chrome/Edge)

1. Open the app in browser
2. Click the install icon in the address bar
3. Click "Install"

## 🎨 Design Features

- **Glassmorphism**: Translucent cards with backdrop blur
- **Neon Accents**: Cyan and purple gradient highlights
- **Dark Theme**: Default dark mode optimized for OLED
- **Smooth Animations**: Hover effects and transitions
- **Mobile-First**: Responsive design for all screen sizes

## 📁 Project Structure

```
purchase-log/
├── app/
│   ├── dashboard/
│   │   ├── add/
│   │   ├── edit/[id]/
│   │   └── page.tsx
│   ├── login/
│   ├── register/
│   ├── auth/callback/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── Button.tsx
│   ├── GlassCard.tsx
│   ├── Input.tsx
│   ├── Modal.tsx
│   └── Navbar.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   ├── types.ts
│   └── utils.ts
├── public/
│   └── manifest.json
├── middleware.ts
├── next.config.mjs
├── tailwind.config.ts
└── package.json
```

## 🔧 Key Features Explained

### Authentication Flow

1. Users must register with email/password
2. After registration, they can login with:
   - Email/Password
   - Google OAuth (if enabled)
3. All routes under `/dashboard` are protected
4. Middleware handles automatic redirects

### Row Level Security (RLS)

All data is isolated per user:
- Users can only see their own purchases
- Users can only see their own projects
- Storage photos are accessible but tied to user_id

### Photo Upload

- Photos are required for each purchase
- Uploaded to Supabase Storage
- Public URLs are stored in database
- Old photos are deleted when updating

### Filters

- **Date**: View purchases for any date
- **Project**: Filter by project
- **Search**: Real-time search by item name

### Export & Share

- **PDF**: Generates formatted report with jsPDF
- **WhatsApp**: Creates shareable text summary

## 🐛 Troubleshooting

### Build Errors

```bash
# Clear Next.js cache
rm -rf .next
npm run build
```

### Supabase Connection Issues

- Verify environment variables are correct
- Check Supabase project status
- Ensure RLS policies are active

### Photo Upload Fails

- Check storage bucket is public
- Verify storage policies are set
- Check file size (max 10MB recommended)

### Google OAuth Issues

- Verify OAuth credentials
- Check redirect URLs match exactly
- Clear browser cache and cookies

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section
2. Review Supabase logs
3. Check browser console for errors

---

Built with ❤️ using Next.js and Supabase
