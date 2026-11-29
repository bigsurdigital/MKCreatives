// All of the site's editable content lives here.
// When the Supabase CMS is built, this is the data that will move into the database.

export const contact = {
  email: 'markhill.medalla@gmail.com',
  instagramHandle: 'mk_crv',
  instagramUrl: 'https://www.instagram.com/mk_crv/',
};

export const hero = {
  srTitle: 'MarKelly In The Mix — Professional DJ & Cinematography Services',
  tagline: 'Professional DJ & Videography Services',
  location: 'Based in Salinas, CA',
  cta: 'Book Today!',
};

export const servicesIntro = {
  title: 'Hire Me For Your Next Event!',
  subtitle: 'Book the DJ, the videographer, or both as a seamless package.',
};

export const decks = [
  {
    id: 'A',
    channel: 'Deck A',
    title: 'DJ Services',
    status: 'On Air',
    icon: 'dj',
    description:
      'Reading the room and building the night — clean mixing, curated crowd-movers, and pro sound that keeps the energy exactly where it should be.',
    items: [
      'English speaking MC/host optional',
      'Weddings, receptions & private parties',
      'Custom playlists & live requests',
      'Professional sound & lighting setup',
      'Event flow coordination',
    ],
  },
  {
    id: 'B',
    channel: 'Deck B',
    title: 'Videography',
    status: 'Rolling',
    icon: 'video',
    description:
      'Cinematic coverage with intention — capturing the atmosphere, the details, and the people so the story feels as alive on screen as it did in the room.',
    items: [
      'Event & wedding films',
      'Music videos & performance recaps',
      'Brand, promo & social content',
      'Highlight reels & short-form edits',
      'Professional editting & polished delivery',
    ],
  },
];

export const about = {
  title: 'About Me',
  paragraphs: [
    <>MK Creatives is built on a simple idea: the sound and the visuals of an event should come from the same instinct. As both a DJ and a videographer, I get to shape how a night feels <em>and</em> how it's remembered.</>,
    'From the first beat to the final cut, every project gets the same obsession with timing, energy, and detail. Whether it\'s a packed dance floor or a quiet moment worth immortalizing, the goal is always the same — make it unforgettable, then make it last.',
  ],
};

export const booking = {
  title: 'Book Your Date',
  intro:
    "Tell me about your event and what you're picturing. I'll get back to you with availability and the right package for the night.",
};
