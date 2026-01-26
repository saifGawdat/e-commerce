# Femlura - Luxury Jewelry E-Commerce Implementation Plan

## Project Overview
Building a luxury e-commerce website for "Femlura", a premium jewelry brand based in Egypt with an international feel.

---

## Tech Stack (Confirmed)

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS 4 + Framer Motion |
| Database | MySQL (Local) via Prisma ORM |
| Authentication | NextAuth.js v5 (Auth.js) |
| State Management | Zustand (for cart/wishlist) |
| Forms | React Hook Form + Zod |
| Payments | PayMob Integration |
| Image Optimization | Next.js Image + placeholder images |
| Deployment | Vercel-ready |

---

## Luxury UI/UX Design Philosophy

### Visual Principles
- **Generous White Space**: Let content breathe, minimum 80px+ section padding
- **Slow, Elegant Animations**: 600-800ms transitions, ease-out curves
- **Restrained Color Usage**: Black/White dominant, Gold as accent only
- **Large Typography**: Oversized headings (clamp 3rem-6rem)
- **Full-bleed Imagery**: Edge-to-edge hero images and galleries
- **Asymmetric Layouts**: Break grid occasionally for visual interest
- **Micro-interactions**: Subtle hover states, cursor changes, parallax

### Color Palette
```
Primary Black:    #000000 (text, backgrounds)
Pure White:       #FFFFFF (backgrounds, text)
Luxury Gold:      #D4AF37 (accents, CTAs, highlights)
Champagne:        #F7E7CE (subtle backgrounds)
Warm Gray:        #8A8A8A (secondary text)
Light Gray:       #F5F5F5 (section backgrounds)
```

### Typography System
```
Headings:     Playfair Display (serif) - elegant, editorial
Body:         DM Sans (sans-serif) - clean, modern, readable
Accent:       Cormorant Garamond (serif) - quotes, special text

Scale:
- Display:    clamp(3rem, 8vw, 7rem) - Hero headlines
- H1:         clamp(2.5rem, 5vw, 4rem)
- H2:         clamp(2rem, 4vw, 3rem)
- H3:         clamp(1.5rem, 3vw, 2rem)
- Body:       1rem (16px) / 1.125rem (18px)
- Small:      0.875rem (14px)
- Caption:    0.75rem (12px) - uppercase, letter-spacing: 0.2em
```

### Animation Guidelines
```
- Page transitions: 800ms ease-out (fade + subtle slide)
- Hover states: 400ms ease-out
- Scroll reveals: 600ms ease-out (staggered children 100ms delay)
- Image zooms: scale(1.05) on hover, 600ms
- Button hovers: background slide or border animation
- Loading: Elegant skeleton pulses, not spinners
```

### Luxury UI Patterns
1. **Split-screen layouts** (image left, content right)
2. **Overlapping elements** (text over images with backdrop)
3. **Sticky elements** that transform on scroll
4. **Reveal animations** on scroll (fade-up, mask reveals)
5. **Cursor followers** for interactive elements
6. **Parallax depth** on hero sections
7. **Smooth scroll** with Lenis or native CSS

---

## Phase 1: Foundation & Design System

### 1.1 Project Configuration
- [ ] Install required dependencies
- [ ] Configure Tailwind with Femlura design tokens
- [ ] Set up Google Fonts (Playfair Display, DM Sans, Cormorant Garamond)
- [ ] Configure smooth scrolling
- [ ] Set up environment variables structure
- [ ] Configure Prisma with MySQL

### 1.2 Design System Components

#### Core UI Components
- [ ] **Button** - Multiple variants:
  - Primary: Gold background, black text, hover animation
  - Secondary: Black background, white text
  - Outline: Border only, fill on hover
  - Ghost: Text only, underline animation
  - All with loading states and disabled styles

- [ ] **Input** - Elegant form fields:
  - Floating labels
  - Underline style (minimal)
  - Focus animations
  - Error states with subtle red

- [ ] **Select** - Custom dropdown with animations

- [ ] **Card** - Product cards with:
  - Image zoom on hover
  - Quick view overlay
  - Wishlist heart icon
  - Elegant price display

