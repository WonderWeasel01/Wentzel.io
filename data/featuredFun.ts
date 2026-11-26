/**
 * Fun effort estimates for homepage highlights.
 * Derived from git history (commits + non-lock LOC) with rough hour models.
 * Numbers are playful estimates, not billable timesheets.
 */
export type FeaturedFunStat = {
  projectId: string;
  commits: number;
  lines: number;
  hours: number;
  /** Translation key suffix under home.fun.<id>.* */
  funKey: string;
  note?: 'team' | 'squash';
};

export const FEATURED_PROJECT_IDS = [
  'boardgame-stats', // Win Vault
  'membar-app',
  'enterprise-pos',
  'oxidesync',
  'atmozphere',
  'tractor-pull',
] as const;

export const featuredFunStats: FeaturedFunStat[] = [
  {
    projectId: 'boardgame-stats',
    commits: 111,
    lines: 89000,
    hours: 550,
    funKey: 'winvault',
  },
  {
    projectId: 'membar-app',
    commits: 599,
    lines: 184000,
    hours: 1230,
    funKey: 'membar',
    note: 'team',
  },
  {
    projectId: 'enterprise-pos',
    commits: 132,
    lines: 405000,
    hours: 2000,
    funKey: 'pos',
  },
  {
    projectId: 'oxidesync',
    commits: 3,
    lines: 25000,
    hours: 280,
    funKey: 'oxidesync',
    note: 'squash',
  },
  {
    projectId: 'atmozphere',
    commits: 3,
    lines: 29000,
    hours: 320,
    funKey: 'atmozphere',
    note: 'squash',
  },
  {
    projectId: 'tractor-pull',
    commits: 4,
    lines: 10000,
    hours: 110,
    funKey: 'tractor',
    note: 'squash',
  },
];

export function formatCompactNumber(n: number, locale: string): string {
  return new Intl.NumberFormat(locale.startsWith('da') ? 'da-DK' : 'en-US', {
    notation: n >= 10000 ? 'compact' : 'standard',
    maximumFractionDigits: n >= 10000 ? 1 : 0,
  }).format(n);
}
