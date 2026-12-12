import type { Project } from "../data";

export function ProjectHighlights({ project }: { project: Project }) {
  if (!project.highlights?.length) return null;
  return (
    <div className="project-highlights">
      <dl>
        {project.highlights.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {project.highlightsNote && <small>{project.highlightsNote}</small>}
    </div>
  );
}