- [ ] **Modal/Dialog** - Centered with backdrop blur

- [ ] **Drawer** - Slide-in panels (cart, menu, filters)

- [ ] **Badge** - For "New", "Sale", "Sold Out"

- [ ] **Skeleton** - Elegant loading placeholders

- [ ] **Toast** - Minimal notifications

### 1.3 Layout Components

#### Header/Navigation
- [ ] Transparent on hero, white/black on scroll
- [ ] Logo (centered or left)
- [ ] Navigation links with hover underline animation
- [ ] Icons: Search, Wishlist (with count), Cart (with count)
- [ ] Language toggle (EN/AR)
- [ ] Hamburger menu for mobile (animated)
- [ ] Mega menu for categories (desktop)

#### Mobile Menu
- [ ] Full-screen overlay
- [ ] Staggered animation for links
- [ ] Social links at bottom
- [ ] Close button with animation

#### Footer
- [ ] Newsletter section (full-width)
- [ ] 4-column layout:
  - Brand story snippet
  - Quick links
  - Customer service
  - Contact info
- [ ] Social icons
- [ ] Payment methods icons
- [ ] Copyright with elegant separator

#### Announcement Bar
- [ ] Slim bar at top
- [ ] Auto-rotating messages
- [ ] Dismissible

---

## Phase 2: Database & API

### 2.1 Database Schema (Prisma + MySQL)

```prisma
// Settings for admin control
model Settings {
  id                    String   @id @default(cuid())
  siteName              String   @default("Femlura")
  tagline               String   @default("The Art of Elegance")
  whatsappEnabled       Boolean  @default(true)
  whatsappNumber        String?
  paymobEnabled         Boolean  @default(false)
  paymobApiKey          String?
  paymobIntegrationId   String?
  paymobIframeId        String?
  currency              String   @default("EGP")
  currencySymbol        String   @default("E£")
  shippingFee           Decimal  @default(0)
  freeShippingThreshold Decimal?
  instagramUrl          String?
  facebookUrl           String?
  tiktokUrl             String?
  contactEmail          String?
  contactPhone          String?
  address               String?
  updatedAt             DateTime @updatedAt
}

// Users (customers + admins)
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  password      String?
  name          String?
  phone         String?
  role          Role      @default(CUSTOMER)
  emailVerified DateTime?
  image         String?
  addresses     Address[]
  orders        Order[]
  wishlist      WishlistItem[]
  cart          CartItem[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

enum Role {
  CUSTOMER
  ADMIN
}

model Address {
  id          String  @id @default(cuid())
  userId      String
  user        User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  name        String
  phone       String
  street      String
  city        String
  governorate String
  postalCode  String?
  isDefault   Boolean @default(false)
}

// Products
model Product {
  id            String   @id @default(cuid())
  name          String
  nameAr        String?
  slug          String   @unique
  description   String   @db.Text
  descriptionAr String?  @db.Text
  price         Decimal  @db.Decimal(10, 2)
  comparePrice  Decimal? @db.Decimal(10, 2)
  sku           String?  @unique
  material      String?
  materialAr    String?
  weight        String?
  dimensions    String?
  inStock       Boolean  @default(true)
  stockQuantity Int      @default(0)
  featured      Boolean  @default(false)
  isNew         Boolean  @default(false)
  images        ProductImage[]
  category      Category @relation(fields: [categoryId], references: [id])
  categoryId    String
  collections   CollectionProduct[]
  cartItems     CartItem[]
  wishlistItems WishlistItem[]
  orderItems    OrderItem[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model ProductImage {
  id        String  @id @default(cuid())
  url       String
  alt       String?
  position  Int     @default(0)
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  productId String
}

model Category {
  id          String    @id @default(cuid())
  name        String
  nameAr      String?
  slug        String    @unique
  description String?   @db.Text
  image       String?
  products    Product[]
  createdAt   DateTime  @default(now())
}

model Collection {
  id          String   @id @default(cuid())
  name        String
  nameAr      String?
  slug        String   @unique
  description String?  @db.Text
  descriptionAr String? @db.Text
  image       String?
  featured    Boolean  @default(false)
  products    CollectionProduct[]
  createdAt   DateTime @default(now())
}

model CollectionProduct {
  id           String     @id @default(cuid())
  collection   Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  collectionId String
  product      Product    @relation(fields: [productId], references: [id], onDelete: Cascade)
  productId    String
  position     Int        @default(0)

  @@unique([collectionId, productId])
}

// Cart
model CartItem {
  id        String   @id @default(cuid())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId    String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  productId String
  quantity  Int      @default(1)
  size      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([userId, productId, size])
}

// Wishlist
model WishlistItem {
  id        String   @id @default(cuid())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId    String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  productId String
  createdAt DateTime @default(now())

  @@unique([userId, productId])
}

// Orders
model Order {
  id              String      @id @default(cuid())
  orderNumber     String      @unique
  user            User?       @relation(fields: [userId], references: [id])
  userId          String?
  guestEmail      String?
  guestPhone      String?
  items           OrderItem[]
  subtotal        Decimal     @db.Decimal(10, 2)
  shippingFee     Decimal     @db.Decimal(10, 2)
  total           Decimal     @db.Decimal(10, 2)
  status          OrderStatus @default(PENDING)
  paymentMethod   PaymentMethod
  paymentStatus   PaymentStatus @default(PENDING)
  paymobOrderId   String?
  shippingName    String
  shippingPhone   String
  shippingStreet  String
  shippingCity    String
  shippingGov     String
  notes           String?     @db.Text
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt
}

model OrderItem {
  id        String  @id @default(cuid())
  order     Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  orderId   String
  product   Product @relation(fields: [productId], references: [id])
  productId String
  name      String
  price     Decimal @db.Decimal(10, 2)
  quantity  Int
  size      String?
  image     String?
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PROCESSING
  SHIPPED
  DELIVERED
  CANCELLED
}

enum PaymentMethod {
  WHATSAPP
  PAYMOB
  CASH_ON_DELIVERY
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
  REFUNDED
}

// Newsletter
model NewsletterSubscriber {
  id        String   @id @default(cuid())
  email     String   @unique
  createdAt DateTime @default(now())
}

// Contact Messages
model ContactMessage {
  id        String   @id @default(cuid())
  name      String
  email     String
  phone     String?
  subject   String
  message   String   @db.Text
  read      Boolean  @default(false)
  createdAt DateTime @default(now())
}
```

