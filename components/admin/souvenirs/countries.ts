import { stampFor } from '@/vendor/bengali-pixel-stamps/bengali-pixel-stamps';

// The hundred countries with the most people online, plus every country
// already in the guestbook. Ordered by audience.
export const hundred = [
  'CN', 'IN', 'US', 'ID', 'BR', 'RU', 'NG', 'JP', 'PK', 'BD', 'MX', 'PH', 'VN', 'EG', 'DE', 'TR', 'IR',
  'GB', 'FR', 'TH', 'IT', 'KR', 'ES', 'ET', 'PL', 'AR', 'CO', 'ZA', 'CA', 'UA', 'SA', 'MA', 'MY', 'KE',
  'DZ', 'IQ', 'PE', 'UZ', 'VE', 'MM', 'TZ', 'GH', 'AU', 'NL', 'KZ', 'TW', 'AF', 'SD', 'RO', 'NP', 'CL',
  'EC', 'LK', 'UG', 'CM', 'GT', 'CI', 'AO', 'SY', 'BE', 'SE', 'CZ', 'PT', 'GR', 'DO', 'HU', 'TN', 'BO',
  'AZ', 'IL', 'AE', 'BY', 'AT', 'CH', 'SN', 'CU', 'JO', 'HN', 'DK', 'RS', 'FI', 'NO', 'SG', 'SK', 'IE',
  'NZ', 'BG', 'ZM', 'LB', 'PY', 'KH', 'KG', 'YE', 'SV', 'HR', 'CR', 'GE', 'LT', 'PA', 'LV',
] as const;

// The stamp capitals run A to Z. Names with accents or more than
// fourteen letters get a plain or shorter form.
const short: Record<string, string> = {
  AE: 'EMIRATES',
  CI: 'IVORY COAST',
  DO: 'DOMINICAN REP.',
  TR: 'TURKIYE',
};

export function latinName(code: string) {
  return short[code] ?? stampFor(code)!.name.toUpperCase();
}
