# Content editing guide

Open the `data` folder in VS Code. All files are UTF-8. Each story, book, interview, and audiobook chapter has its own JavaScript file under its collection folder. Keep existing IDs unchanged and use a unique ID for each new entry. Text inside quotes must escape literal double quotes as `\"` and use `\n` for line breaks.

To add an entry, create the next numbered file in the appropriate folder using the examples below, then add its path to that collection in `data/manifest.js`. No HTML changes are needed. Each entry script appends its object to the corresponding global collection. Pages load only their relevant collection; the home page loads all collections, while a detail page loads the collection selected by its URL.

## Add a story — `data/stories/story_05.js`
```js
window.STORIES = window.STORIES || [];
window.STORIES.push({
    "id": "Story-01",
    "title": "ನಾ ಕಂಡ ಕೈಲಾಸ - ಒಂದು ಆಧ್ಯಾತ್ಮಿಕ ಪಯಣ",
    "category": "ಆಧ್ಯಾತ್ಮಿಕ",
    "date": "2026-08-18",
    "minutes": 12,
    "image": "assets/images/stories/kailas/Kailasa.jpeg",
    "excerpt": "ಕೈಲಾಸ-ಮಾನಸಸರೋವರ ಯಾತ್ರೆ: ಭಕ್ತಿ, ಸಾಹಸ ಮತ್ತು ಆಧ್ಯಾತ್ಮಿಕ ಅನುಭವಗಳ ಅವಿಸ್ಮರಣೀಯ ಪಯಣ.",
    "body": [
      "**ಕಥಾಸಾರ:**",
      "ಓಂ ನಮಃ ಶಿವಾಯ...!"
    ],
    "comments": [],
    "en": {
      "title": "Kailash - My Spiritual Journey",
      "category": "spiritual",
      "excerpt": "A profound pilgrimage of devotion, adventure, natural beauty and spiritual experience.",
      "body": [
        "With gratitude and thanks... Om Namah Shivaya...! 🙏"
      ]
    }
  });

window.STORIES = window.STORIES || [];
window.STORIES.push({
  id: "Story-04",
  title: "ಹೊಸ ಕಥೆಯ ಶೀರ್ಷಿಕೆ",
  category: "ಪ್ರವಾಸ",
  date: "2026-12-13",
  minutes: 5,
  image: "assets/images/path.svg",
  excerpt: "ಕಥೆಯ ಕಿರು ಪರಿಚಯ.",
  body: [
    "ಮೊದಲ ಪ್ಯಾರಾಗ್ರಾಫ್.",
    "ಎರಡನೇ ಪ್ಯಾರಾಗ್ರಾಫ್."
  ],
  comments: []
});
```
Stories sort newest first by `date`; use YYYY-MM-DD. Each string in `body` is a paragraph.

## Add a book — `data/books/book_02.js`
```js
window.BOOKS = window.BOOKS || [];
window.BOOKS.push({
  id: "book-002",
  title: "ಪುಸ್ತಕದ ಹೆಸರು",
  genre: "ಪ್ರವಾಸ ಕಥನ",
  year: "", publisher: "", pages: "", isbn: "",
  image: "assets/images/book.svg",
  purchaseUrl: "", // paste the full https:// Amazon link
  excerpt: "ಪುಸ್ತಕದ ಪರಿಚಯ.",
  body: ["ಪುಸ್ತಕದ ಸಾರಾಂಶ."],
  comments: []
});
```

## Add an interview — `data/interviews/interview_03.js`
```js
window.INTERVIEWS = window.INTERVIEWS || [];
window.INTERVIEWS.push({
  id: "interview-003",
  title: "ಸಂದರ್ಶನದ ಹೆಸರು",
  channel: "ವಾಹಿನಿಯ ಹೆಸರು",
  date: "2026-12-13",
  url: "", // paste actual YouTube URL
  image: "", // automatically uses thumbnail if URL is valid
  excerpt: "ಸಂದರ್ಶನದ ಕಿರು ಪರಿಚಯ.",
  body: ["ಸಂದರ್ಶನದ ವಿವರಗಳು."],
  comments: []
});
```

