/* =========================================================================
   BOOKMARKED — Main JavaScript
   Reads book catalog from data.js (window.BOOKMARKED_DATA.books)
   ========================================================================= */

'use strict';

const BOOK_CATALOG = (window.BOOKMARKED_DATA && window.BOOKMARKED_DATA.books) || [];

/* -------------------------------------------------------------------------
   1. CLUB SECTION DATA (Easy to customize)
   ------------------------------------------------------------------------- */
const CURRENTLY_READING_BOOK = {
  title: 'The Shadow Lines',
  author: 'Amitav Ghosh',
  genre: 'Indian Authors · Literary Fiction',
  edition: 'BOOKMARKED Winning Pick · December 2026',
  genre: 'Indian Authors, Literary Fiction',
  edition: 'December 2026 Club Selection',
  synopsis:
    'Spanning Calcutta, Dhaka, and London from the 1930s to the 1980s, Amitav Ghosh’s classic follows a young narrator piecing together the intertwined lives of his family and the enigmatic Tridib—asking what borders really mean when memory refuses to stay inside lines on a map.',
    'Spanning Calcutta, Dhaka, and London from the 1930s to the 1980s, Amitav Ghosh’s classic follows a young narrator piecing together the intertwined lives of his family and Tridib, asking what borders mean when memory refuses to stay inside lines on a map.',
  progressPercent: 68,
  currentChapter: 'Part II: Going Away · Page 174 of 256',
  currentChapter: 'Part II: Going Away, Page 174 of 256',
  discussionDateISO: '2026-12-20T16:30:00+05:30',
  discussionVenue: 'School of the Future Seminar Hall · TIU WB',
  discussionVenue: 'School of the Future Seminar Hall, TIU WB',
  questions: [
    {
      q: 'Why does the narrator say Tridib taught him “to use his imagination with precision”?',
      a: 'Consider how Tridib’s stories about London feel more vivid to the narrator than places he has visited—and how imagination becomes a way of empathizing across time and distance.'
      a: 'Consider how Tridib’s stories about London feel more vivid to the narrator than places he has visited, and how imagination becomes a way of empathizing across time and distance.'
    },
    {
      q: 'What do “shadow lines” symbolize in the novel’s second half?',
      a: 'Notice how political borders drawn on paper fail to separate shared histories, grief, and family memory between Calcutta and Dhaka.'
    },
    {
      q: 'How does the non-linear structure mirror the act of remembering?',
      a: 'Ghosh jumps between decades mid-sentence, showing that memory is associative rather than chronological.'
    }
  ]
};

const EVENTS_DATA = [
  {
    id: 'evt-1',
    status: 'upcoming',
    title: 'Monthly Book Circle: The Shadow Lines',
    dateLabel: 'Dec 20, 2026 · 4:30 PM',
    dateLabel: 'Dec 20, 2026 at 4:30 PM',
    isoStart: '20261220T163000',
    isoEnd: '20261220T180000',
    venue: 'School of the Future, Room 302, TIU WB',
    topic: 'Open discussion on memory, borders, and our favourite passages over masala chai.'
  },
  {
    id: 'evt-2',
    status: 'upcoming',
    title: 'Blind Date With a Book — Winter Swap',
    dateLabel: 'Jan 12, 2027 · 3:30 PM',
    title: 'Blind Date With a Book: Winter Swap',
    dateLabel: 'Jan 12, 2027 at 3:30 PM',
    isoStart: '20270112T153000',
    isoEnd: '20270112T173000',
    venue: 'TIU Central Courtyard Lawn',
    topic: 'Bring one wrapped book with three handwritten clues on the brown paper. Leave with a mystery read!'
  },
  {
    id: 'evt-3',
    status: 'upcoming',
    title: 'Verse & Chai: Open-Mic Poetry Evening',
    dateLabel: 'Jan 28, 2027 · 5:00 PM',
    dateLabel: 'Jan 28, 2027 at 5:00 PM',
    isoStart: '20270128T170000',
    isoEnd: '20270128T190000',
    venue: 'SOF Amphitheatre, Techno India University',
    topic: 'Read an original poem or a classic piece in English, Bengali, or Hindi.'
  },
  {
    id: 'evt-4',
    status: 'past',
    title: 'Sci-Fi & AI Ethics Roundtable',
    dateLabel: 'Nov 14, 2026 · 4:00 PM',
    dateLabel: 'Nov 14, 2026 at 4:00 PM',
    isoStart: '20261114T160000',
    isoEnd: '20261114T173000',
    venue: 'School of the Future Innovation Lab',
    topic: 'Explored Ted Chiang’s short stories and what speculative fiction teaches future engineers.'
  },
  {
    id: 'evt-5',
    status: 'past',
    title: 'Inaugural Chapter & Bookmark Craft',
    dateLabel: 'Oct 04, 2026 · 3:00 PM',
    dateLabel: 'Oct 04, 2026 at 3:00 PM',
    isoStart: '20261004T150000',
    isoEnd: '20261004T170000',
    venue: 'TIU Main Library Annex',
    topic: 'Our first gathering with 60+ readers, icebreakers, and hand-painted bookmarks.'
  }
];