### 2.2 API Routes

```
/api/
├── auth/
│   └── [...nextauth]/route.ts
├── products/
│   ├── route.ts (GET list, POST create)
│   └── [slug]/route.ts (GET, PUT, DELETE)
├── categories/
│   ├── route.ts
│   └── [slug]/route.ts
├── collections/
│   ├── route.ts
│   └── [slug]/route.ts
├── cart/
│   ├── route.ts (GET, POST)
│   └── [id]/route.ts (PUT, DELETE)
├── wishlist/
│   ├── route.ts (GET, POST)
│   └── [id]/route.ts (DELETE)
├── orders/
│   ├── route.ts (GET, POST)
│   └── [id]/route.ts (GET, PUT)
├── checkout/
│   ├── whatsapp/route.ts (generate WhatsApp link)
│   └── paymob/
│       ├── route.ts (create payment)
│       └── callback/route.ts (webhook)
├── settings/
│   └── route.ts (GET, PUT - admin only)
├── contact/
│   └── route.ts (POST)
├── newsletter/
│   └── route.ts (POST)
└── admin/
    ├── dashboard/route.ts (stats)
    └── messages/route.ts (contact messages)
```

### 2.3 Seed Data
- [ ] 10 sample jewelry products with Unsplash images
- [ ] 4 categories (Necklaces, Rings, Earrings, Bracelets)
- [ ] 3 curated collections (Eternal Gold, Midnight Diamonds, Pearl Essence)
- [ ] Default settings record
- [ ] Admin user account

---

## Phase 3: Core Pages (Luxury Design)

### 3.1 Home Page (`/`)

#### Hero Section
- [ ] Full-viewport height (100vh)
- [ ] Video background OR high-res image slider
- [ ] Overlay with gradient
- [ ] Large animated headline: "The Art of Elegance"
- [ ] Subtle tagline with fade-in
- [ ] Elegant CTA button with hover animation
- [ ] Scroll indicator (animated arrow)
- [ ] Mouse cursor effect (optional)

