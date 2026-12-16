# DELTA Innovative Learning — website

The website of DELTA Innovative Learning, planned for **https://delta-learning.eu**.

It's a plain static site made of HTML, CSS and a little JavaScript. There is no build step and nothing to install: what's in this repository is exactly what visitors get.

```
index.html          the whole one-page site (all sections)
privacy.html        privacy statement
css/style.css       all styling (colours and fonts are set at the top)
js/main.js          menu, scroll effects, small animations
assets/fonts/       Archivo + Manrope, hosted here (no Google Fonts)
assets/img/         logo, favicons, social sharing image
.nojekyll           tells GitHub Pages to serve the files as they are
```

## Still to add

The items below are shown on the site as **yellow boxes with dashed borders** so they are easy to spot. You can also search the code for `placeholder`.

| What | Where |
|---|---|
| **Logo**: the original PNG | Save it as `assets/img/delta-logo.png`. It then replaces the temporary text logo everywhere automatically. |
| Email address | `index.html`, Contact section (look for `EMAIL:`), and `privacy.html` |
| LinkedIn profile | `index.html`, Contact section (look for `LINKEDIN:`) |
| KvK number | `index.html` footer and `privacy.html` footer |
| Portrait | `index.html`, About section (look for `PORTRAIT:`) |
| Project images (optional) | `index.html`, Selected work section (see below) |

## Preview on your own computer

Open `index.html` in a browser, or for the most accurate preview run this in the folder:

```bash
python3 -m http.server 8080
```

Then go to http://localhost:8080.

## Publishing with GitHub Pages

1. On GitHub, go to **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**. Select the branch that holds the site (normally `main`) and the folder `/ (root)`, then save.
3. After a minute or two the site is live at `https://mandelforce.github.io/delta/`.

### Connecting delta-learning.eu

1. In **Settings → Pages → Custom domain**, enter `delta-learning.eu` and save. GitHub adds a `CNAME` file to the repository.
2. At your domain registrar, add these DNS records:

   | Type | Name | Value |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | CNAME | `www` | `mandelforce.github.io` |

   Optionally, for IPv6, add AAAA records for `@`: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153` and `2606:50c0:8003::153`.
3. When the DNS change has taken effect (this can take up to a day), tick **Enforce HTTPS** in the Pages settings.
4. Recommended: verify the domain under your GitHub account's **Settings → Pages → Verified domains**, so nobody else can use it on GitHub.

Email for the domain is set up separately at your registrar or an email provider. The DNS records above do not affect email (MX records).

### Using other web hosting instead

Upload every file and folder in this repository, keeping the folder structure, to the web root of the hosting account (often `public_html/`). Leave out `README.md` and the `.git` folder.

## Updating content

All text is in `index.html`. Each section begins with a clearly marked comment, such as `<!-- 5. SELECTED WORK -->`.

- **Change text:** find the sentence in `index.html` and edit it. Leave the surrounding `<p>`, `<h3>` and similar tags in place.
- **Add a project:** copy a whole `<article class="project reveal"> … </article>` block, paste it below the last one, and change the categories (`<li>` items in `tags`), title, description, contribution and link.
- **Use a photo for a project:** put the image in `assets/img/projects/`, ideally 1600 × 1000 pixels as JPG or WebP and under 300 KB. Replace the `<svg> … </svg>` inside that project's `project-visual` with:
  ```html
  <img src="assets/img/projects/zenctuary.jpg" alt="Short description of the image" loading="lazy">
  ```
- **Add a talk or workshop:** copy one `<li>` in the `talk-list` and change the three parts: who, what (can be left empty) and where.
- **Add the portrait:** save it as `assets/img/christian-roth.jpg` (portrait format, 4:5, around 1000 × 1250 pixels), then replace the `portrait-placeholder` block with the `<img>` line given in the comment above it.
- **Colours and fonts:** these are set once at the top of `css/style.css` under "Tokens".

If you add analytics, a contact form, embedded videos or other outside services later, update `privacy.html` to match.

## Fonts

Archivo and Manrope are licensed under the SIL Open Font License. The licence texts are in `assets/fonts/`.
