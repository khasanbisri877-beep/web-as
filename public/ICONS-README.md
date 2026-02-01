# PWA Icons Setup

You need to create the following icon files in the `/public` directory:

## Required Icons

1. **icon-192.png** (192x192 pixels)
   - Used for Android home screen and splash screen
   
2. **icon-512.png** (512x512 pixels)
   - Used for high-resolution displays and PWA install

## How to Create Icons

### Option 1: Use Online Tools
- Go to https://realfavicongenerator.net/
- Upload your logo/icon (minimum 512x512 recommended)
- Download the generated icons
- Rename them to match the filenames above

### Option 2: Use Design Software
- Create a square icon design (512x512)
- Export as PNG with transparent background
- Use image editor to resize to 192x192 for the smaller version

### Design Guidelines
- Use the Purchase Log branding colors:
  - Neon Blue: #00f0ff
  - Neon Purple: #b040ff
  - Dark Background: #0a0a0f
- Keep it simple and recognizable
- Ensure it looks good on dark backgrounds
- Consider using the shopping bag icon from the app

## Temporary Solution

For development, you can use placeholder images:
- Download any square image
- Resize to 192x192 and 512x512
- Save as icon-192.png and icon-512.png in /public

The app will work without these icons, but won't be installable as PWA until you add them.
