import React, { useEffect, useMemo, useState } from 'react';
import { LANGUAGES, loadBook } from './data.js';

// Parse inline ruby markup like "[漢字|かんじ]" into React nodes.
// When showFurigana is false, the markup collapses to just the base kanji.
function renderRuby(text, showFurigana) {
  if (!text || text.indexOf('[') === -1) return text;
  const re = /\[([^|\]]+)\|([^\]]+)\]/g;
  const parts = [];
  let lastIdx = 0;
  let key = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > lastIdx) {
      parts.push(<React.Fragment key={key++}>{text.slice(lastIdx, m.index)}</React.Fragment>);
    }
    if (showFurigana) {
      parts.push(<ruby key={key++}>{m[1]}<rt>{m[2]}</rt></ruby>);
    } else {
      parts.push(<React.Fragment key={key++}>{m[1]}</React.Fragment>);
    }
    lastIdx = re.lastIndex;
  }
  if (lastIdx < text.length) {
    parts.push(<React.Fragment key={key++}>{text.slice(lastIdx)}</React.Fragment>);
  }
  return parts;
}

function Segment({ seg, showGloss, showFurigana }) {
  const text = renderRuby(seg.t, showFurigana);
  if (!seg.g) return <span>{text}</span>;
  return (
    <span className="segment">
      <span className="seg-text">{text}</span>
      {showGloss && <span className="seg-gloss"> ({seg.g})</span>}
    </span>
  );
}

function Paragraph({ paragraph, showGloss, showFurigana }) {
  return (
    <p className="reader-paragraph">
      {paragraph.map((seg, i) => (
        <Segment key={i} seg={seg} showGloss={showGloss} showFurigana={showFurigana} />
      ))}
    </p>
  );
}

export default function App() {
  const [lang, setLang] = useState('fr');
  const [book, setBook] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showGloss, setShowGloss] = useState(true);
  const [showFurigana, setShowFurigana] = useState(true);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [navOpen, setNavOpen] = useState(false);

  const langMeta = useMemo(
    () => LANGUAGES.find(l => l.code === lang),
    [lang]
  );
  const isMother = lang === 'en';

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setBook(null);
    loadBook(lang)
      .then(b => { if (!cancelled) { setBook(b); setChapterIdx(0); } })
      .catch(err => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [lang]);

  const chapter = book?.chapters?.[chapterIdx];
  const totalChapters = book?.chapters?.length ?? 0;

  return (
    <div className={`app font-${langMeta.font}`}>
      <header className="topbar">
        <div className="brand">
          <span className="brand-star">✦</span>
          <span className="brand-text">Ilya Frank Reader</span>
        </div>
        <nav className="lang-nav" aria-label="Language">
          {LANGUAGES.map(l => (
            <button
              key={l.code}
              className={`lang-pill ${l.code === lang ? 'active' : ''}`}
              onClick={() => setLang(l.code)}
            >
              <span className="lang-pill-native">{l.native}</span>
              <span className="lang-pill-en">{l.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="reader">
        {error && (
          <div className="reader-error">
            <p><strong>Couldn't load this language.</strong></p>
            <pre>{error}</pre>
            <p className="hint">
              Make sure <code>public/texts/{lang}.json</code> exists.
            </p>
          </div>
        )}

        {loading && <div className="reader-loading">Loading…</div>}

        {book && chapter && (
          <>
            <section className="title-block">
              <h1 className="book-title">{renderRuby(book.title, lang === 'ja' && showFurigana)}</h1>
              <p className="book-author">{renderRuby(book.author, lang === 'ja' && showFurigana)}</p>
              {!isMother && (
                <p className="method-note">
                  Reading with the <em>Ilya Frank</em> method —
                  each foreign sentence is paired with its English counterpart.
                </p>
              )}
            </section>

            <div className="chapter-controls">
              <div className="chapter-picker">
                <button
                  className="nav-btn"
                  onClick={() => setChapterIdx(i => Math.max(0, i - 1))}
                  disabled={chapterIdx === 0}
                  aria-label="Previous chapter"
                >‹</button>

                <button
                  className="chapter-current"
                  onClick={() => setNavOpen(o => !o)}
                  aria-haspopup="listbox"
                  aria-expanded={navOpen}
                >
                  Chapter {renderRuby(chapter.title, lang === 'ja' && showFurigana)}
                  <span className="chapter-counter">
                    {chapterIdx + 1} / {totalChapters}
                  </span>
                </button>

                <button
                  className="nav-btn"
                  onClick={() => setChapterIdx(i => Math.min(totalChapters - 1, i + 1))}
                  disabled={chapterIdx >= totalChapters - 1}
                  aria-label="Next chapter"
                >›</button>

                {navOpen && (
                  <ul className="chapter-list" role="listbox">
                    {book.chapters.map((c, i) => (
                      <li key={i}>
                        <button
                          className={`chapter-list-item ${i === chapterIdx ? 'active' : ''}`}
                          onClick={() => { setChapterIdx(i); setNavOpen(false); }}
                          role="option"
                          aria-selected={i === chapterIdx}
                        >
                          <span className="chapter-list-num">{i + 1}.</span>
                          <span className="chapter-list-title">{renderRuby(c.title, lang === 'ja' && showFurigana)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="toggles">
                {!isMother && (
                  <label className="gloss-toggle">
                    <input
                      type="checkbox"
                      checked={showGloss}
                      onChange={(e) => setShowGloss(e.target.checked)}
                    />
                    <span>Show English glosses</span>
                  </label>
                )}
                {lang === 'ja' && (
                  <label className="gloss-toggle">
                    <input
                      type="checkbox"
                      checked={showFurigana}
                      onChange={(e) => setShowFurigana(e.target.checked)}
                    />
                    <span>Show furigana</span>
                  </label>
                )}
              </div>
            </div>

            <article className="chapter">
              <h2 className="chapter-title">{renderRuby(chapter.title, lang === 'ja' && showFurigana)}</h2>
              {chapter.paragraphs.map((p, i) => (
                <Paragraph
                  key={i}
                  paragraph={p}
                  showGloss={!isMother && showGloss}
                  showFurigana={lang === 'ja' && showFurigana}
                />
              ))}
            </article>

            <footer className="reader-footer">
              <div className="footer-nav">
                <button
                  className="footer-btn"
                  onClick={() => {
                    setChapterIdx(i => Math.max(0, i - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={chapterIdx === 0}
                >‹ Previous</button>
                <button
                  className="footer-btn"
                  onClick={() => {
                    setChapterIdx(i => Math.min(totalChapters - 1, i + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={chapterIdx >= totalChapters - 1}
                >Next ›</button>
              </div>
              <p>
                {isMother
                  ? 'Switch to another language above to read with English glosses.'
                  : 'Read once with glosses, then hide them and re-read to consolidate.'}
              </p>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
