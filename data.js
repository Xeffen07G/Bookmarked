/* =========================================================================
   BOOKMARKED — Club Data (data.js)
   32 Books across genres in the toned-down 5-colour palette:
   #C4161C (crimson), #F2B544 (marigold), #0B3C49 (teal), #F6F1E7 (cream), #141414 (ink)
   ========================================================================= */

'use strict';

// CONTACT & SOCIAL LINKS: Replace with your club's real handles & phone
const CLUB_INSTAGRAM_URL = 'https://www.instagram.com/bookmarked.tiu/';
const CLUB_LINKEDIN_URL = 'https://www.linkedin.com/school/techno-india-university-west-bengal/';
const CLUB_PHONE = '+91 98300 00000';

window.BOOKMARKED_DATA = {
  social: {
    instagram: CLUB_INSTAGRAM_URL,
    linkedin: CLUB_LINKEDIN_URL,
    phone: CLUB_PHONE
  },
  books: [
    {
      id: 'shadow-lines',
      title: 'The Shadow Lines',
      author: 'Amitav Ghosh',
      genre: 'Indian Authors',
      rating: '4.9',
      review: 'A hauntingly intimate meditation on memory, borders, and belonging across Calcutta and London.',
      recommendedBy: 'Ananya Sen (3rd Year, CSE)',
      spineColor: '#C4161C',
      textColor: '#F6F1E7',
      height: 210,
      width: 42
    },
    {
      id: 'dune',
      title: 'Dune',
      author: 'Frank Herbert',
      genre: 'Sci-Fi',
      rating: '4.8',
      review: 'Ecology, empire, and myth woven into the grandest desert epic ever written.',
      recommendedBy: 'Rohan Chatterjee (2nd Year, AI & ML)',
      spineColor: '#0B3C49',
      textColor: '#F6F1E7',
      height: 228,
      width: 50
    },
    {
      id: 'sun-and-her-flowers',
      title: 'The Sun and Her Flowers',
      author: 'Rupi Kaur',
      genre: 'Poetry',
      rating: '4.5',
      review: 'Raw, tender verses about wilting, rooting, and blooming in your own time.',
      recommendedBy: 'Meera Roy (1st Year, Design)',
      spineColor: '#F6F1E7',
      textColor: '#141414',
      height: 184,
      width: 34
    },
    {
      id: 'atomic-habits',
      title: 'Atomic Habits',
      author: 'James Clear',
      genre: 'Non-Fiction',
      rating: '4.7',
      review: 'Tiny, compounding daily systems that quietly reshape how you study and live.',
      recommendedBy: 'Arjun Das (4th Year, Data Science)',
      spineColor: '#F2B544',
      textColor: '#141414',
      height: 200,
      width: 38
    },
    {
      id: 'ghare-baire',
      title: 'The Home and the World',
      author: 'Rabindranath Tagore',
      genre: 'Classics',
      rating: '4.9',
      review: 'Tagore’s timeless inquiry into love, idealism, and the cost of blind nationalism.',
      recommendedBy: 'Prof. S. Mukherjee (Faculty Advisor)',
      spineColor: '#0B3C49',
      textColor: '#F2B544',
      height: 214,
      width: 36,
      readUrl: 'https://www.gutenberg.org/ebooks/7166'
    },
    {
      id: 'pachinko',
      title: 'Pachinko',
      author: 'Min Jin Lee',
      genre: 'Literary',
      rating: '4.9',
      review: 'Four generations of resilience, quiet sacrifice, and unforgettable family bonds.',
      recommendedBy: 'Ishita Paul (2nd Year, Biotechnology)',
      spineColor: '#C4161C',
      textColor: '#F6F1E7',
      height: 218,
      width: 46
    },
    {
      id: 'project-hail-mary',
      title: 'Project Hail Mary',
      author: 'Andy Weir',
      genre: 'Sci-Fi',
      rating: '4.9',
      review: 'Pure scientific problem-solving paired with the warmest interstellar friendship.',
      recommendedBy: 'Devansh Gupta (2nd Year, CSE)',
      spineColor: '#F2B544',
      textColor: '#141414',
      height: 204,
      width: 42
    },
    {
      id: 'tomb-of-sand',
      title: 'Tomb of Sand',
      author: 'Geetanjali Shree',
      genre: 'Indian Authors',
      rating: '4.7',
      review: 'Playful, subversive, and luminous—an 80-year-old woman’s astonishing second act.',
      recommendedBy: 'Rhea Dutta (3rd Year, English)',
      spineColor: '#141414',
      textColor: '#F2B544',
      height: 222,
      width: 48
    },
    {
      id: 'frankenstein',
      title: 'Frankenstein',
      author: 'Mary Shelley',
      genre: 'Horror',
      rating: '4.8',
      review: 'The original gothic warning about creation, hubris, and what it means to be monstrous.',
      recommendedBy: 'Soham Banerjee (4th Year, ECE)',
      spineColor: '#141414',
      textColor: '#F6F1E7',
      height: 192,
      width: 36
    },
    {
      id: 'silent-patient',
      title: 'The Silent Patient',
      author: 'Alex Michaelides',
      genre: 'Thriller',
      rating: '4.6',
      review: 'A jaw-dropping psychological puzzle you will finish in a single late-night sitting.',
      recommendedBy: 'Tanvi Nair (3rd Year, CSE)',
      spineColor: '#C4161C',
      textColor: '#F6F1E7',
      height: 198,
      width: 37
    },
    {
      id: 'circe',
      title: 'Circe',
      author: 'Madeline Miller',
      genre: 'Fantasy',
      rating: '4.8',
      review: 'Mythology reimagined with fierce tenderness, witchcraft, and sea-salt prose.',
      recommendedBy: 'Priya Saha (2nd Year, Design)',
      spineColor: '#0B3C49',
      textColor: '#F6F1E7',
      height: 212,
      width: 42
    },
    {
      id: 'pride-and-prejudice',
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      genre: 'Romance',
      rating: '4.8',
      review: 'Sparkling wit, sharp social satire, and the blueprint for every enemies-to-lovers story.',
      recommendedBy: 'Nandini Ghosh (1st Year, BBA)',
      spineColor: '#F6F1E7',
      textColor: '#C4161C',
      height: 196,
      width: 38
    },
    {
      id: 'gitanjali',
      title: 'Gitanjali',
      author: 'Rabindranath Tagore',
      genre: 'Poetry',
      rating: '5.0',
      review: 'Song offerings that feel like quiet morning light over the Hooghly.',
      recommendedBy: 'Ananya Sen (3rd Year, CSE)',
      spineColor: '#F2B544',
      textColor: '#141414',
      height: 180,
      width: 32
    },
    {
      id: '1984',
      title: '1984',
      author: 'George Orwell',
      genre: 'Classics',
      rating: '4.8',
      review: 'Chillingly relevant—every campus reader should revisit Winston’s diary once.',
      recommendedBy: 'Aritra Mondal (4th Year, CSE)',
      spineColor: '#141414',
      textColor: '#F6F1E7',
      height: 190,
      width: 35
    },
    {
      id: 'dracula',
      title: 'Dracula',
      author: 'Bram Stoker',
      genre: 'Horror',
      rating: '4.6',
      review: 'Epistolary dread, foggy castles, and an atmospheric classic that still chills.',
      recommendedBy: 'Kabir Bose (3rd Year, Robotics)',
      spineColor: '#C4161C',
      textColor: '#F2B544',
      height: 216,
      width: 44
    },
    {
      id: 'god-of-small-things',
      title: 'The God of Small Things',
      author: 'Arundhati Roy',
      genre: 'Indian Authors',
      rating: '4.9',
      review: 'Lush, inventive prose that turns every small detail into poetry and heartbreak.',
      recommendedBy: 'Priya Saha (2nd Year, Design)',
      spineColor: '#0B3C49',
      textColor: '#F6F1E7',
      height: 206,
      width: 40
    },
    {
      id: 'gone-girl',
      title: 'Gone Girl',
      author: 'Gillian Flynn',
      genre: 'Thriller',
      rating: '4.6',
      review: 'Razor-sharp unreliable narration that flips every expectation at page two hundred.',
      recommendedBy: 'Rhea Dutta (3rd Year, English)',
      spineColor: '#141414',
      textColor: '#F2B544',
      height: 208,
      width: 43
    },
    {
      id: 'name-of-the-wind',
      title: 'The Name of the Wind',
      author: 'Patrick Rothfuss',
      genre: 'Fantasy',
      rating: '4.8',
      review: 'Music, magic systems, and university archives told with lyrical perfection.',
      recommendedBy: 'Devansh Gupta (2nd Year, CSE)',
      spineColor: '#F2B544',
      textColor: '#141414',
      height: 230,
      width: 52
    },
    {
      id: 'left-hand-of-darkness',
      title: 'The Left Hand of Darkness',
      author: 'Ursula K. Le Guin',
      genre: 'Sci-Fi',
      rating: '4.7',
      review: 'A frozen world, a delicate diplomatic journey, and sci-fi at its most literary.',
      recommendedBy: 'Rohan Chatterjee (2nd Year, AI & ML)',
      spineColor: '#0B3C49',
      textColor: '#F6F1E7',
      height: 194,
      width: 36
    },
    {
      id: 'normal-people',
      title: 'Normal People',
      author: 'Sally Rooney',
      genre: 'Romance',
      rating: '4.5',
      review: 'Unspoken college years, class tension, and how two people shape each other.',
      recommendedBy: 'Neha Sharma (1st Year, BBA)',
      spineColor: '#F6F1E7',
      textColor: '#141414',
      height: 186,
      width: 34
    },
    {
      id: 'secret-history',
      title: 'The Secret History',
      author: 'Donna Tartt',
      genre: 'Literary',
      rating: '4.8',
      review: 'Dark academia at its finest—Greek scholars, winter campuses, and a fatal secret.',
      recommendedBy: 'Ananya Sen (3rd Year, CSE)',
      spineColor: '#141414',
      textColor: '#F6F1E7',
      height: 224,
      width: 48
    },
    {
      id: 'mexican-gothic',
      title: 'Mexican Gothic',
      author: 'Silvia Moreno-Garcia',
      genre: 'Horror',
      rating: '4.5',
      review: 'Lush, eerie, and hypnotic—a 1950s debutante confronts a decaying mansion.',
      recommendedBy: 'Meera Roy (1st Year, Design)',
      spineColor: '#C4161C',
      textColor: '#F6F1E7',
      height: 198,
      width: 38
    },
    {
      id: 'norwegian-wood',
      title: 'Norwegian Wood',
      author: 'Haruki Murakami',
      genre: 'Literary',
      rating: '4.6',
      review: 'Nostalgic 1960s Tokyo, Beatles records, and bittersweet growing pains.',
      recommendedBy: 'Arko Sen (3rd Year, AI & ML)',
      spineColor: '#0B3C49',
      textColor: '#F2B544',
      height: 202,
      width: 39
    },
    {
      id: 'six-of-crows',
      title: 'Six of Crows',
      author: 'Leigh Bardugo',
      genre: 'Fantasy',
      rating: '4.8',
      review: 'An impossible heist, six unforgettable outcasts, and relentless momentum.',
      recommendedBy: 'Ishita Paul (2nd Year, Biotechnology)',
      spineColor: '#141414',
      textColor: '#F2B544',
      height: 214,
      width: 45
    },
    {
      id: 'the-alchemist',
      title: 'The Alchemist',
      author: 'Paulo Coelho',
      genre: 'Classics',
      rating: '4.6',
      review: 'A fable about listening to your heart and recognizing omens along the road.',
      recommendedBy: 'Arjun Das (4th Year, Data Science)',
      spineColor: '#F2B544',
      textColor: '#141414',
      height: 182,
      width: 32
    },
    {
      id: 'and-then-there-were-none',
      title: 'And Then There Were None',
      author: 'Agatha Christie',
      genre: 'Thriller',
      rating: '4.9',
      review: 'Ten strangers on an isolated island—the undisputed masterclass in mystery.',
      recommendedBy: 'Soham Banerjee (4th Year, ECE)',
      spineColor: '#F6F1E7',
      textColor: '#C4161C',
      height: 188,
      width: 35
    },
    {
      id: 'white-tiger',
      title: 'The White Tiger',
      author: 'Aravind Adiga',
      genre: 'Indian Authors',
      rating: '4.6',
      review: 'Biting, darkly funny, and razor-sharp commentary on ambition in modern India.',
      recommendedBy: 'Kabir Bose (3rd Year, Robotics)',
      spineColor: '#C4161C',
      textColor: '#F6F1E7',
      height: 194,
      width: 36
    },
    {
      id: 'song-of-achilles',
      title: 'The Song of Achilles',
      author: 'Madeline Miller',
      genre: 'Romance',
      rating: '4.9',
      review: 'Luminous, devastating, and written like pure gold.',
      recommendedBy: 'Meera Roy (1st Year, Design)',
      spineColor: '#F2B544',
      textColor: '#141414',
      height: 204,
      width: 40
    },
    {
      id: 'dune-messiah',
      title: 'Neuromancer',
      author: 'William Gibson',
      genre: 'Sci-Fi',
      rating: '4.6',
      review: 'Neon-lit cyberspace before the internet even existed.',
      recommendedBy: 'Devansh Gupta (2nd Year, CSE)',
      spineColor: '#0B3C49',
      textColor: '#F6F1E7',
      height: 192,
      width: 35
    },
    {
      id: 'devotion-of-suspect-x',
      title: 'The Devotion of Suspect X',
      author: 'Keigo Higashino',
      genre: 'Thriller',
      rating: '4.8',
      review: 'A brilliant battle of wits between a mathematician and a detective.',
      recommendedBy: 'Tanvi Nair (3rd Year, CSE)',
      spineColor: '#141414',
      textColor: '#F6F1E7',
      height: 196,
      width: 37
    },
    {
      id: 'milk-and-honey-2',
      title: 'Ariel',
      author: 'Sylvia Plath',
      genre: 'Poetry',
      rating: '4.8',
      review: 'Electric, fearless imagery that redefined modern confessional poetry.',
      recommendedBy: 'Rhea Dutta (3rd Year, English)',
      spineColor: '#C4161C',
      textColor: '#F6F1E7',
      height: 178,
      width: 30
    },
    {
      id: 'before-coffee-gets-cold',
      title: 'Before the Coffee Gets Cold',
      author: 'Toshikazu Kawaguchi',
      genre: 'Fantasy',
      rating: '4.6',
      review: 'A tiny Tokyo café lets you travel back in time, but only until your coffee cools.',
      recommendedBy: 'Nandini Ghosh (1st Year, BBA)',
      spineColor: '#F6F1E7',
      textColor: '#0B3C49',
      height: 186,
      width: 34
    }
  ]
};

// OPTIONAL GLOBAL REALTIME CONFIG
// Zero setup required for same-device / multi-tab realtime (uses BroadcastChannel).
// To enable worldwide realtime people entering/leaving on Vercel or GitHub Pages,
// drop in a free Supabase project's URL + anon key OR a WebSocket URL below.
window.BOOKMARKED_REALTIME = {
  room: 'bookmarked-tiu-main',
  supabaseUrl: '',
  supabaseAnonKey: '',
  wsUrl: ''
};
