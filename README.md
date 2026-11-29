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

The site lives in https://github.com/oejanggg/personalwebsite and is served at https://oejanggg.github.io/personalwebsite/.

One-time setup: in the repository, go to Settings, then Pages. Set Source to "Deploy from a branch", branch `main`, folder `/ (root)`, and save.

After that, every `git push` to `main` updates the site within a minute or two.

## Adding a case study

Copy `work/finance-reconciliation.html`, rename it, rewrite the content, and on `index.html` swap that project's "Write-up in progress" line for a "Read the case study" link.
