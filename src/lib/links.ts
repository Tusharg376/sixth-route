const onHome = () => {
  const p = window.location.pathname;
  return p === "/" || p.endsWith("/index.html");
};

/** A link to the page it's on is an in-page link, so it glides: to the top, or to its section (/work/#seo on /work/). */
const here = (href: string) => {
  const [page, id = "top"] = href.split("#");
  return page === window.location.pathname ? `#${id}` : href;
};

/** In-page anchors (#services) only exist on the home page; elsewhere point them at it. */
export const to = (href: string) => (href.startsWith("#") && !onHome() ? `/${href}` : here(href));