#### Featured Collections
- [ ] Section title with decorative line
- [ ] 3-column grid (asymmetric heights)
- [ ] Image with overlay text
- [ ] Hover: image zoom + text reveal
- [ ] "Explore Collection" link

#### Brand Story Teaser
- [ ] Split layout: large image + text
- [ ] Parallax image effect
- [ ] Elegant typography with large quote
- [ ] "Discover Our Story" link

#### Featured Products
- [ ] Horizontal scroll carousel
- [ ] Product cards with hover effects
- [ ] Navigation arrows (elegant design)
- [ ] "Shop All" link

#### Craftsmanship Section
- [ ] Full-width image background
- [ ] Overlay content with icons
- [ ] 3 value propositions
- [ ] Subtle animation on scroll

#### Instagram Feed
- [ ] 6-image grid
- [ ] Hover overlay with Instagram icon
- [ ] "Follow @Femlura" link

#### Newsletter Section
- [ ] Elegant background (champagne or black)
- [ ] Large headline
- [ ] Single email input with button
- [ ] Privacy note

### 3.2 Shop Page (`/shop`)
- [ ] Hero banner (smaller)
- [ ] Breadcrumbs
- [ ] Filter toggle (mobile)
- [ ] Sidebar filters (desktop):
  - Categories (checkbox)
  - Price range (slider)
  - Material (checkbox)
  - Availability (in stock only)
- [ ] Sort dropdown
- [ ] Product count
- [ ] Product grid (2 mobile, 3-4 desktop)
- [ ] Product cards with:
  - Aspect ratio 3:4
  - Second image on hover
  - Quick view button
  - Wishlist heart
  - Price (with compare price if sale)
  - "New" or "Sale" badges
- [ ] Load more / pagination

### 3.3 Product Detail Page (`/product/[slug]`)
- [ ] Breadcrumbs
- [ ] Image gallery:
  - Main image (large, zoomable)
  - Thumbnail strip
  - Lightbox on click
- [ ] Product info:
  - Category tag
  - Product name (large)
  - Price (prominent)
  - Description
  - Material info
  - Size selector (if applicable)
  - Quantity selector
  - Add to Cart button (full width, animated)
  - Add to Wishlist (icon)
  - Shipping info accordion
  - Size guide link
- [ ] Related products section

### 3.4 Collections Page (`/collections`)
- [ ] Hero with title
- [ ] Collections grid (3 items)
- [ ] Large images with overlay text
- [ ] Hover animations

### 3.5 Collection Detail (`/collections/[slug]`)
- [ ] Hero banner with collection image
- [ ] Collection description
- [ ] Product grid (same as shop)
- [ ] Filters specific to collection

### 3.6 About Page (`/about`)
- [ ] Hero with brand statement
- [ ] Brand story section (timeline or narrative)
- [ ] Craftsmanship showcase:
  - Process images
  - Quality highlights
- [ ] Values section (3-4 pillars)
- [ ] CTA to shop

### 3.7 Contact Page (`/contact`)
- [ ] Split layout: form + info
- [ ] Contact form:
  - Name, Email, Phone
  - Subject dropdown
  - Message textarea
  - Submit button
- [ ] Contact information:
  - WhatsApp (clickable)
  - Email
  - Phone
  - Address
  - Map (optional)
- [ ] Business hours
- [ ] Social links

---

## Phase 4: E-Commerce Features

### 4.1 Cart System
- [ ] Zustand store with persistence
- [ ] Cart drawer (slide from right):
  - Header with count
  - Item list with images
  - Quantity controls
  - Remove button
  - Subtotal
  - Shipping note
  - Checkout button
  - Continue shopping link
- [ ] Empty cart state
- [ ] Cart page (`/cart`) - Full page version

### 4.2 Wishlist System
- [ ] Zustand store with persistence
- [ ] Wishlist page (`/wishlist`):
  - Product grid
  - Move to cart button
  - Remove button
- [ ] Heart icon animation on add
- [ ] Empty wishlist state

