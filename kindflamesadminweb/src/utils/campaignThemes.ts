import { Timestamp } from 'firebase/firestore';
import { CampaignTheme, ThemeDateRange } from '../types/firestore';

/**
 * Get year-round campaign themes
 * Themes can overlap (a date can have multiple themes)
 */
export const getYearRoundThemes = (year: number = new Date().getFullYear()): Omit<CampaignTheme, 'id' | 'createdAt' | 'updatedAt'>[] => {
  return [
    {
      name: 'New Year',
      description: 'Fresh starts and new beginnings',
      color: '#FFD700',
      textColor: '#000000',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 0, 1)),
        endDate: Timestamp.fromDate(new Date(year, 0, 7)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Champagne', 'Sparkle', 'Fresh Linen', 'Eucalyptus Mint'],
    },
    {
      name: 'Winter',
      description: 'Cozy winter themes',
      color: '#E0F2FE',
      textColor: '#0C4A6E',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 0, 1)),
        endDate: Timestamp.fromDate(new Date(year, 2, 19)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Fireside', 'Vanilla Cream', 'Cedar & Sage', 'Warm Cashmere'],
    },
    {
      name: 'Valentine\'s Day',
      description: 'Love and romance',
      color: '#FCA5A5',
      textColor: '#7F1D1D',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 1, 1)),
        endDate: Timestamp.fromDate(new Date(year, 1, 14)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Red Rose', 'Chocolate Truffle', 'Champagne Rose', 'Sweet Berries'],
    },
    {
      name: 'Spring',
      description: 'Fresh blooms and renewal',
      color: '#D9F99D',
      textColor: '#365314',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 2, 20)),
        endDate: Timestamp.fromDate(new Date(year, 5, 19)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Fresh Cut Flowers', 'Lavender', 'Lemon Verbena', 'Garden Mint'],
    },
    {
      name: 'Easter',
      description: 'Easter celebrations',
      color: '#FDE68A',
      textColor: '#78350F',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 2, 15)),
        endDate: Timestamp.fromDate(new Date(year, 3, 15)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Peach Blossom', 'Lily of the Valley', 'Vanilla Bean', 'Sweet Pea'],
    },
    {
      name: 'Mother\'s Day',
      description: 'Celebrating moms',
      color: '#FBCFE8',
      textColor: '#831843',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 4, 1)),
        endDate: Timestamp.fromDate(new Date(year, 4, 12)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Jasmine', 'White Tea & Ginger', 'Peony', 'Orchid'],
    },
    {
      name: 'Memorial Day',
      description: 'Patriotic themes',
      color: '#DBEAFE',
      textColor: '#1E3A8A',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 4, 20)),
        endDate: Timestamp.fromDate(new Date(year, 4, 31)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Fresh Air', 'Ocean Breeze', 'Clean Cotton', 'Amber'],
    },
    {
      name: 'Summer',
      description: 'Bright and sunny themes',
      color: '#FED7AA',
      textColor: '#7C2D12',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 5, 20)),
        endDate: Timestamp.fromDate(new Date(year, 8, 21)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Coconut Lime', 'Mango', 'Pineapple', 'Sea Salt & Citrus'],
    },
    {
      name: 'Father\'s Day',
      description: 'Celebrating dads',
      color: '#BAE6FD',
      textColor: '#075985',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 5, 10)),
        endDate: Timestamp.fromDate(new Date(year, 5, 18)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Mahogany Teakwood', 'Leather', 'Bourbon', 'Sandalwood'],
    },
    {
      name: '4th of July',
      description: 'Independence Day celebration',
      color: '#FCA5A5',
      textColor: '#991B1B',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 6, 1)),
        endDate: Timestamp.fromDate(new Date(year, 6, 7)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Apple Pie', 'Fireworks', 'BBQ Smoke', 'Watermelon'],
    },
    {
      name: 'Back to School',
      description: 'School year preparations',
      color: '#FDE047',
      textColor: '#713F12',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 7, 1)),
        endDate: Timestamp.fromDate(new Date(year, 8, 10)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Apple Cinnamon', 'Fresh Paper', 'Pencil Shavings', 'Vanilla'],
    },
    {
      name: 'Fall',
      description: 'Autumn colors and harvest',
      color: '#FED7AA',
      textColor: '#7C2D12',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 8, 22)),
        endDate: Timestamp.fromDate(new Date(year, 11, 20)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Pumpkin Spice', 'Apple Cider', 'Cinnamon Stick', 'Autumn Leaves'],
    },
    {
      name: 'Halloween',
      description: 'Spooky and fun themes',
      color: '#FCA5A5',
      textColor: '#7F1D1D',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 9, 1)),
        endDate: Timestamp.fromDate(new Date(year, 9, 31)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Candy Corn', 'Caramel Apple', 'Pumpkin Patch', 'Autumn Night'],
    },
    {
      name: 'Thanksgiving',
      description: 'Gratitude and harvest',
      color: '#FDBA74',
      textColor: '#7C2D12',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 10, 1)),
        endDate: Timestamp.fromDate(new Date(year, 10, 30)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Pumpkin Pie', 'Cranberry', 'Pecan', 'Harvest Spice'],
    },
    {
      name: 'Christmas',
      description: 'Holiday cheer and celebration',
      color: '#86EFAC',
      textColor: '#14532D',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 11, 1)),
        endDate: Timestamp.fromDate(new Date(year, 11, 25)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Pine Tree', 'Peppermint', 'Cinnamon', 'Gingerbread', 'Hot Cocoa'],
    },
    {
      name: 'Holiday Season',
      description: 'General holiday festivities',
      color: '#C4B5FD',
      textColor: '#4C1D95',
      dateRanges: [{
        startDate: Timestamp.fromDate(new Date(year, 10, 25)),
        endDate: Timestamp.fromDate(new Date(year, 11, 31)),
        year: year,
      }],
      isActive: true,
      fragrances: ['Winter Wonderland', 'Frosted Berries', 'Vanilla Cookie', 'Spiced Apple'],
    },
  ];
};

