import type { Project } from "../content";

/**
 * A project's picture: its real site, desktop in a browser window with the phone in front, on the
 * project's own colour. Work that isn't a screen (a brand, a render) is one picture, edge to edge.
 * The layout is sized from its own box (container units), so the same markup fits the tall card,
 * the index preview and the case study.
 */
export function ProjectVisual({ project, eager = false }: { project: Project; eager?: boolean }) {
  const { shots, picture, title } = project;
  const loading = eager ? "eager" : "lazy";
  if (picture) {
    return (
      <div className="shot shot--picture">
        <img src={picture.src} alt={picture.alt} loading={loading} decoding="async" />
      </div>
    );
  }
  return (
    <div className="shot" style={{ ["--tint" as string]: shots.tint }}>
      <figure className="shot__desk">
        <span className="shot__bar" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <img src={`/work/${shots.slug}-desktop.webp`} alt={`${title}, desktop view`} width={1600} height={1000} loading={loading} decoding="async" />
      </figure>
      <figure className="shot__phone">
        <img src={`/work/${shots.slug}-phone.webp`} alt={`${title}, phone view`} width={720} height={1558} loading={loading} decoding="async" />
      </figure>
    </div>
  );
}
