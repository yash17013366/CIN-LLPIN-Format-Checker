import { describe, expect, it } from 'vitest';
import { parseCin } from '../cinParser';

const YEAR = 2026;

describe('parseCin', () => {
  it('Case 1: validates standard unlisted PTC CIN', () => {
    const res = parseCin('U74999MH2020PTC123456', YEAR);
    expect(res.isFormatValid).toBe(true);
    expect(res.issues).toEqual([]);
    expect(res.decoded).toEqual({
      listing: { code: 'U', label: 'Unlisted' },
      industryCode: '74999',
      state: { code: 'MH', name: 'Maharashtra' },
      year: '2020',
      companyType: {
        code: 'PTC',
        label: 'Private Limited Company',
        ownershipClass: 'Private',
      },
      registrationNumber: '123456',
    });
  });

  it('Case 2: validates standard listed PLC CIN', () => {
    const res = parseCin('L17110MH1973PLC019786', YEAR);
    expect(res.isFormatValid).toBe(true);
    expect(res.issues).toEqual([]);
    expect(res.decoded?.listing).toEqual({ code: 'L', label: 'Listed' });
    expect(res.decoded?.companyType.ownershipClass).toBe('Public');
  });

  it('Case 3: validates unlisted OPC CIN', () => {
    const res = parseCin('U72900KA2019OPC123456', YEAR);
    expect(res.isFormatValid).toBe(true);
    expect(res.issues).toEqual([]);
    expect(res.decoded?.companyType.code).toBe('OPC');
    expect(res.decoded?.companyType.ownershipClass).toBe('Private');
  });

  it('Case 4: does not infer Public/Private for NPL', () => {
    const res = parseCin('U85300DL2018NPL123456', YEAR);
    expect(res.isFormatValid).toBe(true);
    expect(res.issues).toEqual([]);
    expect(res.decoded?.companyType.ownershipClass).toBeNull();
  });

  it('Case 5: does not infer Public/Private for GOI and SGC', () => {
    for (const cin of ['L23201MH1959GOI011388', 'U40100GJ2005SGC045678']) {
      const res = parseCin(cin, YEAR);
      expect(res.isFormatValid).toBe(true);
      expect(res.issues).toEqual([]);
      expect(res.decoded?.companyType.ownershipClass).toBeNull();
    }
  });

  it('Case 6: validates FTC (Foreign Subsidiary) and FLC (Financial Lease Company (Public))', () => {
    const ftc = parseCin('U72200HR2015FTC054321', YEAR);
    expect(ftc.isFormatValid).toBe(true);
    expect(ftc.decoded?.companyType.label).toBe('Foreign Subsidiary (Private)');

    const flc = parseCin('L65990MH2010FLC200123', YEAR);
    expect(flc.isFormatValid).toBe(true);
    expect(flc.issues).toEqual([]);
    expect(flc.decoded?.companyType.label).toBe('Financial Lease Company (Public)');
    expect(flc.decoded?.companyType.ownershipClass).toBe('Public');
  });

  it('Case 7: validates GAP, GAT, ULL, ULT', () => {
    for (const cin of [
      'U91990TN2012GAP085123',
      'U91990TN2012GAT085124',
      'U67120WB2008ULL123456',
      'U67120WB2008ULT123457',
    ]) {
      const res = parseCin(cin, YEAR);
      expect(res.isFormatValid).toBe(true);
      expect(res.issues).toEqual([]);
    }
  });

  it('Case 8: validates legacy/regional state codes OR, TG, DD, LA', () => {
    for (const cin of [
      'U74999OR2005PTC008123',
      'U72200TG2015PTC099123',
      'U24100DD2000PTC001234',
      'U74999LA2021PTC000123',
    ]) {
      const res = parseCin(cin, YEAR);
      expect(res.isFormatValid).toBe(true);
      expect(res.issues).toEqual([]);
    }
  });

  it('Case 13: rejects wrong CIN length (20 or 22 chars)', () => {
    expect(parseCin('U74999MH2020PTC12345', YEAR).issues[0]?.code).toBe('INVALID_LENGTH');
    expect(parseCin('U74999MH2020PTC1234567', YEAR).issues[0]?.code).toBe('INVALID_LENGTH');
  });

  it('Case 14: reports invalid Listing Status at position 1', () => {
    const res = parseCin('X74999MH2020PTC123456', YEAR);
    expect(res.isFormatValid).toBe(false);
    expect(res.issues[0]).toMatchObject({ startPos: 1, endPos: 1, code: 'INVALID_LISTING' });
  });

  it('Case 15: reports invalid Industry Code at position 4', () => {
    const res = parseCin('U74A99MH2020PTC123456', YEAR);
    expect(res.isFormatValid).toBe(false);
    expect(res.issues[0]).toMatchObject({ startPos: 4, endPos: 4, code: 'INVALID_INDUSTRY_CODE' });
  });

  it('Case 16: reports invalid State Code at positions 7-8', () => {
    const res = parseCin('U74999XX2020PTC123456', YEAR);
    expect(res.isFormatValid).toBe(false);
    expect(res.issues[0]).toMatchObject({ startPos: 7, endPos: 8, code: 'INVALID_STATE_CODE' });
  });

  it('Case 17: reports invalid Year character at position 11', () => {
    const res = parseCin('U74999MH20A0PTC123456', YEAR);
    expect(res.isFormatValid).toBe(false);
    expect(res.issues[0]).toMatchObject({ startPos: 11, endPos: 11, code: 'INVALID_YEAR' });
  });

  it('Case 18: reports invalid Company Type at positions 13-15', () => {
    const res = parseCin('U74999MH2020XYZ123456', YEAR);
    expect(res.isFormatValid).toBe(false);
    expect(res.issues[0]).toMatchObject({ startPos: 13, endPos: 15, code: 'INVALID_COMPANY_TYPE' });
  });

  it('Case 19: reports invalid Registration Number at position 21', () => {
    const res = parseCin('U74999MH2020PTC12345Z', YEAR);
    expect(res.isFormatValid).toBe(false);
    expect(res.issues[0]).toMatchObject({ startPos: 21, endPos: 21, code: 'INVALID_REG_NUMBER' });
  });

  it('Case 20: reports multiple simultaneous errors in one CIN', () => {
    const res = parseCin('X74A99XX2020XYZ12345Z', YEAR);
    expect(res.isFormatValid).toBe(false);
    expect(res.issues.map((i) => i.code)).toEqual([
      'INVALID_LISTING',
      'INVALID_INDUSTRY_CODE',
      'INVALID_STATE_CODE',
      'INVALID_COMPANY_TYPE',
      'INVALID_REG_NUMBER',
    ]);
  });

  it('Case 30: flags listing contradiction L + PTC as warning', () => {
    const res = parseCin('L74999MH2020PTC123456', YEAR);
    expect(res.isFormatValid).toBe(true);
    expect(res.issues[0]?.code).toBe('LISTING_TYPE_CONTRADICTION');
    expect(res.issues[0]?.severity).toBe('warning');
  });

  it('Case 31: flags listing contradiction L + OPC/FTC/GAT/ULT as warning', () => {
    for (const type of ['OPC', 'FTC', 'GAT', 'ULT']) {
      const res = parseCin(`L74999MH2020${type}123456`, YEAR);
      expect(res.isFormatValid).toBe(true);
      expect(res.issues[0]?.code).toBe('LISTING_TYPE_CONTRADICTION');
      expect(res.issues[0]?.severity).toBe('warning');
    }
  });

  it('Case 35: accepts PN, TZ, and new Feb 2026 RoC codes with year >= 2026', () => {
    for (const cin of [
      'U74999PN2020PTC123456',
      'U74999TZ2020PTC123456',
      'U74999DC2026PTC123456',
      'U74999MR2026PTC123456',
      'U74999ME2026PTC123456',
      'U74999UW2026PTC123456',
      'U74999WR2026PTC123456',
    ]) {
      const res = parseCin(cin, YEAR);
      expect(res.isFormatValid).toBe(true);
      expect(res.issues).toEqual([]);
    }
  });

  it('Case 36: emits "please verify" warning when DC/MR/ME/UW/WR is paired with year < 2026', () => {
    for (const code of ['DC', 'MR', 'ME', 'UW', 'WR']) {
      const res = parseCin(`U74999${code}2025PTC123456`, YEAR);
      expect(res.isFormatValid).toBe(true);
      expect(res.issues).toHaveLength(1);
      expect(res.issues[0]?.code).toBe('STATE_YEAR_MISMATCH');
      expect(res.issues[0]?.severity).toBe('warning');
      expect(res.issues[0]?.message).toContain('please verify');
    }
  });

  it('Case 37: accepts old and new state spellings equally without warning', () => {
    for (const cin of [
      'U74999OR2005PTC008123',
      'U74999OD2005PTC008123',
      'U72200TG2015PTC099123',
      'U72200TS2015PTC099123',
      'U74999UR2010PTC001234',
      'U74999UT2010PTC001234',
    ]) {
      const res = parseCin(cin, YEAR);
      expect(res.isFormatValid).toBe(true);
      expect(res.issues).toEqual([]);
    }
  });

  it('Case 38: enforces year bounds 1850..currentYear', () => {
    expect(parseCin('U74999MH1849PTC123456', YEAR).issues[0]).toMatchObject({
      startPos: 9,
      endPos: 12,
      code: 'INVALID_YEAR',
    });
    expect(parseCin('U74999MH2099PTC123456', YEAR).issues[0]).toMatchObject({
      startPos: 9,
      endPos: 12,
      code: 'INVALID_YEAR',
    });
    expect(parseCin('U74999MH1850PTC123456', YEAR).isFormatValid).toBe(true);
    expect(parseCin('U74999MH2026PTC123456', YEAR).isFormatValid).toBe(true);
  });
});
