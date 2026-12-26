# Mahmoud Zain — portfolio site

A portfolio built with plain HTML and CSS: one page for the site and a case-study page for each of the six projects. No build step, no dependencies, no external fonts or scripts.

```
index.html      the page
nilebasket.html the NileBasket case study
retail-sales.html, customer-churn.html, pizza-powerbi-sql.html,
pizza-excel.html, techhub-sales.html   the other five case studies
styles.css      all styles
assets/         dashboard screenshots, favicon
README.md       this file
```

Everything uses relative paths, so `index.html` works when you double-click it and when GitHub Pages serves it.

## Before you publish

Nothing needs editing. All six project cards show a real dashboard screenshot, and the three contact links are the real ones:
- Email: `mahmoudzine20@gmail.com`
- LinkedIn: `https://www.linkedin.com/in/mahmoud-zine-2003b638b`
- GitHub: `https://github.com/mahmoudzine20-cpu`

## Publish on GitHub Pages

### Option A — your own site at `https://mahmoudzine20-cpu.github.io`

This is the shortest address. It needs one specific repository name.

1. On GitHub, click **New repository**.
2. Name it exactly `mahmoudzine20-cpu.github.io` (your username, then `.github.io`). Set it to **Public**. Do not add a README.
3. Upload the site files to the **root** of the repository: `index.html`, `styles.css` and the `assets` folder (drag them onto the repository page, or use the commands below). `index.html` must be at the top level, not inside a subfolder.
4. Go to **Settings → Pages**.
5. Under **Build and deployment**, set **Source** to `Deploy from a branch`.
6. Set **Branch** to `main` and the folder to `/ (root)`, then click **Save**.
7. Wait about a minute and reload the Pages settings. The banner shows the live URL: `https://mahmoudzine20-cpu.github.io`.

### Option B — a project site at `https://mahmoudzine20-cpu.github.io/<repo-name>`

1. Create a public repository with any name, for example `portfolio`.
2. Upload `index.html`, `styles.css` and `assets/` to the root of that repository.
3. **Settings → Pages → Source: Deploy from a branch → Branch: `main`, folder `/ (root)` → Save**.
4. After a minute the site is at `https://mahmoudzine20-cpu.github.io/portfolio/`.

### Publishing with git instead of the web upload

```bash
cd path/to/this/folder
git init
git add .
git commit -m "Portfolio site"
git branch -M main
git remote add origin https://github.com/mahmoudzine20-cpu/mahmoudzine20-cpu.github.io.git
git push -u origin main
```

Then do step 4 onwards from Option A.

## If the page loads but looks wrong

- **404 or a blank page**: `index.html` is not at the repository root, or the branch/folder in Settings → Pages does not match where the files are.
- **Images missing**: file names are case-sensitive on GitHub Pages. `Assets/Retail.png` and `assets/retail.png` are different files, so keep the paths exactly as they are in `index.html`.
- **Changes do not show up**: Pages rebuilds on each push and can take a minute. Reload with a hard refresh (Ctrl+Shift+R, or Cmd+Shift+R on a Mac).

## Custom domain (optional)

In **Settings → Pages → Custom domain**, enter the domain and follow GitHub's DNS instructions. A file named `CNAME` is created in the repository; keep it there.
