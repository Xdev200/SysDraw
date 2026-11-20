# SysDraw: Monetization Plan

> **Status:** scaffolding only, and **switched off for the MVP** (`CONFIG.PRO_ENABLED=false` in `js/config.js`). While the flag is off, the app shows no pricing modal, upgrade button, Pro locks or license entry, and every live feature (hints, model answers, PNG export, custom scenarios) is free. Flip the flag to `true` to re-enable everything described below.
>
> Also: no payment account is connected, and the license check is a **client-side placeholder that anyone can bypass**. Read "Real license verification" below before you charge money.

## 1. Product tiers
| | **Free** | **Pro** |
|---|---|---|
| Campaign | Beginner (5) + `i1`, `i2` | All 19 scenarios + future packs |
| Hints | `CONFIG.FREE.hintsPerDay` (3/day) | Unlimited |
| Model answers | Beginner tier | All tiers |
| Export PNG | — | ✅ |
| Custom scenarios | — | ✅ |
| XP / levels / streaks / badges | ✅ | ✅ (Supporter badge) |

The free tier is meant to give a full "aha" moment (5–7 scenarios, about an hour of play). The paywall appears at natural moments of intent: opening a 💎 scenario, running out of hints, a locked model answer, Export PNG, and custom scenarios.

**Default pricing** (`CONFIG.PRICING` in `js/config.js`):
| Plan | Price | Why |
|---|---|---|
| Pro Monthly | $7.99 / mo | Low-friction entry, interview-prep season |
| Pro Yearly | $59 / yr (featured) | About 38% off; best LTV |
| Lifetime | $149 one-time | Popular with the dev audience; cash up front |

Consider regional pricing (purchasing-power parity) for India and other emerging markets. Lemon Squeezy and Paddle support this natively.

## 2. Checkout options (pick one)
Set `CONFIG.PAYMENT.provider` and paste one hosted checkout URL per plan into `CONFIG.PAYMENT.links`. Each "Choose plan" button opens that URL in a new tab.

| Option | Setup | Fees (approx.) | License keys | Tax/VAT | Notes |
|---|---|---|---|---|---|
| **Stripe Payment Links** | Dashboard → Payment Links (no code) | 2.9% + 30¢ | ❌ (build it: webhook → your DB → email key) | You handle it (Stripe Tax is extra) | Most flexible; best for subscriptions plus a later full account system |
| **Lemon Squeezy** | Product → enable "License keys" | 5% + 50¢ | ✅ built in, plus a License API | ✅ Merchant of Record | **Recommended to start**: keys and global VAT handled for you |
| **Gumroad** | Product → "Generate a unique license key" | 10% | ✅ plus a verify API | ✅ MoR | Fastest to launch; highest fee |
| Paddle | Approval required | 5% + 50¢ | Via webhooks | ✅ MoR | Good for B2B invoices |

**Return flow:** configure the provider's success/redirect URL as `https://your-site/index.html?license={LICENSE_KEY}`. SysDraw reads `?license=` (`CONFIG.PAYMENT.redirectParam`) on load and activates it automatically.

## 3. Real license verification (backend needed)
The current client-side check (`validLicenseFormat` in `js/game.js`) only tests the format `SYSD-XXXX-XXXX-CCCC` plus a checksum. Anyone who reads the source can generate keys.

For production:
1. **Hosting:** serve the app from a domain (Netlify, Vercel or Cloudflare Pages). Pro content can still ship in the bundle, but for strong protection, move Advanced/Expert scenario data and model answers behind the API.
2. **Verify endpoint:** set `CONFIG.LICENSE.verifyUrl` to your endpoint. The app POSTs `{key}` and expects `{valid:boolean, plan:string}`. A ~30-line serverless function can do it:
   - **Lemon Squeezy:** proxy `POST https://api.lemonsqueezy.com/v1/licenses/validate` (`license_key`, optional `instance_id`; call `/activate` on first use to limit devices).
   - **Gumroad:** `POST https://api.gumroad.com/v2/licenses/verify` (`product_id`, `license_key`). Check `success`, and that the purchase is not refunded or charged back.
   - **Stripe:** a `checkout.session.completed` webhook generates a key (or ties the purchase to a user account), stores it in a database (Supabase, Postgres, KV) and emails it. `/verify` looks the key up. `customer.subscription.deleted` revokes it.
3. **Signed entitlements:** the server returns a short-lived signed token (JWT, ~7 days). The client stores it and re-verifies periodically. This keeps offline use working while still honoring subscription cancellations.
4. **Device limits** (for example 3 activations per key) and a "manage subscription" link (Stripe Customer Portal or Lemon Squeezy's customer portal).
5. **Accounts (later):** add auth (Supabase, Clerk or Firebase) to sync progress across devices. That also becomes a Pro feature.

## 4. Other revenue streams
- **B2B / bootcamp licenses:** seat packs (for example $299 for 25 seats per year), plus a teacher dashboard (class progress, assign scenarios) and custom scenario packs. Bootcamps, universities and corporate interview-prep programs are the highest-value customers.
- **Scenario packs:** one-off DLC such as "FAANG Interview Pack," "Fintech Pack" or "AI Infra Pack," at $9–19 each.
- **Interview prep upsell:** a mock-interview mode with a timer and rubric, or paid human/AI design reviews.
- **Ads (free tier only):** carbon-style developer ads (Carbon Ads, EthicalAds) in the palette footer. Low revenue, but it doesn't hurt UX. Never show ads to Pro users.
- **Sponsorships:** cloud and database vendors sponsoring a themed scenario ("Scale with X"), clearly labeled.
- **Affiliate links:** system design books and courses in the model answers.

## 5. Funnel & metrics to track
Visit → first scenario solved → 5 Beginner scenarios solved → paywall view → checkout → activation. Add privacy-friendly analytics (Plausible or Umami) for: paywall views by trigger (the `reason` passed to `showPricing`), conversion per plan, D1/D7 retention and streak length.

## 6. Launch checklist
- [ ] Set `CONFIG.PRO_ENABLED=true`
- [ ] Choose a provider, create 3 products, paste the links into `js/config.js`
- [ ] Deploy the `/verify` serverless function and set `CONFIG.LICENSE.verifyUrl`
- [ ] Replace the placeholder checksum with real server-side verification
- [ ] Terms, privacy policy, refund policy (decide the refund terms before adding any guarantee copy)
- [ ] Set `PAYMENT.provider` so the modal footer names the real processor
- [ ] Analytics and a support email
