# PRD: BeautyPro — Platform Manajemen Eyelash & Nail Art

**Product Name:** BeautyPro (working title)
**Version:** 1.0 MVP
**Date:** 25 Juni 2026
**Author:** Hermes Agent (via Mas Jri)
**Status:** Draft → Approved

---

## 1. Executive Summary

BeautyPro adalah platform SaaS Indonesia untuk **Eyelash Extension** dan **Nail Art** profesional. Mirip Asisten MUA tapi disesuaikan spesifik untuk industri eyelash & nail art, dengan fitur unggulan **Home Service** yang memungkinkan teknisi datang ke lokasi klien.

### Perbedaan Kunci dengan Asisten MUA
| Aspek | Asisten MUA | BeautyPro |
|-------|-------------|-----------|
| Target User | Makeup Artist | Eyelash & Nail Art Technician |
| Home Service | ❌ | ✅ (fitur utama) |
| Layanan | Makeup, Hairdo | Eyelash Extension, Nail Art, Brow, Lash Lift |
| Durasi Layanan | Jam-an (event) | 30 menit - 3 jam per sesi |
| Booking Pattern | 1 event = 1 hari | Bisa multiple booking per hari |
| Attire/Wardrobe | ✅ (busana MUA) | ❌ (diganti Product Catalog) |
| Buffer Time | Hari (attire rental) | Jam (antar klien) |
| Walk-in | ❌ | ✅ (untuk nail bar) |

---

## 2. Target User & Persona

### Persona 1: Lash Artist Solo
- **Nama:** Sari (28 thn)
- **Lokasi:** Jakarta Selatan
- **Klien:** 8-12 per minggu
- **Pain Point:** Susah manage jadwal home service + studio, invoice manual via chat
- **Need:** Booking link, auto-invoice, reminder klien

### Persona 2: Nail Art Studio (2-3 staff)
- **Nama:** Nails by Rina
- **Lokasi:** Bandung
- **Staff:** 2 nail artist + 1 receptionist
- **Pain Point:** Double booking, stok cat kuku habis tanpa alert
- **Need:** Multi-staff calendar, inventory tracking, analytics

### Persona 3: Home Service Specialist
- **Nama:** Dwi (32 thn)
- **Area:** Surabaya + Sidoarjo (radius 15km)
- **Pain Point:** Biaya transport tidak ter-cover, klien sering cancel mendadak
- **Need:** Travel fee calculator, deposit system, cancellation policy

---

## 3. Tech Stack

### Frontend
- **Framework:** Next.js 14+ (React) — SSR untuk SEO portfolio
- **Styling:** Tailwind CSS
- **State:** Zustand + React Query (server state)
- **Local DB:** Dexie.js (IndexedDB) — offline-first sync
- **PWA:** next-pwa
- **PDF:** @react-pdf/renderer (invoice generator)
- **Maps:** Leaflet / Google Maps JS API (home service area)

### Backend
- **Runtime:** Node.js + Fastify
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** NextAuth.js (credentials + Google OAuth)
- **File Upload:** Cloudflare R2 / S3-compatible (foto portfolio, produk)
- **Payment:** Midtrans (QRIS, VA, E-Wallet, CC) — lebih populer dari LinkQu
- **WhatsApp:** Fonnte API (notifikasi)
- **Email:** Resend (OTP, notifikasi)
- **Maps/Geocoding:** OpenStreetMap Nominatim (free)

### Infrastructure
| Komponen | Detail |
|----------|--------|
| Frontend | Vercel (Next.js) |
| Backend API | Railway / VPS |
| Database | PostgreSQL (Railway / Supabase) |
| File Storage | Cloudflare R2 (10GB free) |
| CDN | Vercel Edge |
| Domain | beautypro.id |
| Monitoring | Uptime Kuma (self-hosted) |

---

## 4. Data Model (PostgreSQL + Prisma)

