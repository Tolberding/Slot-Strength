# Public Assets

## Background Image

The website uses a background image at: `/gym-background.png`

### Current Image:
- **Filename**: `gym-background.png` ✅ (Currently set up)

### Image Requirements (if replacing):
- **Filename**: `gym-background.png` (or `.jpg`, `.webp`)
- **Recommended size**: 1920x1080px or larger (will be cropped/centered)
- **File size**: Optimize to under 500KB for better performance
- **Content**: A high-quality gym/weightlifting image that works well with dark overlays

### How to Add:
1. Place your image file in this `public` folder
2. Name it `gym-background.jpg` (or update the path in `App.tsx` and `components/Hero.tsx`)
3. The image will automatically be available at `/gym-background.jpg`

### Alternative Formats:
If you have a `.png` or `.webp` file, you can:
- Rename it to `gym-background.jpg` (browsers will still display it), OR
- Update the image path in:
  - `App.tsx` (line 46)
  - `components/Hero.tsx` (line 21)

### Image Optimization Tips:
- Use tools like [TinyPNG](https://tinypng.com/) or [Squoosh](https://squoosh.app/) to compress
- Consider using WebP format for better compression
- Ensure the image has good contrast for text readability (dark areas work best)

