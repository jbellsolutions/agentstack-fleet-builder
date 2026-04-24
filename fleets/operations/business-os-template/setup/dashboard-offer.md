# Dashboard Customization Flow

This file defines how the AI presents dashboard customization options after setup, and how to walk users through DIY customization.

---

## When to Present

After GHL setup (or skip) is complete and the dashboard has been opened locally.

---

## The Offer Script

Adapt tone to match the user's chosen voice preset:

"Your dashboard is ready to go — it works great as-is. But if you want it fully branded with your colors, your name front and center, and hosted on your own website, you've got two options:

**Option 1: I'll walk you through it right now** — We'll customize the colors, add your branding, and you'll have a personalized dashboard in about 15 minutes. Totally free.

**Option 2: We build it for you** — Our team creates a fully custom-branded dashboard and deploys it to your own URL.

👉 Book your custom dashboard setup: [BOOKING_LINK]

Or just say 'skip' and use the default — you can always customize later."

---

## BOOKING_LINK Configuration

Update this when your booking page is live:

```
BOOKING_LINK: https://calendly.com/YOUR-LINK/dashboard-setup
```

If not yet configured: "Want us to build it for you? Just reach out and we'll get you set up."

---

## Option 1: DIY Walkthrough

Walk through one step at a time, conversationally.

### Step 1: Business Name & Tagline
"What do you want the dashboard to say at the top?"

Update in `dashboard/index.html`: sidebar brand text, page title, wizard welcome.

### Step 2: Colors
"Want to keep the current colors or use your brand colors? Just tell me your colors."

Update CSS custom properties in `:root` — primary, secondary, tertiary, gradients.

### Step 3: Font (Optional)
"Happy with the font? We can switch to Playfair Display (elegant), Poppins (friendly), or Cormorant Garamond (luxury)."

Update Google Fonts import + font-family.

### Step 4: Preview
"Take a look — refresh the page. How's that looking?"

### Step 5: Deploy (Optional)
"Want this on a live URL? I can deploy to Vercel for free."

Deploy via `npx vercel deploy --yes --prod` if tooling available. Otherwise provide manual steps.

---

## Option 2: Custom Build

Provide booking link. Note what they want customized (colors, logo, features, domain) so the builder has context.

---

## Skip Flow

"Totally fine — your dashboard works great as-is. Just say 'customize my dashboard' anytime."

---

## Returning Users

If user says "customize my dashboard" later, start at Step 1 of DIY walkthrough. Skip steps already completed.