### 4.1 users
```
id              SERIAL PK
email           VARCHAR UNIQUE NOT NULL
password_hash   VARCHAR
name            VARCHAR NOT NULL
phone           VARCHAR
business_name   VARCHAR
role            VARCHAR DEFAULT 'owner' -- owner | staff
workspace_id    INT FK → users.id
permissions     JSONB DEFAULT '[]'
avatar_url      VARCHAR
referral_code   VARCHAR UNIQUE
created_at      TIMESTAMPTZ DEFAULT NOW()
updated_at      TIMESTAMPTZ
```

### 4.2 settings
```
user_id                 INT PK FK → users.id
business_name           VARCHAR
booking_slug            VARCHAR UNIQUE -- URL slug
portfolio_slug          VARCHAR UNIQUE
portfolio_description   TEXT
bio                     TEXT
years_experience        VARCHAR -- "5+"
clients_count           VARCHAR -- "500+"
rating                  VARCHAR -- "4.9"
instagram               VARCHAR
tiktok                  VARCHAR
whatsapp                VARCHAR -- admin WA number
logo_url                VARCHAR
address                 TEXT
latitude                DECIMAL
longitude               DECIMAL
service_radius_km       INT DEFAULT 10 -- home service radius
travel_fee_per_km       INT DEFAULT 3000 -- Rp per km
min_home_service_fee    INT DEFAULT 25000 -- minimum fee
accept_home_service     BOOLEAN DEFAULT true
accept_studio           BOOLEAN DEFAULT true
bank_name               VARCHAR
bank_account_number     VARCHAR
bank_account_name       VARCHAR
bank2_name              VARCHAR
bank2_account_number    VARCHAR
bank2_account_name      VARCHAR
ewallet_name            VARCHAR
ewallet_number          VARCHAR
default_pdf_template    VARCHAR DEFAULT 'Elegant'
invoice_rules           TEXT -- terms & conditions
buffer_minutes          INT DEFAULT 30 -- antar klien
cancellation_policy     TEXT
deposit_percentage      INT DEFAULT 30 -- % dari harga
```

### 4.3 services (Layanan)
```
id              VARCHAR PK -- UUID
user_id         INT FK → users.id
name            VARCHAR NOT NULL -- "Classic Lash Extension"
category        VARCHAR -- eyelash | nail_art | brow | lash_lift | pedicure
description     TEXT
price           DECIMAL NOT NULL -- IDR
duration_min    INT NOT NULL -- durasi dalam menit
is_home_service BOOLEAN DEFAULT true -- bisa dipanggil?
is_studio       BOOLEAN DEFAULT true -- bisa di studio?
max_daily       INT -- batas booking per hari (null = unlimited)
photo_url       VARCHAR
is_deleted      BOOLEAN DEFAULT false
updated_at      TIMESTAMPTZ
```

### 4.4 bookings (Jobs)
```
id                  VARCHAR PK -- UUID
user_id             INT FK → users.id (teknisi)
client_name         VARCHAR NOT NULL
client_phone        VARCHAR
client_address      TEXT -- alamat home service
client_latitude     DECIMAL
client_longitude    DECIMAL
date                DATE NOT NULL
time_start          TIME NOT NULL
time_end            TIME -- auto-calculate dari duration
service_name        VARCHAR
service_id          VARCHAR FK
price               DECIMAL
travel_fee          DECIMAL DEFAULT 0 -- biaya transport
total_price         DECIMAL -- price + travel_fee
type                VARCHAR DEFAULT 'studio' -- studio | home_service
status              VARCHAR DEFAULT 'pending' -- pending | confirmed | in_progress | done | cancelled | no_show
notes               TEXT
staff_id            INT FK → users.id
deposit_amount      DECIMAL DEFAULT 0
deposit_paid        BOOLEAN DEFAULT false
cancellation_reason TEXT
is_deleted          BOOLEAN DEFAULT false
created_at          TIMESTAMPTZ DEFAULT NOW()
updated_at          TIMESTAMPTZ
```

### 4.5 clients (Klien)
```
id              VARCHAR PK
user_id         INT FK → users.id (teknisi)
name            VARCHAR
phone           VARCHAR
email           VARCHAR
address         TEXT
latitude        DECIMAL
longitude       DECIMAL
notes           TEXT -- preferensi, alergi, dll
total_visits    INT DEFAULT 0
total_spent     DECIMAL DEFAULT 0
last_visit      DATE
created_at      TIMESTAMPTZ
```

