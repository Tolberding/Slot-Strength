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

3. Set up environment variables:
   
   Create a `.env.local` file in the root directory with the following:
   ```env
   # EmailJS Configuration (Required for waitlist form)
   VITE_EMAILJS_SERVICE_ID=your_service_id
   VITE_EMAILJS_TEMPLATE_ID=your_template_id
   VITE_EMAILJS_PUBLIC_KEY=your_public_key

   # Optional: Gemini API Key (if using AI features)
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Set up EmailJS for the waitlist form:**
   
   The waitlist form uses EmailJS to send email notifications. Follow these steps:
   
   a. Sign up for a free account at [https://www.emailjs.com/](https://www.emailjs.com/)
   
   b. Create an Email Service:
      - Go to "Email Services" in the dashboard
      - Add a new service (Gmail, Outlook, etc.)
      - Follow the setup instructions for your email provider
      - Copy the **Service ID**
   
   c. Create an Email Template:
      - Go to "Email Templates" in the dashboard
      - Create a new template
      - Use these template variables:
        - `{{to_email}}` - Recipient email (your email)
        - `{{user_email}}` - The email address from the form
        - `{{from_name}}` - Sender name
        - `{{message}}` - Message content
        - `{{reply_to}}` - Reply-to email
      - Set your email address as the recipient
      - Copy the **Template ID**
   
   d. Get your Public Key:
      - Go to "Account" > "General"
      - Copy your **Public Key**
   
   e. Add all three values to your `.env.local` file

5. Run the app:
   ```bash
   npm run dev
   ```

## Features

- **Waitlist Form**: Functional email submission using EmailJS
- **Live Availability Grid**: Real-time slot availability display
- **Pricing Tiers**: Membership plans with call-to-action buttons
- **Responsive Design**: Mobile-first, modern UI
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
