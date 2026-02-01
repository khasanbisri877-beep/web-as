# 🚀 Quick Start Guide - Purchase Log

Get your Purchase Log app running in 15 minutes!

## ⚡ Fastest Path to Running App

### 1️⃣ Install Dependencies (2 minutes)

```bash
cd purchase-log
npm install
```

### 2️⃣ Setup Supabase (5 minutes)

1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Go to SQL Editor → Run `supabase-setup.sql` file
4. Go to Storage → Create bucket `purchase-photos` (make it PUBLIC)
5. Copy your credentials from Settings → API

### 3️⃣ Configure Environment (1 minute)

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4️⃣ Run Development Server (30 seconds)

```bash
npm run dev
```

Open http://localhost:3000 🎉

## 📱 Test the App

1. Register with email + password
2. Login
3. Add a purchase with photo
4. View dashboard
5. Export PDF or share to WhatsApp

## 🚢 Deploy to Production (5 minutes)

```bash
# Push to GitHub
git init
git add .
git commit -m "Initial commit"
git push

# Deploy on Vercel
1. Go to vercel.com
2. Import GitHub repo
3. Add environment variables
4. Click Deploy
```

## 📚 Documentation

- **README.md** - Overview & setup
- **DEPLOYMENT-GUIDE.md** - Step-by-step deployment
- **FEATURES.md** - Complete feature list
- **ARCHITECTURE.md** - Technical details

## 🆘 Need Help?

**Photo upload fails?**
→ Check storage bucket is PUBLIC and policies are set

**Can't login?**
→ Verify environment variables are correct

**Build errors?**
→ Delete `.next` folder and rebuild

## ✅ Success Checklist

- [ ] Dependencies installed
- [ ] Supabase project created
- [ ] Database tables created
- [ ] Storage bucket created
- [ ] Environment variables set
- [ ] Dev server running
- [ ] Can register/login
- [ ] Can add purchase
- [ ] Can view dashboard

---

**You're ready to track purchases! 🎊**

For full deployment guide, see `DEPLOYMENT-GUIDE.md`
