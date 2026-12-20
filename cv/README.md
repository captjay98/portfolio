# CV

`public/cv/jamal-ibrahim-umar-cv.pdf` is the file linked from the home page's **Curriculum Vitae**
pill (it reads `profile.resume_url`).

The PDF is generated from the live site data so it cannot drift from `/about`:

```bash
node cv/build.mjs                      # writes cv/cv.html from the live /api endpoints
```

Then print `cv/cv.html` to PDF (A4, margins "None", background graphics on) and save it over
`public/cv/jamal-ibrahim-umar-cv.pdf`. On a Mac:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=public/cv/jamal-ibrahim-umar-cv.pdf cv/cv.html
```

Edit the wording in `/admin/experience` (description + accomplishments) — it is the source of
truth. `cv/build.mjs` holds a small `BULLET_FIXES` / `DESCRIPTION_FIXES` map for the older roles,
whose site copy is kept as he wrote it; those fixes apply to the CV only and are never written back
to the database.
