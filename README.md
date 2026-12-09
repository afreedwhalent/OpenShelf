# OpenShelf

OpenShelf is a static, searchable directory of 22,666 links from the FMHY community index. It includes the green palette, original bookshelf illustration, and local Bodoni Moda, Fraunces and DM Sans fonts.

## Run

Open `index.html` directly to browse the directory, or serve this folder with a static web server. Browser storage, clipboard behavior, and file downloads can vary for pages opened directly from disk; use localhost or GitHub Pages for the full experience.

For local preview, run `python3 -m http.server 8000` in this folder and open `http://localhost:8000/`.

The site has no build step, environment variables, authentication, API keys, backend, external font requests, or runtime API calls. All 22,666 listings are bundled in `fmhy-links.js`. Search, category filters, bookmarks, recent links, suggestions and appearance settings use client-side JavaScript. Bookmarks and preferences are saved to this browser; use the in-site export and import if you want to move them between browsers or site addresses.

## Publish with GitHub Pages

1. Put **the contents of this folder** on the `main` branch of the OpenShelf repository. Keep `index.html` and `.nojekyll` at the repository root.
2. In GitHub, open **Settings → Pages**. Choose **Deploy from a branch → main → /(root)** and save.
3. Wait for Pages to finish and use the URL shown in **Settings → Pages**. Asset URLs are relative and work under a project path such as `/OpenShelf/`.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## What each file does

| File | Purpose |
| --- | --- |
| `index.html` | Full site structure and local asset references |
| `style.css` | Responsive layouts, three themes, fonts and motion |
| `script.js` | Search, filters, pagination, links, saved items and preferences |
| `catalog.js` | Category and collection definitions |
| `fmhy-links.js` | Full, locally bundled FMHY catalogue |
| `bookplate.svg`, `icon.svg`, `texture.svg` | Original graphics |
| `fonts/` | Self-hosted WOFF2 files and SIL Open Font License notices |
| `.nojekyll` | Serves these files as-is on GitHub Pages |

## External links

OpenShelf does not load third-party services while browsing. Listed resources are outbound links, not services integrated into this site. Opening an outbound link takes you off OpenShelf and requires internet access. The source is credited to [FreeMediaHeckYeah](https://fmhy.net/other/backups); the listings aren't independently verified. The site does not host the linked resources.
