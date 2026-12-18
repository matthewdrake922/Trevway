// One entry per page: canvas artboard, URL, SEO title and description.
export const ROUTES = {
  Website: '/',
  Services: '/services/',
  WindowCleaning: '/window-cleaning/',
  PressureWashing: '/pressure-washing/',
  GutterCleaning: '/gutter-cleaning/',
  SeasonPass: '/season-pass/',
  Reviews: '/reviews/',
  ServiceAreas: '/service-areas/',
  About: '/about/',
  Quote: '/quote/',
  Contact: '/contact/',
};

export const PAGES = [
  {
    board: 'Website', route: '/',
    title: 'Trevway Exterior Cleaning | Savage, MN and the Twin Cities Metro',
    ogTitle: 'Trevway Exterior Cleaning. Your property, kept clean.',
    description: 'Window cleaning, pressure washing and gutter cleaning for homes across the Twin Cities Metro. Based in Savage, MN. 5.0 stars from 135 Google reviews.',
  },
  {
    board: 'Services', route: '/services/',
    title: 'Exterior Cleaning Services | Trevway Exterior Cleaning',
    description: 'Window cleaning, pressure washing and gutter cleaning for Twin Cities Metro homes. One crew for the whole outside of your home, from the windows to the driveway.',
  },
  {
    board: 'WindowCleaning', route: '/window-cleaning/', service: 'Window Cleaning',
    title: 'Window Cleaning in Savage and the Twin Cities | Trevway',
    description: 'Exterior or inside and out window cleaning, with screens, sills and tracks included. Serving Savage, Lakeville, Eden Prairie, Edina and the Twin Cities Metro.',
  },
  {
    board: 'PressureWashing', route: '/pressure-washing/', service: 'Pressure Washing',
    title: 'Pressure Washing and Soft Washing | Trevway, Savage MN',
    description: 'Soft washing for roofs and siding, pressure washing for concrete. We clear algae, black streaks and stained driveways across the Twin Cities Metro.',
  },
  {
    board: 'GutterCleaning', route: '/gutter-cleaning/', service: 'Gutter Cleaning',
    title: 'Gutter Cleaning in the Twin Cities | Trevway Exterior Cleaning',
    description: 'Gutters cleared by hand and downspouts flushed, so water goes where it should. Serving Savage and the south and west Twin Cities Metro.',
  },
  {
    board: 'SeasonPass', route: '/season-pass/',
    title: 'Season Pass | Trevway Exterior Cleaning',
    description: 'Book once. Kept clean all year. Multiple visits a year, every service discounted, and a 14-day rain guarantee for Season Pass members.',
  },
  {
    board: 'Reviews', route: '/reviews/',
    title: 'Reviews | 5.0 Stars on Google | Trevway Exterior Cleaning',
    description: 'Read what Twin Cities homeowners say about Trevway Exterior Cleaning. 5.0 stars from 135 Google reviews.',
  },
  {
    board: 'ServiceAreas', route: '/service-areas/',
    title: 'Service Areas | Trevway Exterior Cleaning, Savage MN',
    description: 'Based in Savage, MN. Serving Lakeville, Burnsville, Apple Valley, Eagan, Prior Lake, Eden Prairie, Edina, Minnetonka, Wayzata, Chanhassen, Chaska and more.',
  },
  {
    board: 'About', route: '/about/',
    title: 'About Us | Trevway Exterior Cleaning',
    description: 'Locally owned and owner-led. Trevway Exterior Cleaning is run by its two co-founders, Matt Drake and Tyler Arneson, right here in Savage, MN.',
  },
  {
    board: 'Quote', route: '/quote/',
    title: 'Get a Free Quote | Trevway Exterior Cleaning',
    description: "Tell us about your home and we'll call you with a price. Window cleaning, pressure washing and gutter cleaning across the Twin Cities Metro.",
  },
  {
    board: 'Contact', route: '/contact/',
    title: 'Contact Us | Trevway Exterior Cleaning',
    description: 'Call or text (612) 814-0351 or email info@trevway.com. You will hear back from one of the owners or our team, always within the same day.',
  },
];
