import { describe, expect, it } from 'vitest';
import {
  isExcludedRegionalVoice,
  isLocalIndonesianVoice,
  normalizeLang,
  selectLocalIndonesianVoice
} from './voice';

describe('voice selection (local Indonesian only)', () => {
  it('normalizes underscores and casing', () => {
    expect(normalizeLang('id_ID')).toBe('id-id');
    expect(normalizeLang('in_ID')).toBe('in-id');
    expect(normalizeLang(' ID-id ')).toBe('id-id');
  });

  it('accepts id-ID, id_ID, in-ID, in_ID when localService is true', () => {
    for (const lang of ['id-ID', 'id_ID', 'in-ID', 'in_ID', 'id', 'in']) {
      expect(isLocalIndonesianVoice({ lang, name: 'Android TTS', localService: true })).toBe(true);
    }
  });

  it('rejects remote voices even if Indonesian', () => {
    expect(isLocalIndonesianVoice({ lang: 'id-ID', name: 'Google Cloud ID', localService: false })).toBe(false);
    expect(isLocalIndonesianVoice({ lang: 'in_ID', name: 'Remote ID', localService: undefined })).toBe(false);
  });

  it('rejects regional Javanese/Sundanese and other languages', () => {
    expect(isExcludedRegionalVoice({ lang: 'jv-ID', name: 'Javanese', localService: true })).toBe(true);
    expect(isExcludedRegionalVoice({ lang: 'su-ID', name: 'Sundanese', localService: true })).toBe(true);
    expect(isExcludedRegionalVoice({ lang: 'id-ID', name: 'Bahasa Jawa', localService: true })).toBe(true);
    expect(isLocalIndonesianVoice({ lang: 'jv-ID', name: 'Javanese', localService: true })).toBe(false);
    expect(isLocalIndonesianVoice({ lang: 'en-US', name: 'English US', localService: true })).toBe(false);
  });

  it('prefers local id-ID over legacy in-ID and ignores remote voices first in list', () => {
    const voices = [
      { lang: 'id-ID', name: 'Remote ID', localService: false },
      { lang: 'en-US', name: 'English', localService: true },
      { lang: 'in_ID', name: 'Xiaomi Legacy', localService: true },
      { lang: 'id_ID', name: 'Local Standard', localService: true }
    ];
    expect(selectLocalIndonesianVoice(voices)?.name).toBe('Local Standard');
  });

  it('falls back to legacy in_ID when id-ID is absent (actual Chrome Xiaomi)', () => {
    const voices = [
      { lang: 'id-ID', name: 'Remote ID', localService: false },
      { lang: 'jv-ID', name: 'Javanese', localService: true },
      { lang: 'in_ID', name: 'Google Speech Services', localService: true }
    ];
    expect(selectLocalIndonesianVoice(voices)?.name).toBe('Google Speech Services');
  });

  it('returns null when only remote or non-Indonesian voices exist', () => {
    expect(
      selectLocalIndonesianVoice([
        { lang: 'id-ID', name: 'Remote ID', localService: false },
        { lang: 'en-GB', name: 'English UK', localService: true },
        { lang: 'su-ID', name: 'Sunda', localService: true }
      ])
    ).toBeNull();
    expect(selectLocalIndonesianVoice([])).toBeNull();
  });
});
