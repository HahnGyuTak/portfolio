import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { getContent, type Project } from "../data";
import type { Language } from "../locale";
import "../../styles/research-labs.css";

type Props = {
  language: Language;
  filter: string;
  onOpenProject: (project: Project) => void;
};

function OfficeHomeResults({ language }: { language: Language }) {
  const ko = language === "ko";
  return (
    <table className="lab-results">
      <caption>{ko ? "OfficeHome 분류 정확도" : "OfficeHome classification accuracy"}</caption>
      <thead>
        <tr>
          <th scope="col">{ko ? "백본" : "Backbone"}</th>
          <th scope="col">{ko ? "기본 프롬프트" : "Base prompt"}</th>
          <th scope="col">PromptStyler</th>
        </tr>
      </thead>
      <tbody>
        <tr><th scope="row">ViT-L/14</th><td>86.5%</td><td>88.1%</td></tr>
        <tr><th scope="row">ViT-B/16</th><td>82.6%</td><td>81.7%</td></tr>
      </tbody>
    </table>
  );
}

export function ResearchLabs({ language, filter, onOpenProject }: Props) {
  if (filter === "development") return null;
  const { researchHistory, projects, publication } = getContent(language);
  const ko = language === "ko";
  return (
    <div className="research-labs" id="research-labs">
      {researchHistory.map((entry) => entry.studies && (
        <section key={entry.lab} aria-label={entry.organization}>
          <details key={filter} open={filter === "research"}>
            <summary>
              <h3>
                <span className="lab-name" lang="en">{entry.lab}</span>
                <span className="lab-affiliation">{entry.school} · {entry.role}</span>
                <span className="lab-period">{entry.period}</span>
                <ChevronDown size={20} aria-hidden="true" />
              </h3>
            </summary>
            <p className="lab-overview">{entry.overview}</p>
            <div className="lab-studies">
              {entry.studies.map((study) => {
                const project = "projectId" in study && projects.find((item) => item.id === study.projectId);
                return (
                  <article key={study.title}>
                    <h4 lang="en">{study.title}</h4>
                    <span className="study-focus" lang="en">{study.focus}</span>
                    <p>{study.body}</p>
                    {study.title === "PromptStyler" && <OfficeHomeResults language={language} />}
                    <p>{study.finding}</p>
                    <div className="study-links">
                      {"code" in study && study.code && (
                        <a href={study.code} target="_blank" rel="noopener noreferrer">
                          {ko ? "재현 코드" : "Reproduction code"}<ArrowUpRight size={15} aria-hidden="true" />
                        </a>
                      )}
                      {project && (
                        <button type="button" onClick={() => onOpenProject(project)} aria-haspopup="dialog">
                          {ko ? "프로젝트 상세" : "Project details"}<span className="sr-only"> · {project.name}</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </button>
                      )}
                      {project && project.id === "stargan-ta" && (
                        <a href={publication.url} target="_blank" rel="noopener noreferrer">
                          {ko ? "ICROS 논문" : "ICROS paper"}<ArrowUpRight size={15} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </details>
        </section>
      ))}
    </div>
  );
}
