# WayLanka — Explore Sri Lanka

> **Explore Sri Lanka · One Island. Endless Stories.**

**WayLanka** is a modern, dark-luxury Sri Lankan travel and tourism web platform covering all **9 Provinces**, **25 Districts**, and **106+ real destinations** across Sri Lanka.

---

## Key Features

- **WayLanka Brand Identity:** Custom gold-trimmed crest logo, obsidian-and-champagne-gold luxury design system (`Playfair Display` + `Inter`), subtle film grain, scroll-progress bar, and parallax Hero.
- **Complete Sri Lanka Island Atlas (9 Provinces → 25 Districts → 106+ Places):**
  - Interactive province & district drill-down with animated transitions, instant search, district-to-district navigation, and direct **Google Maps** links on every place.
- **Persistent "My Sri Lanka Trip" Shortlist:**
  - Save destinations across any district (`localStorage` persisted), review in a slide-over drawer, copy the itinerary, send straight into the enquiry form, or dispatch via **WhatsApp**.
- **Live Multi-Language Switcher:** Supports `EN`, `SI` (සිංහල), `TA` (தமிழ்), `FR` (Français), and `DE` (Deutsch).
- **Real Enquiry & Newsletter Delivery Ready:** Built-in **Web3Forms** integration (via `.env`) + floating **WhatsApp Concierge** button.
- **Fully Responsive:** Tuned for ultra-wide desktop, laptop, tablet, and compact 360px–430px smartphones.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (optional, for live email & WhatsApp)
cp .env.example .env

# 3. Start development server
npm run dev

# 4. Build production bundle
npm run build
```

---

## Deployment (Vercel / Netlify / Cloudflare Pages)

Both `vercel.json` and `netlify.toml` are included for one-click deployment:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variables:** Copy the keys from `.env.example` (`VITE_WEB3FORMS_KEY`, `VITE_WHATSAPP_NUMBER`, `VITE_CONTACT_EMAIL`, etc.) into your hosting dashboard.

---

## PHP 8 + MySQL Backend Setup (XAMPP / Laragon / cPanel)

1. Import `backend/schema.sql` into MySQL (creates `waylanka_db` with `users`, `user_sessions`, `enquiries`, `packages`, and `custom_places`).
2. Update MySQL credentials in `backend/config.php` (or set `WAYLANKA_DB_*` environment variables).
3. Run `php backend/seed_admin.php` once to seed bcrypt-hashed demo accounts:
   - **Admin:** `admin@waylanka.lk` / `Admin@123`
   - **Traveller:** `traveller@waylanka.lk` / `Travel@123`
4. Set `VITE_API_BASE_URL=http://localhost/waylanka/backend/api` in `.env` and restart Vite.