### 4.6 invoices
```
id              VARCHAR PK
user_id         INT FK
booking_id      VARCHAR FK → bookings.id
client_name     VARCHAR
client_phone    VARCHAR
client_address  TEXT
items           JSONB -- [{name, price, qty, duration}]
subtotal        DECIMAL
travel_fee      DECIMAL DEFAULT 0
discount        DECIMAL DEFAULT 0
total           DECIMAL
status          VARCHAR DEFAULT 'unpaid' -- unpaid | partial | paid
pdf_template    VARCHAR
payment_method  VARCHAR
payment_date    DATE
notes           TEXT
created_at      TIMESTAMPTZ
```

### 4.7 payments
```
id              VARCHAR PK
user_id         INT FK
invoice_id      VARCHAR FK → invoices.id
booking_id      VARCHAR FK → bookings.id
amount          DECIMAL
method          VARCHAR -- cash | transfer | qris | ewallet
reference       VARCHAR -- bukti transfer
date            DATE
notes           TEXT
created_at      TIMESTAMPTZ
```

### 4.8 products (Produk/Retail)
```
id              VARCHAR PK
user_id         INT FK
name            VARCHAR -- "Lash Serum Premium"
category        VARCHAR -- serum | tools | nail_polish | accessories
price           DECIMAL -- harga jual
cost            DECIMAL -- harga modal
stock           INT
min_stock       INT -- alert threshold
photo_url       VARCHAR
is_deleted      BOOLEAN DEFAULT false
updated_at      TIMESTAMPTZ
```

### 4.9 expenses (Pengeluaran)
```
id              VARCHAR PK
user_id         INT FK
name            VARCHAR
amount          DECIMAL
category        VARCHAR -- materials | transport | rent | tools | marketing | other
date            DATE
notes           TEXT
receipt_url     VARCHAR -- foto nota
created_at      TIMESTAMPTZ
```

### 4.10 portfolio
```
user_id         INT PK FK → users.id
slug            VARCHAR UNIQUE
description     TEXT
profile_photo   VARCHAR
cover_photo     VARCHAR
custom_config   JSONB -- theme config
updated_at      TIMESTAMPTZ
```

### 4.11 portfolio_items
```
id              VARCHAR PK
user_id         INT FK
title           VARCHAR -- "Classic Lash Set"
category        VARCHAR -- eyelash | nail_art | brow
photo_url       VARCHAR
description     TEXT
sort_order      INT
created_at      TIMESTAMPTZ
```

### 4.12 calendar_blocks
```
id              VARCHAR PK
user_id         INT FK
date            DATE
time_start      TIME -- null = full day
time_end        TIME
reason          VARCHAR
created_at      TIMESTAMPTZ
```

### 4.13 subscriptions
```
user_id             INT PK FK → users.id
plan                VARCHAR DEFAULT 'free' -- free | pro
is_trial_active     BOOLEAN DEFAULT true
trial_expires_at    TIMESTAMPTZ
expires_at          TIMESTAMPTZ
payment_provider    VARCHAR DEFAULT 'midtrans'
cancel_at_period_end BOOLEAN DEFAULT false
created_at          TIMESTAMPTZ
```

### 4.14 notifications
```
id              SERIAL PK
user_id         INT FK
type            VARCHAR -- booking | payment | reminder | system
title           VARCHAR
message         TEXT
is_read         BOOLEAN DEFAULT false
data            JSONB -- context data
created_at      TIMESTAMPTZ
```

### 4.15 help_tickets
```
id              SERIAL PK
user_id         INT FK
subject         VARCHAR
message         TEXT
status          VARCHAR DEFAULT 'open' -- open | replied | closed
admin_reply     TEXT
user_read       BOOLEAN DEFAULT false
created_at      TIMESTAMPTZ
```

