Carousel image setup

What I changed:
- Replaced the default carousel images in `src/components/NGOCarousel.jsx` with the eight images you specified.
- Each image object includes `url` (local path), `fallback` (Unsplash source), `alt`, `text` (emotional heading), and `credit`.
- Improved `<img onError>` handling to use `fallback` when the local file is missing.

To download the provided Unsplash images into `public/images` (Windows PowerShell):
1. cd frontend
2. .\scripts\download-carousel-images.ps1

To clean up `public/images` and keep only the approved files (preview list):
1. cd frontend
2. .\scripts\cleanup-images.ps1  # shows files that would be removed
3. .\scripts\cleanup-images.ps1 -Delete  # actually deletes unapproved files

Notes:
- Keep `dog-cat-love.jpg` (your uploaded file). If you have another uploaded image, place it at `public/images/adopt-slide.jpg`.
- If you prefer I download the images for you, run the download script above on your machine (it needs internet access).

If you want, I can also add captions overlay text as a separate paragraph or animate the headings — tell me which slide(s) you'd like special treatment.