const READERS_PICKS = [
  {
    book: 'The Palace of Illusions',
    author: 'Chitra Banerjee Divakaruni',
    member: 'Srijita Roy · 2nd Year CSE',
    note: 'Retells the Mahabharata entirely through Draupadi’s eyes—fierce, poetic, and impossible to put down during exam breaks.'
    member: 'Srijita Roy, 2nd Year CSE',
    note: 'Retells the Mahabharata entirely through Draupadi’s eyes: fierce, poetic, and impossible to put down during exam breaks.'
  },
  {
    book: 'Klara and the Sun',
    author: 'Kazuo Ishiguro',
    member: 'Arko Sen · 3rd Year AI & ML',
    member: 'Arko Sen, 3rd Year AI & ML',
    note: 'Quietly devastating sci-fi told by an Artificial Friend. Makes you rethink what it means to truly care.'
  },
  {
    book: 'Tuesdays with Morrie',
    author: 'Mitch Albom',
    member: 'Neha Sharma · 1st Year BBA',
    member: 'Neha Sharma, 1st Year BBA',
    note: 'A short, warm conversation between a student and his dying professor that resets your priorities.'
  },
  {
    book: 'The Hitchhiker’s Guide to the Galaxy',
    author: 'Douglas Adams',
    member: 'Kabir Bose · 3rd Year Robotics',
    note: 'Laugh-out-loud absurdism. Never forget your towel—or this book on a long metro ride.'
    member: 'Kabir Bose, 3rd Year Robotics',
    note: 'Laugh-out-loud absurdism. Never forget your towel, or this book on a long metro ride.'
  },
  {
    book: 'Before the Coffee Gets Cold',
    author: 'Toshikazu Kawaguchi',
    member: 'Meera Roy · 1st Year Design',
    member: 'Meera Roy, 1st Year Design',
    note: 'A tiny Tokyo café lets you travel back in time, but only until your coffee cools. Pure comfort.'
  }
];

const VOICES_DATA = [
  {
    quote: '“I joined BOOKMARKED just to find book recs, and ended up finding my closest friends on campus.”',
    author: 'Ananya Sen · 3rd Year, School of the Future',
    author: 'Ananya Sen, 3rd Year, School of the Future',
    accent: false
  },
  {
    quote: '“Our 4 PM chai debates about unreliable narrators are easily the highlight of my week at TIU.”',
    author: 'Rohan Chatterjee · 2nd Year, AI & ML',
    author: 'Rohan Chatterjee, 2nd Year, AI & ML',
    accent: true
  },
  {
    quote: '“You never feel pressured to sound academic here—whether you read manga, classics, or thrillers, your voice belongs.”',
    author: 'Ishita Paul · 2nd Year, Biotechnology',
    quote: '“You never feel pressured to sound academic here: whether you read manga, classics, or thrillers, your voice belongs.”',
    author: 'Ishita Paul, 2nd Year, Biotechnology',
    accent: false
  }
];

const GALLERY_PHOTOS = [
  { src: 'assets/photos/meeting-1.svg', caption: 'First Chapter Meetup — School of the Future Lawn' },
  { src: 'assets/photos/meeting-2.svg', caption: 'Blind Date With a Book — Mystery Wraps' },
  { src: 'assets/photos/meeting-1.svg', caption: 'First Chapter Meetup, School of the Future Lawn' },
  { src: 'assets/photos/meeting-2.svg', caption: 'Blind Date With a Book, Mystery Wraps' },
  { src: 'assets/photos/meeting-3.svg', caption: 'Poetry & Chai Evening at TIU' },
  { src: 'assets/photos/meeting-4.svg', caption: 'Campus Paperback Swap Table' },
  { src: 'assets/photos/meeting-5.svg', caption: 'Silent Reading Hour Before Finals' },
  { src: 'assets/photos/meeting-6.svg', caption: 'BOOKMARKED Booth at Annual Lit Fest' }
];

const TEAM_MEMBERS = [
  {
    name: 'Ananya Sen',
    role: 'Club President · Head Librarian',
    favBook: 'The Shadow Lines — Amitav Ghosh',
    role: 'Club President, Head Librarian',
    favBook: 'The Shadow Lines by Amitav Ghosh',
    quote: '“Every great conversation starts with someone saying: wait, have you read this page?”',
    photo: 'assets/team/member-1.svg'
  },
  {
    name: 'Rohan Chatterjee',
    role: 'Curator of Stacks & Sci-Fi Lead',
    favBook: 'Dune — Frank Herbert',
    favBook: 'Dune by Frank Herbert',
    quote: '“A good shelf is like a time machine built out of paper and ink.”',
    photo: 'assets/team/member-2.svg'
  },
  {
    name: 'Meera Roy',
    role: 'Design & Zine Editor',
    favBook: 'The Sun and Her Flowers — Rupi Kaur',
    favBook: 'The Sun and Her Flowers by Rupi Kaur',
    quote: '“Bookmarks are tiny love letters we leave for our future selves.”',
    photo: 'assets/team/member-3.svg'
  },
  {
    name: 'Arjun Das',
    role: 'Events & Community Coordinator',
    favBook: 'Atomic Habits — James Clear',
    favBook: 'Atomic Habits by James Clear',
    quote: '“Good books bring us together; brighter conversations keep us coming back.”',
    photo: 'assets/team/member-4.svg'
  }
];

/* -------------------------------------------------------------------------
   2. SOUND FX
   ------------------------------------------------------------------------- */
const SoundFX = {
  enabled: false,
  audioEl: null,
  audioCtx: null,

  init() {
    const toggleBtn = document.getElementById('sound-toggle');
    if (!toggleBtn) return;

    const audio = new Audio('assets/audio/page-turn.mp3');
    audio.volume = 0.25;
    audio.addEventListener('canplaythrough', () => { this.audioEl = audio; });
    audio.addEventListener('error', () => { this.audioEl = null; });

    toggleBtn.addEventListener('click', () => {
      this.enabled = !this.enabled;
      toggleBtn.setAttribute('aria-pressed', String(this.enabled));
      if (this.enabled) this.playPageTurn();
    });
  },

  playPageTurn() {
    if (!this.enabled) return;
    if (this.audioEl) {
      this.audioEl.currentTime = 0;
      this.audioEl.play().catch(() => {});
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this.audioCtx) this.audioCtx = new Ctx();
      const ctx = this.audioCtx;
      const bufferSize = ctx.sampleRate * 0.12;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35)) * 0.08;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      source.connect(filter);
      filter.connect(ctx.destination);
      source.start();
    } catch {
      // Ignore audio errors
    }
  }
};

/* -------------------------------------------------------------------------
   3. INTRO ANIMATION (3D Book -> Plain Endpaper -> Pages -> Ribbon Portal)
   ------------------------------------------------------------------------- */
