import { stampFor } from '@/vendor/bengali-pixel-stamps/bengali-pixel-stamps';
import { visitors } from './visitors';
import { europe } from './europe';
import { routes } from './routes';

// Countries represented in the guestbook, then the highest remaining 2019
// arrivals in the country pack. UN Tourism via World Bank, CC BY 4.0.
// https://data.worldbank.org/indicator/ST.INT.ARVL
export const carvings = { ...visitors, ...europe, ...routes };
export type Edition = keyof typeof carvings | 'BD';

export const catalogue = (Object.keys(carvings) as (keyof typeof carvings)[])
  .map((code) => ({ code, country: stampFor(code)!, place: carvings[code][0] }))
  .sort((a, b) => a.country.name.localeCompare(b.country.name, 'en'));
