# Salauddin Tapu — academic website

Personal website: <https://salauddintapu.github.io/academic_website/>

A single static page (plain HTML, CSS and JavaScript, no build step).

## Files

```
index.html                              the page: news, publications, experience, skills
assets/css/style.css                    styles (light and dark theme)
assets/js/script.js                     theme toggle, menu, drone-swarm animation
assets/img/prof_pic.jpg                 profile photo
assets/docs/salauddin_tapu_resume.pdf   CV
.github/workflows/deploy.yml            publishes the site on every push to main
```

## Updating

Edit `index.html` (for example, add a news item or publication) and push to
`main`. The deploy workflow copies the site to the `gh-pages` branch, and it is
live within a few minutes.

To preview locally, open `index.html` in a browser, or serve the folder with
any static file server.
