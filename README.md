# DELTA Innovative Learning — website

The website of DELTA Innovative Learning, planned for **http://delta-learning.eu**.

It's a plain static site made of HTML, CSS and a little JavaScript. There is no build step and nothing to install: what's in this repository is exactly what visitors get.

```
index.html          the whole one-page site (all sections)
privacy.html        privacy statement
favicon.ico         Δ icon at the site root (some browsers and Google ask for this file)
404.html            "page not found" page
.htaccess           server settings: HTTPS, redirects, caching
.github/workflows/  automatic upload to all-inkl
css/style.css       all styling (colours and fonts are set at the top)
js/main.js          menu, scroll effects, small animations
js/playground.js    the Δ playground in the hero ("It comes alive")
assets/fonts/       Archivo + Manrope, hosted here (no Google Fonts)
assets/img/         logo, favicons, social sharing image
```

## Placeholders

All content has been supplied. If you need a temporary placeholder later, wrap the text in `<span class="placeholder">…</span>`. It then shows as a yellow box with a dashed border so it can't be missed.

## Preview on your own computer

Open `index.html` in a browser, or for the most accurate preview run this in the folder:

```bash
python3 -m http.server 8080
```

Then go to http://localhost:8080.

## Publishing on all-inkl

The site is hosted on the all-inkl web space for delta-learning.eu. A GitHub workflow (`.github/workflows/deploy-all-inkl.yml`) uploads it automatically over encrypted FTP (FTPS) **every time something is merged into `main`**. Only changed files are uploaded. You can follow each upload under the repository's **Actions** tab, and start one by hand there with **Run workflow**.

### One-time setup

1. **Clean folder.** The domain uses the folder of the former WordPress site. Delete the old WordPress files there (`wp-admin/`, `wp-content/`, `wp-includes/`, all `wp-*.php` files, `index.php`, `xmlrpc.php`, `license.txt`), or simply empty the folder. The upload never removes files it didn't put there itself. You can also delete the WordPress database in KAS under **Databases**.
2. **A dedicated FTP user.** In KAS → **FTP**, create an additional FTP user whose folder is the domain's folder. The workflow can then only ever write there. Note the server name (looks like `w01b84e4.kasserver.com`), the login name and the password.
3. **Store the FTP details on GitHub.** In the repository, go to **Settings → Secrets and variables → Actions → New repository secret** and add three secrets:

   | Name | Value |
   |---|---|
   | `FTP_SERVER` | the server name, e.g. `w01b84e4.kasserver.com` |
   | `FTP_USERNAME` | the FTP login name from step 2 |
   | `FTP_PASSWORD` | its password |

   Secrets are encrypted and never shown again, not even to people with access to the repository. If you use your main FTP account instead of a dedicated user, also add a **variable** (Variables tab) `FTP_SERVER_DIR` with the folder path, ending in `/`. If the upload fails with an encryption (TLS) error, add a variable `FTP_PROTOCOL` with the value `ftp`.
4. **First upload.** Go to **Actions → Deploy to all-inkl → Run workflow**. When it finishes with a green tick, the site is live at http://delta-learning.eu.
5. **Privacy.** In KAS, conclude all-inkl's data processing agreement (*Auftragsverarbeitungsvertrag*), which the privacy statement relies on.
6. **Switch off GitHub Pages** under **Settings → Pages**, so the site exists only at your own domain.

### HTTPS

The current all-inkl plan doesn't include SSL, so the site is served over plain `http://`. If you upgrade the plan later:
1. Switch on Let's Encrypt in KAS: **Domain** → edit icon next to the domain → edit icon next to **SSL protection** → **Let's Encrypt** tab → accept the disclaimer → **Get a Let's Encrypt certificate and install it now**.
2. When https://delta-learning.eu works, follow the instructions at the top of the rewrite section in `.htaccess` to redirect everyone to `https://`.
3. Replace `http://delta-learning.eu` with `https://delta-learning.eu` in `index.html` and `privacy.html`.

### What is uploaded

Everything except repository files (`.git`, `.github`, `README.md`, `.nojekyll`), the `_preview` screenshots and the full-size originals in `assets/img/source/`. `.htaccess` sets the `www` redirect, the 404 page, caching and a few security headers.

### Using other web hosting instead

Upload every file and folder the workflow uploads, keeping the folder structure, to the web root of the hosting account.

## Updating content

All text is in `index.html`. Each section begins with a clearly marked comment, such as `<!-- 5. SELECTED WORK -->`.

- **Change text:** find the sentence in `index.html` and edit it. Leave the surrounding `<p>`, `<h3>` and similar tags in place.
- **Add a project:** copy a whole `<article class="project reveal"> … </article>` block, paste it below the last one, and change the categories (`<li>` items in `tags`), title, description, contribution and link.
- **Use a photo for a project:** put the image in `assets/img/projects/`, ideally 1600 × 1000 pixels as JPG or WebP and under 300 KB. Replace the `<svg> … </svg>` inside that project's `project-visual` with:
  ```html
  <img src="assets/img/projects/zenctuary.jpg" alt="Short description of the image" loading="lazy">
  ```
- **Add a talk or workshop:** copy one `<li>` in the `talk-list` and change the three parts: who, what (can be left empty) and where.
- **Replace the portrait or logo:** overwrite `assets/img/christian-roth.jpg` (4:5 portrait format, around 800 × 1000 pixels) or `assets/img/delta-logo.png` (about 760 pixels wide, transparent background), keeping the file names. The full-size originals are kept in `assets/img/source/`.
- **The Δ playground (opening screen):** the starting positions of the draggable points are in `js/main.js` under `START`; the colours are the gradients at the top of the playground's `<svg>` in `index.html`.
- **Colours and fonts:** these are set once at the top of `css/style.css` under "Tokens".

If you add analytics, a contact form, embedded videos or other outside services later, update `privacy.html` to match.

## Fonts

Archivo and Manrope are licensed under the SIL Open Font License. The licence texts are in `assets/fonts/`.