### 4.3 Checkout Flow

#### Cart Review (`/cart`)
- [ ] Full item list with edit capability
- [ ] Subtotal, shipping, total
- [ ] Promo code input (future)
- [ ] Proceed to checkout button

#### Checkout Page (`/checkout`)
- [ ] Two-column layout:
  - Left: Forms
  - Right: Order summary (sticky)
- [ ] Customer info (email, phone)
- [ ] Shipping address form:
  - Name, Phone
  - Street, City
  - Governorate dropdown (Egypt)
  - Postal code (optional)
- [ ] Payment method selection:
  - WhatsApp Order (if enabled)
  - PayMob (if enabled)
  - Cash on Delivery
- [ ] Order notes textarea
- [ ] Place Order button

#### WhatsApp Checkout
- [ ] Generate pre-filled WhatsApp message:
  - Order items
  - Customer info
  - Shipping address
  - Total
- [ ] Open WhatsApp with message
- [ ] Save order as PENDING

#### PayMob Checkout
- [ ] Create PayMob payment
- [ ] Redirect to PayMob iframe
- [ ] Handle callback/webhook
- [ ] Update order status

#### Order Confirmation (`/order/[id]`)
- [ ] Success message
- [ ] Order details
- [ ] Order number
- [ ] Expected delivery info
- [ ] Continue shopping link

### 4.4 Search
- [ ] Search modal (Cmd/Ctrl + K):
  - Large input
  - Recent searches
  - Quick results (live)
  - Categories suggestions
- [ ] Search results page (`/search?q=`)
- [ ] Debounced API calls
- [ ] Highlighting matches

---

## Phase 5: Admin Dashboard

### 5.1 Admin Layout
- [ ] Sidebar navigation
- [ ] Header with user info
- [ ] Dark theme (professional)
- [ ] Mobile responsive

### 5.2 Dashboard (`/admin`)
- [ ] Stats cards:
  - Total orders (today/month)
  - Revenue (today/month)
  - Products count
  - Low stock alerts
- [ ] Recent orders table
- [ ] Quick actions

### 5.3 Products (`/admin/products`)
- [ ] Data table with:
  - Image thumbnail
  - Name
  - Category
  - Price
  - Stock status
  - Actions (edit, delete)
- [ ] Search and filters
- [ ] Add product button
- [ ] Product form (create/edit):
  - Name (EN/AR)
  - Slug (auto-generated)
  - Description (EN/AR)
  - Price, Compare price
  - SKU
  - Category select
  - Collections multi-select
  - Material, Weight, Dimensions
  - Stock quantity
  - Featured, New badges
  - Image upload (multiple)

### 5.4 Categories (`/admin/categories`)
- [ ] CRUD operations
- [ ] Image upload
- [ ] Drag-drop reorder

### 5.5 Collections (`/admin/collections`)
- [ ] CRUD operations
- [ ] Product assignment
- [ ] Image upload

### 5.6 Orders (`/admin/orders`)
- [ ] Orders table:
  - Order number
  - Customer
  - Items count
  - Total
  - Status badge
  - Payment status
  - Date
- [ ] Filters (status, payment, date range)
- [ ] Order detail view
- [ ] Update status dropdown
- [ ] Print invoice (optional)

### 5.7 Settings (`/admin/settings`)
- [ ] General tab:
  - Site name
  - Tagline
  - Currency
- [ ] Payment tab:
  - WhatsApp toggle + number
  - PayMob toggle + credentials
  - COD toggle
- [ ] Shipping tab:
  - Shipping fee
  - Free shipping threshold
- [ ] Social tab:
  - Instagram, Facebook, TikTok URLs
- [ ] Contact tab:
  - Email, Phone, Address

### 5.8 Messages (`/admin/messages`)
- [ ] Contact form submissions
- [ ] Mark as read
- [ ] Delete

---

## Phase 6: Polish & Production

### 6.1 Animations (Framer Motion)
- [ ] Page transitions (layout animations)
- [ ] Scroll-triggered animations:
  - Fade up
  - Stagger children
  - Parallax