### 4.16 activity_logs
```
id              VARCHAR PK
user_id         INT FK
action          VARCHAR
entity          VARCHAR -- booking | invoice | service | etc
entity_id       VARCHAR
details         TEXT
created_at      TIMESTAMPTZ
```

---

## 5. API Design

### 5.1 Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | No | Register owner |
| POST | /api/auth/login | No | Login → JWT |
| GET | /api/auth/me | Yes | Current user |
| POST | /api/auth/register-staff | Yes (Owner) | Add staff |
| POST | /api/auth/refresh | No | Refresh token |

### 5.2 Sync (Local-First)
| Method | Endpoint | Body Key | Description |
|--------|----------|----------|-------------|
| GET/POST | /api/sync/services | services[] | CRUD sync |
| GET/POST | /api/sync/bookings | bookings[] | Booking sync |
| GET/POST | /api/sync/clients | clients[] | Client sync |
| GET/POST | /api/sync/invoices | invoices[] | Invoice sync |
| GET/POST | /api/sync/payments | payments[] | Payment sync |
| GET/POST | /api/sync/products | products[] | Product sync |
| GET/POST | /api/sync/expenses | expenses[] | Expense sync |
| GET/POST | /api/sync/calendar_blocks | blocks[] | Calendar sync |
| GET | /api/sync/check | — | Check changes |

### 5.3 Business Logic
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/bookings/today | Yes | Hari ini's bookings |
| GET | /api/bookings/calendar?month= | Yes | Calendar view |
| POST | /api/bookings/:id/confirm | Yes | Confirm booking |
| POST | /api/bookings/:id/complete | Yes | Mark done |
| POST | /api/bookings/:id/cancel | Yes | Cancel + reason |
| GET | /api/dashboard/stats | Yes | Revenue, booking count |
| GET | /api/dashboard/analytics | Yes | Charts data |
| POST | /api/invoices/:id/generate-pdf | Yes | Generate PDF |
| GET | /api/home-service/calculate-fee | Yes | Hitung travel fee |
| POST | /api/home-service/check-area | Yes | Cek apakah dalam radius |

### 5.4 Public (No Auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/public/book/:slug | Halaman booking publik |
| GET | /api/public/portfolio/:slug | Portofolio publik |
| GET | /api/public/calendar/:slug | Ketersediaan jadwal |
| GET | /api/public/services/:slug | Daftar layanan + harga |
| POST | /api/public/book/:slug | Submit booking dari klien |
| GET | /api/public/image/:id | Proxy gambar |

### 5.5 Subscription & Payment
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/subscription/status | Yes | Plan & trial |
| POST | /api/subscription/checkout | Yes | Create payment |
| GET | /api/payment/status/:orderId | Yes | Check payment |

---

## 6. Features — Detailed Breakdown

### 6.1 Booking System (CORE)
- [ ] Create booking (manual by teknisi)
- [ ] Public booking page (/book/{slug})
  - Klien pilih layanan → pilih tanggal → pilih jam → isi data → submit
  - Auto-check ketersediaan (termasuk buffer time)
  - Auto-hitung home service fee berdasarkan alamat
- [ ] Booking type: Studio / Home Service
- [ ] Status workflow: Pending → Confirmed → In Progress → Done / Cancelled / No Show
- [ ] Auto-calculate time_end dari duration_min service
- [ ] Buffer time antar klien (default 30 menit)
- [ ] Deposit system (opsional, % dari harga)
- [ ] Cancellation policy + reason
- [ ] Walk-in booking (tanpa预约, langsung datang)
- [ ] Multi-booking per hari (beda dengan MUA yang 1 event/hari)
- [ ] Booking inbox (dari public link)

### 6.2 Home Service (NEW — Tidak ada di Asisten MUA)
- [ ] Service radius configuration (default 10km)
- [ ] Travel fee calculator (Rp/km × distance)
- [ ] Minimum home service fee
- [ ] Google Maps / OSM integration untuk hitung jarak
- [ ] Client address auto-complete
- [ ] Area coverage check (dalam radius atau tidak)
- [ ] Travel fee terpisah di invoice
- [ ] Route preview untuk teknisi
- [ ] Home service surcharge di booking form publik
- [ ] Multi-area support (teknisi bisa set beberapa area)

