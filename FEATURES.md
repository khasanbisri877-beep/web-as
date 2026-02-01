# 📱 Purchase Log - Features Documentation

Complete overview of all features and functionality in the Purchase Log application.

## 🔐 Authentication System

### Registration
- **Email/Password Registration**: Required for all new users
- Minimum 6 character password
- Email verification (optional via Supabase settings)
- Automatic redirect to dashboard after successful registration
- Error handling for duplicate emails and invalid inputs

### Login Methods
1. **Email & Password**
   - Standard authentication
   - "Remember me" via Supabase session
   
2. **Google OAuth** (Optional)
   - One-click social login
   - Only works for existing registered accounts
   - Requires Google Cloud Console setup

### Security Features
- JWT-based authentication via Supabase
- Secure session management
- Automatic token refresh
- Protected routes via Next.js middleware
- Row Level Security (RLS) for all data

## 📊 Dashboard Features

### Real-Time Statistics
- **Total Items**: Sum of all item quantities for selected date
- **Total Spent**: Aggregated spending in IDR
- **Project Count**: Number of active projects with purchases

### Project Breakdown
- Group purchases by project
- Show total spending per project
- Display item count per project
- Visual cards with gradient styling

### Purchase Gallery
- Photo grid layout (responsive: 2/3/4 columns)
- Hover effects with item details
- Click to view full details in modal
- Lazy loading for performance

## 🔍 Filtering & Search

### Date Filter
- Select any date to view purchases
- Defaults to today's date
- Date picker with calendar interface
- Updates stats and gallery in real-time

### Project Filter
- Dropdown of all user projects
- "All Projects" option to view everything
- Filters both stats and gallery
- Combines with date and search filters

### Item Search
- Real-time search as you type
- Case-insensitive search
- Searches item names only
- Works with date and project filters
- No minimum character requirement

## ➕ Add Purchase

### Form Fields
1. **Item Name**: Text input, required
2. **Project**: Dropdown or create new
3. **Quantity**: Number input (min: 1)
4. **Price**: IDR formatted input with auto-formatting
5. **Date**: Date picker (defaults to today)
6. **Photo**: Required image upload

### Project Management
- Select from existing projects
- Create new project inline
- Projects are saved to database
- Available for future purchases

### Photo Upload
- **Required field** - cannot submit without photo
- Accepts: JPG, PNG, WebP
- Recommended max size: 10MB
- Preview before upload
- Uploaded to Supabase Storage
- Public URLs generated automatically

### Price Input
- Automatic Rupiah formatting
- Removes non-numeric characters
- Shows formatted preview
- Displays total amount calculation

### Validation
- All fields validated before submission
- Clear error messages
- Prevents duplicate submissions
- Loading state during upload

## ✏️ Edit Purchase

### Features
- Load existing purchase data
- Pre-fill all form fields
- Change any field except user_id
- Upload new photo (optional)
- Old photo automatically deleted if replaced

### Delete Function
- Confirmation dialog before delete
- Removes photo from storage
- Removes database record
- Cascade deletes handled by database

## 📄 Export & Sharing

### PDF Export
- Generates professional report using jsPDF
- Includes:
  - Report date
  - Total items and spending
  - Project breakdown
  - Itemized list with quantities and prices
- Downloads directly to device
- Filename: `purchase-log-YYYY-MM-DD.pdf`

### WhatsApp Share
- Generates formatted text message
- Includes:
  - Report header with emoji
  - Date in Indonesian format
  - Total items and spending
  - Project breakdown
- Opens WhatsApp Web with pre-filled message
- Works on mobile and desktop

## 🎨 Design System

### Color Palette
```
Dark Background: #0a0a0f (dark-900)
                 #131318 (dark-800)
                 #1a1a24 (dark-700)
                 
Neon Accents:    #00f0ff (neon-blue)
                 #b040ff (neon-purple)
                 #ff00ff (neon-pink)
                 
Text:            #ffffff (white)
                 #9ca3af (gray-400)
                 #6b7280 (gray-500)
```

### Glassmorphism Effects
- Backdrop blur (12px-24px)
- Translucent backgrounds (5%-10% white opacity)
- Border highlights (10% white opacity)
- Shadow layers for depth

