import heroPhoto from '../assets/hero.jpg';
import authPhoto from '../assets/auth.jpg';
import defaultTripPhoto from '../assets/default-trip.jpg';
import baliPhoto from '../assets/bali.jpg';
import swissPhoto from '../assets/swiss-alps.jpg';
import maldivesPhoto from '../assets/hero.jpg';
import thailandPhoto from '../assets/thailand.jpg';
import japanPhoto from '../assets/kyoto.jpg';
import singaporePhoto from '../assets/singapore.jpg';
import vietnamPhoto from '../assets/vietnam.jpg';
import dubaiPhoto from '../assets/dubai.jpg';
import parisPhoto from '../assets/paris.jpg';
import keralaPhoto from '../assets/kerala.jpg';
import santoriniPhoto from '../assets/santorini.jpg';
import goaPhoto from '../assets/goa.jpg';

export const HERO_PHOTO = heroPhoto;
export const AUTH_PHOTO = authPhoto;
export const DEFAULT_TRIP_PHOTO = defaultTripPhoto;

export const DESTINATIONS = [
  {
    slug: 'bali',
    name: 'Bali',
    country: 'Indonesia',
    region: 'Southeast Asia',
    image: baliPhoto,
    alt: 'Lush volcanic slopes and tropical forest in Bali, Indonesia',
    shortDescription: 'Emerald rice terraces, cliffside temples, and warm island surf.',
    overview:
      'Bali blends serene highland villages in Ubud with dramatic coastal cliffs in Uluwatu and vibrant beach clubs in Seminyak. Ideal for relaxed itineraries mixing culture, wellness, and ocean views.',
    estimatedBudget: 45000,
    budgetLabel: 'Est. from ₹45,000',
    popularity: 'Most Loved',
    bestTime: 'April to October (dry sunny season)',
    recommendedDuration: '6–7 days',
    attractions: [
      'Tegallalang Rice Terraces in Ubud',
      'Uluwatu Cliff Temple at sunset',
      'Nusa Penida coastal viewpoints',
      'Tirta Empul water temple',
    ],
    activities: [
      'Morning ridge walk and waterfall visit in Ubud',
      'Snorkelling day boat trip to Nusa Penida',
      'Sunset seafood dinner on Jimbaran Bay',
      'Traditional Balinese cooking class',
    ],
    tips: [
      'Split your stay between Ubud (culture & greenery) and Seminyak or Uluwatu (coast).',
      'Start temple visits before 9:00 AM to beat midday crowds and heat.',
      'Keep small IDR cash notes handy for temple sarongs and local warungs.',
    ],
    categories: ['Honeymoon', 'Beach Holidays', 'International', 'Adventure'],
  },
  {
    slug: 'switzerland',
    name: 'Switzerland',
    country: 'Switzerland',
    region: 'Europe',
    image: swissPhoto,
    alt: 'Snow-capped Matterhorn peak in the Swiss Alps',
    shortDescription: 'Panoramic mountain railways, turquoise glacial lakes, and alpine peaks.',
    overview:
      'Switzerland makes multi-city travel effortless with punctual scenic trains linking Lucerne, Interlaken, Grindelwald, and Zermatt. Expect crisp mountain air, lake cruises, and postcard villages.',
    estimatedBudget: 125000,
    budgetLabel: 'Est. from ₹1,25,000',
    popularity: 'Scenic Favourite',
    bestTime: 'May to September (lakes & hikes) or Dec to Feb (snow)',
    recommendedDuration: '7–8 days',
    attractions: [
      'Matterhorn Glacier Paradise in Zermatt',
      'Jungfraujoch & Grindelwald First',
      'Chapel Bridge & Lake Lucerne',
      'Lauterbrunnen Valley waterfalls',
    ],
    activities: [
      'Scenic Glacier Express or GoldenPass rail journey',
      'Cable car ascent above Grindelwald',
      'Boat cruise across Lake Brienz or Lake Lucerne',
      'Evening stroll through Zermatt car-free village',
    ],
    tips: [
      'Compare a Swiss Travel Pass against point-to-point saver tickets before booking trains.',
      'Pack windproof layers even in summer—alpine summits stay chilly.',
      'Base yourself in Interlaken for easy day trips into the Bernese Oberland.',
    ],
    categories: ['Family Trips', 'International', 'Honeymoon'],
  },
  {
    slug: 'maldives',
    name: 'Maldives',
    country: 'Maldives',
    region: 'Indian Ocean',
    image: maldivesPhoto,
    alt: 'Crystal clear turquoise waters of the Maldives lagoon',
    shortDescription: 'Powder-white sandbars, glowing coral reefs, and calm turquoise lagoons.',
    overview:
      'Scattered across 26 coral atolls, the Maldives is built for unhurried ocean time. Spend mornings snorkelling beside reef fish and evenings watching pastel sunsets over open water.',
    estimatedBudget: 75000,
    budgetLabel: 'Est. from ₹75,000',
    popularity: 'Island Escape',
    bestTime: 'November to April (clear skies & calm seas)',
    recommendedDuration: '4–5 days',
    attractions: [
      'Vaavu Atoll coral reefs',
      'Maafushi and local island sandbars',
      'Bioluminescent beaches in Baa Atoll',
      'Male fish market and historic mosque',
    ],
    activities: [
      'Guided house-reef snorkelling with sea turtles',
      'Sunset dolphin-spotting dhoni cruise',
      'Kayaking or paddleboarding in shallow lagoons',
      'Sandbank picnic lunch by speedboat',
    ],
    tips: [
      'Local islands like Maafushi or Thulusdhoo keep budgets friendly compared to private atolls.',
      'Check speedboat vs seaplane transfer timings when matching your flight arrival.',
      'Pack reef-safe sunscreen and an underwater phone pouch.',
    ],
    categories: ['Honeymoon', 'Beach Holidays', 'International'],
  },
  {
    slug: 'thailand',
    name: 'Thailand',
    country: 'Thailand',
    region: 'Southeast Asia',
    image: thailandPhoto,
    alt: 'Limestone cliffs framing turquoise Andaman sea waters in Thailand',
    shortDescription: 'Limestone sea cliffs, lively night markets, and golden riverside temples.',
    overview:
      'From Bangkok street food and gilded shrines to Krabi limestone bays and Chiang Mai hills, Thailand delivers incredible variety on almost any travel budget.',
    estimatedBudget: 32000,
    budgetLabel: 'Est. from ₹32,000',
    popularity: 'Budget Friendly',
    bestTime: 'November to March (cool, dry weather)',
    recommendedDuration: '5–7 days',
    attractions: [
      'Phi Phi & Maya Bay limestone cliffs',
      'Grand Palace & Wat Arun in Bangkok',
      'Railay Beach caves in Krabi',
      'Chatuchak & Bangkok night markets',
    ],
    activities: [
      'Longtail boat island hopping around Krabi',
      'Chao Phraya river ferry and temple trail',
      'Street-food walking tour in Chinatown',
      'Sunset viewpoint hike at Railay',
    ],
    tips: [
      'Combine 2 nights in Bangkok with 3–4 nights on the Andaman coast (Krabi or Phuket).',
      'Use BTS Skytrain and river boats in Bangkok to skip road traffic.',
      'Carry modest shoulder/knee cover for temple entry.',
    ],
    categories: ['Budget Travel', 'Beach Holidays', 'Adventure', 'International'],
  },
  {
    slug: 'japan',
    name: 'Japan',
    country: 'Japan',
    region: 'East Asia',
    image: japanPhoto,
    alt: 'Quiet mossy shrine statues surrounded by green forest in Kyoto, Japan',
    shortDescription: 'Ancient Kyoto alleys, bullet trains, neon cityscapes, and seasonal blooms.',
    overview:
      'Japan pairs deep cultural heritage in Kyoto and Nara with electric modern neighborhoods in Tokyo and Osaka. Clean transit and safe streets make independent itinerary planning a joy.',
    estimatedBudget: 110000,
    budgetLabel: 'Est. from ₹1,10,000',
    popularity: 'Trending',
    bestTime: 'March–April (cherry blossoms) & Oct–Nov (autumn foliage)',
    recommendedDuration: '8–10 days',
    attractions: [
      'Fushimi Inari & Kiyomizu-dera in Kyoto',
      'Shibuya Crossing & Senso-ji in Tokyo',
      'Arashiyama Bamboo Grove',
      'Mount Fuji views from Kawaguchiko',
    ],
    activities: [
      'Shinkansen bullet train ride between Tokyo and Kyoto',
      'Evening walk through historic Gion lanterns',
      'Street food sampling in Osaka Dotonbori',
      'Day trip to Nara deer park and Todai-ji',
    ],
    tips: [
      'Load a digital Suica or Pasmo IC card on your phone for effortless metro and convenience-store taps.',
      'Book Shinkansen window seats on the right side (Tokyo to Kyoto) for Mount Fuji views.',
      'Reserve popular museums and theme cafes a few weeks ahead.',
    ],
    categories: ['International', 'Family Trips', 'Adventure'],
  },
  {
    slug: 'singapore',
    name: 'Singapore',
    country: 'Singapore',
    region: 'Southeast Asia',
    image: singaporePhoto,
    alt: 'Singapore Marina Bay waterfront skyline under a clear sky',
    shortDescription: 'Futuristic botanical domes, waterfront promenades, and hawker food halls.',
    overview:
      'Compact, leafy, and easy to navigate in just a few days, Singapore packs world-class gardens, Sentosa beaches, and iconic hawker centres into one vibrant island city.',
    estimatedBudget: 52000,
    budgetLabel: 'Est. from ₹52,000',
    popularity: 'Family Favourite',
    bestTime: 'Year-round (February to April tends to be driest)',
    recommendedDuration: '4–5 days',
    attractions: [
      'Gardens by the Bay & Supertree Grove',
      'Marina Bay waterfront & ArtScience Museum',
      'Sentosa Island beaches & cable car',
      'Jewel Changi Rain Vortex',
    ],
    activities: [
      'Evening light show beneath the Supertrees',
      'Hawker centre tasting tour at Maxwell or Lau Pa Sat',
      'Heritage walk through Kampong Glam and Chinatown',
      'Full-day island fun on Sentosa',
    ],
    tips: [
      'Tap any contactless bank card directly at MRT gates—no separate transit ticket needed.',
      'Eat at local hawker centres for authentic dishes at very reasonable budgets.',
      'Plan outdoor walks in the morning or after 5 PM to avoid tropical midday humidity.',
    ],
    categories: ['Family Trips', 'International', 'Weekend Getaways'],
  },
  {
    slug: 'vietnam',
    name: 'Vietnam',
    country: 'Vietnam',
    region: 'Southeast Asia',
    image: vietnamPhoto,
    alt: 'Emerald waters and limestone karst islands in Ha Long Bay, Vietnam',
    shortDescription: 'Lantern-lit Hoi An streets, limestone bays, and aromatic street coffee.',
    overview:
      'Vietnam stretches from misty northern mountains and Ha Long Bay karsts to Hoi An riverside lanterns and bustling Ho Chi Minh City cafes—offering rich history and remarkable value.',
    estimatedBudget: 38000,
    budgetLabel: 'Est. from ₹38,000',
    popularity: 'Rising Star',
    bestTime: 'February to April or September to November',
    recommendedDuration: '6–8 days',
    attractions: [
      'Ha Long Bay limestone islands',
      'Hoi An Ancient Town lanterns',
      'Hanoi Old Quarter & Hoan Kiem Lake',
      'Ba Na Hills & Da Nang coastline',
    ],
    activities: [
      'Day or overnight boat cruise through Ha Long Bay',
      'Evening lantern boat ride on the Thu Bon River',
      'Egg coffee tasting in Hanoi Old Quarter',
      'Guided cycling ride past Hoi An rice paddies',
    ],
    tips: [
      'Focus on two regions (e.g., North + Central) if your trip is under a week.',
      'Short domestic flights between Hanoi, Da Nang, and Ho Chi Minh City save huge travel time.',
      'Download Grab for transparent fixed-rate city rides.',
    ],
    categories: ['Budget Travel', 'Adventure', 'International'],
  },
  {
    slug: 'dubai',
    name: 'Dubai',
    country: 'United Arab Emirates',
    region: 'Middle East',
    image: dubaiPhoto,
    alt: 'Sunny Dubai Marina and Palm Jumeirah coastline',
    shortDescription: 'Golden desert dunes, futuristic skylines, beaches, and souk waterways.',
    overview:
      'Just a short flight away, Dubai pairs record-breaking architecture and beachfront promenades with golden desert safaris and traditional abra rides across Dubai Creek.',
    estimatedBudget: 48000,
    budgetLabel: 'Est. from ₹48,000',
    popularity: 'Short Haul Hit',
    bestTime: 'November to March (pleasant sunny weather)',
    recommendedDuration: '4–5 days',
    attractions: [
      'Burj Khalifa & Downtown Fountain',
      'Palm Jumeirah & JBR Beachfront',
      'Al Fahidi Historic District & Gold Souk',
      'Dubai Desert Conservation dunes',
    ],
    activities: [
      'Late-afternoon desert dune drive & stargazing dinner',
      'Traditional wooden abra crossing on Dubai Creek',
      'Sunset walk along Dubai Marina promenade',
      'Observation deck views at golden hour',
    ],
    tips: [
      'Book Burj Khalifa and Museum of the Future slots well before departure.',
      'Use the Dubai Metro Red Line to skip peak highway traffic along Sheikh Zayed Road.',
      'Plan indoor attractions during early afternoon and beaches/souks toward evening.',
    ],
    categories: ['Family Trips', 'Weekend Getaways', 'International'],
  },
  {
    slug: 'paris',
    name: 'Paris',
    country: 'France',
    region: 'Europe',
    image: parisPhoto,
    alt: 'Eiffel Tower rising over Paris skyline at sunset',
    shortDescription: 'River Seine strolls, sunlit boulevards, art museums, and corner bakeries.',
    overview:
      'Paris rewards slow wandering—morning croissants by the canal, iconic art galleries, lively neighborhood markets, and evenings watching the Eiffel Tower sparkle along the Seine.',
    estimatedBudget: 115000,
    budgetLabel: 'Est. from ₹1,15,000',
    popularity: 'Classic Romantic',
    bestTime: 'April to June or September to October',
    recommendedDuration: '5–6 days',
    attractions: [
      'Eiffel Tower & Champ de Mars',
      'Louvre Museum & Tuileries Garden',
      'Montmartre & Sacré-Cœur Basilica',
      'Seine Riverbanks & Notre-Dame island',
    ],
    activities: [
      'Golden-hour Seine river boat cruise',
      'Morning neighborhood walk through Le Marais',
      'Picnic by the Eiffel Tower lawn at dusk',
      'Art afternoon at Musée d’Orsay',
    ],
    tips: [
      'Group nearby arrondissements together each day so you explore on foot.',
      'Pre-book timed entry for the Louvre and Eiffel Tower summit.',
      'A Navigo Easy pass makes metro hops simple and affordable.',
    ],
    categories: ['Honeymoon', 'International'],
  },
  {
    slug: 'kerala',
    name: 'Kerala',
    country: 'India',
    region: 'South India',
    image: keralaPhoto,
    alt: 'Lush green bamboo canopy arching over tranquil Kerala backwaters',
    shortDescription: 'Palm-lined backwaters, misty Munnar tea hills, and quiet coastal coves.',
    overview:
      'Known as God’s Own Country, Kerala lets you glide across calm backwaters in Alleppey, breathe in cool mountain mist across Munnar tea estates, and unwind on Varkala’s red cliffs.',
    estimatedBudget: 18000,
    budgetLabel: 'Est. from ₹18,000',
    popularity: 'Domestic Gem',
    bestTime: 'September to March (cool hills & clear backwaters)',
    recommendedDuration: '4–6 days',
    attractions: [
      'Alleppey & Kumarakom backwaters',
      'Munnar rolling tea plantations',
      'Fort Kochi heritage streets & fishing nets',
      'Varkala cliff beach',
    ],
    activities: [
      'Day cruise or canoe ride through narrow backwater canals',
      'Sunrise viewpoint trek in Munnar hills',
      'Spice garden walk in Thekkady',
      'Sunset stroll along Fort Kochi promenade',
    ],
    tips: [
      'Pair Kochi (1 night) + Munnar (2 nights) + Alleppey (1–2 nights) for a balanced loop.',
      'Smaller shikara boats reach quiet village canals that big houseboats cannot enter.',
      'Pack light rain protection if visiting near monsoon shoulder months.',
    ],
    categories: ['Family Trips', 'Weekend Getaways', 'Budget Travel', 'Honeymoon'],
  },
];

