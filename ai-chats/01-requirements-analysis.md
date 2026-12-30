## **01 — Requirements Analysis**

### **Prompt**

i have been given a take home assignment by filesure to build a cin and llpin format checker, the idea is to create a professional web application where users can paste multiple indian company cin numbers and llpins one per line and get a detailed breakdown of each identifier, it should identify whether the format is valid or invalid, explain what each section means, identify the company or llp type, listing status, state and incorporation year wherever applicable, i want you to first understand the actual assignment requirements and help me identify what a good production ready solution should include, think from the perspective of a ca or legal professional who would use this tool regularly

### **ChatGPT Answer**

The first thing I would establish is that this should not be treated as a simple regex validation project.

You are building a professional identifier-analysis tool for people who regularly work with Indian company and LLP registration details. Think of a Chartered Accountant checking a client's CIN, a company secretary reviewing incorporation documents, or a lawyer verifying an entity's registration information.

These users don't just want to know whether a number is valid. They want to understand what the number represents, identify mistakes quickly, and have confidence in the information presented.

My recommendation is to approach this as a small production-grade SaaS product, with a deliberately limited scope that you can execute within the take-home assignment timeline.

**1. What FileSure is actually asking you to build**

Core assignment requirements (Must have):
- Accept multiple CINs and LLPINs in a single input (one identifier per line).
- Identify whether each entry is a CIN or LLPIN.
- Validate the identifier's format and clearly classify valid and invalid entries.
- Explain invalid entries with specific error messages.
- Break down the identifier into its constituent sections.
- Identify company or LLP type, listed/unlisted status, state, and incorporation year wherever applicable.

Submission requirements (Mandatory):
- Publicly accessible deployment (no login required).
- Public GitHub repository containing the source code.
- Every AI conversation preserved as an unedited share link and Markdown export inside `ai-chats/`.
- A 5–10-minute walkthrough video demonstrating the application.

Evaluation weights: AI steering (35%), Architecture (20%), Functionality (20%), Presentation (15%), Design (10%).

**2. Understand the actual Indian identifier formats**

A. **CIN — Corporate Identification Number:** 21-character alphanumeric identifier (e.g., `U74140MH2020PTC123456`).
- Position 1 (1 char): Listing status (`L` = Listed, `U` = Unlisted)
- Positions 2–6 (5 chars): Industry code (NIC industry classification)
- Positions 7–8 (2 chars): State code (Registration state/UT)
- Positions 9–12 (4 chars): Incorporation year
- Positions 13–15 (3 chars): Company type (`PTC`, `PLC`, etc.)
- Positions 16–21 (6 chars): ROC number (Registration sequence)

One important point: the first character represents listing status, not the company's current operational status. A company can be unlisted and active, or unlisted and struck off.

B. **LLPIN — Limited Liability Partnership Identification Number:** Commonly documented format `AAA-1234` (three alphabetic characters + four numeric characters). An LLPIN does not encode listing status, industry classification, state of registration, incorporation year, or LLP legal category. Never invent a state or incorporation year for an LLP by trying to decode its identifier.

**3. The most important product distinction: validation vs verification**

- **Level 1 — Format validation:** Checks structure, length, character positions, recognised listing-status character, recognised state code, plausible year, and recognised company-type code.
- **Level 2 — Registry verification:** Checks whether the identifier actually exists in MCA records (registered entity name, current status, registered office, incorporation date).

These must never be presented as the same thing. Implement deterministic format validation thoroughly and never claim MCA verification unless you actually integrate an authoritative source.

**4. What a production-ready application should include**

- **Input experience:** Multiple identifiers one per line, mixed CIN and LLPIN, automatic trimming, empty-line handling, duplicate detection, pasting from Excel (including comma/tab-separated data), clear input counter, sample data, Validate/Clear buttons.
- **Results dashboard:** Summary counts (Total, Valid format, Invalid format, CIN, LLPIN, Duplicates), search by identifier, filters, CSV export.
- **Individual identifier breakdown:** Component-level breakdown for valid CINs; specific, actionable errors for invalid entries (and report multiple errors per identifier rather than stopping at the first error).
- **Professional error handling:** Handle empty input, spaces, lowercase, duplicates, random text, PAN entered instead of CIN, very long input, mixed batches, multiple blank lines, Unicode characters, and preserve original alongside normalized input.
- **Export and reporting:** CSV export containing every identifier, status, component breakdown, errors, export timestamp, and verification disclaimer.

**5. Validation engine architecture**

Use a deterministic validation engine (pure TypeScript functions + JSON reference datasets) rather than an LLM, with React + TypeScript + Vite + Vitest on the client side. Keep validation rules independent of UI components.

**6. Domain-level decisions that will impress a CA**

1. Don't confuse company type with listing status.
2. Don't treat the NIC code as a company name or verified business activity.
3. Don't assume every three-letter company-type code is valid.
4. Don't confuse ROC registration number with CIN.
5. Don't confuse valid format with active company status.
6. Don't infer LLP details from the LLPIN.
7. Don't silently discard suspicious records.

**7. Testing strategy & standardized result schema**

Test valid CIN, invalid CIN, CIN edge cases (future year, zero year, malformed NIC, unknown type), valid/invalid LLPIN, input handling (empty, whitespace, lowercase, duplicates), bulk processing (1, 10, 100, 500 identifiers), security (long strings, HTML/script, Unicode), and CSV export. Standardize the JSON result structure so the frontend never needs to understand validation rules.

**8. Design direction & production-ready checklist**

Use a calm, light compliance SaaS layout (white/light grey surfaces, dark charcoal typography, restrained accent colour, green/red/amber semantic status, monospace font for identifiers, responsive layout, keyboard accessibility). Prioritize deterministic validators, component breakdown, multiple error explanations, bulk processing, responsive UI, CSV export, duplicate detection, and a clear validation methodology panel.

**9. My final recommendation**

Optimise for correctness first, professional usability second, and additional features third. Establish a definitive product specification and validation rulebook before writing code so the evaluator sees a credible FileSure product.
