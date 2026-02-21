# Femlura — Luxury Jewelry E-Commerce Platform

A full-featured luxury jewelry e-commerce platform built with **Next.js 16**, **TypeScript**, **MySQL**, and **Prisma**. Supports multi-language (English & Arabic with RTL), an admin dashboard, loyalty points, gift cards, flash sales, and more.

---

## Tech Stack

| Layer              | Technology                     |
| ------------------ | ------------------------------ |
| Framework          | Next.js 16 (App Router)        |
| Language           | TypeScript 5                   |
| UI                 | Tailwind CSS 4, Radix UI, shadcn/ui |
| Animation          | Framer Motion                  |
| Database           | MySQL (local)                  |
| ORM                | Prisma 6                       |
| Authentication     | NextAuth.js v5 (credentials/JWT) |
| State Management   | Zustand                        |
| Forms & Validation | React Hook Form + Zod          |
| Email              | Resend                         |
| PDF Generation     | jsPDF + jspdf-autotable        |
| Internationalization | next-intl (en, ar)           |
| Icons              | Lucide React                   |
| Deployment         | Vercel                         |

---

## Prerequisites

- **Node.js** 18+
- **MySQL** running locally on `localhost:3306`
- **npm** (or yarn/pnpm)

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd femlura
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
# Database
DATABASE_URL="mysql://root:password@localhost:3306/femlura"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with: openssl rand -base64 32"

# Site URL
NEXT_PUBLIC_SITE_URL="http://localhost:3000"

# Optional — can also be configured from the admin panel
PAYMOB_API_KEY=""
PAYMOB_INTEGRATION_ID=""
PAYMOB_IFRAME_ID=""
PAYMOB_HMAC_SECRET=""
WHATSAPP_NUMBER="+20xxxxxxxxxx"
GOOGLE_SITE_VERIFICATION=""
```

### 4. Set up the database

```bash
# Create the MySQL database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS femlura;"

# Push the Prisma schema to MySQL
npm run db:push

# Generate the Prisma client
npm run db:generate

# (Optional) Seed initial data
npm run db:seed
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Script             | Description                          |
| ------------------ | ------------------------------------ |
| `npm run dev`      | Start development server (hot reload) |
| `npm run build`    | Build for production                 |
| `npm start`        | Run production server                |
| `npm run lint`     | Run ESLint                           |
| `npm run db:push`  | Sync Prisma schema → MySQL           |
| `npm run db:generate` | Generate Prisma client            |
| `npm run db:seed`  | Seed database with initial data      |
| `npm run db:studio` | Open Prisma Studio (DB GUI)         |

---

## Database (MySQL + Prisma)

The schema is defined in `prisma/schema.prisma` and uses **MySQL** as the provider.

### Core Tables

| Table                  | Description                                    |
| ---------------------- | ---------------------------------------------- |
| `User`                 | Customers & admins (roles: CUSTOMER, ADMIN)     |
| `Product`              | Products with images, pricing, stock, SEO       |
| `ProductImage`         | Product images with ordering                    |
| `Category`             | Product categories                              |
| `Collection`           | Curated product groupings                       |
| `CollectionProduct`    | Many-to-many junction for collections           |
| `Order`                | Customer orders with status & payment info      |
| `OrderItem`            | Individual line items in an order               |
| `CartItem`             | Persistent shopping cart (synced to DB)          |
| `WishlistItem`         | Saved-for-later items                           |
| `Address`              | Customer delivery addresses                     |
| `Review`               | Product reviews with 1–5 star ratings           |

### Promotions & Rewards

| Table                  | Description                                    |
| ---------------------- | ---------------------------------------------- |
| `Coupon`               | Discount codes (percentage, fixed, free shipping) |
| `CouponUsage`          | Tracks coupon redemptions per order             |
| `CouponProduct/Category/Collection` | Coupon targeting rules          |
| `FlashSale`            | Time-limited sale events                        |
| `FlashSaleProduct`     | Products in a flash sale                        |
| `UserPoints`           | Loyalty points balance per user                 |
| `PointsTransaction`    | Points earn/redeem history                      |
| `GiftCard`             | Digital gift cards with balance                 |
| `GiftCardTransaction`  | Gift card usage history                         |

### Content & Engagement

| Table                  | Description                                    |
| ---------------------- | ---------------------------------------------- |
| `BlogPost`             | Blog articles (draft/published/scheduled)       |
| `BlogCategory`         | Blog post categories                            |
| `InstagramImage`       | Instagram feed images for homepage              |
| `NewsletterSubscriber` | Email newsletter subscribers                    |
| `ContactMessage`       | Contact form submissions                        |
| `AbandonedCart`        | Abandoned cart recovery tracking                |

### Analytics & Notifications

| Table                   | Description                                   |
| ----------------------- | --------------------------------------------- |
| `ProductView`           | Product page view tracking                    |
| `ProductClick`          | User action tracking (add to cart, buy, etc.) |
| `NotificationPreference`| User notification settings                    |
| `NotificationLog`       | Sent notification log                         |
| `PriceHistory`          | Price changes for wishlist alerts              |
| `SocialProofEvent`      | Real purchase events for social proof popups   |
| `SpinWheelEntry`        | Spin-to-win participation                     |
| `ProductVisitorSession` | Live visitor count per product                |

### Settings

| Table       | Description                                         |
| ----------- | --------------------------------------------------- |
| `Settings`  | Global site config (shipping, payments, features)    |
| `PageSeo`   | SEO metadata for static pages                        |

---

## Project Structure