- [ ] Hover micro-interactions
- [ ] Loading skeletons
- [ ] Toast notifications
- [ ] Modal/drawer animations

### 6.2 SEO & Performance
- [ ] Meta tags (title, description) per page
- [ ] Open Graph tags
- [ ] Twitter cards
- [ ] JSON-LD structured data:
  - Organization
  - Product
  - BreadcrumbList
- [ ] Sitemap.xml
- [ ] robots.txt
- [ ] Image optimization:
  - WebP format
  - Lazy loading
  - Blur placeholders
- [ ] Font optimization (display: swap)
- [ ] Bundle analysis

### 6.3 i18n (English/Arabic)
- [ ] next-intl or custom solution
- [ ] Language switcher
- [ ] RTL support for Arabic:
  - CSS logical properties
  - Tailwind RTL plugin
- [ ] Content translations:
  - UI strings
  - Product content (from DB)

### 6.4 Error Handling
- [ ] Custom 404 page (elegant)
- [ ] Custom 500 page
- [ ] Error boundaries
- [ ] Form validation messages
- [ ] API error handling

### 6.5 Accessibility
- [ ] Keyboard navigation
- [ ] Focus states
- [ ] ARIA labels
- [ ] Color contrast
- [ ] Screen reader testing

---

## File Structure

```
src/
├── app/
│   ├── (main)/                    # Public routes
│   │   ├── layout.tsx
│   │   ├── page.tsx               # Home
│   │   ├── shop/
│   │   │   ├── page.tsx
│   │   │   └── [category]/page.tsx
│   │   ├── product/[slug]/page.tsx
│   │   ├── collections/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── cart/page.tsx
│   │   ├── checkout/page.tsx
│   │   ├── order/[id]/page.tsx
│   │   ├── wishlist/page.tsx
│   │   └── search/page.tsx
│   ├── (auth)/                    # Auth routes
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── admin/                     # Admin routes
│   │   ├── layout.tsx
│   │   ├── page.tsx               # Dashboard
│   │   ├── login/page.tsx
│   │   ├── products/
│   │   │   ├── page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/edit/page.tsx
│   │   ├── categories/page.tsx
│   │   ├── collections/page.tsx
│   │   ├── orders/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── settings/page.tsx
│   │   └── messages/page.tsx
│   ├── api/                       # API routes
│   │   └── ...
│   ├── layout.tsx                 # Root layout
│   ├── globals.css
│   ├── not-found.tsx
│   └── error.tsx
├── components/
│   ├── ui/                        # Base UI components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   ├── textarea.tsx
│   │   ├── checkbox.tsx
│   │   ├── modal.tsx
│   │   ├── drawer.tsx
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   ├── skeleton.tsx
│   │   ├── toast.tsx
│   │   ├── dropdown.tsx
│   │   └── accordion.tsx
│   ├── layout/                    # Layout components
│   │   ├── header/
│   │   │   ├── header.tsx
│   │   │   ├── nav-links.tsx
│   │   │   ├── mobile-menu.tsx
│   │   │   ├── search-modal.tsx
│   │   │   └── cart-drawer.tsx
│   │   ├── footer.tsx
│   │   └── announcement-bar.tsx
│   ├── home/                      # Home page sections
│   │   ├── hero.tsx
│   │   ├── featured-collections.tsx
│   │   ├── brand-story.tsx
│   │   ├── featured-products.tsx
│   │   ├── craftsmanship.tsx
│   │   ├── instagram-feed.tsx
│   │   └── newsletter.tsx
│   ├── shop/                      # Shop components
│   │   ├── product-card.tsx
│   │   ├── product-grid.tsx
│   │   ├── filters.tsx
│   │   ├── sort-select.tsx
│   │   └── quick-view.tsx
│   ├── product/                   # Product detail
│   │   ├── image-gallery.tsx
│   │   ├── product-info.tsx
│   │   ├── size-guide.tsx
│   │   └── related-products.tsx
│   ├── cart/                      # Cart components
│   │   ├── cart-item.tsx
│   │   ├── cart-summary.tsx
│   │   └── empty-cart.tsx
│   ├── checkout/                  # Checkout components
│   │   ├── checkout-form.tsx
│   │   ├── order-summary.tsx
│   │   └── payment-methods.tsx
│   ├── admin/                     # Admin components
│   │   ├── sidebar.tsx
│   │   ├── header.tsx
│   │   ├── stats-card.tsx
│   │   ├── data-table.tsx
│   │   ├── product-form.tsx
│   │   └── ...
│   └── shared/                    # Shared components
│       ├── page-header.tsx
│       ├── breadcrumbs.tsx
│       ├── section-title.tsx
│       ├── loading.tsx
│       └── whatsapp-button.tsx
├── lib/
│   ├── prisma.ts                  # Prisma client
│   ├── auth.ts                    # NextAuth config
│   ├── utils.ts                   # Utility functions
│   ├── validations.ts             # Zod schemas
│   ├── paymob.ts                  # PayMob integration
│   └── whatsapp.ts                # WhatsApp helpers
├── hooks/
│   ├── use-cart.ts
│   ├── use-wishlist.ts
│   ├── use-search.ts
│   ├── use-scroll.ts
│   └── use-media-query.ts
├── store/
│   ├── cart-store.ts
│   ├── wishlist-store.ts
│   └── ui-store.ts
├── types/
│   └── index.ts
├── data/
│   └── seed.ts
└── styles/
    └── fonts.ts
```

