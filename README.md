# BOOKMARKED — College Book Club Website

**School of the Future, Techno India University, West Bengal**  
Tagline: *Different Readers. Shared Stories.*  
Motto: *Good Books. Better People. Brighter Conversations.*

Plain HTML, CSS, and vanilla JavaScript (no build step) with GSAP + ScrollTrigger via CDN.

---

## Where to Swap Placeholder Content

### 1. Institutional Logos (`/assets/logos/`)
Replace these three placeholder SVG files (or update their paths in `index.html` under `.hero-logos-bar` and `.footer-logos`):
- `assets/logos/school-of-the-future.svg` — School of the Future logo
- `assets/logos/techno-india-group.svg` — Techno India Group logo
- `assets/logos/techno-india-university.svg` — Techno India University, West Bengal logo

### 2. Book Data (`main.js` → `BOOK_CATALOG` & `CURRENTLY_READING_BOOK`)
- **`BOOK_CATALOG`** in `main.js`: A single array of book objects powering **both** the Infinite Library Shelves marquee and the **Shelves by Genre** section. Edit `title`, `author`, `genre`, `review`, `recommendedBy`, `spineColor`, `textColor`, `height`, `width`, and `font`.
- **`CURRENTLY_READING_BOOK`** in `main.js`: Controls **Currently Reading (The Reading Desk)** — `title`, `author`, `synopsis`, `progressPercent`, `discussionDateISO` (powers the live countdown), and `questions` (accordions).

### 3. Team Members (`main.js` → `TEAM_MEMBERS` & `/assets/team/`)
- Update `TEAM_MEMBERS` in `main.js` (`name`, `role`, `favBook`, `quote`, `photo`).
- Drop real portraits into `assets/team/member-1.svg` (or `.jpg`/`.png` and update `photo` in `TEAM_MEMBERS`).

### 4. Events (`main.js` → `EVENTS_DATA`)
- Update `EVENTS_DATA` in `main.js` (`status`: `'upcoming'` or `'past'`, `title`, `dateLabel`, `isoStart`, `isoEnd`, `venue`, `topic`).
- The **+ Add to Calendar** button automatically generates a downloadable `.ics` file from each upcoming event.

### 5. Gallery Photos (`main.js` → `GALLERY_PHOTOS` & `/assets/photos/`)
- Drop real meetup photos into `assets/photos/` and update `GALLERY_PHOTOS` (`src` and `caption`) in `main.js`.

### 6. Readers' Picks, Voices & About Stats
- **Readers' Picks**: Edit `READERS_PICKS` in `main.js`.
- **Voices**: Edit `VOICES_DATA` in `main.js`.
- **About Counters & Copy**: Edit the narrative and `data-target` attributes on `.stat-number` in `index.html` (`#about`).

### 7. Join Form Backend (`main.js` → `handleLibraryCardSubmit`)
- Update `handleLibraryCardSubmit(formData)` in `main.js` to `fetch()` POST to your Google Forms endpoint, Formspree, or custom backend.

### 8. Page-Turn Sound Effect (`/assets/audio/`)
- Drop an optional `page-turn.mp3` into `assets/audio/page-turn.mp3`. (Sound is off by default; if no MP3 is present, a subtle Web Audio API fallback is used when toggled on.)
