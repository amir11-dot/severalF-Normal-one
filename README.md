# Normal One — Several Variables

> يارب نعدي والزمالك ياخد السادسه

GitHub Pages-ready static website with 10 lessons (rules & formulas + past-paper-only digital quizzes), 50 past-exam questions distributed across lessons, a separate bank of 97 practice questions for mock exams, three past-exam selections, and two mock exams. Math formulas are **native MathML text**, not pictures. Integral signs and upper/lower bounds are set using real mathematical layout rather than Unicode superscript strings. The original 83 answer keys have been rebalanced across A–D without changing the correct answer text; legacy saved picks are migrated automatically. No build system or external dependencies.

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
├── CONTENT_COVERAGE.md
└── README.md
```

To use locally, double-click `index.html` in a modern browser. Do not move `index.html` away from the `assets` folder.

Student scores are stored in browser local storage, separately on each browser/device. No account synchronization.

## Formula-display improvements

- Large formulas use dedicated single-column cards and horizontal scrolling on narrow screens rather than shrinking or overlapping.
- Integrals in questions, options, explanations, and rule text use native selectable MathML with the bounds above and below each integral.
- Works in current versions of Chrome, Edge, and Firefox. No images, paid services, or third-party CDN scripts are required.
- If a long equation does not fit your screen, scroll left/right **inside its formula card**.

## Answer distribution and scoring

All 83 questions keep their original mathematically correct answer **text**, but the A/B/C/D positions are now balanced (A:21, B:21, C:21, D:20). The correct-answer texts and their answer positions are retained unchanged by the instant-feedback update. Existing saved answers from the original site's A-D order are converted to the new order when opened.

## Coverage update — 22 December 2026

Compared the uploaded **Section 1, Weeks 1–8, and midterm summary** (41 scanned pages in 10 PDFs) against every lesson. Added 64 checked interactive questions and native MathML formula cards for previously missing topics. The site retains **147 interactive questions in its question bank** (97 lecture-based practice + 50 digitized past-exam questions). **Only the 50 past-exam questions appear in lesson-end quizzes**; lecture practice stays separate in the mock-exam bank. Formula cards and questions are text/MathML, never images. Source page labels are displayed for new material. Read `CONTENT_COVERAGE.md` for a per-PDF audit.

**Scope note:** Pages 3–4 of the midterm summary switch to Ordinary Differential Equations and Laplace transforms, unrelated to the Several Variables course. These were intentionally not inserted into this Several-only site.

## Lesson quizzes: past exams only — 22 December 2026

The quiz after each lesson now filters for questions attributed to digitized past exam papers (`q.paper`). No source-derived lecture or sheet questions appear after a lesson, although 97 of them remain in the database for the separate mock-exam practice section. Formula sheets and the existing past exams/mock exams have not been removed. Every lesson has at least one prior-exam question, with distribution from 1 to 13 questions per lesson. Legacy lesson-only attempts are migrated once because their original scope contained extra questions; saved answers on exam-sourced questions are retained.

## Instant feedback update (22 December 2026)

Quizzes now grade each choice immediately. The right answer and explanation appear beside that question; the selected question locks after the first choice. A live score is updated without a Submit button, and the final percentage is displayed automatically when all questions are answered. Click **Try again** to restart. Applies to lesson quizzes, digitized past papers and mock exams, while the exam-only source restriction on lesson quizzes is retained.

## Question Bank update (22 December 2026)

A new **Question Bank** navigation item and Dashboard shortcut now open all **147 existing questions**: **50 past-exam questions** and **97 lecture/section practice questions**. Filter by any of the 10 lessons, question source, or answer status; search question text and answer choices; shuffle the order; and page through 10 questions at a time. Each multiple-choice answer is checked **immediately** with the right answer and explanation. Bank progress is saved locally and independent of the lesson quizzes, past-paper sets, and mock exams. The Reset bank progress button never resets other exam scores.

**Important:** Questions after each lecture are **still only from past exams**. The new bank explicitly labels lecture practice separately from past exams, and does not add practice problems to lesson-end quizzes.


## Question Bank Pro — personalized control update (22 December 2026)

The Question Bank has been redesigned with a spacious desktop workspace, responsive mobile filters, a cleaner progress dashboard, and the following **functional controls**:

- **Select multiple lessons:** check any combination of the 10 lecture topics. Use "Select all" or "Clear all" when building your selection.
- **Choose question source or exact paper:** all 147 questions, just the 50 past-paper questions, just the 97 practice questions, or one specific digitized exam set.
- **Filter by performance:** all, unanswered, answered, incorrect, or correct answers.
- **Save/bookmark questions:** select the star below any question, then use the "Saved questions only" filter to revisit them.
- **Your own difficulty ratings:** mark individual questions Easy, Medium, or Hard, then filter by your own ratings. These tags are **student-set**, not official exam difficulty classifications.
- **Search, sort and view:** search question/answer/explanation text; sort by topic, unanswered first, mistakes first, saved first, by exam paper or shuffle; switch between Cards, Compact and one-question-at-a-time Focus views.
- **Page size:** choose 5, 10, 20, or all matching questions per page (Focus view always shows one).
- **Custom practice sets:** using the current topic/source/status filters, select 5, 10, 20, 30, or all matching questions. The practice set is a fresh shuffled attempt with instant corrections. You can resume or retry the saved practice set; past responses to those same questions are not locked in the new set.
- **Retry individual questions** in the normal Question Bank, clear answers for the matching selection, or reset the whole bank without affecting saved bookmarks, ratings, lesson scores, past exams, or mock exams.

The Question Bank's answers are stored in the browser. Custom practice sets store their own attempts; if you answer a previously unanswered question in a practice set, the Bank also records that first answer. Previously recorded Bank answers are preserved when you retry a question in a practice set. Bookmarks and personal difficulty tags persist on the same browser/device.

On phones, tap **Show filters** to reveal the filtering controls. Everything works without a backend, account, API, or build step. The website in `index.html` is a self-contained version; the `assets/` files are the editable source copies. **Replace `index.html` as well as the assets when updating GitHub Pages.**

The questions themselves, the source labels, the after-lesson past-exam-only rule, the digitized exams, and the mock exams are preserved unchanged.