/**
 * Helper to get themes for a specific date
 */
export const getThemesForDate = (date: Date, themes: CampaignTheme[]): CampaignTheme[] => {
  const dateTimestamp = date.getTime();

  return themes.filter(theme => {
    if (!theme.isActive) return false;
    if (!theme.dateRanges || theme.dateRanges.length === 0) return false;

    return theme.dateRanges.some(range => {
      const startTime = range.startDate.toDate().getTime();
      const endTime = range.endDate.toDate().getTime();
      return dateTimestamp >= startTime && dateTimestamp <= endTime;
    });
  });
};

/**
 * Get color for a date based on active themes
 * Returns the first active theme's color, or a default
 */
export const getColorForDate = (date: Date, themes: CampaignTheme[]): { color: string; textColor: string; themeName: string } => {
  const activeThemes = getThemesForDate(date, themes);

  if (activeThemes.length === 0) {
    return {
      color: '#F3F4F6',
      textColor: '#1F2937',
      themeName: '',
    };
  }

  // If multiple themes, prefer the one with the narrowest date range (most specific)
  const sortedThemes = [...activeThemes].sort((a, b) => {
    // Find the date range that contains this date for each theme
    const aRange = a.dateRanges?.find(range => {
      const startTime = range.startDate.toDate().getTime();
      const endTime = range.endDate.toDate().getTime();
      const dateTime = date.getTime();
      return dateTime >= startTime && dateTime <= endTime;
    });

    const bRange = b.dateRanges?.find(range => {
      const startTime = range.startDate.toDate().getTime();
      const endTime = range.endDate.toDate().getTime();
      const dateTime = date.getTime();
      return dateTime >= startTime && dateTime <= endTime;
    });

    if (!aRange || !bRange) return 0;

    const aDuration = aRange.endDate.toDate().getTime() - aRange.startDate.toDate().getTime();
    const bDuration = bRange.endDate.toDate().getTime() - bRange.startDate.toDate().getTime();
    return aDuration - bDuration;
  });

  const theme = sortedThemes[0];

  return {
    color: theme.color,
    textColor: theme.textColor || '#000000',
    themeName: theme.name,
  };
};

/**
 * Get unique themes (deduplicate by name)
 * Merges all dateRanges from themes with the same name
 */
export const getUniqueThemes = (themes: CampaignTheme[]): CampaignTheme[] => {
  const uniqueMap = new Map<string, CampaignTheme>();

  themes.forEach(theme => {
    if (!uniqueMap.has(theme.name)) {
      // First occurrence - keep it
      uniqueMap.set(theme.name, { ...theme });
    } else {
      // Duplicate name - merge dateRanges
      const existing = uniqueMap.get(theme.name)!;
      if (theme.dateRanges && theme.dateRanges.length > 0) {
        existing.dateRanges = [
          ...(existing.dateRanges || []),
          ...theme.dateRanges
        ];
      }
    }
  });

  return Array.from(uniqueMap.values());
};