---

## Dependencies

```bash
# Core
npm install framer-motion zustand @prisma/client next-auth@beta

# Forms & Validation
npm install react-hook-form @hookform/resolvers zod

# UI Utilities
npm install clsx tailwind-merge class-variance-authority
npm install lucide-react                    # Icons

# Database
npm install -D prisma

# Carousel
npm install embla-carousel-react

# Headless UI (for accessible components)
npm install @radix-ui/react-dialog
npm install @radix-ui/react-dropdown-menu
npm install @radix-ui/react-accordion
npm install @radix-ui/react-checkbox
npm install @radix-ui/react-select
npm install @radix-ui/react-slider

# Toast
npm install sonner

# Date formatting
npm install date-fns

# Optional: Smooth scroll
npm install @studio-freight/lenis
```

---

## Environment Variables

```env
# Database
DATABASE_URL="mysql://user:password@localhost:3306/femlura"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# PayMob
PAYMOB_API_KEY="your-paymob-api-key"
PAYMOB_INTEGRATION_ID="your-integration-id"
PAYMOB_IFRAME_ID="your-iframe-id"
PAYMOB_HMAC_SECRET="your-hmac-secret"

# WhatsApp
WHATSAPP_NUMBER="+20xxxxxxxxxx"

# Site URL
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

---

## Implementation Order

### Week 1: Foundation
1. Dependencies installation
2. Tailwind configuration with design tokens
3. Base UI components (Button, Input, Card, etc.)
4. Layout components (Header, Footer, Mobile Menu)
5. Home page hero section

### Week 2: Database & Core Pages
1. Prisma schema setup
2. Database seeding
3. API routes (products, categories)
4. Shop page with filters
5. Product detail page

### Week 3: E-Commerce Features
1. Cart system (Zustand + drawer)
2. Wishlist system
3. Checkout flow (form + summary)
4. WhatsApp integration
5. PayMob integration

### Week 4: Additional Pages
1. Collections pages
2. About page
3. Contact page
4. Search functionality
5. Authentication (customer + admin)

### Week 5: Admin Dashboard
1. Admin layout
2. Dashboard with stats
3. Products CRUD
4. Categories & Collections CRUD
5. Orders management
6. Settings page

### Week 6: Polish
1. Animations and transitions
2. SEO optimization
3. i18n (Arabic support)
4. Error pages
5. Testing and bug fixes
6. Performance optimization

---

## Notes

- **WhatsApp Integration**: Pre-filled messages with order details, opens WhatsApp Web/App
- **PayMob**: Egyptian payment gateway, supports cards and mobile wallets
- **Admin Settings**: All payment methods toggleable from admin panel
- **Luxury Feel**: Every interaction should feel premium - smooth, intentional, elegant
- **Mobile Priority**: 70%+ traffic expected from mobile in Egypt market

---

*Ready to begin implementation upon approval.*