function initIntroAnimation() {
  const overlay = document.getElementById('intro-overlay');
  const header = document.getElementById('site-header');
  const mainEl = document.getElementById('main-content');
  const bookWrapper = document.getElementById('intro-book-wrapper');
  const bookEl = document.getElementById('intro-book');
  const coverAssembly = document.getElementById('intro-cover-assembly');
  const bottomRibbon = document.getElementById('intro-bottom-ribbon');
  const page1 = document.getElementById('intro-page-1');
  const page2 = document.getElementById('intro-page-2');
  const page3 = document.getElementById('intro-page-3');
  const ribbon = document.getElementById('intro-ribbon');
  const sparkle = document.getElementById('intro-sparkle');
  const promptEl = document.getElementById('intro-prompt');
  const skipBtn = document.getElementById('skip-intro-btn');
  const replayBtn = document.getElementById('replay-intro-btn');

  if (!overlay) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;

  let floatTween = null;
  let autoOpenTimer = null;
  let introTl = null;
  let hasOpened = false;

  const unlockAndHide = () => {
    overlay.hidden = true;
    document.body.classList.remove('intro-locked');
    if (mainEl) {
      mainEl.classList.remove('portal-revealing');
      gsap.set(mainEl, { clearProps: 'clipPath,visibility' });
    }
    if (header) gsap.set(header, { clearProps: 'transform,opacity,visibility' });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  };

  const resetBookState = () => {
    hasOpened = false;
    if (introTl) introTl.kill();
    if (floatTween) floatTween.kill();
    clearTimeout(autoOpenTimer);
    if (mainEl) {
      mainEl.classList.remove('portal-revealing');
      gsap.set(mainEl, { visibility: 'hidden', clearProps: 'clipPath' });
    }
    if (header) gsap.set(header, { y: -110, opacity: 0, visibility: 'hidden' });
    gsap.set(bookWrapper, { y: 0, scale: 1, rotationX: 0, rotationY: 0 });
    gsap.set(bookEl, { x: 0 });
    gsap.set([coverAssembly, page1, page2, page3], { rotationY: 0, filter: 'blur(0px)' });
    gsap.set(bottomRibbon, { opacity: 1, y: 0 });
    gsap.set(ribbon, { y: 0, rotationZ: 0 });
    gsap.set(sparkle, { opacity: 0, scale: 0.4, rotation: -18 });
    gsap.set(overlay, { opacity: 1 });
    gsap.set(promptEl, { opacity: 1 });
  };

  overlay.addEventListener('mousemove', (e) => {
    if (hasOpened || isCoarse || prefersReducedMotion || typeof gsap === 'undefined') return;
    const xRatio = (e.clientX / window.innerWidth - 0.5) * 2;
    const yRatio = (e.clientY / window.innerHeight - 0.5) * 2;
    gsap.to(bookWrapper, {
      rotationY: xRatio * 10,
      rotationX: -yRatio * 7,
      duration: 0.45,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }, { passive: true });

  const runOpenSequence = () => {
    if (hasOpened) return;
    hasOpened = true;
    clearTimeout(autoOpenTimer);
    if (floatTween) floatTween.kill();
    SoundFX.playPageTurn();

    if (prefersReducedMotion || typeof gsap === 'undefined') {
      if (mainEl) mainEl.style.visibility = 'visible';
      if (header) header.style.visibility = 'visible';
      overlay.style.transition = 'opacity 0.45s ease';
      overlay.style.opacity = '0';
      setTimeout(unlockAndHide, 450);
      return;
    }

    const shiftX = window.innerWidth < 680 ? 64 : 135;

    introTl = gsap.timeline({ onComplete: unlockAndHide });

    introTl
      .to(promptEl, { opacity: 0, duration: 0.25 }, 0)
      .to(bookWrapper, {
        y: -10,
        rotationX: 0,
        rotationY: 0,
        scale: 1.07,
        duration: 0.75,
        ease: 'power2.inOut'
      }, 0)
      .to(bottomRibbon, { opacity: 0, y: -12, duration: 0.35 }, 0.8)
      .to(coverAssembly, {
        rotationY: -170,
        duration: 1.0,
        ease: 'power3.inOut'
      }, 0.8)
      .to(bookEl, {
        x: shiftX,
        duration: 1.0,
        ease: 'power3.inOut'
      }, 0.8)
      .to(page1, { rotationY: -162, filter: 'blur(1px)', duration: 0.32, ease: 'power2.inOut' }, 1.8)
      .to(page1, { filter: 'blur(0px)', duration: 0.14 }, 2.12)
      .to(page2, { rotationY: -158, filter: 'blur(1px)', duration: 0.32, ease: 'power2.inOut' }, 2.0)
      .to(page2, { filter: 'blur(0px)', duration: 0.14 }, 2.32)
      .to(page3, { rotationY: -154, filter: 'blur(1px)', duration: 0.32, ease: 'power2.inOut' }, 2.2)
      .to(page3, { filter: 'blur(0px)', duration: 0.14 }, 2.52)
      .to(ribbon, { y: 210, duration: 0.65, ease: 'power2.out' }, 3.0)
      .to(ribbon, { rotationZ: 7, duration: 0.18, ease: 'sine.inOut' }, 3.35)
      .to(ribbon, { rotationZ: -5, duration: 0.18, ease: 'sine.inOut' }, 3.53)
      .to(ribbon, { rotationZ: 2.5, duration: 0.16, ease: 'sine.inOut' }, 3.71)
      .to(ribbon, { rotationZ: 0, duration: 0.16, ease: 'sine.out' }, 3.87)
      .to(sparkle, { opacity: 1, scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(2)' }, 3.25)
      .add(() => {
        if (mainEl) {
          mainEl.style.visibility = 'visible';
          mainEl.classList.add('portal-revealing');
        }
      }, 3.8)
      .fromTo(
        mainEl,
        { clipPath: 'polygon(49% 38%, 51% 38%, 51% 56%, 50% 52%, 49% 56%)' },
        {
          clipPath: 'polygon(-5% -5%, 105% -5%, 105% 115%, 50% 100%, -5% 115%)',
          duration: 1.05,
          ease: 'power3.inOut'
        },
        3.82
      )
      .to(overlay, { opacity: 0, duration: 0.4, ease: 'power2.out' }, 4.85)
      .set(header, { visibility: 'visible' }, 4.85)
      .to(header, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, 4.88)
      .from('.hero-copy > *, .hero-visual', {
        y: 26,
        opacity: 0,
        stagger: 0.08,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      }, 4.95);
  };

  const startIntro = () => {
    resetBookState();
    overlay.hidden = false;
    document.body.classList.add('intro-locked');

    if (prefersReducedMotion || typeof gsap === 'undefined') {
      autoOpenTimer = setTimeout(runOpenSequence, 600);
      return;
    }

    floatTween = gsap.to(bookWrapper, {
      y: -12,
      duration: 1.7,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    });

    autoOpenTimer = setTimeout(runOpenSequence, 2500);
  };

  bookWrapper.addEventListener('click', runOpenSequence);
  bookWrapper.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      runOpenSequence();
    }
  });

  skipBtn.addEventListener('click', () => {
    clearTimeout(autoOpenTimer);
    if (floatTween) floatTween.kill();
    if (introTl) introTl.kill();
    unlockAndHide();
  });

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      startIntro();
    });
  }

  startIntro();
}

