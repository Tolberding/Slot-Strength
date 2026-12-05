<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1Q2IQhXmuqs2pjvpSLEJ-MRsxkbbLNjNH

## Run Locally

**Prerequisites:**  Node.js

1. Install dependencies:
   ```bash
   npm install
   ```

2. **Add the background image:**
   
   The website uses a background image for the hero section. You need to add this image:
   
   - Place a high-quality gym/weightlifting image in the `public/` folder
   - Name it `gym-background.jpg` (or `.png`, `.webp`)
   - Recommended size: 1920x1080px or larger
   - Optimize the file size to under 500KB for better performance
   
   **Note:** If the image is missing, the site will display a gradient fallback background. See `public/README.md` for more details.

3. **Connect the signup funnel (Supabase):**

   The member-rack, app early-access (lifters and trainers) and investor forms save to Supabase.

   a. Create a Supabase project, then apply both files in `supabase/migrations/` in order
      (SQL editor, or `supabase db push`). They create tables that visitors can't read, plus the
      functions the site calls: `member_rack_counts`, `reserve_member_rack`, `join_app_waitlist`
      and `request_investor_info`.

   b. Create `.env.local` in the project root:
   ```env
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   Without these the site runs in preview mode: everything renders, but forms show an error on submit.

   c. Read signups in the Supabase dashboard (Table Editor). Member racks live in
      `founding_reservations`: 8 per window (Sunrise, Sunset), where a 3-day and a 2-day member share
      a rack; extra holds are saved with `status = 'waitlist'` so overflow demand is still counted.
      App early access lives in `app_waitlist`, including each lifter's peak-price answer.

4. **Track where signups come from:** add `?src=<channel>` to links you share (for example
   `?src=deck` or `?src=instagram`). It is saved with each signup. `#founding`, `#hourly`,
   `#trainer` and `#investor` open the matching path directly (old `#member` links open `#hourly`).

5. Run the app:
   ```bash
   npm run dev
   ```

## Features

- **Hybrid model**: members hold prime-time racks (Sunrise 6–8 AM, Sunset 5–7 PM; 5/3/2-day plans); every other rack-hour is sold in the app. Prices live in `lib/rates.ts`
- **Week film hero**: an isometric week in one 4-rack pod (`lib/film.ts`): members, hourly bookers, a walk-up, a whole-pod group and a no-show
- **Rates section**: price strip by hour, the three ways to book, booking rules
- **Four-path funnel**: member-rack holds with live rack counts, app early access with a price test, trainer access, investor requests (Supabase)
- **Design**: the "Rush Hour" system: bumper-plate colours, Barlow Condensed, plain CSS in `index.css`, light and dark themes
- **SEO Optimized**: Comprehensive meta tags, Open Graph, Twitter Cards, and structured data

## SEO Setup

The website includes comprehensive SEO meta tags:

- ✅ Primary meta tags (title, description, keywords)
- ✅ Open Graph tags for Facebook/LinkedIn sharing
- ✅ Twitter Card tags for Twitter sharing
- ✅ Structured data (JSON-LD) for local business
- ✅ Canonical URLs
- ✅ robots.txt and sitemap.xml

**Important:** Before deploying, update all URLs in `index.html` from `https://slotstrength.com/` to your actual domain. See `SEO_CONFIG.md` for detailed instructions.