export const PACKAGE_CATEGORIES = [
  'All Categories',
  'Honeymoon Packages',
  'Family Holidays',
  'Adventure Trips',
  'Weekend Getaways',
  'International Holidays',
];

export const PACKAGES = [
  {
    id: 'bali-island-bliss',
    title: 'Ubud Highlands & Uluwatu Coast',
    destinationSlug: 'bali',
    destination: 'Bali',
    category: 'Honeymoon Packages',
    days: 6,
    estimatedPricePerPerson: 48000,
    image: baliPhoto,
    highlights: ['Ubud rice terrace walk', 'Uluwatu sunset cliff', 'Nusa Penida day boat'],
  },
  {
    id: 'swiss-scenic-rails',
    title: 'Alpine Lakes & Glacier Rail Loop',
    destinationSlug: 'switzerland',
    destination: 'Switzerland',
    category: 'International Holidays',
    days: 7,
    estimatedPricePerPerson: 132000,
    image: swissPhoto,
    highlights: ['Lucerne lake cruise', 'Grindelwald alpine cableway', 'Zermatt Matterhorn views'],
  },
  {
    id: 'maldives-lagoon-retreat',
    title: 'Turquoise Atoll & Reef Escape',
    destinationSlug: 'maldives',
    destination: 'Maldives',
    category: 'Honeymoon Packages',
    days: 4,
    estimatedPricePerPerson: 78000,
    image: maldivesPhoto,
    highlights: ['Lagoon snorkelling', 'Sunset dhoni cruise', 'Sandbank picnic day'],
  },
  {
    id: 'thailand-island-hopper',
    title: 'Bangkok Markets & Krabi Bays',
    destinationSlug: 'thailand',
    destination: 'Thailand',
    category: 'Adventure Trips',
    days: 6,
    estimatedPricePerPerson: 34000,
    image: thailandPhoto,
    highlights: ['Phi Phi island hopping', 'Railay cliff beaches', 'Bangkok river trail'],
  },
  {
    id: 'japan-golden-route',
    title: 'Tokyo, Fuji & Kyoto Heritage Trail',
    destinationSlug: 'japan',
    destination: 'Japan',
    category: 'International Holidays',
    days: 8,
    estimatedPricePerPerson: 118000,
    image: japanPhoto,
    highlights: ['Shinkansen bullet train', 'Kyoto temple alleys', 'Mt Fuji lake views'],
  },
  {
    id: 'singapore-family-fun',
    title: 'Gardens, Marina Bay & Sentosa',
    destinationSlug: 'singapore',
    destination: 'Singapore',
    category: 'Family Holidays',
    days: 4,
    estimatedPricePerPerson: 54000,
    image: singaporePhoto,
    highlights: ['Gardens by the Bay', 'Sentosa island day', 'Hawker food walk'],
  },
  {
    id: 'vietnam-karsts-lanterns',
    title: 'Ha Long Bay & Hoi An Lantern Trail',
    destinationSlug: 'vietnam',
    destination: 'Vietnam',
    category: 'Adventure Trips',
    days: 6,
    estimatedPricePerPerson: 39000,
    image: vietnamPhoto,
    highlights: ['Ha Long Bay cruise', 'Hoi An Old Town', 'Hanoi Old Quarter'],
  },
  {
    id: 'dubai-city-desert',
    title: 'Dubai Skyline & Golden Dunes',
    destinationSlug: 'dubai',
    destination: 'Dubai',
    category: 'Family Holidays',
    days: 4,
    estimatedPricePerPerson: 49000,
    image: dubaiPhoto,
    highlights: ['Burj Khalifa sunset', 'Desert dune safari', 'Dubai Creek abra ride'],
  },
  {
    id: 'paris-seine-escapade',
    title: 'Seine Strolls & Montmartre Mornings',
    destinationSlug: 'paris',
    destination: 'Paris',
    category: 'International Holidays',
    days: 5,
    estimatedPricePerPerson: 116000,
    image: parisPhoto,
    highlights: ['Seine evening cruise', 'Louvre & Tuileries', 'Montmartre cafes'],
  },
  {
    id: 'kerala-backwater-weekend',
    title: 'Munnar Mist & Alleppey Canals',
    destinationSlug: 'kerala',
    destination: 'Kerala',
    category: 'Weekend Getaways',
    days: 4,
    estimatedPricePerPerson: 19500,
    image: keralaPhoto,
    highlights: ['Munnar tea hills', 'Backwater canoe ride', 'Fort Kochi sunset'],
  },
];

