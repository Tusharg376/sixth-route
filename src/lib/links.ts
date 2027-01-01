const onHome = () => {
  const p = window.location.pathname;
  return p === "/" || p.endsWith("/index.html");
};

/** /work/#services, clicked on /work/, is an in-page link: the smooth scroll only handles those. */
const here = (href: string) => {
  const [page, id] = href.split("#");
  return id && page === window.location.pathname ? `#${id}` : href;
};

/** In-page anchors (#services) only exist on the home page; elsewhere point them at it. */
export const to = (href: string) => (href.startsWith("#") && !onHome() ? `/${href}` : here(href));