## Add an audiobook chapter — `data/audiobooks/audiobook_05.js`
```js
window.AUDIOBOOKS = window.AUDIOBOOKS || [];
window.AUDIOBOOKS.push({
  id: "travelogue-05",
  book: "ಪಯಣದ ನೆನಪುಗಳು",
  number: 5,
  title: "ಅಧ್ಯಾಯದ ಹೆಸರು",
  duration: "12 ನಿಮಿಷ",
  url: "", // paste actual listening URL
  excerpt: "ಅಧ್ಯಾಯದ ಪರಿಚಯ.",
  body: [],
  comments: []
});
```
The `book` value groups chapters; `number` sorts them. Give each chapter a unique ID, including across different books.

`data/site.js` remains a single site configuration object and is not part of these collections.

## Add comments to ANY entry
Replace `comments: []` in the chosen story, book, video, or audio chapter with:
```js
comments: [
  { name: "ಓದುಗರ ಹೆಸರು", date: "2026-12-13", text: "ಓದುಗರ ಅಭಿಪ್ರಾಯ ಇಲ್ಲಿ." },
  { name: "ಇನ್ನೊಬ್ಬ ಓದುಗ", date: "2026-12-14", text: "ಮತ್ತೊಂದು ಅಭಿಪ್ರಾಯ." },
],
```
Copy the single-line comment block for each additional reader. Remove sample comments before launch. A blank date is allowed. No online submission form exists. Names and comments are displayed as plain text, not executable HTML.

## Change author, photos, colors
- `data/site.js`: replace the author name, tagline, bio, email, website title, and social links.
- `assets/images/`: put actual photos and covers here. In `data/site.js` or the entry file, set `image` or `photo` to the relative path.
- `assets/css/style.css`: edit the CSS variables at the top for theme changes.
- The HTML page titles contain the placeholder site name; replace `ಚಕ್ರಾಕ್ಷರ` in each `.html` file when rebranding. Detail page titles update automatically from the data.

## Verify after every edit
Open the website locally, check the relevant list and detail page, and check any external URL. If the page becomes blank, open the browser DevTools console (F12); a missing comma or quote in a data file is the usual cause. Commit and push only after checking.

## English translations (v1.1)

Kannada is the original and default language. The header's English / ಕನ್ನಡ button changes the displayed language and remembers the choice in browser storage. No network translation service is used.

For each new entry, keep the existing Kannada fields and add an optional `en` object in the **same** entry. For example:

```js
{
  id: "new-story",
  title: "ಹೊಸ ಕಥೆ",
  category: "ಪ್ರವಾಸ",
  date: "2026-12-13",
  minutes: 5,
  image: "assets/images/path.svg",
  excerpt: "ಕಥೆಯ ಕಿರು ಪರಿಚಯ.",
  body: ["ಮೊದಲ ಪ್ಯಾರಾಗ್ರಾಫ್."],
  comments: [
    {
      name: "ರಮೇಶ್",
      date: "2026-12-13",
      text: "ಸುಂದರವಾದ ಬರಹ.",
      en: { name: "Ramesh", text: "Beautiful writing." }
    }
  ],
  en: {
    title: "New Story",
    category: "Travel",
    excerpt: "A short introduction to the story.",
    body: ["The first paragraph."]
  }
},
```

- Books: optional `en` keys: `title`, `genre`, `excerpt`, `body`, `publisher`.
- Interviews: optional `en` keys: `title`, `channel`, `excerpt`, `body`.
- Audio chapters: optional `en` keys: `book`, `title`, `duration`, `excerpt`, `body`. Use the same translated book name on all chapters of a book.
- Reader comments: optional `en` keys: `name`, `text`. Keep the comment date outside `en`.
- Author / home: use the sample `en` objects in `data/site.js`, `author.en` and `hero.en`.
- Do not put IDs, dates, URLs, images or comment arrays in `en`. Leave those shared fields outside the translation object.

If an English field is absent or empty, Kannada is displayed instead. A notice on English pages indicates when Kannada text remains in the main content. Update or remove the sample English translation whenever replacing its Kannada text, so old translations do not appear alongside new content. No automatic translation of new writing, text inside images, audio or YouTube videos is provided.
