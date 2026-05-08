// Language metadata + runtime loader for per-story / per-language book files.
// Stories live under public/texts/<folder>/<lang>.json
// The manifest at public/texts/index.json lists all stories and which
// languages each one is available in.

export const LANGUAGES = [
  { code: 'en', label: 'English',  native: 'English',  font: 'serif' },
  { code: 'fr', label: 'French',   native: 'Français', font: 'serif' },
  { code: 'es', label: 'Spanish',  native: 'Español',  font: 'serif' },
  { code: 'ru', label: 'Russian',  native: 'Русский',  font: 'cyr'   },
  { code: 'ko', label: 'Korean',   native: '한국어',     font: 'kr'    },
  { code: 'ja', label: 'Japanese', native: '日本語',     font: 'jp'    }
];

// Fetch the story manifest. Cached after the first call.
let manifestPromise = null;
export function loadManifest() {
  if (manifestPromise) return manifestPromise;
  manifestPromise = (async () => {
    const url = `${import.meta.env.BASE_URL}texts/index.json`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Could not load /texts/index.json (HTTP ${res.status}).`);
    }
    const raw = await res.json();
    return raw.stories ?? [];
  })().catch(err => {
    // Reset on failure so a retry can happen
    manifestPromise = null;
    throw err;
  });
  return manifestPromise;
}

// Per-(story, language) book cache.
const bookCache = new Map();
const bookKey = (folder, code) => `${folder}::${code}`;

function normalizeParagraph(p) {
  if (typeof p === 'string') return [{ t: p }];
  if (!Array.isArray(p)) return [{ t: String(p) }];
  return p.map(seg =>
    typeof seg === 'string' ? { t: seg } : { t: seg.t ?? '', g: seg.g }
  );
}

function normalizeBook(book) {
  return {
    title: book.title ?? '',
    author: book.author ?? '',
    chapters: (book.chapters ?? []).map(c => ({
      title: c.title ?? '',
      paragraphs: (c.paragraphs ?? []).map(normalizeParagraph)
    }))
  };
}

export async function loadBook(folder, code) {
  const key = bookKey(folder, code);
  if (bookCache.has(key)) return bookCache.get(key);
  const url = `${import.meta.env.BASE_URL}texts/${encodeURIComponent(folder)}/${code}.json`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Could not load ${url} (HTTP ${res.status}).`);
  }
  const raw = await res.json();
  const book = normalizeBook(raw);
  bookCache.set(key, book);
  return book;
}
