// Language metadata + runtime loader for per-language book files.
// Book content lives in public/texts/{code}.json — one file per language.

export const LANGUAGES = [
  { code: 'en', label: 'English',  native: 'English',  font: 'serif' },
  { code: 'fr', label: 'French',   native: 'Français', font: 'serif' },
  { code: 'es', label: 'Spanish',  native: 'Español',  font: 'serif' },
  { code: 'ru', label: 'Russian',  native: 'Русский',  font: 'cyr'   },
  { code: 'ko', label: 'Korean',   native: '한국어',     font: 'kr'    },
  { code: 'ja', label: 'Japanese', native: '日本語',     font: 'jp'    }
];

const cache = new Map();

// Normalize a paragraph into an array of { t, g? } segments.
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

export async function loadBook(code) {
  if (cache.has(code)) return cache.get(code);
  const url = `${import.meta.env.BASE_URL}texts/${code}.json`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(
      `Could not load /texts/${code}.json (HTTP ${res.status}).`
    );
  }
  const raw = await res.json();
  const book = normalizeBook(raw);
  cache.set(code, book);
  return book;
}
