/**
 * Site configuration & verified author/flagship expedition metadata.
 * Leave AUTHOR_TODO fields blank until confirmed — never fabricate contacts or biographies.
 */

export const SITE = {
  name: 'ಅಕ್ಷರಯಾನ',
  englishName: 'Aksharayana',
  tagline: 'ಸಾಹಿತ್ಯ, ಪ್ರವಾಸ ಮತ್ತು ಅನುಭವಗಳ ಪಯಣ',
  author: {
    name: 'ಶ್ರೀನಿವಾಸ ಎಂ.ಜಿ. ಪಾಣಿಭಾತೆ',
    subtitle: 'ಲೇಖಕ · ಪ್ರವಾಸಿಗ · ಕಥೆಗಾರ',
    // AUTHOR_TODO: 1. Add genuine author portrait path under public/images/ (e.g. 'images/author.jpg')
    photo: '',
    intro: 'ಹೊಸ ಹಾದಿಗಳು, ಅಪರಿಚಿತ ಊರುಗಳು ಮತ್ತು ಬದುಕಿನ ಸಣ್ಣ ಕ್ಷಣಗಳು — ಇವೆಲ್ಲವೂ ಬರಹಕ್ಕೆ ಸ್ಫೂರ್ತಿ.',
    // AUTHOR_TODO: 2. Add approved Kannada author biography paragraphs here (array of strings)
    biography: [],
    // AUTHOR_TODO: 3. Add official email & verified channel links here (never pull phone numbers from story bylines)
    email: '',
    links: [],
    en: {
      name: 'Sreenivasa MG Panibhate',
      subtitle: 'Author · Traveller · Storyteller',
      intro: 'New paths, unfamiliar places and the small moments of life — all inspire the writing.',
      biography: [],
    },
  },
  hero: {
    title: 'ಪ್ರತಿ ಪಯಣವೂ\nಒಂದು ಕಥೆ.',
    description: 'ಹಾದಿಗಳಲ್ಲಿ ಸಿಕ್ಕ ಅನುಭವಗಳು, ಮನದಲ್ಲಿ ಉಳಿದ ನೆನಪುಗಳು ಮತ್ತು ಅಕ್ಷರಗಳಲ್ಲಿ ಮೂಡಿದ ಬದುಕು.',
    en: {
      title: 'Every journey\nis a story.',
      description: 'Experiences found along the road, memories that remain and life expressed in words.',
    },
  },
  footer: 'ಅಕ್ಷರಗಳಲ್ಲಿ ಉಳಿದ ಅನುಭವಗಳು, ನೆನಪುಗಳು ಮತ್ತು ಪಯಣಗಳು.',
  en: {
    name: 'Aksharayana',
    tagline: 'A journey through literature, travel and experiences',
    footer: 'Experiences, memories and journeys preserved in words.',
  },
};

export const SITE_IDENTITY = {
  titleKn: SITE.name,
  titleEn: SITE.englishName,
  authorFullName: SITE.author.en.name,
  authorNameKn: SITE.author.name,
  authorCoverCredit: 'Sreenivasa M.G.',
  publisher: 'PANIBHATE Publications',
  contactEmail: SITE.author.email,
  socialLinks: SITE.author.links,
};

export const ROAD_TO_LONDON = {
  id: 'road-to-london',
  fullTitle: 'Driving the Dream... Road to London: A Thrilling Travelogue!',
  shortTitle: 'Driving the Dream... Road to London',
  authorCoverCredit: 'Sreenivasa M.G.',
  authorFullName: 'Sreenivasa MG Panibhate',
  publishedDate: '14 August 2025',
  year: '2025',
  publisher: 'PANIBHATE Publications',
  pages: 456,
  isbn: '9789334367980',
  amazonUrl: 'https://www.amazon.in/Road-London-Sreenivasa-MG-Panibhate/dp/9334367989',
  coverPath: 'images/road-to-london-cover.jpg',
  expedition: {
    origin: 'Bengaluru',
    originLandmark: 'Bangalore Palace',
    destination: 'London',
    destinationLandmark: 'Elizabeth Tower / Big Ben & Westminster Bridge',
    days: '75',
    kilometres: '19,354',
    countries: '20',
    costOptional: '63 Lakhs INR',
    vehicle: 'White Volkswagen Tiguan SUV with subtle teal/sage world-map side accent',
  },
};
