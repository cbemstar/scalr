# Video jobs

Makes short video clips with Google's Gemini Omni Flash video model without the API key ever leaving
GitHub. (Veo is no longer offered on Gemini API keys; Omni Flash replaced it there in 2026.)

1. Put input images (drawings, renders) under `video-jobs/in/`.
2. Add a job file under `video-jobs/queue/` (the format is at the top of `scripts/generate-videos.mjs`)
   and push it to any branch except `main`. The "Generate videos" workflow runs, then commits the
   clips to `video-jobs/out/<job>/`.

Each run makes at most 60 seconds of new video and skips clips that already exist. The run's summary
page shows what was made and the estimated cost (about US$0.07 a second at 720p). Costs go to the
Google account behind the key.
