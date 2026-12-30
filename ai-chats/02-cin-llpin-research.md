## **02 — CIN and LLPIN Research**

### **Prompt**

before implementing the cin checker i want to properly understand the indian cin and llpin formats, research the structure of a 21 character cin, explain every position and what it represents, including listing status, industry code, state or roc code, incorporation year, company type and registration number, also explain the llpin structure and its limitations, identify possible edge cases and common mistakes that a basic regex validator could miss, please distinguish between format validation and actual mca record verification

### **ChatGPT Answer**

Before building the validator, there is one important concept to understand: a CIN is a structured identifier that contains information about a company, while an LLPIN is primarily a unique identification number, not an encoded profile of an LLP.

**1. CIN — Corporate Identification Number**

A 21-character alphanumeric identifier allotted by the Registrar of Companies (ROC) under the Ministry of Corporate Affairs (MCA), e.g., `U72900KA2020PTC134567`:
- **Position 1 (1 char) — Listing status:** `L` (Listed) or `U` (Unlisted). This is the CIN listing indicator, not current operational status (an unlisted company can be active or struck off; a listed company can be delisted).
- **Positions 2–6 (5 chars) — Industry code:** Numeric NIC code (note NIC-2004 vs NIC-2008 differences; five digits alone do not prove a valid classification).
- **Positions 7–8 (2 chars) — State code:** Registration state/UT (e.g., `MH`, `KA`, `DL`, `TN`, `TG`, `GJ`, `UP`, `WB`). Validate against an explicit state/UT mapping rather than any two letters.
- **Positions 9–12 (4 chars) — Incorporation year:** Four numeric digits; must be plausible and not a future year.
- **Positions 13–15 (3 chars) — Company type:** Controlled dictionary (`PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `FLC`, `FTC`, etc.). Don't assume `PLC` automatically means listed.
- **Positions 16–21 (6 chars) — ROC registration number:** Six numeric digits; leading zeros (e.g., `000260`) are significant, so always treat it as a string, never an integer.

**2. LLPIN — Limited Liability Partnership Identification Number**

Identifies an LLP under the LLP Act, 2008. Commonly represented as `AAA-1234` (3 alphabetic characters + hyphen separator + 4 numeric characters).
- Encodes entity type (LLP) and registration sequence only.
- Does **not** encode listing status, industry, state, incorporation year, LLP name, registered office, or current status.
- Never manufacture state, incorporation year, or industry information from LLPIN characters.

**3. Format validation vs actual MCA verification**

- **Level 1 (Format validation — local):** Checks length, character positions, valid listing indicator, recognised state code, plausible year, recognised company-type code, and LLPIN structure. Result: structurally valid or invalid.
- **Level 2 (MCA record verification — registry required):** Checks whether the identifier actually exists in MCA records and retrieves entity name, incorporation date, current status, and registered office.

For FileSure, display Format validation (`Valid`) and MCA verification (`Not checked`) separately so users never confuse a regex/format check with official legal verification.

**4. Edge cases a basic regex validator could miss**

- `ZZ` as state code (two letters, but not recognised).
- `0000` or future incorporation year.
- Unknown company type or unknown NIC code.
- Leading zeros dropped by integer conversion.
- Lowercase inputs and outer whitespace.
- Hyphens in CIN or internal spaces.
- Duplicate entries and historical/legacy state codes (`OR`/`OD`, `TG`/`TS`, `UR`/`UT`).
- Structurally valid CIN that does not exist on MCA.

**5. Recommended validation stages**

Separate the engine into: Stage 1 (Structural validation), Stage 2 (Semantic validation), and Stage 3 (Optional registry verification), distinguishing `VALID_FORMAT`, `INVALID_FORMAT`, `VALID_FORMAT_UNVERIFIED`, `VERIFIED_MCA`, `MCA_RECORD_NOT_FOUND`, and `VERIFICATION_UNAVAILABLE`.
