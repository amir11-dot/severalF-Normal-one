# Normal One — Several Variables

> يارب نعدي والزمالك ياخد السادسه

GitHub Pages-ready static website with 10 lessons (rules & formulas + digital quizzes), 83 quiz questions, three past-exam selections, and two mock exams. Math formulas are **native MathML text**, not pictures. No build system or external dependencies.

## Deploy with GitHub Pages

1. Create a public GitHub repository, for example `normal-one`.
2. **Extract** the downloaded project ZIP. In GitHub, choose **Add file → Upload files** and upload the extracted contents **at the repository root**: `index.html`, the `assets` folder, `.nojekyll`, and `README.md`. (Do **not** upload only the ZIP; GitHub Pages doesn't turn ZIP files into websites.)
3. Commit the files to the `main` branch.
4. Open **Settings → Pages**, choose **Deploy from a branch**, then **main** and **/(root)**, and select **Save**.
5. Your site will be available at `https://YOUR-USERNAME.github.io/normal-one/` once GitHub completes the deployment. If you use a different repository name, use that name in the URL instead.

For a user/organization home site, name the repo `YOUR-USERNAME.github.io` and its URL will be `https://YOUR-USERNAME.github.io/`.

## Folder structure

```text
normal-one/
├── index.html
├── assets/
│   ├── styles.css
│   ├── content.js
│   └── app.js
├── .nojekyll
└── README.md
```

To use locally, double-click `index.html` in a modern browser. Do not move `index.html` away from the `assets` folder.

Student scores are stored in browser local storage, separately on each browser/device. No account synchronization.
