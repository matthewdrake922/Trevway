// Site settings. Change these, then run: node build/build.mjs
export const CONFIG = {
  domain: 'trevway.com',
  siteUrl: 'https://trevway.com',

  // Google Analytics 4 measurement ID, like 'G-XXXXXXXXXX'. Empty = analytics off.
  gaId: 'G-GNJDT63PTN',
  // Meta Pixel ID (a long number, as a string). Empty = pixel off.
  metaPixelId: '1182634801181829',

  blueworks: {
    // BlueWorks intake form "Website" (slug website-ba1420).
    iframeSrc: 'https://blueworks.app/f/website-ba1420?embed=1',
    directUrl: 'https://blueworks.app/f/website-ba1420',
    minHeight: 1180,
  },

  cities: ['Savage', 'Lakeville', 'Credit River', 'Apple Valley', 'Burnsville', 'Eagan', 'Rosemount', 'Farmington', 'Prior Lake',
    'Eden Prairie', 'Edina', 'Minnetonka', 'Wayzata', 'Chanhassen', 'Chaska', 'Victoria'],
};
