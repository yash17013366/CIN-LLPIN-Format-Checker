## **03 — System Architecture**

### **Prompt**

i want to build this project using react, typescript and vite with a clean separation between the validation logic and the user interface, help me design a maintainable architecture for bulk cin and llpin validation, i want independent parsers, normalisation utilities, validation functions, error handling, result types and csv export functionality, keep the implementation lightweight and avoid unnecessary backend dependencies because the application should work completely client side, explain the architecture and suggest a sensible folder structure before implementation

### **ChatGPT Answer**

For this project, use a modular, client-side TypeScript architecture with React + Vite where **the validation engine works independently of React**. React only handles input, displays structured results, and triggers exports. No backend, database, or API layer is needed.

**1. Recommended architecture**
- **React UI Layer:** Bulk input, dashboard, result cards, filters, CSV export.
- **Application Layer:** Batch processing, result aggregation, duplicate detection.
- **Core Validation Engine:** Independent CIN module (parser, validator, decoder) and LLPIN module (parser, validator, decoder), plus shared normalization, classification, structured errors, types, and reference datasets.

**2. Suggested folder structure**
- `src/app/` (`App.tsx`, `main.tsx`)
- `src/components/` (`layout/`, `input/`, `results/`, `common/`)
- `src/core/` (`types/`, `normalization/`, `classification/`, `validators/cin/`, `validators/llpin/`, `batch/`, `errors/`)
- `src/data/` (`states.ts`, `companyTypes.ts`, `nicCodes.ts`)
- `src/services/exportCsv.ts`, `src/hooks/useValidation.ts`, `src/utils/duplicateDetection.ts`, `src/tests/`

**3. Module responsibilities**
- **Normalization (`normalizeIdentifier.ts`):** Trim outer whitespace, uppercase, preserve original input, and avoid silently removing invalid internal characters.
- **Classification (`classifyIdentifier.ts`):** Route 21-char inputs to CIN, `AAA-1234` / `AAA1234` to LLPIN, and others to `UNKNOWN`.
- **CIN & LLPIN modules:** Keep parser, validator, and decoder separate; never reuse CIN assumptions for LLPIN.
- **Standardised result types:** Return a consistent `IdentifierResult` interface across CIN, LLPIN, and UNKNOWN so the dashboard, filters, and CSV exporter work uniformly, keeping `verificationStatus: "NOT_CHECKED"` independent.
- **Bulk processing (`processBatch.ts`):** Split lines, skip empty lines while preserving original line numbers, process each record independently so one failure doesn't stop the batch.
- **Error handling:** Use structured error codes (`INVALID_LENGTH`, `INVALID_LISTING_STATUS`, `INVALID_STATE_CODE`, `INVALID_YEAR`, `INVALID_COMPANY_TYPE`, `INVALID_LLPIN_FORMAT`, `DUPLICATE_IDENTIFIER`, etc.), allow multiple errors per record, and keep warnings separate from errors.
- **CSV export (`exportCsv.ts`):** Export structured results locally via Blob download, escape commas/quotes/newlines, preserve leading zeros, and neutralise spreadsheet formula injection (`=`, `+`, `-`, `@`).

**4. Lightweight state & dependencies**
Use React hooks (`useValidation.ts`) rather than Redux/Zustand. Core dependencies: React, TypeScript, Vite, Tailwind CSS, Lucide React, and Vitest. Keep the boundary clean between input processing, validation, reference data, result generation, UI presentation, and CSV export.
