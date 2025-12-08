# SEO Configuration Guide

## URLs to Update Before Deployment

Before deploying your site, you need to update the following URLs in `index.html`:

### Current Placeholder URLs:
- `https://slotstrength.com/` (used in multiple places)

### Where to Update:

1. **Open Graph URL** (line ~XX):
   ```html
   <meta property="og:url" content="https://slotstrength.com/" />
   ```

2. **Twitter Card URL** (line ~XX):
   ```html
   <meta name="twitter:url" content="https://slotstrength.com/" />
   ```

3. **Canonical URL** (line ~XX):
   ```html
   <link rel="canonical" href="https://slotstrength.com/" />
   ```

4. **Structured Data (JSON-LD)** (line ~XX):
   ```json
   "url": "https://slotstrength.com/",
   "image": "https://slotstrength.com/gym-background.png"
   ```

5. **robots.txt** (`public/robots.txt`):
   ```
   Sitemap: https://slotstrength.com/sitemap.xml
   ```

6. **sitemap.xml** (`public/sitemap.xml`):
   ```xml
   <loc>https://slotstrength.com/</loc>
   ```

## Image URLs

The Open Graph and Twitter Card images reference:
- `https://slotstrength.com/gym-background.png`

Make sure this matches your actual domain when deployed.

## Additional SEO Tasks

### 1. Create a Favicon
- Add a favicon image to `public/favicon.png` (or `.ico`)
- Recommended sizes: 32x32, 16x16, or 48x48 pixels
- The HTML already references `/favicon.png`

### 2. Update Structured Data
- Add your actual phone number in the JSON-LD (currently empty)
- Add your exact street address if you want local SEO
- Update coordinates if you want map integration

### 3. Google Search Console
- Once deployed, submit your sitemap to Google Search Console
- Verify ownership of your domain

### 4. Social Media Preview
- Test your Open Graph tags using:
  - [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/)
  - [Twitter Card Validator](https://cards-dev.twitter.com/validator)
  - [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/)

### 5. Analytics
- Consider adding Google Analytics or similar
- Add tracking codes to `index.html` if needed

## Current SEO Features Implemented

✅ Primary meta tags (title, description, keywords)  
✅ Open Graph tags for Facebook/LinkedIn  
✅ Twitter Card tags  
✅ Structured data (JSON-LD) for local business  
✅ Canonical URL  
✅ Robots.txt  
✅ Sitemap.xml  
✅ Theme color  
✅ Favicon references  

## Testing

After deployment, test your SEO with:
- [Google Rich Results Test](https://search.google.com/test/rich-results)
- [Schema.org Validator](https://validator.schema.org/)
- [Meta Tags Preview](https://metatags.io/)

