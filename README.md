# Personal website

Plain HTML and CSS with no build step. Hosted free on GitHub Pages.

## Before publishing

1. Search for `class="todo"` and replace every highlighted placeholder (availability and work rights, case study details, public projects).
2. Add your CV as `cv.pdf` in this folder. Consider a web version without your phone number.

## Preview locally

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Publish on GitHub Pages

1. On GitHub, create a public repository named `<your-username>.github.io`. That exact name makes the site live at `https://<your-username>.github.io`.
2. In this folder, run:

```bash
git init -b main
git add .
git commit -m "First version of personal site"
git remote add origin https://github.com/<your-username>/<your-username>.github.io.git
git push -u origin main
```

3. In the repository, go to Settings, then Pages. Set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.
4. Wait a minute or two, then open `https://<your-username>.github.io`.

Every later `git push` updates the site.

## Adding a case study

Copy `work/finance-reconciliation.html`, rename it, rewrite the content, and on `index.html` swap that project's "Write-up in progress" line for a "Read the case study" link.