export const TRENDING_TAGS = [
  { label: 'Honeymoon', category: 'Honeymoon Packages' },
  { label: 'Family Trips', category: 'Family Holidays' },
  { label: 'Adventure', category: 'Adventure Trips' },
  { label: 'Beach Holidays', query: 'beach' },
  { label: 'International', category: 'International Holidays' },
  { label: 'Budget Travel', budget: 'under-45' },
];

export const DEMO_REVIEWS = [
  {
    id: 'r1',
    name: 'Ananya Sharma',
    destination: 'Bali, Indonesia',
    rating: 5,
    review:
      'Having our day-by-day Ubud stops and shared expenses side by side made our 6-day island trip completely stress-free.',
    initials: 'AS',
    accent: '#ff5a36',
  },
  {
    id: 'r2',
    name: 'Rohan Mehta',
    destination: 'Japan',
    rating: 5,
    review:
      'Planning trains across Tokyo, Kyoto, and Osaka usually takes spreadsheets. TripMate kept every timing and yen expense crystal clear.',
    initials: 'RM',
    accent: '#0284c7',
  },
  {
    id: 'r3',
    name: 'Meera Nair',
    destination: 'Kerala, India',
    rating: 5,
    review:
      'Loved checking the budget ring before adding extra activities—we stayed well within our weekend budget without guessing.',
    initials: 'MN',
    accent: '#0d9488',
  },
];

