#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";

const pdf = process.argv[2] || "build/resume/resume.pdf";
const localeIndex = process.argv.indexOf("--locale");
const locale = localeIndex === -1 ? "default" : process.argv[localeIndex + 1];
const paperIndex = process.argv.indexOf("--paper");
const paper = paperIndex === -1 ? (locale === "default" ? "a4" : "letter") : process.argv[paperIndex + 1];
if (!["a4", "letter"].includes(paper)) throw new Error(`Unsupported paper "${paper}"; use a4 or letter`);
statSync(pdf);
const pdfInfo = execFileSync("pdfinfo", [pdf], { encoding: "utf8" });
const pageCount = Number(pdfInfo.match(/^Pages:\s+(\d+)$/m)?.[1]);
const maximumPages = locale === "default" ? 1 : 2;
if (!Number.isInteger(pageCount) || pageCount < 1 || pageCount > maximumPages)
    throw new Error(
        `PDF validation failed; expected ${maximumPages === 1 ? "one page" : "one or two pages"}, received ${Number.isInteger(pageCount) ? pageCount : "an unknown page count"}`,
    );
if (pageCount > 1)
    console.warn(`PDF validation warning: ${locale} uses ${pageCount} pages; one page remains the target.`);
const pageSize = pdfInfo.match(/^Page size:\s+([\d.]+)\s+x\s+([\d.]+)\s+pts\b/m);
const pageWidth = Number(pageSize?.[1]);
const pageHeight = Number(pageSize?.[2]);
const expectedSize = paper === "a4" ? [595.276, 841.89, "A4"] : [612, 792, "Letter"];
if (Math.abs(pageWidth - expectedSize[0]) > 1 || Math.abs(pageHeight - expectedSize[1]) > 1)
    throw new Error(
        `PDF validation failed; expected ${expectedSize[2]} (${expectedSize[0]} x ${expectedSize[1]} pts), received ${pageSize?.[0] ?? "an unknown page size"}`,
    );
const text = execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" });
const required = [
    ...(locale === "fr-CA"
        ? ["Profil", "Expérience", "Formation", "Certifications", "Compétences", "Langues"]
        : ["Summary", "Experience", "Education", "Certifications", "Skills", "Languages"]),
    "Azure Developer Associate",
    "Professional Scrum Developer I",
    "GitHub Agentic AI Developer",
    "GitHub Foundations",
    "2020",
    "2022",
    "2025",
    "Azure",
    ".NET",
    "TypeScript",
    "GitHub",
];
const normalize = (value) =>
    value
        .normalize("NFKD")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
const normalizedText = normalize(text);
const missing = required.filter((term) => !normalizedText.includes(normalize(term)));
if (missing.length) throw new Error(`PDF text validation failed; missing: ${missing.join(", ")}`);
if (text.trim().length < 500) throw new Error("PDF text validation failed; extracted text is unexpectedly short");
console.log(`Validated selectable ATS text (${text.length} characters): ${pdf}`);
