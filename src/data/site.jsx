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

// Privacy policy shown in the popup from the booking form and footer.
// Plain-language template, not legal advice. Update `updated` when you change it.
export const privacy = {
  updated: 'December 1, 2026',
  sections: [
    {
      heading: 'What we collect',
      body: [
        'The booking form only asks for what we need to respond to you: your name, email, phone number (optional), event date, and the event details you choose to share.'
      ],
    },
    {
      heading: 'Please don\'t send sensitive info',
      body: [
        'Do not include sensitive personal information in the form, such as Social Security numbers, payment or bank details, passwords, government ID numbers, or health information. We never ask for these through this form.',
        'You are responsible for what you choose to type into the form. Anything you submit is sent at your own discretion.',
      ],
    },
    {
      heading: 'How we use it',
      body: [
        'We use your info only to reply to your request, check availability, send quotes, and plan your event. We do not sell, rent, or trade your information, and we don\'t use it for unrelated marketing.',
      ],
    },
    {
      heading: 'Where it\'s stored',
      body: [
        'Requests are stored in a secured database that the developer can access, and a confirmation email is sent to you through an email provider. These services handle the data only to provide those functions.',
        'We take reasonable steps to protect your info, but no website or online service can be guaranteed 100% secure.',
      ],
    },
    {
      heading: 'How long we keep it',
      body: [
        'We keep booking requests only as long as needed to handle your inquiry and event, or as required for our records. You can ask us to delete your information at any time.',
      ],
    },
    {
      heading: 'Changes',
      body: [
        'We may update this policy from time to time. The date at the top shows when it last changed.',
      ],
    },
  ],
};
