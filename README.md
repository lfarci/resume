# Resume

This repository contains an ATS-friendly, one-page LaTeX resume. Canonical
career context lives in the private career wiki in `lfarci/notes`. Structured
records in `data/` contain the verified facts selected for the resume.

The repository hierarchy is: `data/` (structured verified facts) →
`sections/` (curated wording) → `resume.tex` (presentation/layout) →
generated PDF (build artifact). Technical documentation lives in `docs/`.

## Repository layout

- `resume.tex` defines the page, typography, colors, header, and portrait.
- `sections/` contains the resume content.
- `docs/` contains technical documentation only.
- `data/` contains structured employment, education, certification, and skills records selected from verified facts; reconcile them against the private career wiki when needed.
- `.agents/skills/` contains repository-local Codex workflows for resume analysis, tailoring, writing, formatting, and ATS review.
- `fonts/` and `images/` contain the embedded visual assets.
- `scripts/` builds and validates the generated PDF.

## CI build

`.github/workflows/build-resume.yml` is the canonical build path. It runs on pushes and pull requests affecting resume inputs, validates the PDF, and uploads the `resume-pdf` artifact containing `resume.pdf` and `resume-preview.png`. The preview is a 150 DPI first-page PNG for layout review. Validation runs before upload, so a failed build or invalid PDF cannot produce an artifact.

## Local build

### Install prerequisites

Install the following tools and ensure their commands are available on your
`PATH`:

- [Node.js](https://nodejs.org/) 20 or later.
- [Tectonic](https://tectonic-typesetting.github.io/) for compiling the LaTeX
  source.
- [Poppler](https://poppler.freedesktop.org/) utilities: `pdfinfo`, `pdftotext`,
  and `pdftoppm`. On Linux, these are commonly provided by the `poppler-utils`
  package.

Verify the installation from the repository root:

```bash
node --version
tectonic --version
pdfinfo -v
pdftotext -v
pdftoppm -v
```

### Build and validate

From the repository root, run:

```bash
node scripts/build-resume.mjs --output build/resume
```

The command creates:

- `build/resume/resume.pdf` — the one-page A4 résumé.
- `build/resume/resume-preview.png` — a 150 DPI preview of the first page for
  layout review.

It validates that the PDF has selectable text, is exactly one A4 page, and
contains the required headings, dates, certifications, and technical keywords.
Review the PNG after layout changes before sharing the PDF.

Build the Canadian variants explicitly:

```bash
node scripts/build-resume.mjs --locale en-CA
node scripts/build-resume.mjs --locale fr-CA
node scripts/build-resume.mjs --locale all --output build/resume-variants
```

These commands produce Letter-sized PDFs named `resume-en-CA.pdf` and
`resume-fr-CA.pdf`. Canadian builds omit the avatar, target one page, and
allow up to two pages when faithful localized wording requires it. The
`--locale all` command places each locale in its own subdirectory.

The current resume remains the default when `--locale` is omitted. Its source
wording lives under `sections/default/`; Canadian locale wording lives under
`sections/en-CA/` and `sections/fr-CA/`. Shared facts remain generated from
`data/`. Canadian French review notes live in the career wiki.

If the build reports that `tectonic`, `pdfinfo`, `pdftotext`, or `pdftoppm` is
missing, install the corresponding prerequisite above and open a new terminal
before retrying. The generated `build/` directory is reproducible output and
must not be committed.

A consumer workflow can download the named artifact with `actions/download-artifact`:

```yaml
- uses: actions/download-artifact@v6
  with:
      name: resume-pdf
      path: public
```

The personal website can consume this artifact without duplicating the resume
source or build toolchain.
