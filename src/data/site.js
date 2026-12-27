/**
 * Site configuration & verified author/flagship expedition metadata.
 * Leave AUTHOR_TODO fields blank until confirmed — never fabricate contacts or biographies.
 */

export const SITE = {
  name: 'ಚಕ್ರಾಕ್ಷರ',
  englishName: 'Chakrakshara',
  tagline: 'ಚಕ್ರಗಳ ಪಯಣ, ಅಕ್ಷರಗಳ ಅಭಿವ್ಯಕ್ತಿ.',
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
    description: 'ಚಕ್ರಾಕ್ಷರ — ಚಕ್ರಗಳ ಪಯಣ, ಅಕ್ಷರಗಳ ಅಭಿವ್ಯಕ್ತಿ.',
    en: {
      title: 'Every Journey\nis a Story.',
      description: 'Chakrakshara — a journey of wheels, expressed through letters.',
    },
  },
  manifesto: {
    title: 'ಚಕ್ರಾಕ್ಷರ',
    firstParagraph:
      'ಕಾರಿನ ಚಕ್ರಗಳು ರಸ್ತೆಯ ಮೇಲೆ ಉರುಳುತ್ತಾ ಸಾಗುತ್ತಿದ್ದರೆ, ಕಣ್ಣುಗಳು ಹೊಸ ಜಗತ್ತನ್ನು ಕುತೂಹಲದಿಂದ ಕಾಣುತ್ತಿರುತ್ತವೆ. ಕಾಣುವ ಆ ಜಗತ್ತು ಮನಸ್ಸಿನಲ್ಲಿ ನೂರಾರು ಅನುಭವಗಳನ್ನು ಬಿತ್ತುತ್ತಿರುತ್ತದೆ. ಆ ಅನುಭವಗಳು ಕಾಲಕ್ರಮೇಣ ನೆನಪುಗಳಾಗಿ ಮನದಾಳದಲ್ಲಿ ನೆಲೆಸುತ್ತವೆ; ಭಾವನೆಗಳಾಗಿ ಅರಳುತ್ತವೆ; ಕೊನೆಗೆ ಅಕ್ಷರಗಳ ರೂಪದಲ್ಲಿ ಅಭಿವ್ಯಕ್ತಿಗೊಳ್ಳುತ್ತವೆ. ಹೀಗೆ ಪಯಣದಲ್ಲಿ ಮೂಡಿದ ಅನುಭವಗಳಿಗೆ ಅಕ್ಷರಗಳ ಮೂಲಕ ಜೀವ ತುಂಬುವುದೇ',
    secondParagraph:
      'ಈ ಪಯಣದಲ್ಲಿ ಕಂಡ ನಿಸರ್ಗದ ಸೊಬಗು, ಪರಿಚಯವಾದ ಜನಜೀವನ, ಭೇಟಿಯಾದ ಸಂಸ್ಕೃತಿಗಳು, ಆಲಿಸಿದ ಕಥೆಗಳು ಹಾಗೂ ಮನದಲ್ಲಿ ಮುದ್ರೆಯೊತ್ತಿದ ಕ್ಷಣಗಳನ್ನೆಲ್ಲ ಕನ್ನಡದ ಅಕ್ಷರಗಳಲ್ಲಿ ಕಟ್ಟಿಕೊಡುವ ಒಂದು ಪುಟ್ಟ ಪ್ರಯತ್ನವೇ ಚಕ್ರಾಕ್ಷರ.',
    thirdParagraph:
      'ಇದು ಕೇವಲ ರಸ್ತೆಗಳ ಮೇಲಿನ ಪಯಣವಲ್ಲ; ಅನುಭವಗಳ, ಆಲೋಚನೆಗಳ, ಭಾವನೆಗಳ, ಕಥೆಗಳ ಮತ್ತು ಸಾಹಿತ್ಯದ ಲೋಕದತ್ತ ಸಾಗುವ ಒಂದು ಸುಂದರ ಅಕ್ಷರಯಾನ.',
    closing:
      'ಚಕ್ರಗಳು ದಾರಿಯನ್ನು ಸವೆಸುತ್ತವೆ; ಅನುಭವಗಳು ಮನದಲ್ಲಿ ಉಳಿಯುತ್ತವೆ; ಅಕ್ಷರಗಳು ಅವುಗಳಿಗೆ ಅಭಿವ್ಯಕ್ತಿಯ ರೂಪ ನೀಡುತ್ತವೆ.',
    signature:
      'ಇದೇ ಚಕ್ರಾಕ್ಷರ — ಚಕ್ರಗಳ ಚಲನೆಗೆ ಅಕ್ಷರಗಳ ಮಿಡಿತ ಬೆಸೆದ ಒಂದು ಅನುಭವಯಾನ.',
    en: {
      title: 'Chakrakshara',
      firstParagraph:
        'As the wheels of the car roll along the road, the eyes look upon a new world with curiosity. Those experiences settle into memory, bloom into feelings, and finally find expression in letters. Giving life through letters to the experiences born on a journey is',
      secondParagraph:
        'Chakrakshara is a small effort to weave into Kannada the beauty of nature, the lives of people we meet, the cultures we encounter, the stories we hear, and the moments that leave their mark on the heart.',
      thirdParagraph:
        'This is not merely a journey along roads; it is a beautiful journey toward a world of experiences, thoughts, feelings, stories, and literature.',
      closing:
        'While wheels wear down the road; experiences remain in the heart; words give them a form of expression.',
      signature:
        'This is Chakrakshara — a journey of experience where the motion of wheels meets the pulse of words.',
    },
  },
  footer: 'ಚಕ್ರಗಳ ಪಯಣ, ಅಕ್ಷರಗಳ ಅಭಿವ್ಯಕ್ತಿ.',
  en: {
    name: 'Chakrakshara',
    tagline: 'A journey of wheels, expressed through letters.',
    footer: 'A journey of wheels, expressed through letters.',
  },
};

export const SITE_IDENTITY = {
  titleKn: SITE.name,
  titleEn: SITE.englishName,
  authorFullName: "Sreenivasa M.G. Panibhate",
  authorNameKn: "Sreenivasa M.G.",
  authorCoverCredit: 'Sreenivasa M.G.',
  publisher: 'PANIBHATE Publications',
  contactEmail: 'sreenivasamg@gmail.com',
  socialLinks: SITE.author.links,
};

export const ROAD_TO_LONDON = {
  id: 'road-to-london',
  fullTitle: 'Driving the Dream... Road to London: A Thrilling Travelogue!',
  shortTitle: 'Driving the Dream... Road to London',
  authorCoverCredit: 'Sreenivasa M.G.',
  authorFullName: 'Sreenivasa MG Panibhate',
  publishedDate: '18 September 2025',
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
    vehicle: 'Volkswagen Tiguan SUV - My Little Cheetah...!',
  },
};
