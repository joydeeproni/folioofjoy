import * as b1 from './batch-1';
import * as b2 from './batch-2';
import * as b3 from './batch-3';
import * as b4 from './batch-4';
import * as b5 from './batch-5';
import * as b6 from './batch-6';
import * as b7 from './batch-7';
import * as b8 from './batch-8';
import * as b9 from './batch-9';
import * as r1 from './redraw-1';
import * as r2 from './redraw-2';
import * as r3 from './redraw-3';
import * as r4 from './redraw-4';
import * as r5 from './redraw-5';
import * as r6 from './redraw-6';
import * as r7 from './redraw-7';

// Redraws come last, so a redrawn country replaces its first version.
export const regulars = {
  ...b1.regular,
  ...b2.regular,
  ...b3.regular,
  ...b4.regular,
  ...b5.regular,
  ...b6.regular,
  ...b7.regular,
  ...b8.regular,
  ...b9.regular,
  ...r1.regular,
  ...r2.regular,
  ...r3.regular,
  ...r4.regular,
  ...r5.regular,
  ...r6.regular,
  ...r7.regular,
};
export const smalls = {
  ...b1.small,
  ...b2.small,
  ...b3.small,
  ...b4.small,
  ...b5.small,
  ...b6.small,
  ...b7.small,
  ...b8.small,
  ...b9.small,
  ...r1.small,
  ...r2.small,
  ...r3.small,
  ...r4.small,
  ...r5.small,
  ...r6.small,
  ...r7.small,
};
export const compacts = {
  ...b1.compact,
  ...b2.compact,
  ...b3.compact,
  ...b4.compact,
  ...b5.compact,
  ...b6.compact,
  ...b7.compact,
  ...b8.compact,
  ...b9.compact,
  ...r1.compact,
  ...r2.compact,
  ...r3.compact,
  ...r4.compact,
  ...r5.compact,
  ...r6.compact,
  ...r7.compact,
};
