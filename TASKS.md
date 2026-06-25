# TASKS.md — BeautyPro Development Tasks

## Phase 1: Foundation (Week 1-2)

### 1.1 Project Setup
- [ ] 1.1.1 Init Next.js 14 project with TypeScript
- [ ] 1.1.2 Setup Tailwind CSS + shadcn/ui components
- [ ] 1.1.3 Setup Fastify backend project
- [ ] 1.1.4 Setup Prisma ORM + PostgreSQL connection
- [ ] 1.1.5 Run initial migration (all tables)
- [ ] 1.1.6 Setup project structure (monorepo or separate repos)
- [ ] 1.1.7 Setup environment variables (.env)
- [ ] 1.1.8 Setup ESLint + Prettier
- [ ] 1.1.9 Init Git repo + .gitignore

### 1.2 Authentication
- [ ] 1.2.1 NextAuth.js setup (credentials provider)
- [ ] 1.2.2 Register endpoint (owner)
- [ ] 1.2.3 Login endpoint (JWT + refresh token)
- [ ] 1.2.4 Auth middleware (protect routes)
- [ ] 1.2.5 Staff registration (owner only)
- [ ] 1.2.6 Login page UI
- [ ] 1.2.7 Register page UI
- [ ] 1.2.8 Auth state management (Zustand)

### 1.3 Database & Sync Engine
- [ ] 1.3.1 Prisma schema (all 16 tables)
- [ ] 1.3.2 Seed script (sample data)
- [ ] 1.3.3 Sync engine — batch upsert pattern
- [ ] 1.3.4 Sync endpoints (GET/POST for each entity)
- [ ] 1.3.5 Local-first storage (Dexie.js setup)
- [ ] 1.3.6 Sync manager (push/pull logic)

### 1.4 Base UI Layout
- [ ] 1.4.1 Sidebar navigation
- [ ] 1.4.2 Top app bar (user info, notifications)
- [ ] 1.4.3 Responsive layout (mobile bottom nav)
- [ ] 1.4.4 Loading states + skeleton
- [ ] 1.4.5 Error boundary
- [ ] 1.4.6 Theme config (brand colors)

---

## Phase 2: Core Booking (Week 3-4)

### 2.1 Services Module
- [ ] 2.1.1 Services list page
- [ ] 2.1.2 Create/edit service form
- [ ] 2.1.3 Category management (eyelash, nail, brow, other)
- [ ] 2.1.4 Duration + price config
- [ ] 2.1.5 Home service / studio flag per service
- [ ] 2.1.6 Soft delete
- [ ] 2.1.7 Service API endpoints

### 2.2 Booking Module
- [ ] 2.2.1 Bookings list page (with filters)
- [ ] 2.2.2 Create booking form (manual)
- [ ] 2.2.3 Booking detail page
- [ ] 2.2.4 Status workflow (pending → confirmed → in_progress → done)
- [ ] 2.2.5 Cancel booking (with reason)
- [ ] 2.2.6 Mark as no-show
- [ ] 2.2.7 Assign staff to booking
- [ ] 2.2.8 Buffer time logic (auto-add 30min after each booking)
- [ ] 2.2.9 Booking validation (no overlap, max daily)
- [ ] 2.2.10 Booking API endpoints

### 2.3 Calendar Module
- [ ] 2.3.1 Calendar view (month/week/day)
- [ ] 2.3.2 Color coding by status
- [ ] 2.3.3 Drag to create booking
- [ ] 2.3.4 Block dates/times
- [ ] 2.3.5 Today indicator
- [ ] 2.3.6 Staff calendar view

### 2.4 Client Module
- [ ] 2.4.1 Clients list page
- [ ] 2.4.2 Client detail page (history + stats)
- [ ] 2.4.3 Auto-create client from booking
- [ ] 2.4.4 Client search
- [ ] 2.4.5 Client notes (preferences, allergies)
- [ ] 2.4.6 Total visits + spent tracking

---

## Phase 3: Home Service (Week 5)

### 3.1 Home Service Core
- [ ] 3.1.1 Service radius config (settings)
- [ ] 3.1.2 Travel fee calculator (distance × rate)
- [ ] 3.1.3 Address input with autocomplete
- [ ] 3.1.4 Distance calculation (OSRM/Nominatim)
- [ ] 3.1.5 Area coverage check API
- [ ] 3.1.6 Booking type selector (studio vs home service)
- [ ] 3.1.7 Travel fee display in booking form
- [ ] 3.1.8 Travel fee as separate line item

### 3.2 Maps Integration
- [ ] 3.2.1 Leaflet map component
- [ ] 3.2.2 Show client location on map
- [ ] 3.2.3 Service radius visualization (circle)
- [ ] 3.2.4 Route preview (optional)

---

## Phase 4: Finance (Week 6)

### 4.1 Invoice Module
- [ ] 4.1.1 Auto-generate invoice from booking
- [ ] 4.1.2 Invoice list page
- [ ] 4.1.3 Invoice detail page
- [ ] 4.1.4 Edit invoice items
- [ ] 4.1.5 Travel fee as line item
- [ ] 4.1.6 Discount field
- [ ] 4.1.7 Payment status tracking
- [ ] 4.1.8 Partial payment recording
- [ ] 4.1.9 PDF generation (react-pdf)
- [ ] 4.1.10 PDF templates (Elegant, Minimal, Bold)
- [ ] 4.1.11 PDF preview