/* -------------------------------------------------------------------------
   4. HERO INTERACTIVE TILT & FLOATING DECOR
   ------------------------------------------------------------------------- */
function initHeroInteractive() {
  const stage = document.getElementById('hero-books-stage');
  const hero = document.getElementById('home');
  const decors = document.querySelectorAll('.hero-float-decor');
  if (!stage || !hero) return;
  if (window.matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return;

  if (typeof gsap !== 'undefined') {
    gsap.to(stage, {
      y: -4,
      duration: 3.0,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    });
  }

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    stage.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 6}deg)`;

    decors.forEach((el) => {
      const depth = Number(el.dataset.depth || 20);
      el.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
    });
  }, { passive: true });

  hero.addEventListener('mouseleave', () => {
    stage.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
    decors.forEach((el) => { el.style.transform = 'translate(0, 0)'; });
  });
}

/* -------------------------------------------------------------------------
   5. INTERACTIVE LIBRARY SHELF (32 Books, 3D Centre Pop, Inertia, Filter, Detail View)
   ------------------------------------------------------------------------- */
let activeBookList = [...BOOK_CATALOG];
let activeCenteredIdx = 0;

function initInteractiveShelf() {
  const viewport = document.getElementById('library-shelf-viewport');
  const track = document.getElementById('library-shelf-track');
  const prevBtn = document.getElementById('shelf-prev');
  const nextBtn = document.getElementById('shelf-next');
  const tabs = document.querySelectorAll('.genre-tab');

  const spotBox = document.getElementById('shelf-spotlight');
  const spotGenre = document.getElementById('spot-genre');
  const spotRating = document.getElementById('spot-rating');
  const spotTitle = document.getElementById('spot-title');
  const spotAuthor = document.getElementById('spot-author');
  const spotRec = document.getElementById('spot-recommender');

  if (!viewport || !track || !BOOK_CATALOG.length) return;

  let bookButtons = [];
  let lastSpotlightId = '';
  let velocity = 0;
  let inertiaRaf = null;
  let isDragging = false;
  let startX = 0;
  let startScrollLeft = 0;
  let lastClientX = 0;

  const updateSpotlight = (book) => {
    if (!book || book.id === lastSpotlightId) return;
    lastSpotlightId = book.id;
    spotBox.classList.add('fading');
    setTimeout(() => {
      spotGenre.textContent = book.genre;
      spotRating.textContent = `★ ${book.rating}`;
      spotRating.textContent = `${book.rating} / 5`;
      spotTitle.textContent = book.title;
      spotAuthor.textContent = `by ${book.author}`;
      spotRec.textContent = `Recommended by ${book.recommendedBy}`;
      spotBox.classList.remove('fading');
    }, 110);
  };

  const updateCenteredBook = () => {
    if (!bookButtons.length) return;
    const vpRect = viewport.getBoundingClientRect();
    const vpCenter = vpRect.left + vpRect.width / 2;

    let closestIdx = 0;
    let closestDist = Infinity;

    bookButtons.forEach((btn, idx) => {
      const r = btn.getBoundingClientRect();
      const center = r.left + r.width / 2;
      const dist = Math.abs(center - vpCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    activeCenteredIdx = closestIdx;

    bookButtons.forEach((btn, idx) => {
      btn.classList.toggle('is-centered', idx === closestIdx);
      btn.classList.toggle('lean-left', idx === closestIdx - 1);
      btn.classList.toggle('lean-right', idx === closestIdx + 1);
    });

    updateSpotlight(activeBookList[closestIdx]);
  };

  const scrollToBookIndex = (idx, smooth = true) => {
    const clamped = Math.max(0, Math.min(bookButtons.length - 1, idx));
    const btn = bookButtons[clamped];
    if (!btn) return;
    const targetLeft = btn.offsetLeft - viewport.clientWidth / 2 + btn.offsetWidth / 2;
    viewport.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: smooth ? 'smooth' : 'auto'
    });
  };

  const renderShelf = (genre) => {
    activeBookList = genre === 'All'
      ? [...BOOK_CATALOG]
      : BOOK_CATALOG.filter((b) => b.genre === genre);

    track.innerHTML = '';
    lastSpotlightId = '';

    if (!activeBookList.length) {
      track.innerHTML = `<div class="empty-state-box"><strong>No books in this shelf yet.</strong><p style="margin:6px 0 0;">Pick another genre or click All to browse every title.</p></div>`;
      return;
    }

    activeBookList.forEach((book, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shelf-book-3d';
      btn.style.setProperty('--book-w', `${book.width}px`);
      btn.style.setProperty('--book-h', `${book.height}px`);
      btn.style.setProperty('--book-bg', book.spineColor);
      btn.style.setProperty('--book-fg', book.textColor);
      btn.setAttribute('aria-label', `${book.title} by ${book.author}. Click to open.`);

      btn.innerHTML = `
        <div class="shelf-spine-face">
          <span class="shelf-spine-title">${book.title}</span>
        </div>
        <div class="shelf-front-cover" aria-hidden="true">
          <span class="cover-face-genre">${book.genre}</span>
          <span class="cover-face-title">${book.title}</span>
          <span class="cover-face-author">${book.author}</span>
        </div>
      `;

      btn.addEventListener('click', () => {
        if (idx === activeCenteredIdx) {
          openBookDetail(idx);
        } else {
          scrollToBookIndex(idx, true);
          setTimeout(() => openBookDetail(idx), 260);
        }
      });

      track.appendChild(btn);
    });

    bookButtons = [...track.querySelectorAll('.shelf-book-3d')];

    // Re-centre middle matching book immediately so there's never empty space
    const midIdx = Math.floor(bookButtons.length / 2);
    requestAnimationFrame(() => {
      scrollToBookIndex(midIdx, false);
      updateCenteredBook();
    });
  };

  // Inertia loop for drag & wheel
  const runInertia = () => {
    if (Math.abs(velocity) < 0.4) {
      inertiaRaf = null;
      return;
    }
    viewport.scrollLeft += velocity;
    velocity *= 0.92;
    inertiaRaf = requestAnimationFrame(runInertia);
  };

  viewport.addEventListener('scroll', updateCenteredBook, { passive: true });

  // Mouse wheel horizontal scroll with inertia
  viewport.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      const atStart = viewport.scrollLeft <= 2 && e.deltaY < 0;
      const atEnd = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 2 && e.deltaY > 0;
      if (!atStart && !atEnd) {
        e.preventDefault();
        velocity += e.deltaY * 0.28;
        if (!inertiaRaf) inertiaRaf = requestAnimationFrame(runInertia);
      }
    }
  }, { passive: false });

  // Pointer drag with inertia
  viewport.addEventListener('mousedown', (e) => {
    isDragging = true;
    viewport.classList.add('dragging');
    startX = e.pageX;
    lastClientX = e.pageX;
    startScrollLeft = viewport.scrollLeft;
    velocity = 0;
    if (inertiaRaf) cancelAnimationFrame(inertiaRaf);
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.pageX - startX;
    velocity = (lastClientX - e.pageX) * 0.85;
    lastClientX = e.pageX;
    viewport.scrollLeft = startScrollLeft - dx;
  });

  window.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    viewport.classList.remove('dragging');
    if (Math.abs(velocity) > 1 && !inertiaRaf) {
      inertiaRaf = requestAnimationFrame(runInertia);
    }
  });

  // Keyboard arrow navigation
  viewport.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToBookIndex(activeCenteredIdx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToBookIndex(activeCenteredIdx - 1, true);
    }
  });

  if (prevBtn) prevBtn.addEventListener('click', () => scrollToBookIndex(activeCenteredIdx - 1, true));
  if (nextBtn) nextBtn.addEventListener('click', () => scrollToBookIndex(activeCenteredIdx + 1, true));

  // Genre filter tabs
  const activateGenreChip = (genre) => {
    tabs.forEach((t) => {
      const match = t.dataset.genre === genre;
      t.classList.toggle('active', match);
      t.setAttribute('aria-selected', String(match));
    });
    renderShelf(genre);
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      SoundFX.playPageTurn();
      activateGenreChip(tab.dataset.genre);
    });
  });

  window.__activateShelfGenre = activateGenreChip;
  renderShelf('All');
}

/* -------------------------------------------------------------------------
   6. SHARED-ELEMENT BOOK DETAIL OVERLAY
   ------------------------------------------------------------------------- */
let detailIndex = 0;
let lastFocusedEl = null;

function openBookDetail(idx) {
  const overlay = document.getElementById('book-detail-overlay');
  if (!overlay || !activeBookList.length) return;

  lastFocusedEl = document.activeElement;
  detailIndex = ((idx % activeBookList.length) + activeBookList.length) % activeBookList.length;
  SoundFX.playPageTurn();

  const renderDetailContent = () => {
    const book = activeBookList[detailIndex];
    document.getElementById('detail-title').textContent = book.title;
    document.getElementById('detail-author').textContent = `by ${book.author}`;
    document.getElementById('detail-rating').textContent = `★ ${book.rating} / 5.0`;
    document.getElementById('detail-rating').textContent = `${book.rating} / 5.0`;
    document.getElementById('detail-review').textContent = `“${book.review}”`;
    document.getElementById('detail-recommender').textContent = `Recommended by ${book.recommendedBy}`;

    const tagsEl = document.getElementById('detail-tags');
    tagsEl.innerHTML = `<span class="detail-tag">${book.genre}</span><span class="detail-tag">TIU Club Pick</span>`;

    const coverCard = document.getElementById('detail-cover-card');
    coverCard.style.backgroundColor = book.spineColor;
    coverCard.style.color = book.textColor;
    document.getElementById('detail-cover-genre').textContent = book.genre;
    document.getElementById('detail-cover-title').textContent = book.title;
    document.getElementById('detail-cover-author').textContent = book.author;

    const stackEl = document.getElementById('detail-spine-stack');
    stackEl.innerHTML = '';
    activeBookList.slice(0, 14).forEach((b, i) => {
      const mini = document.createElement('button');
      mini.type = 'button';
      mini.className = 'detail-mini-spine';
      mini.style.backgroundColor = b.spineColor;
      mini.setAttribute('aria-label', b.title);
      mini.addEventListener('click', () => {
        detailIndex = i;
        renderDetailContent();
      });
      stackEl.appendChild(mini);
    });
  };

  renderDetailContent();
  overlay.hidden = false;
  document.getElementById('detail-close-btn').focus();

  if (typeof gsap !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.fromTo('.detail-cover-card', { x: -120, opacity: 0, scale: 0.85 }, { x: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' });
    gsap.fromTo('.detail-info', { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'power3.out' });
  }
}

function initBookDetailOverlay() {
  const overlay = document.getElementById('book-detail-overlay');
  const closeBtn = document.getElementById('detail-close-btn');
  const prevBtn = document.getElementById('detail-prev');
  const nextBtn = document.getElementById('detail-next');
  if (!overlay || !closeBtn) return;

  const closeDetail = () => {
    overlay.hidden = true;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  };

  closeBtn.addEventListener('click', closeDetail);
  overlay.querySelector('.detail-backdrop').addEventListener('click', closeDetail);
  prevBtn.addEventListener('click', () => openBookDetail(detailIndex - 1));
  nextBtn.addEventListener('click', () => openBookDetail(detailIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (overlay.hidden) return;
    if (e.key === 'Escape') closeDetail();
    if (e.key === 'ArrowLeft') openBookDetail(detailIndex - 1);
    if (e.key === 'ArrowRight') openBookDetail(detailIndex + 1);
  });
}

/* -------------------------------------------------------------------------
   7. HOW IT WORKS (Fanned Cards Scroll & Hover Wiggle)
   ------------------------------------------------------------------------- */
function initHowItWorks() {
  const cards = document.querySelectorAll('.how-card');
  if (!cards.length) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.from(cards, {
    y: 24,
    opacity: 0,
    stagger: 0.1,
    duration: 0.9,
    ease: 'power2.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: '.how-cards-fan',
      start: 'top 84%',
      once: true
    }
  });
}

/* -------------------------------------------------------------------------
   8. GENRE SHOWCASE (Giant Anton Words -> Script/Marigold + 3 Floating Covers)
   ------------------------------------------------------------------------- */
function initGenreShowcase() {
  const words = [...document.querySelectorAll('.genre-word-item')];
  const coversWrap = document.getElementById('genre-floating-covers');
  if (!words.length || !coversWrap) return;

  const isTouch = window.matchMedia('(pointer: coarse)').matches;

  const showGenreCovers = (genre) => {
    words.forEach((w) => w.classList.toggle('is-active', w.dataset.genre === genre));

    const matches = BOOK_CATALOG.filter((b) => b.genre === genre).slice(0, 3);
    const positions = [
      { top: '0px', left: '10px', rot: '-8deg' },
      { top: '90px', left: '165px', rot: '7deg' },
      { top: '215px', left: '45px', rot: '-4deg' }
    ];

    coversWrap.innerHTML = '';
    matches.forEach((book, i) => {
      const pos = positions[i] || positions[0];
      const el = document.createElement('div');
      el.className = 'floating-genre-cover';
      el.style.top = pos.top;
      el.style.left = pos.left;
      el.style.transform = `rotate(${pos.rot})`;
      el.style.backgroundColor = book.spineColor;
      el.style.color = book.textColor;
      el.innerHTML = `
        <span style="font-size:0.62rem; font-weight:800; text-transform:uppercase;">${book.genre}</span>
        <h4>${book.title}</h4>
        <span style="font-size:0.74rem; font-weight:600;">${book.author}</span>
      `;
      coversWrap.appendChild(el);

      if (typeof gsap !== 'undefined') {
        gsap.fromTo(el, { scale: 0.75, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, delay: i * 0.06, ease: 'back.out(1.6)' });
      }
    });
  };

  words.forEach((btn) => {
    btn.addEventListener('mouseenter', () => showGenreCovers(btn.dataset.genre));
    btn.addEventListener('focus', () => showGenreCovers(btn.dataset.genre));
    btn.addEventListener('click', () => {
      if (window.__activateShelfGenre) window.__activateShelfGenre(btn.dataset.genre);
      document.getElementById('shelves').scrollIntoView({ behavior: 'smooth' });
    });
  });

  if (isTouch) {
    window.addEventListener('scroll', () => {
      const midY = window.innerHeight / 2;
      let best = words[0];
      let bestDist = Infinity;
      words.forEach((w) => {
        const r = w.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - midY);
        if (d < bestDist) {
          bestDist = d;
          best = w;
        }
      });
      if (best && !best.classList.contains('is-active')) {
        showGenreCovers(best.dataset.genre);
      }
    }, { passive: true });
  }

  // Scroll parallax on floating covers
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.to(coversWrap, {
      y: -55,
      ease: 'none',
      scrollTrigger: {
        trigger: '#genres',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  showGenreCovers('Horror');
}

/* -------------------------------------------------------------------------
   9. CURRENTLY READING, EVENTS, PICKS, VOICES, GALLERY, TEAM, JOIN FORM
   ------------------------------------------------------------------------- */
function initReadingDesk() {
  const container = document.getElementById('reading-desk-scene');
  if (!container) return;

  const book = CURRENTLY_READING_BOOK;
  const accordionsHTML = book.questions
    .map(
      (item, idx) => `
      <div class="accordion-item">
        <button type="button" class="accordion-trigger" aria-expanded="false" aria-controls="q-panel-${idx}">
          <span>Q${idx + 1}. ${item.q}</span>
          <span aria-hidden="true">+</span>
        </button>
        <div id="q-panel-${idx}" class="accordion-panel" hidden>
          <p>${item.a}</p>
        </div>
      </div>`
    )
    .join('');

  container.innerHTML = `
    <div class="desk-paper-spread">
      <div class="desk-cover-box">
        <span class="cover-badge">${book.genre}</span>
        <div>
          <h3>${book.title}</h3>
          <p style="margin:6px 0 0; font-style:italic; opacity:0.9;">${book.author}</p>
        </div>
        <span style="font-size:0.75rem; font-weight:800;">BOOKMARKED CLUB PICK</span>
      </div>

      <div>
        <div style="display:flex; flex-wrap:wrap; gap:1rem; align-items:center; margin-bottom:1rem;">
          <span class="desk-badge">${book.edition}</span>
          <span style="font-size:0.88rem; font-weight:700; color:var(--teal);">${book.discussionVenue}</span>
        </div>
        <p style="margin-top:0;">${book.synopsis}</p>

        <div style="margin:1.25rem 0;">
          <div style="display:flex; justify-content:space-between; font-size:0.85rem; font-weight:700; margin-bottom:6px;">
            <span>${book.currentChapter}</span>
            <span>${book.progressPercent}%</span>
          </div>
          <div class="progress-track" role="progressbar" aria-valuenow="${book.progressPercent}" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-fill" style="width:${book.progressPercent}%"></div>
          </div>
        </div>

        <div>
          <strong style="font-size:0.84rem; text-transform:uppercase; letter-spacing:0.08em;">Discussion Countdown</strong>
          <div class="countdown-grid">
            <div class="countdown-box"><span class="countdown-val" id="cd-days">--</span><span class="countdown-unit">Days</span></div>
            <div class="countdown-box"><span class="countdown-val" id="cd-hours">--</span><span class="countdown-unit">Hours</span></div>
            <div class="countdown-box"><span class="countdown-val" id="cd-mins">--</span><span class="countdown-unit">Mins</span></div>
            <div class="countdown-box"><span class="countdown-val" id="cd-secs">--</span><span class="countdown-unit">Secs</span></div>
          </div>
        </div>

        <h4 style="font-family:var(--font-display); margin:0 0 0.75rem;">Discussion Prompts</h4>
        <div class="accordion-list">${accordionsHTML}</div>
      </div>
    </div>
  `;

  container.querySelectorAll('.accordion-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', String(!expanded));
      btn.lastElementChild.textContent = expanded ? '+' : '−';
      panel.hidden = expanded;
      SoundFX.playPageTurn();
    });
  });

  const targetTime = new Date(book.discussionDateISO).getTime();
  const updateCountdown = () => {
    const diff = Math.max(0, targetTime - Date.now());
    document.getElementById('cd-days').textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
    document.getElementById('cd-hours').textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
  };
  updateCountdown();
  setInterval(updateCountdown, 1000);
}

function downloadICS(evt) {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BOOKMARKED//TIU WB//EN', 'BEGIN:VEVENT',
    `UID:${evt.id}@bookmarked.tiu`, `DTSTART:${evt.isoStart}`, `DTEND:${evt.isoEnd}`,
    `SUMMARY:${evt.title}`, `LOCATION:${evt.venue}`, `DESCRIPTION:${evt.topic}`,
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${evt.id}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function initEventsBoard() {
  const board = document.getElementById('notice-board');
  const filterBtns = document.querySelectorAll('.events-toggle-btn');
  if (!board) return;

  const renderEvents = (status) => {
    const list = EVENTS_DATA.filter((e) => e.status === status);
    board.innerHTML = '';
    if (!list.length) {
      board.innerHTML = `<div class="empty-state-box"><strong>No meetups scheduled here yet.</strong><p style="margin:6px 0 0;">Check back soon for upcoming chapters.</p></div>`;
      return;
    }
    list.forEach((evt) => {
      const card = document.createElement('article');
      card.className = 'pinned-card';
      card.innerHTML = `
        <div class="pin-dot" aria-hidden="true"></div>
        <span class="event-date-tag">${evt.dateLabel}</span>
        <h3>${evt.title}</h3>
        <p style="font-size:0.86rem; font-weight:700; color:var(--teal); margin:0 0 0.75rem;">📍 ${evt.venue}</p>
        <p class="event-venue">${evt.venue}</p>
        <p style="margin:0; font-size:0.94rem;">${evt.topic}</p>
      `;
      if (evt.status === 'upcoming') {
        const calBtn = document.createElement('button');
        calBtn.type = 'button';
        calBtn.className = 'btn-calendar';
        calBtn.textContent = '+ Add to Calendar';
        calBtn.addEventListener('click', () => downloadICS(evt));
        card.appendChild(calBtn);
      }
      board.appendChild(card);
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderEvents(btn.dataset.filter);
    });
  });
  renderEvents('upcoming');
}

function initReadersPicks() {
  const carousel = document.getElementById('picks-carousel');
  const prevBtn = document.getElementById('picks-prev');
  const nextBtn = document.getElementById('picks-next');
  if (!carousel) return;

  READERS_PICKS.forEach((pick) => {
    const card = document.createElement('article');
    card.className = 'pick-card';
    card.innerHTML = `
      <h3 class="pick-book">${pick.book}</h3>
      <p class="pick-author">by ${pick.author}</p>
      <p style="margin:0 0 1.1rem;">“${pick.note}”</p>
      <span class="pick-member">— ${pick.member}</span>
      <span class="pick-member">${pick.member}</span>
    `;
    carousel.appendChild(card);
  });

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  carousel.addEventListener('mousedown', (e) => {
    isDown = true;
    carousel.classList.add('dragging');
    startX = e.pageX - carousel.offsetLeft;
    scrollLeft = carousel.scrollLeft;
  });
  window.addEventListener('mouseup', () => {
    isDown = false;
    carousel.classList.remove('dragging');
  });
  carousel.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    carousel.scrollLeft = scrollLeft - (e.pageX - carousel.offsetLeft - startX) * 1.4;
  });

  if (prevBtn) prevBtn.addEventListener('click', () => carousel.scrollBy({ left: -340, behavior: 'smooth' }));
  if (nextBtn) nextBtn.addEventListener('click', () => carousel.scrollBy({ left: 340, behavior: 'smooth' }));
}

function initVoices() {
  const grid = document.getElementById('voices-grid');
  if (!grid) return;
  VOICES_DATA.forEach((item) => {
    const card = document.createElement('article');
    card.className = `voice-bubble-card reveal-up${item.accent ? ' accent-red' : ''}`;
    card.innerHTML = `
      <div class="voice-dots" aria-hidden="true">• • •</div>
      <div class="voice-dots" aria-hidden="true">•••</div>
      <blockquote class="voice-quote">${item.quote}</blockquote>
      <div class="voice-author">${item.author}</div>
    `;
    grid.appendChild(card);
  });
}

function initGallery() {
  const masonry = document.getElementById('gallery-masonry');
  const lightbox = document.getElementById('lightbox-modal');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');
  if (!masonry || !lightbox) return;

  let currentIdx = 0;
  const showPhoto = (idx) => {
    currentIdx = (idx + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    lbImg.src = GALLERY_PHOTOS[currentIdx].src;
    lbImg.alt = GALLERY_PHOTOS[currentIdx].caption;
    lbCap.textContent = GALLERY_PHOTOS[currentIdx].caption;
  };

  GALLERY_PHOTOS.forEach((photo, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gallery-item';
    btn.innerHTML = `
      <img src="${photo.src}" alt="${photo.caption}" loading="lazy" />
      <span class="gallery-caption">${photo.caption}</span>
    `;
    btn.addEventListener('click', () => {
      lastFocusedEl = btn;
      showPhoto(idx);
      lightbox.hidden = false;
      lbClose.focus();
    });
    masonry.appendChild(btn);
  });

  const closeLb = () => {
    lightbox.hidden = true;
    if (lastFocusedEl) lastFocusedEl.focus();
  };
  lbClose.addEventListener('click', closeLb);
  lbPrev.addEventListener('click', () => showPhoto(currentIdx - 1));
  lbNext.addEventListener('click', () => showPhoto(currentIdx + 1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') showPhoto(currentIdx - 1);
    if (e.key === 'ArrowRight') showPhoto(currentIdx + 1);
  });
}

function initTeam() {
  const grid = document.getElementById('team-grid');
  if (!grid) return;
  TEAM_MEMBERS.forEach((member) => {
    const card = document.createElement('div');
    card.className = 'team-flip-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${member.name}, ${member.role}. Activate to read quote.`);
    card.innerHTML = `
      <div class="team-flip-inner">
        <div class="team-face team-front">
          <img src="${member.photo}" alt="${member.name}" loading="lazy" />
          <div class="team-front-info">
            <h3>${member.name}</h3>
            <span class="team-role">${member.role}</span>
          </div>
        </div>
        <div class="team-face team-back">
          <blockquote>${member.quote}</blockquote>
          <div class="team-fav-book"><strong>Favourite Read:</strong><br/>${member.favBook}</div>
        </div>
      </div>
    `;
    card.addEventListener('click', () => { card.classList.toggle('flipped'); SoundFX.playPageTurn(); });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('flipped');
        SoundFX.playPageTurn();
      }
    });
    grid.appendChild(card);
  });
}