### 6.3 Client Management (NEW — Tidak ada di Asisten MUA)
- [ ] Auto-create client dari booking
- [ ] Client database (nama, phone, address, notes)
- [ ] Client history (riwayat kunjungan + total spent)
- [ ] Client notes (alergi lash glue type, preferensi warna nail, dll)
- [ ] Repeat client detection
- [ ] Client search & filter
- [ ] Export client list

### 6.4 Invoice & Finance
- [ ] Auto-generate invoice dari booking
- [ ] Item list dengan qty
- [ ] Travel fee sebagai line item terpisah
- [ ] Discount field
- [ ] Multiple PDF template
- [ ] PDF preview sebelum kirim
- [ ] Bank + e-wallet payment info
- [ ] Payment tracking (unpaid → partial → paid)
- [ ] Partial payment recording
- [ ] Expense tracking per kategori
- [ ] Profit/loss analytics (revenue - expenses)
- [ ] Revenue per service category
- [ ] Revenue per staff

### 6.5 Service & Pricelist
- [ ] CRUD layanan dengan kategori:
  - Eyelash: Classic, Volume, Hybrid, Mega Volume, Lash Lift, Lash Removal
  - Nail Art: Gel Polish, Nail Extension, Chrome, Ombre, Nail Art Design
  - Brow: Brow Lamination, Brow Tinting, Brow Shaping
  - Other: Pedicure, Manicure
- [ ] Set durasi per layanan (menit)
- [ ] Flag: home service / studio / both
- [ ] Max booking per hari per service
- [ ] Pricelist generator (shareable link)
- [ ] Kategori management

### 6.6 Product Catalog (Pengganti Wardrobe/Attire)
- [ ] CRUD produk retail (serum, tools, nail polish)
- [ ] Harga jual + harga modal (margin tracking)
- [ ] Stok management
- [ ] Minimum stock alert
- [ ] Kategori produk
- [ ] Foto produk
- [ ] (Opsional) Jual produk via booking page

### 6.7 Portfolio & Public Profile
- [ ] Upload foto portfolio per kategori
- [ ] Before/after photo pairs
- [ ] Bio, experience, rating
- [ ] Instagram & TikTok link
- [ ] Public URL: /{portfolio_slug}
- [ ] Custom theme
- [ ] SEO meta tags (Next.js SSR)

### 6.8 Calendar & Scheduling
- [ ] Calendar view (day/week/month)
- [ ] Color coding by status
- [ ] Block dates/times (libur, cuti)
- [ ] Buffer time visualization
- [ ] Share calendar link
- [ ] Staff calendar view (multi-staff)

### 6.9 Staff Management
- [ ] Owner create staff account
- [ ] Permission system per staff
- [ ] Assign staff ke booking
- [ ] Staff performance tracking (revenue, booking count)
- [ ] Max 3 staff (Pro plan)

### 6.10 Notifications
- [ ] In-app notifications
- [ ] WhatsApp notification (booking confirmation, reminder)
- [ ] Email notification (OTP, invoice)
- [ ] Reminder H-1 sebelum appointment
- [ ] Reminder 2 jam sebelum appointment
- [ ] New booking alert untuk teknisi

### 6.11 Analytics Dashboard
- [ ] Revenue per bulan/tahun
- [ ] Booking count per status
- [ ] Top services by revenue
- [ ] Client retention rate
- [ ] Home service vs studio ratio
- [ ] Average booking value
- [ ] Expense breakdown
- [ ] Profit/loss chart

### 6.12 Subscription & Monetization
- [ ] Free plan (limited)
- [ ] Pro plan (Rp 29.900/bulan — lebih murah dari MUA Rp 25k karena market lebih kecil)
- [ ] 14-day trial otomatis
- [ ] Midtrans payment (QRIS, VA, E-Wallet)
- [ ] Auto-renewal
- [ ] Referral code system

### 6.13 Help & Support
- [ ] In-app help ticket
- [ ] FAQ page
- [ ] Activity log

