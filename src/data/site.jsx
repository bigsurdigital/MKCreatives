// All of the site's editable content lives here.
// When the Supabase CMS is built, this is the data that will move into the database.

export const contact = {
  email: 'markhill.medalla@gmail.com',
  instagramHandle: 'mk_crv',
  instagramUrl: 'https://www.instagram.com/mk_crv/',
};

export const hero = {
  srTitle: 'DJ Markelly — Open-Format DJ Services in Salinas, CA',
  tagline: 'Professional DJ Services',
  location: 'Based in Salinas, CA',
  cta: 'Book Today!',
};

export const services = {
  title: 'DJ Services & Packages',
  intro:
    'Every event has its own vibe. My goal is to play music that people connect with and create an atmosphere everyone can enjoy.',
  listTitle: 'Services & Equipment',
  items: [
    'DJ entertainment for parties and private events',
    'Events with up to 250 guests',
    'Open-format DJing across multiple genres and decades',
    'Personalized music selections',
    'Live song requests (Wi-Fi permitting)',
    'Clean or explicit music options',
    'Sound system',
    'Wireless microphones for speeches and announcements',
    'Dance floor and party lighting options',
    'Indoor and outdoor event setups',
  ],
};

export const booking = {
  title: "Let's Plan Your Event!",
  intro:
    "Interested in booking or learning more about my rates and available packages? Fill out the form with your event details, and I'll get back to you with more information, availability, and pricing based on your event's needs.",
  closing: 'I look forward to hearing from you!',
};

export const about = {
  title: 'About Me',
  photo: 'assets/mark-photo.webp',
  photoAlt: 'Markell, also known as DJ Markelly, smiling',
  paragraphs: [
    "Hey! I'm Markell, also known as DJ Markelly. I'm an open-format DJ based in Salinas, California. One of the things I love about DJing is being able to play a little bit of everything, from old-school throwbacks to today's hits. I enjoy exploring different genres and discovering music that people can connect with.",
    "For me, DJing is more than just playing music. It's about bringing people together, creating a good vibe, and making sure everyone has a good time. Every crowd is different, and that's what makes DJing fun for me. I'm always looking to grow, learn, and share my love for music with others.",
  ],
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
