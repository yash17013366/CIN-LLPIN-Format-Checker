export const MIN_INCORPORATION_YEAR = 1850;
export const NEW_ROC_EFFECTIVE_YEAR = 2026;

/**
 * State & RoC codes accepted in 21-char CINs (positions 7–8).
 * Includes both older and newer spellings (OR/OD, TG/TS, UR/UT, etc.).
 */
export const STATE_CODES: Record<string, string> = {
  AN: 'Andaman and Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CG: 'Chhattisgarh',
  CT: 'Chhattisgarh',
  DC: 'Delhi',
  DD: 'Daman and Diu',
  DL: 'Delhi',
  DN: 'Dadra and Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu and Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LA: 'Ladakh',
  LD: 'Lakshadweep',
  ME: 'Maharashtra',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MR: 'Maharashtra',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OD: 'Odisha',
  OR: 'Odisha',
  PB: 'Punjab',
  PN: 'Pune, Maharashtra',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TG: 'Telangana',
  TN: 'Tamil Nadu',
  TR: 'Tripura',
  TS: 'Telangana',
  TZ: 'Coimbatore, Tamil Nadu',
  UA: 'Uttarakhand',
  UK: 'Uttarakhand',
  UP: 'Uttar Pradesh',
  UR: 'Uttarakhand',
  UT: 'Uttarakhand',
  UW: 'Uttar Pradesh',
  WB: 'West Bengal',
  WR: 'West Bengal',
};

/**
 * RoC codes introduced on 16 Feb 2026. Pairing any of these with an
 * incorporation year earlier than 2026 emits a "please verify" warning.
 */
export const POST_FEB_2026_ROC_CODES = new Set<string>(['DC', 'MR', 'ME', 'UW', 'WR']);

export interface CompanyTypeInfo {
  label: string;
  /** Null for GOI, SGC, NPL because they do not encode public vs. private */
  ownershipClass: 'Private' | 'Public' | null;
}

export const COMPANY_TYPES: Record<string, CompanyTypeInfo> = {
  PTC: { label: 'Private Limited Company', ownershipClass: 'Private' },
  PLC: { label: 'Public Limited Company', ownershipClass: 'Public' },
  OPC: { label: 'One Person Company', ownershipClass: 'Private' },
  NPL: { label: 'Section 8 / Non-Profit Company', ownershipClass: null },
  GOI: { label: 'Government of India Undertaking', ownershipClass: null },
  SGC: { label: 'State Government Company', ownershipClass: null },
  FTC: { label: 'Foreign Subsidiary (Private)', ownershipClass: 'Private' },
  FLC: { label: 'Financial Lease Company (Public)', ownershipClass: 'Public' },
  GAP: { label: 'General Association (Public)', ownershipClass: 'Public' },
  GAT: { label: 'General Association (Private)', ownershipClass: 'Private' },
  ULL: { label: 'Public Limited Company (Unlimited Liability)', ownershipClass: 'Public' },
  ULT: { label: 'Private Limited Company (Unlimited Liability)', ownershipClass: 'Private' },
};
