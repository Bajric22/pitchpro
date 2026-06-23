# PitchPro — Deploy in 30 minutes

## What you have
A complete micro SaaS with:
- Landing page + pricing
- User signup / login
- AI proposal generator (3 types: freelance, business, brand deals)
- Free tier (3 proposals) + Pro tier ($19/month via Stripe)
- Auto upgrade/downgrade via Stripe webhooks

---

## Step 1 — Get your API keys (15 min)

### Anthropic (AI)
1. Go to https://console.anthropic.com
2. Sign up / log in
3. Click "API Keys" → "Create key"
4. Copy it — starts with `sk-ant-`

### Stripe (payments)
1. Go to https://stripe.com → create account
2. Dashboard → Developers → API Keys
3. Copy your **Secret key** (sk_live_...) and **Publishable key** (pk_live_...)
4. Create a product:
   - Products → Add product → Name: "PitchPro Pro"
   - Price: $19.00, Recurring, Monthly
   - Copy the **Price ID** (price_...)
5. Set up webhook (after Vercel deploy — come back to this):
   - Developers → Webhooks → Add endpoint
   - URL: `https://YOUR-VERCEL-URL.vercel.app/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.deleted`
   - Copy the **Webhook signing secret** (whsec_...)

---

## Step 2 — Deploy to Vercel (10 min)

### Option A — GitHub (recommended)
1. Push this folder to a GitHub repo
2. Go to https://vercel.com → New Project → Import your repo
3. Click Deploy — it'll fail first (no env vars yet, that's fine)

### Option B — Vercel CLI
```bash
npm i -g vercel
cd pitchpro
vercel
```

---

## Step 3 — Add environment variables

In Vercel dashboard → Your project → Settings → Environment Variables:

| Key | Value |
|-----|-------|
| `ANTHROPIC_API_KEY` | sk-ant-... |
| `STRIPE_SECRET_KEY` | sk_live_... |
| `STRIPE_PUBLISHABLE_KEY` | pk_live_... |
| `STRIPE_WEBHOOK_SECRET` | whsec_... (add after webhook setup) |
| `STRIPE_PRICE_ID` | price_... |
| `JWT_SECRET` | any random 32+ character string |
| `NEXT_PUBLIC_APP_URL` | https://your-app.vercel.app |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | pk_live_... |

Then: Deployments → Redeploy

---

## Step 4 — Finish Stripe webhook

1. Now that your app is live, go back to Stripe → Developers → Webhooks
2. Add your Vercel URL: `https://your-app.vercel.app/api/stripe/webhook`
3. Copy the webhook secret → add to Vercel env vars → Redeploy

---

## Step 5 — Test it

1. Visit your Vercel URL
2. Sign up with a test email
3. Generate a proposal — confirm AI works
4. Hit the upgrade button — use Stripe test card: `4242 4242 4242 4242`
5. Confirm you get bumped to Pro

---

## Pricing strategy

- Start at $19/month (converts well for tools like this)
- Add a $39/month "Agency" tier later (5 users, white-label)
- Offer annual plans (2 months free) once you have traction

## To make more money

1. **Change the price** — edit the Stripe product price, nothing to redeploy
2. **Increase free limit** — edit `proposalsLimit: 3` in `lib/users.js`
3. **Add more proposal types** — add to the `prompts` object in `pages/api/generate.js`
4. **Add Google/LinkedIn auth** — drop in next-auth providers
5. **Move to a real database** — swap `lib/users.js` for Supabase (free tier)

## Note on data storage

The app stores users in a local JSON file. This works fine on Vercel for getting started,
but user data will reset on redeployment. To persist data:
- Use Vercel KV (free tier, 5 min setup) — recommended
- Or Supabase (free tier PostgreSQL)

See SUPABASE_UPGRADE.md for migration instructions (ask Claude to help).
