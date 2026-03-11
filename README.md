# Meal Planner 🍳

A mobile-first meal planning app for the cook to plan meals, manage ingredients, check kitchen stock, and generate WhatsApp-ready Instamart order prompts.

## Flow

```
What to eat → How many folks (Veg + Non-Veg) → What's in kitchen → Generate Prompt → WhatsApp
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home — calendar view + 4 CTAs |
| `/plan/new` | Multi-step meal planning wizard |
| `/history` | Past orders list |
| `/history/[id]` | Order detail + re-send prompt |
| `/manage/ingredients` | CRUD ingredients |
| `/manage/dishes` | CRUD dishes + ingredient linkage |

## Setup

### 1. Clone & Install

```bash
git clone https://github.com/abhinav-adtechs/meal-planner.git
cd meal-planner
npm install
npm install --save-dev ts-node
```

### 2. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free project
2. Go to **Settings → Database → Connection string**
3. Copy the **Transaction pooler** URL (for `DATABASE_URL`) and **Direct connection** URL (for `DIRECT_URL`)

### 3. Set Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres.[ref]:[pw]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[ref]:[pw]@aws-0-[region].pooler.supabase.com:5432/postgres"
NEXT_PUBLIC_WHATSAPP_NUMBER="91XXXXXXXXXX"  # Your WhatsApp number with country code
```

### 4. Set Up Database

```bash
# Push schema to Supabase
npm run db:push

# Seed with dishes and ingredients
npx prisma db seed
```

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploying to Vercel

1. Push to GitHub
2. Import project at [vercel.com](https://vercel.com)
3. Add environment variables:
   - `DATABASE_URL` (from Supabase)
   - `DIRECT_URL` (from Supabase)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (your number)
4. Deploy!

## Order Logic

- **Order days:** Monday (Mon–Wed batch) and Thursday (Thu–Sat batch)
- The app auto-detects which batch to plan for based on today's date
- Ingredient quantities are calculated per-person from dish recipes
- Cook marks items already in kitchen to exclude from order
- General items (tea, oil, etc.) are always included in the order

## Tech Stack

- **Next.js 14** (App Router) + TypeScript
- **Prisma** ORM + **Supabase** PostgreSQL
- **Tailwind CSS** (mobile-first)
- **WhatsApp** via `wa.me` deep link

## Adding Your WhatsApp Number

Update `NEXT_PUBLIC_WHATSAPP_NUMBER` in `.env` (and Vercel environment variables) with your number in format: `919XXXXXXXXX` (country code + number, no + or spaces).