const EXTRA_MEDIA = [
  { words: ['santorini', 'greece', 'oia'], image: santoriniPhoto },
  { words: ['goa', 'palolem'], image: goaPhoto },
];

export function getDestinationBySlug(slug) {
  return DESTINATIONS.find((d) => d.slug === slug);
}

export function attachDestinationImage(dest) {
  const local = getDestinationBySlug(dest?.slug);
  return {
    ...dest,
    image: local?.image || DEFAULT_TRIP_PHOTO,
    alt: local?.alt || `${dest?.name || 'Destination'} travel photo`,
  };
}

export function attachPackageImage(pkg) {
  const local = getDestinationBySlug(pkg?.destinationSlug);
  return {
    ...pkg,
    id: pkg.slug || pkg._id || pkg.id,
    image: local?.image || DEFAULT_TRIP_PHOTO,
  };
}

export function getTripPhoto(trip) {
  const haystack = `${trip?.destination || ''} ${(trip?.destinations || []).join(' ')} ${trip?.title || ''}`.toLowerCase();
  const destMatch = DESTINATIONS.find(
    (d) => haystack.includes(d.slug) || haystack.includes(d.name.toLowerCase()) || haystack.includes(d.country.toLowerCase()),
  );
  if (destMatch) return destMatch.image;
  const extra = EXTRA_MEDIA.find((e) => e.words.some((w) => haystack.includes(w)));
  return extra ? extra.image : DEFAULT_TRIP_PHOTO;
}
