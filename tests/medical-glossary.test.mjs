import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

import {
  filterGlossaryByLetter,
  normalizeGlossaryQuery,
  searchGlossary,
} from "../features/glossary/lib/search-glossary.ts";

const termFiles = [
  "foundations",
  "tests-monitoring",
  "medicines",
  "nutrition-activity",
  "urgent-long-term",
  "care-emotional",
  "insurance-appointments",
];
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

function extractSeeds(source, fileName) {
  const file = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const seeds = [];
  const stringArray = (node) =>
    node && ts.isArrayLiteralExpression(node)
      ? node.elements.filter(ts.isStringLiteralLike).map((item) => item.text)
      : [];
  function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText(file) === "createEntries") {
      const defaultSourceIds = stringArray(node.arguments[1]);
      const list = node.arguments[2];
      if (list && ts.isArrayLiteralExpression(list)) {
        for (const item of list.elements) {
          if (!ts.isArrayLiteralExpression(item)) continue;
          const [term, definition, options] = item.elements;
          let sourceIds = defaultSourceIds;
          if (options && ts.isObjectLiteralExpression(options)) {
            const sourceProperty = options.properties
              .filter(ts.isPropertyAssignment)
              .find((property) => property.name.getText(file) === "sourceIds");
            if (sourceProperty) sourceIds = stringArray(sourceProperty.initializer);
          }
          if (
            term &&
            definition &&
            ts.isStringLiteralLike(term) &&
            ts.isStringLiteralLike(definition)
          ) {
            seeds.push({
              term: term.text,
              definition: definition.text,
              sourceIds,
            });
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return seeds;
}

const topicSources = await Promise.all(
  termFiles.map((name) => read(`features/glossary/content/terms/${name}.ts`)),
);
const seeds = topicSources.flatMap((source, index) => extractSeeds(source, termFiles[index]));
const [page, registry, sources, helper, resources, styles, routes, bottomNav, nextConfig] =
  await Promise.all([
    read("features/glossary/components/medical-glossary-page.tsx"),
    read("features/glossary/content/medical-glossary.ts"),
    read("features/glossary/content/glossary-sources.ts"),
    read("features/glossary/content/terms/create-entries.ts"),
    read("features/resources/components/resources.tsx"),
    read("features/glossary/styles/medical-glossary.module.css"),
    read("lib/routes.ts"),
    read("components/layout/sidebar/app-sidebar.tsx"),
    read("next.config.ts"),
  ]);

const slugify = (term) =>
  term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const synthetic = [
  {
    id: "1",
    slug: "a1c",
    term: "A1C",
    definition: "Average glucose over two to three months.",
    aliases: ["HbA1c", "Hemoglobin A1C"],
    sourceIds: ["s"],
    contentStatus: "source-backed",
    topic: "Tests",
  },
  {
    id: "2",
    slug: "blood-glucose",
    term: "Blood glucose",
    definition: "Glucose in the blood at a particular time.",
    aliases: ["Blood sugar"],
    sourceIds: ["s"],
    contentStatus: "source-backed",
    topic: "Foundations",
  },
  {
    id: "3",
    slug: "continuous-glucose-monitor",
    term: "Continuous glucose monitor",
    abbreviation: "CGM",
    definition: "A sensor system that estimates glucose repeatedly.",
    sourceIds: ["s"],
    contentStatus: "source-backed",
    topic: "Tests",
  },
  {
    id: "4",
    slug: "metformin",
    term: "Metformin",
    definition: "A medicine used in Type 2 diabetes.",
    misspellings: ["metphormin"],
    sourceIds: ["s"],
    contentStatus: "source-backed",
    topic: "Medicines",
  },
];

test("registry contains a substantial focused glossary with unique stable identities", () => {
  assert.ok(
    seeds.length === 270,
    `expected exactly 270 diabetes-related terms, found ${seeds.length}`,
  );
  const terms = seeds.map(({ term }) => term.toLowerCase());
  const slugs = seeds.map(({ term }) => slugify(term));
  assert.equal(new Set(terms).size, terms.length);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.match(helper, /id: `GLOSSARY-\$\{slug\.toUpperCase\(\)\}`/);
});

test("glossary content stays diabetes-focused and includes searchable care terms", () => {
  assert.equal(seeds.length, 270);
  const terms = new Set(seeds.map(({ term }) => term));
  for (const term of [
    "Post-meal blood glucose",
    "Glycemic variability",
    "Time below range",
    "Dawn phenomenon",
    "Insulin pen",
    "Insulin pump",
    "CGM alert",
    "Diabetic foot exam",
    "Albuminuria",
    "Carbohydrate consistency",
    "Glycemic load",
    "Fasting blood glucose",
    "Continuous glucose monitor sensor",
    "Sick-day management",
    "C-peptide test",
    "Diabetes autoantibody test",
    "Alpha-glucosidase inhibitor",
    "Moderate-intensity activity",
    "Atherosclerosis",
    "Latent autoimmune diabetes in adults",
    "Neonatal diabetes mellitus",
    "Sensor glucose",
    "Insulin unit",
    "Microvascular disease",
    "Kussmaul breathing",
    "Jet injector",
    "Xerostomia",
    "Yeast infection",
    "Zinc transporter 8 autoantibody",
  ])
    assert.ok(terms.has(term), `missing diabetes-focused term: ${term}`);

  const combined = topicSources.join("\n");
  for (const removedTerm of [
    "Health insurance",
    "Insurance claim",
    "Clinical note",
    "Medical record",
    "Informed consent",
    "Telehealth",
    "Second opinion",
    "Emotional well-being",
  ])
    assert.doesNotMatch(combined, new RegExp(`\\"${removedTerm}\\"`));

  const focused = [
    { ...synthetic[0], term: "Fasting blood glucose", aliases: ["Fasting plasma glucose"] },
    { ...synthetic[1], term: "Continuous glucose monitor sensor", aliases: ["CGM sensor"] },
  ];
  assert.equal(searchGlossary(focused, "fasting plasma glucose")[0].term, "Fasting blood glucose");
  assert.equal(searchGlossary(focused, "CGM sensor")[0].term, "Continuous glucose monitor sensor");
});

test("every definition is present and public entries are source-backed", () => {
  assert.ok(seeds.every(({ definition }) => definition.trim().length > 15));
  assert.ok(
    seeds.every(({ sourceIds }) => sourceIds.length >= 2),
    "every glossary definition must be cross-checked against at least two sources",
  );
  assert.match(helper, /contentStatus: "source-backed"/);
  assert.doesNotMatch(registry, /drafted|archived/);
  for (const source of topicSources) assert.match(source, /SRC-/);
  assert.match(sources, /American Diabetes Association/);
  assert.match(sources, /National Institute of Diabetes/);
  assert.match(sources, /Centers for Medicare/);
});

test("search normalizes input and ranks exact, abbreviation, alias, prefix, and definition matches deterministically", () => {
  assert.equal(normalizeGlossaryQuery("  BLOOD   Sugar "), "blood sugar");
  assert.equal(searchGlossary(synthetic, "a1c")[0].term, "A1C");
  assert.equal(searchGlossary(synthetic, "CGM")[0].term, "Continuous glucose monitor");
  assert.equal(searchGlossary(synthetic, "blood sugar")[0].term, "Blood glucose");
  assert.equal(searchGlossary(synthetic, "contin")[0].term, "Continuous glucose monitor");
  assert.equal(searchGlossary(synthetic, "sensor")[0].term, "Continuous glucose monitor");
  assert.deepEqual(searchGlossary(synthetic, ""), synthetic);
});

test("conservative misspelling support is explicit rather than fuzzy", () => {
  assert.equal(searchGlossary(synthetic, "metphormin")[0].term, "Metformin");
  assert.deepEqual(searchGlossary(synthetic, "metfornin"), []);
  assert.ok(topicSources.some((source) => source.includes('misspellings: ["diabtes"]')));
});

test("A-to-Z browsing filters predictably and unavailable letters are disabled", () => {
  assert.deepEqual(
    filterGlossaryByLetter(synthetic, "A").map(({ term }) => term),
    ["A1C"],
  );
  assert.deepEqual(filterGlossaryByLetter(synthetic, "All"), synthetic);
  assert.match(page, /disabled=!available|disabled=\{!available\}/);
  assert.match(page, /aria-disabled=\{!available\}/);
  assert.match(page, /aria-pressed=\{selectedLetter === letter\}/);
});

test("rare initial letters are enabled only when a verified diabetes term exists", () => {
  const initials = new Set(seeds.map(({ term }) => term.charAt(0).toUpperCase()));
  for (const letter of ["J", "X", "Y", "Z"]) assert.ok(initials.has(letter));
  assert.equal(initials.has("Q"), false);
});

test("visible entries remain simple and comparisons render only when present", () => {
  assert.match(page, /<dt>/);
  assert.match(page, /<dd>/);
  assert.match(page, /entry\.commonlyConfusedWith \?/);
  assert.match(page, /<mark>\{entry\.commonlyConfusedWith\.term\}<\/mark>/);
  assert.match(styles, /\.confused\s*\{[^}]*background:/);
  assert.doesNotMatch(page, /pronunciation|quiz|score|badge|progress|personal notes/i);
});

test("the disclaimer is tucked behind a low-emphasis footer action", () => {
  assert.doesNotMatch(page, /className=\{styles\.boundary\}/);
  assert.match(page, /<footer className=\{styles\.glossaryFooter\}>/);
  assert.match(page, />\s*About this glossary\s*</);
  assert.match(page, /open=\{disclaimerOpen\}/);
  assert.match(page, /title="About this glossary"/);
  assert.match(page, /It does not interpret personal symptoms/);
  assert.doesNotMatch(styles, /\.entry\s*\{[^}]*border-bottom:/);
  assert.doesNotMatch(styles, /\.groups\s*\{[^}]*border-(?:top|bottom):/);
  assert.match(styles, /\.entry \.nextStep\s*\{[^}]*border-top:\s*0;/);
  assert.match(styles, /\.glossaryFooter\s*\{[^}]*padding-top:\s*0\.75rem;/);
});

test("no-results state uses exact wording and a deliberate query-free AI action", () => {
  assert.match(page, /Can’t find the word you’re looking for\? Ask Health Decoded AI\./);
  assert.match(page, /<AiTutorTrigger>Ask Health Decoded AI<\/AiTutorTrigger>/);
  assert.doesNotMatch(page, />\s*Clear search\s*</);
  assert.match(styles, /\.noResults button\s*\{[^}]*font-weight:\s*400;/);
  assert.match(page, /Your search will not be sent\s+to the AI guide/);
  assert.doesNotMatch(page, /href=.*\/ai|searchParams|URLSearchParams/);
});

test("search remains memory-only with no persistence, network, analytics, AI, or logging path", () => {
  const combined = `${page}\n${registry}`;
  assert.doesNotMatch(
    combined,
    /localStorage|sessionStorage|indexedDB|supabase|fetch\(|analytics|logging|services\/ai|useSearchParams|router\.push/iu,
  );
  assert.match(page, /useState\(""\)/);
});

test("page exposes accessible search, concise announcements, semantic lists, focus, and responsive contracts", () => {
  assert.match(page, /htmlFor="glossary-search"/);
  assert.match(page, /aria-label="Clear glossary search"/);
  assert.match(page, /aria-live="polite"/);
  assert.match(page, /headingRef\.current\?\.focus/);
  assert.match(styles, /@media \(max-width: 40rem\)/);
  assert.match(styles, /@media \(max-width: 24rem\)/);
  assert.match(styles, /prefers-reduced-motion/);
  assert.doesNotMatch(styles, /overflow-x:\s*auto/);
});

test("glossary results use a bounded desktop viewport with sticky letter headings", () => {
  assert.match(page, /aria-label="Glossary results"/);
  assert.match(page, /ref=\{resultsViewportRef\}/);
  assert.match(page, /resultsViewportRef\.current\.scrollTop = 0/);
  assert.match(styles, /max-height:\s*min\(68vh,\s*47\.5rem\)/);
  assert.match(styles, /overflow-y:\s*auto/);
  assert.match(styles, /overscroll-behavior:\s*contain/);
  assert.match(styles, /\.group > h2[\s\S]*position:\s*sticky;[\s\S]*top:\s*0;/);
  assert.match(page, /More words this way/);
  assert.match(page, /scroll-cue-arrows\.png/);
  assert.doesNotMatch(page, /setShowScrollCue|onScroll=/);
  assert.match(styles, /@keyframes scroll-cue-float/);
});

test("glossary artwork keeps its native aspect ratio and cannot intercept the page", () => {
  assert.match(page, /src="\/glossary\/glossary-background-wide-v2\.png"/);
  assert.match(page, /height=\{941\}/);
  assert.match(page, /width=\{1672\}/);
  assert.match(page, /sizes="100vw"/);
  assert.match(page, /className=\{styles\.glossaryContent\}/);
  assert.match(styles, /\.glossaryBackdrop\s*\{[\s\S]*height:\s*100%/);
  assert.match(styles, /\.glossaryBackdrop\s*\{[\s\S]*object-fit:\s*cover/);
  assert.match(styles, /\.glossaryBackdrop\s*\{[\s\S]*object-position:\s*center bottom/);
  assert.match(
    styles,
    /\.glossary\s*\{[\s\S]*margin-block-start:\s*calc\(0rem - var\(--glossary-shell-top\)\)/,
  );
  assert.match(styles, /\.glossary\s*\{[\s\S]*margin-inline:\s*calc\(50% - 50vw\)/);
  assert.match(styles, /\.glossary\s*\{[\s\S]*width:\s*100vw/);
  assert.match(styles, /\.glossaryBackdrop\s*\{[\s\S]*max-width:\s*none/);
  assert.match(styles, /\.glossaryContent\s*\{[\s\S]*max-width:\s*80\.5rem/);
  assert.match(
    styles,
    /width:\s*min\(calc\(100% - var\(--glossary-gutter\) - var\(--glossary-gutter\)\),\s*80\.5rem\)/,
  );
  assert.match(styles, /pointer-events:\s*none/);
  assert.doesNotMatch(styles, /\.glossaryBackdrop\s*\{[^}]*object-fit:\s*fill/);
  assert.doesNotMatch(styles, /\.glossaryBackdrop\s*\{[^}]*mask-image:/);
});

test("glossary artwork uses a Next.js-allowed image quality", () => {
  assert.match(page, /quality=\{90\}/);
  assert.match(nextConfig, /qualities:\s*\[75,\s*90\]/);
});

test("primary navigation provides glossary access without a duplicate Resources card", () => {
  assert.doesNotMatch(resources, /href="\/glossary"/);
  assert.match(routes, /href: "\/glossary"/);
  assert.match(routes, /label: "Glossary"/);
  assert.match(bottomNav, /<ExpandableRow pathname=\{pathname\} route=\{route\} \/>/);
});
