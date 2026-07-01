Drop your CRM image here and name it `favicon.png`.

Recommended filenames:
- favicon.png (used by `src/app/layout.tsx` metadata)
- apple-touch-icon.png (optional)
- favicon.ico (optional; convert if you want multi-size .ico)

If you want me to create `favicon.ico` automatically, provide a PNG or let me run ImageMagick (not available in all environments). To convert locally with ImageMagick:
magick convert favicon.png -define icon:auto-resize=64,48,32,16 favicon.ico

After placing the file run your dev server (Next.js) or refresh the page. Some browsers cache favicons — do a hard refresh or open in a private window to verify the change.