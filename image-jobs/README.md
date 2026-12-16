# Image jobs

Makes images with Google's Gemini image models (Nano Banana) without the API key ever leaving
GitHub.

1. One-time setup: in GitHub, open the repository → Settings → Secrets and variables → Actions →
   New repository secret. Name it `GEMINI_API_KEY` and paste the key from Google AI Studio.
2. Put any input images (drawings, photos) under `image-jobs/in/`.
3. Add a job file under `image-jobs/queue/` (the format is at the top of
   `scripts/generate-images.mjs`) and push it to any branch except `main`. The "Generate images"
   workflow runs, then commits the images to `image-jobs/out/<job>/`.

Each run makes at most 12 new images and skips any that already exist. The run's summary page
shows what was made and the estimated cost. Costs go to the Google account behind the key.
