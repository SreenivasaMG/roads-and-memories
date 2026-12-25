# Content editing guide

Open the `data` folder in VS Code. All files are UTF-8. The examples below are meant to be pasted **inside** the existing array (before the final `];`), not as separate JavaScript files. Always leave a comma after each object. Use a unique ID in each collection and do not change published IDs. Text inside quotes must escape literal double quotes as `\"` and use `\n` for line breaks.

## Add a story — `data/stories.js`
```js
{
  id: "story-004",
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
},
```
Stories sort newest first by `date`; use YYYY-MM-DD. Each string in `body` is a paragraph.

## Add a book — `data/books.js`
```js
{
  id: "book-002",
  title: "ಪುಸ್ತಕದ ಹೆಸರು",
  genre: "ಪ್ರವಾಸ ಕಥನ",
  year: "", publisher: "", pages: "", isbn: "",
  image: "assets/images/book.svg",
  purchaseUrl: "", // paste the full https:// Amazon link
  excerpt: "ಪುಸ್ತಕದ ಪರಿಚಯ.",
  body: ["ಪುಸ್ತಕದ ಸಾರಾಂಶ."],
  comments: []
},
```

## Add an interview — `data/interviews.js`
```js
{
  id: "interview-003",
  title: "ಸಂದರ್ಶನದ ಹೆಸರು",
  channel: "ವಾಹಿನಿಯ ಹೆಸರು",
  date: "2026-12-13",
  url: "", // paste actual YouTube URL
  image: "", // automatically uses thumbnail if URL is valid
  excerpt: "ಸಂದರ್ಶನದ ಕಿರು ಪರಿಚಯ.",
  body: ["ಸಂದರ್ಶನದ ವಿವರಗಳು."],
  comments: []
},
```

## Add an audiobook chapter — `data/audiobooks.js`
```js
{
  id: "travelogue-05",
  book: "ಪಯಣದ ನೆನಪುಗಳು",
  number: 5,
  title: "ಅಧ್ಯಾಯದ ಹೆಸರು",
  duration: "12 ನಿಮಿಷ",
  url: "", // paste actual listening URL
  excerpt: "ಅಧ್ಯಾಯದ ಪರಿಚಯ.",
  body: [],
  comments: []
},
```
The `book` value groups chapters; `number` sorts them. Give each chapter a unique ID, including across different books.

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
- The HTML page titles contain the placeholder site name; replace `ಅಕ್ಷರಯಾನ` in each `.html` file when rebranding. Detail page titles update automatically from the data.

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