async function handleLibraryCardSubmit(formData) {
  console.info('Library Card submitted:', formData);
  return { ok: true };
}

function initJoinForm() {
  const form = document.getElementById('library-card-form');
  const feedback = document.getElementById('form-feedback');
  const stamp = document.getElementById('approved-stamp');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    feedback.textContent = '';
    feedback.classList.remove('is-error', 'is-success');

    if (!form.checkValidity()) {
      feedback.textContent = 'Please complete all required fields (*) with a valid email address.';
      feedback.classList.add('is-error');
      form.reportValidity();
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    const result = await handleLibraryCardSubmit(data);
    if (result.ok) {
      SoundFX.playPageTurn();
      feedback.textContent = `Success! Welcome to BOOKMARKED, ${data.name}. Your library card is stamped.`;
      feedback.classList.add('is-success');
      if (typeof gsap !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(stamp, { opacity: 0, scale: 2.6, rotation: -22 }, { opacity: 1, scale: 1, rotation: -12, duration: 0.45, ease: 'back.out(1.7)' });
      } else {
        stamp.style.opacity = '1';
        stamp.style.transform = 'rotate(-12deg) scale(1)';
      }
      form.reset();
    }
  });
}

/* -------------------------------------------------------------------------
   10. NAVIGATION, SCROLL BOOKMARK, STATS & CURSOR
   ------------------------------------------------------------------------- */
