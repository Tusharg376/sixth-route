import { useEffect, useState, type MouseEvent } from "react";
import { Nav } from "../components/Nav";
import { Footer } from "../components/Footer";
import { ArrowUpRight } from "../components/Icon";
import { CONTACT_HREF } from "../content";
import type { LegalDoc } from "../legal";
import { getLenis, useSmoothScroll } from "../lib/motion";
import "./legal.css";

const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * A legal document (Privacy Policy, Terms of Service): a dark title band, then the "On this
 * page" index on the left (sticky, marks the section being read) and the sections on the right.
 * Phones fold the index into a "Jump to a section" list above the text.
 */
export function Legal({ doc }: { doc: LegalDoc }) {
  useSmoothScroll();
  const [active, setActive] = useState(doc.sections[0].id);

  // A link straight to a section (/privacy/#cookies): the browser looked for it before the page
  // rendered, so land on it now, below the nav.
  useEffect(() => {
    const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { offset: -96, immediate: true });
    else target.scrollIntoView();
  }, []);

  // The section crossing a band near the top of the screen is the one being read.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-18% 0px -68% 0px" },
    );
    doc.sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [doc]);

  const index = (onPick?: (e: MouseEvent<HTMLAnchorElement>) => void) => (
    <ol className="lg-toc">
      {doc.sections.map((s, i) => (
        <li key={s.id}>
          <a href={`#${s.id}`} className={s.id === active ? "is-active" : undefined} aria-current={s.id === active ? "location" : undefined} onClick={onPick}>
            <span>{num(i)}</span>
            {s.toc}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <Nav ready />
      <main id="main">
        <section id="top" className="lg-hero on-dark" data-nav="dark">
          <div className="lg-hero__ember" />
          <div className="wrap lg-hero__inner">
            <p className="eyebrow lg-in" style={{ ["--d" as string]: 0 }}>
              {doc.eyebrow}
            </p>
            <h1 className="lg-hero__title lg-in" style={{ ["--d" as string]: 1 }}>
              {doc.title.map((line, i) => (
                <span key={line}>
                  {line}
                  {i === doc.title.length - 1 && <span className="accent">.</span>}
                </span>
              ))}
            </h1>
            <p className="lg-hero__lead lg-in" style={{ ["--d" as string]: 2 }}>
              {doc.lead}
            </p>
            <p className="lg-hero__updated lg-in" style={{ ["--d" as string]: 3 }}>
              Last updated <strong>{doc.updated}</strong>
            </p>
          </div>
        </section>

        <section className="lg-main on-light" data-nav="light">
          <div className="wrap lg-grid">
            <aside className="lg-side" aria-label="On this page">
              <p className="eyebrow">On this page</p>
              <nav aria-label="On this page">{index()}</nav>
            </aside>

            <div className="lg-body" id="content">
              <details className="lg-jump">
                <summary>Jump to a section</summary>
                <nav aria-label="Jump to a section">
                  {index((e) => {
                    // Close the list once a section is picked.
                    const list = e.currentTarget.closest("details");
                    if (list) list.open = false;
                  })}
                </nav>
              </details>

              <p className="lg-notice">{doc.notice}</p>

              {doc.sections.map((s) => (
                <section key={s.id} id={s.id} className="lg-section" aria-labelledby={`${s.id}-title`}>
                  <p className="lg-section__label">{s.label}</p>
                  <h2 id={`${s.id}-title`}>{s.title}</h2>
                  <div className="lg-prose">{s.body}</div>
                </section>
              ))}

              <div className="lg-closing on-dark">
                <p className="eyebrow">{doc.closing.eyebrow}</p>
                <h2>
                  {doc.closing.title.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </h2>
                <p>{doc.closing.body}</p>
                <a className="text-link" href={CONTACT_HREF}>
                  {doc.closing.link} <ArrowUpRight />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