```
femlura/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Database seed script
├── public/                    # Static assets & images
├── src/
│   ├── app/
│   │   ├── [locale]/          # i18n routes (en, ar)
│   │   │   ├── (main)/        # Customer-facing pages
│   │   │   │   ├── page.tsx           # Home
│   │   │   │   ├── shop/              # Product listing
│   │   │   │   ├── product/[slug]/    # Product detail
│   │   │   │   ├── collections/       # Collections
│   │   │   │   ├── cart/              # Shopping cart
│   │   │   │   ├── checkout/          # Checkout
│   │   │   │   ├── wishlist/          # Wishlist
│   │   │   │   ├── account/           # Account (orders, addresses, loyalty, gift cards)
│   │   │   │   ├── blog/              # Blog
│   │   │   │   ├── track-order/       # Order tracking
│   │   │   │   ├── search/            # Search results
│   │   │   │   ├── login/             # Login
│   │   │   │   ├── register/          # Registration
│   │   │   │   ├── recover/           # Password recovery
│   │   │   │   ├── about/             # About page
│   │   │   │   └── contact/           # Contact page
│   │   ├── (admin)/admin/     # Admin dashboard
│   │   │   ├── products/              # Product CRUD
│   │   │   ├── categories/            # Category management
│   │   │   ├── collections/           # Collection management
│   │   │   ├── orders/                # Order management
│   │   │   ├── customers/             # Customer management
│   │   │   ├── flash-sales/           # Flash sales
│   │   │   ├── coupons/               # Coupon management
│   │   │   ├── gift-cards/            # Gift card management
│   │   │   ├── loyalty/               # Loyalty points
│   │   │   ├── reviews/               # Review moderation
│   │   │   ├── blog/                  # Blog management
│   │   │   ├── abandoned-carts/       # Cart recovery
│   │   │   ├── analytics/             # Analytics dashboard
│   │   │   ├── newsletter/            # Newsletter subscribers
│   │   │   ├── messages/              # Contact messages
│   │   │   ├── notifications/         # Notifications
│   │   │   ├── instagram/             # Instagram feed
│   │   │   ├── seo/                   # SEO settings
│   │   │   └── settings/              # Site settings
│   │   └── api/               # API routes
│   ├── components/            # React components
│   │   ├── ui/                # shadcn/ui components
│   │   ├── layout/            # Header, footer, navbar
│   │   ├── home/              # Home page sections
│   │   ├── shop/              # Shop components
│   │   ├── product/           # Product detail components
│   │   ├── cart/              # Cart components
│   │   ├── checkout/          # Checkout components
│   │   ├── account/           # Account components
│   │   ├── auth/              # Auth components
│   │   ├── admin/             # Admin components
│   │   ├── reviews/           # Review components
│   │   ├── engagement/        # Engagement popups & widgets
│   │   ├── analytics/         # Analytics components
│   │   ├── seo/               # JSON-LD structured data
│   │   └── shared/            # Shared/reusable components
│   ├── lib/                   # Utilities
│   │   ├── auth.ts            # NextAuth configuration
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── email.ts           # Resend email utilities
│   │   └── utils.ts           # General helpers
│   ├── hooks/                 # Custom React hooks
│   ├── store/                 # Zustand stores (cart, wishlist, UI, recently viewed)
│   ├── i18n/                  # Internationalization config & translations
│   │   └── messages/          # en.json, ar.json
│   ├── types/                 # TypeScript type definitions
│   └── providers/             # Context providers (analytics, engagement, settings)
├── .env.example               # Environment template
├── next.config.ts             # Next.js configuration
├── tailwind.config.ts         # Tailwind CSS configuration
├── tsconfig.json              # TypeScript configuration
├── vercel.json                # Vercel cron jobs
└── package.json
```

---

## Features

### Storefront
- Product catalog with search, filtering, and sorting
- Product detail pages with image gallery and reviews
- Categories and curated collections
- Shopping cart with database sync across sessions
- Wishlist with price-drop alerts
- Multi-step checkout (WhatsApp, PayMob, Cash on Delivery)
- Order tracking and invoice PDF download
- Customer accounts (orders, addresses, loyalty, gift cards)
- Blog with categories
- Contact form
- Newsletter subscription
- Multi-language support (English & Arabic with RTL)
- Responsive design (mobile-first)
- SEO optimized with JSON-LD structured data

### Engagement
- Exit-intent popup with discount offer
- Spin-to-win wheel
- Social proof notifications (recent purchases)
- Live visitor counter per product
- Low stock countdown alerts
- Product recommendations
- Recently viewed products
- Abandoned cart recovery emails

### Admin Dashboard
- Product, category, and collection management
- Order management with status updates
- Customer management
- Coupon system (percentage, fixed, free shipping — scoped to orders/products/categories/collections)
- Flash sales management
- Loyalty points configuration and management
- Gift card creation and tracking
- Blog post editor with scheduling
- Review moderation
- Newsletter subscriber list
- Contact message inbox
- Analytics dashboard (views, clicks, revenue)
- Instagram feed management
- SEO settings per page
- Site-wide settings (shipping, payments, currency, social links, feature toggles, analytics pixels)

### Authentication
- Email/password authentication via NextAuth.js v5
- JWT session strategy
- Role-based access (CUSTOMER, ADMIN)
- Password hashing with bcryptjs

---

## Internationalization

The app supports **English** and **Arabic** with full RTL layout.

- Routes: `/en/*` and `/ar/*`
- Translation files: `src/i18n/messages/en.json` and `ar.json`
- Uses `next-intl` for server and client translations

---

## Deployment

### Vercel (recommended)

1. Push your code to GitHub
2. Import the project on [Vercel](https://vercel.com)
3. Set environment variables (`DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_SITE_URL`)
4. Deploy

Cron jobs are configured in `vercel.json`:
- Price history tracking — every 6 hours
- Wishlist reminders — daily at 9 AM

---

## License

Private — All rights reserved.
