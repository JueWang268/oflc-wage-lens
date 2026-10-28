# How salary detection works

The extension extracts advertised base pay. It does not estimate market pay or
decide what an employer should offer. Parsing and comparison run locally, without
AI calls or sending job-page text to a server. The website takes manually entered
pay; it does not scrape job postings.

## Decision order

1. **Recognize a job page.** Automatic display uses JobPosting metadata, known ATS
   detail URLs, or a role heading with job sections and application context.
   Listing pages do not auto-open; the toolbar can open the panel manually.
2. **Prefer structured salary.** For the selected JobPosting JSON-LD record,
   accept valid `baseSalary` entries with `currency: "USD"`, a recognized pay
   period, and positive ordered amounts. A valid structured salary takes
   precedence over visible text, even if they disagree.
3. **Fall back to visible text.** If the selected record has no usable salary,
   inspect the first main/article/job container, or the body, up to 250,000
   characters. Multiple JobPosting records disable this shared-text fallback to
   avoid mixing different jobs.
4. **Identify amount-local context.** Recognize dollar/USD amounts, ranges, and
   `k` shorthand. Separate sentences and compensation clauses while preserving
   decimal points and thousands separators. Inspect labels before and after an
   amount to exclude identifiable bonuses, equity, commissions, stipends,
   relocation, total compensation, and foreign currencies. Period labels are
   considered within the amount's clause, with preceding labels checked first.
5. **Annualize and select.** Hourly pay uses 2,080 hours; monthly, weekly and daily
   pay use 12, 52 and 260 respectively. Missing periods may be inferred as annual
   for amounts of at least $15,000 with salary/base-pay/compensation or explicit
   USD context; the panel warns about this inference. The first valid candidate
   is selected, not the highest, average, midpoint, or a confidence-ranked choice.
   Other candidates remain in the dropdown. Manual edits override detection.
6. **Resolve the worksite separately.** Structured US-compatible addresses take
   precedence over text matches. A recognized remote listing without a structured
   worksite stays unresolved, including when other structured metadata exists.
   The user must select the actual worksite. Salary candidates are not
   automatically paired with geographic pay zones.
7. **Compare both endpoints.** Compare annual salary cents with the selected
   area's four wage thresholds. A range can span tiers; an open-ended figure
   classifies only its known floor. The extension uses Software Developers
   (SOC 15-1252); the website supports selecting other occupations.

## October 27 fixes

| Previous failure | New behavior |
| --- | --- |
| `Annual salary: $120,000. Monthly bonus: $1,000` borrowed the bonus period and became $1,440,000/year. | Separate clauses preserve $120,000/year. |
| `$20,000 signing bonus. Base salary: $120,000 per year` selected the bonus. | Trailing bonus labels exclude $20,000; select $120,000/year. |
| Adding incomplete JobPosting metadata to a remote page caused headquarters to become its worksite. | Remote detection also applies when structured location fields are missing. |
| Editing one hourly endpoint reparsed and rounded the untouched annual endpoint across a tier boundary. | Only the edited endpoint is converted; retain the untouched canonical annual amount. |
| Switching the map to hourly with blank/invalid pay kept the annual input step. | Unit changes always update input constraints; hourly arrows increment by $0.01. |

## Remaining limitations

- This is heuristic parsing, not comprehensive language understanding. Unusual
  formatting, ambiguous labels, conflicting periods or unrecognized currencies
  can still produce missing or incorrect candidates. Review the evidence.
- Structured metadata may be stale or disagree with the visible posting. There
  is no disagreement warning or confidence score yet.
- Multi-location pages require manual confirmation that the selected salary
  belongs to the selected worksite. First-candidate selection is not semantic
  ranking, and location matching is not a nationwide street-address geocoder.
- The extension does not infer occupation from duties; a non-software job needs
  the appropriate occupation comparison in the website.
- A displayed tier is a comparison with published thresholds, not an official
  determination of a job's wage level or eligibility.

Implementation: `extension/core.js` handles extraction and comparison;
`extension/content.js` chooses candidates and manages page/UI state;
`website/dist/app.js` handles the map's manual pay controls.