### 4.2 Payment Module
- [ ] 4.2.1 Record payment
- [ ] 4.2.2 Payment list page
- [ ] 4.2.3 Link payment to invoice + booking
- [ ] 4.2.4 Payment method tracking

### 4.3 Expense Module
- [ ] 4.3.1 Expense list page
- [ ] 4.3.2 Add/edit expense form
- [ ] 4.3.3 Category filter
- [ ] 4.3.4 Expense summary

### 4.4 Product Catalog (Retail)
- [ ] 4.4.1 Product list page
- [ ] 4.4.2 Add/edit product form
- [ ] 4.4.3 Stock management
- [ ] 4.4.4 Low stock alert
- [ ] 4.4.5 Margin tracking (cost vs price)

---

## Phase 5: Public Pages (Week 7)

### 5.1 Public Booking Page
- [ ] 5.1.1 /book/:slug route
- [ ] 5.1.2 Service selection
- [ ] 5.1.3 Date picker (available dates only)
- [ ] 5.1.4 Time picker (available slots)
- [ ] 5.1.5 Client info form
- [ ] 5.1.6 Home service toggle + address
- [ ] 5.1.7 Travel fee auto-calculate
- [ ] 5.1.8 Booking confirmation
- [ ] 5.1.9 Success page

### 5.2 Public Portfolio Page
- [ ] 5.2.1 /portfolio/:slug route
- [ ] 5.2.2 Gallery grid
- [ ] 5.2.3 Category filter
- [ ] 5.2.4 Bio section
- [ ] 5.2.5 Contact buttons (WA, IG, TikTok)
- [ ] 5.2.6 Service list with prices
- [ ] 5.2.7 SEO meta tags

### 5.3 Pricelist Page
- [ ] 5.3.1 Public pricelist view
- [ ] 5.3.2 Category grouped
- [ ] 5.3.3 Shareable link

---

## Phase 6: Business Features (Week 8-9)

### 6.1 Subscription
- [ ] 6.1.1 Subscription status page
- [ ] 6.1.2 Plan comparison table
- [ ] 6.1.3 Checkout flow (Midtrans)
- [ ] 6.1.4 Payment callback handler
- [ ] 6.1.5 Feature gating middleware
- [ ] 6.1.6 Trial countdown display

### 6.2 Staff Management
- [ ] 6.2.1 Staff list page
- [ ] 6.2.2 Add staff form
- [ ] 6.2.3 Permission config
- [ ] 6.2.4 Staff performance stats

### 6.3 Analytics
- [ ] 6.3.1 Revenue chart (monthly)
- [ ] 6.3.2 Booking count by status
- [ ] 6.3.3 Top services
- [ ] 6.3.4 Home service vs studio ratio
- [ ] 6.3.5 Client retention
- [ ] 6.3.6 Profit/loss summary

### 6.4 Notifications
- [ ] 6.4.1 In-app notification list
- [ ] 6.4.2 Mark read/unread
- [ ] 6.4.3 WhatsApp integration (Fonnte)
- [ ] 6.4.4 Email notifications (Resend)
- [ ] 6.4.5 Booking reminders (H-1, 2 jam sebelum)

### 6.5 Settings & Profile
- [ ] 6.5.1 Business info settings
- [ ] 6.5.2 Payment account settings
- [ ] 6.5.3 Home service config
- [ ] 6.5.4 Invoice template config
- [ ] 6.5.5 Notification preferences
- [ ] 6.5.6 Slug management

### 6.6 Help & Support
- [ ] 6.6.1 Help ticket system
- [ ] 6.6.2 FAQ page
- [ ] 6.6.3 Activity log

---

## Phase 7: Polish & Deploy (Week 10)

### 7.1 PWA
- [ ] 7.1.1 Service worker setup
- [ ] 7.1.2 Offline mode
- [ ] 7.1.3 Install prompt
- [ ] 7.1.4 App manifest

### 7.2 Testing
- [ ] 7.2.1 API endpoint tests
- [ ] 7.2.2 Booking flow E2E test
- [ ] 7.2.3 Payment flow test
- [ ] 7.2.4 Responsive design audit

### 7.3 Deployment
- [ ] 7.3.1 Deploy backend to Railway
- [ ] 7.3.2 Deploy frontend to Vercel
- [ ] 7.3.3 Domain setup (beautypro.id)
- [ ] 7.3.4 SSL certificate
- [ ] 7.3.5 Environment variables
- [ ] 7.3.6 Database migration on prod

### 7.4 Documentation
- [ ] 7.4.1 API documentation
- [ ] 7.4.2 User guide
- [ ] 7.4.3 Admin guide

---

## Quick Stats
- **Total Tasks:** ~150
- **Estimated Duration:** 10 weeks (solo dev) / 5-6 weeks (2 dev)
- **Priority:** Booking → Home Service → Finance → Public → Business