---

## 7. Subscription Plans

| Feature | Free | Pro (Rp 29.900/bln) |
|---------|------|---------------------|
| Max Bookings/bulan | 20 | Unlimited |
| Max Staff | 0 (solo) | 3 |
| Home Service | ✅ | ✅ |
| Travel Fee Calculator | ❌ | ✅ |
| Client Database | 50 clients | Unlimited |
| Portfolio | 5 foto | Unlimited |
| PDF Templates | 1 | All |
| Analytics | ❌ | ✅ |
| WhatsApp Notification | ❌ | ✅ |
| Product Catalog | ❌ | ✅ |
| Share Calendar | ❌ | ✅ |
| Custom Branding | ❌ | ✅ |
| Priority Support | ❌ | ✅ |
| Trial | 14 hari Pro gratis | — |

---

## 8. Frontend Routes

| Route | Screen | Description |
|-------|--------|-------------|
| / | Dashboard | Stats + today's bookings |
| /login | Login | Form login |
| /register | Register | Form registrasi |
| /bookings | Bookings | Daftar booking |
| /bookings/new | New Booking | Buat booking manual |
| /bookings/:id | Booking Detail | Detail + actions |
| /calendar | Calendar | Kalender view |
| /clients | Clients | Database klien |
| /clients/:id | Client Detail | History + notes |
| /services | Services | Kelola layanan |
| /invoices | Invoices | Daftar invoice |
| /invoices/:id | Invoice Detail | Detail + PDF |
| /products | Products | Katalog produk |
| /expenses | Expenses | Pengeluaran |
| /portfolio | Portfolio | Kelola portofolio |
| /settings | Settings | Pengaturan bisnis |
| /staff | Staff | Kelola staff |
| /analytics | Analytics | Dashboard analytics |
| /subscription | Subscription | Langganan |
| /promo | Promo | Referral |
| /help | Help | Support tickets |
| /book/:slug | Public Booking | Halaman booking klien |
| /portfolio/:slug | Public Portfolio | Portofolio publik |

---

## 9. Security Considerations

- JWT auth dengan refresh token
- Rate limiting pada public endpoints
- Input validation (Zod)
- File upload size limit (5MB)
- CORS strict origin
- SQL injection prevention (Prisma ORM)
- XSS protection (React auto-escape)
- CSRF protection (SameSite cookies)
- Deposit payment verification
- Client data privacy (PII handling)

---

## 10. Cost Estimation

| Item | Cost |
|------|------|
| Vercel (Frontend) | Free tier |
| Railway (Backend + DB) | ~$5-10/bulan |
| Cloudflare R2 (Storage) | Free (10GB) |
| Domain (.id) | ~Rp 150rb/tahun |
| Midtrans | Fee per transaksi (1.5-2%) |
| Fonnte (WA API) | ~Rp 100rb/bulan |
| Resend (Email) | Free tier (3000/bulan) |
| **Total** | **~Rp 200-400rb/bulan** |

---

## 11. Success Metrics (MVP)

| Metric | Target (3 bulan) |
|--------|-------------------|
| Registered users | 100 |
| Active users (weekly) | 30 |
| Bookings created | 500 |
| Pro subscribers | 10 |
| NPS score | > 40 |
| Avg bookings per user | 15/bulan |

---

## 12. Timeline

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| Phase 1: Foundation | Week 1-2 | Auth, DB, API skeleton, project setup |
| Phase 2: Core Booking | Week 3-4 | Booking CRUD, calendar, services |
| Phase 3: Home Service | Week 5 | Travel fee, radius, maps integration |
| Phase 4: Finance | Week 6 | Invoice, payments, expenses |
| Phase 5: Public Pages | Week 7 | Booking page, portfolio, pricelist |
| Phase 6: Business | Week 8-9 | Subscription, analytics, notifications |
| Phase 7: Polish | Week 10 | PWA, testing, deployment, docs |

---

*PRD v1.0 — BeautyPro Eyelash & Nail Art Platform*
*Generated: 25 Juni 2026*