function initNavigationAndProgress() {
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const bookmark = document.getElementById('scroll-bookmark');
  const bookmarkPct = document.getElementById('scroll-bookmark-pct');
  const track = document.querySelector('.scroll-bookmark-track');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const sections = [...document.querySelectorAll('main section[id]')];
  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    if (bookmark && track) {
      const maxTravel = Math.max(0, track.clientHeight - bookmark.offsetHeight);
      bookmark.style.transform = `translateY(${progress * maxTravel}px)`;
      if (bookmarkPct) bookmarkPct.textContent = `${Math.round(progress * 100)}%`;
    }

    const triggerY = scrollTop + 150;
    let activeId = sections[0]?.id;
    sections.forEach((sec) => {
      if (sec.offsetTop <= triggerY) activeId = sec.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initScrollAnimations() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const statEls = document.querySelectorAll('.stat-number');

  statEls.forEach((el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    if (prefersReduced || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: 1.5,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      onUpdate: () => { el.textContent = `${Math.round(obj.val)}${suffix}`; }
    });
  });

  if (prefersReduced || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.utils.toArray('.reveal-up').forEach((el) => {
    gsap.from(el, {
      y: 24,
      opacity: 0,
      duration: 0.9,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true }
    });
  });
}

function initSocialLinks() {
  const social = window.BOOKMARKED_DATA && window.BOOKMARKED_DATA.social;
  if (!social) return;
  const ig = document.getElementById('footer-instagram');
  const li = document.getElementById('footer-linkedin');
  const phone = document.getElementById('footer-phone');
  if (ig && social.instagram) ig.href = social.instagram;
  if (li && social.linkedin) li.href = social.linkedin;
  if (phone && social.phone) {
    phone.href = `tel:${social.phone.replace(/[^+\d]/g, '')}`;
    phone.textContent = social.phone;
  }
}

function initCustomCursor() {
  const cursor = document.getElementById('custom-cursor');
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!cursor || isCoarse || prefersReduced) return;

  window.addEventListener('mousemove', (e) => {
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
  }, { passive: true });

  const interactiveSelector = 'a, button, input, select, .shelf-book-3d, .team-flip-card';
  document.addEventListener('mouseover', (e) => {
    cursor.classList.toggle('active', Boolean(e.target.closest(interactiveSelector)));
  });
}

/* -------------------------------------------------------------------------
   11. BOOTSTRAP
   ------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  SoundFX.init();
  initIntroAnimation();
  initHeroInteractive();
  initInteractiveShelf();
  initBookDetailOverlay();
  initHowItWorks();
  initGenreShowcase();
  initReadingDesk();
  initEventsBoard();
  initReadersPicks();
  initVoices();
  initGallery();
  initTeam();
  initJoinForm();
  initNavigationAndProgress();
  initScrollAnimations();
  initSocialLinks();
  initCustomCursor();
});