### Animations
- Hover scale transformations
- Smooth color transitions (300ms)
- Pulse effects on stats cards
- Floating background orbs
- Loading spinners with gradient borders

### Typography
- Font: Inter (system font fallback)
- Heading: Bold, gradient text
- Body: Regular weight
- Labels: Medium weight, smaller size

## 📱 Progressive Web App (PWA)

### Installation
**Mobile (Android/iOS):**
1. Open app in browser
2. Browser prompts "Add to Home Screen"
3. Tap to install
4. App appears on home screen

**Desktop (Chrome/Edge):**
1. Install icon appears in address bar
2. Click to install
3. App opens in standalone window

### Offline Functionality
- Service worker caches app shell
- Can view cached dashboard data
- Cannot add/edit purchases offline
- Shows friendly offline message
- Auto-sync when back online

### PWA Features
- Standalone display mode
- Custom splash screen
- App icons (192x192, 512x512)
- Theme color matching app
- Fast loading with caching

## 🔒 Data Privacy & Security

### Row Level Security (RLS)
- Users can only see their own data
- Database-level enforcement
- Policies for SELECT, INSERT, UPDATE, DELETE
- Prevents data leaks

### Data Isolation
- Each user has isolated:
  - Projects
  - Purchases
  - Uploaded photos
- No cross-user data access

### Photo Storage
- Photos stored in public bucket
- URLs are obscure (UUID-based)
- Only owner can delete
- Accessible to anyone with URL (CDN-friendly)

## 🚀 Performance Features

### Optimizations
- Server-side rendering (SSR) for SEO
- Static generation where possible
- Image optimization via Next.js
- Lazy loading for images
- Code splitting by route
- Efficient database queries with indexes

### Caching
- Service worker caches static assets
- Browser caches API responses
- Supabase connection pooling
- CDN delivery for photos

## 📊 Database Schema

### Projects Table
```sql
id: UUID (primary key)
user_id: UUID (foreign key → auth.users)
name: TEXT
created_at: TIMESTAMP
```

### Purchases Table
```sql
id: UUID (primary key)
user_id: UUID (foreign key → auth.users)
project_id: UUID (foreign key → projects)
nama_barang: TEXT
jumlah: INTEGER (> 0)
harga: NUMERIC (≥ 0)
foto_url: TEXT
tanggal: DATE
created_at: TIMESTAMP
```

### Indexes
- user_id on both tables (fast filtering)
- tanggal (date queries)
- nama_barang (search)
- project_id (joins)

## 🛠️ Technical Specifications

### Frontend
- Next.js 14 with App Router
- TypeScript for type safety
- Tailwind CSS for styling
- Client-side state management (React hooks)
- No external state library needed

### Backend
- Supabase PostgreSQL database
- Supabase Auth for authentication
- Supabase Storage for file uploads
- Real-time subscriptions (optional)

### Deployment
- Vercel for hosting
- Automatic deployments via Git
- Edge network distribution
- SSL/HTTPS by default

## 📈 Scalability

### Current Limits
- Supabase Free Tier:
  - 500MB database
  - 1GB storage
  - 50,000 monthly active users
  - 2GB bandwidth

### Upgrade Path
- Pro plan: $25/month
  - 8GB database
  - 100GB storage
  - Unlimited users
  - 250GB bandwidth

### Performance at Scale
- Indexed queries for fast filtering
- CDN for photo delivery
- Stateless architecture (horizontal scaling)
- Connection pooling

## 🔄 Future Enhancement Ideas

### Potential Features
- [ ] Bulk import from CSV
- [ ] Receipt OCR (text extraction)
- [ ] Budget limits per project
- [ ] Monthly/yearly reports
- [ ] Charts and analytics
- [ ] Multi-currency support
- [ ] Categories/tags for items
- [ ] Export to Excel
- [ ] Duplicate purchase feature
- [ ] QR code for quick sharing
- [ ] Barcode scanner
- [ ] Team collaboration
- [ ] Approval workflows
- [ ] Vendor management
- [ ] Invoice generation

---

**Built with modern web technologies for a seamless experience across all devices.**
