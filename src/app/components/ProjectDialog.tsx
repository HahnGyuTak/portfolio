import { useLayoutEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { getContent, type Project } from "../data";
import { copy, type Language } from "../locale";
import { quickSpring, spring } from "../motion";

type ProjectDialogProps = {
  project: Project | null;
  language: Language;
  versionControl: ReactNode;
  onToggleLanguage: () => void;
  onClose: () => void;
};

function DialogContent({
  project,
  language,
  versionControl,
  onToggleLanguage,
  onClose,
}: ProjectDialogProps & { project: Project }) {
  const ref = useRef<HTMLDialogElement>(null);
  const isPresent = useIsPresent();
  const reducedMotion = useReducedMotion();
  const t = copy[language];
  const lab = getContent(language).researchHistory.find((entry) => entry.lab === project.lab);
  const languageLabel = language === "ko" ? "Switch to English" : "한국어로 보기";

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prior = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      // AnimatePresence unmounts only once the exit motion has finished. Keep
      // the native focus trap and scroll lock active until that moment.
      dialog.close();
      document.body.style.overflow = prior;
      requestAnimationFrame(() => {
        if (document.querySelector(".project-dialog[open]")) return;
        const trigger = focused?.isConnected && focused !== document.body
          ? focused
          : document.querySelector<HTMLElement>(`[data-project-id="${project.id}"] h3 :is(a, button)`);
        trigger?.focus({ preventScroll: true });
      });
    };
  }, []);

  return (
    <motion.dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby="dialog-title"
      data-exiting={!isPresent}
      initial={{ opacity: 0, y: reducedMotion ? 0 : 18, scale: reducedMotion ? 1 : 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: reducedMotion ? 0 : 10, scale: reducedMotion ? 1 : 0.985 }}
      transition={reducedMotion ? { duration: 0 } : {
        ...spring,
        opacity: { duration: 0.18, ease: "easeOut" },
      }}
      onCancel={(event) => {
        // Prevent the browser's instant close so Escape uses the same exit as
        // the close button and backdrop, then releases focus after the motion.
        event.preventDefault();
        if (isPresent) onClose();
      }}
      onClick={(event) => {
        if (isPresent && event.target === event.currentTarget) onClose();
      }}
    >
      <div className="dialog-inner">
        <div className="dialog-top">
          <span className="eyebrow">
            {project.category === "research" ? "RESEARCH" : "DEVELOPMENT"} /{" "}
            {project.period}
          </span>
          <div className="dialog-actions">
            <motion.button
              className="language-switch language-switch--dialog"
              onClick={() => { if (isPresent) onToggleLanguage(); }}
              aria-label={languageLabel}
              title={languageLabel}
              lang={language === "ko" ? "en" : "ko"}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              transition={quickSpring}
            >
              {language === "ko" ? "EN" : "KO"}
            </motion.button>
            {versionControl}
            <motion.button
              className="icon-button"
              onClick={() => { if (isPresent) onClose(); }}
              aria-label={t.closeDetails}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              transition={quickSpring}
            >
              <X size={22} />
            </motion.button>
          </div>
        </div>
        <h2 id="dialog-title">{project.name}</h2>
        <p className="dialog-subtitle">{project.subtitle}</p>
        {project.status && (
          <span className="project-status dialog-status">{project.status}</span>
        )}
        <div className="dialog-role">
          <span>MY ROLE</span>
          <p>
            {lab && <><strong>{lab.organization} · {lab.role}</strong><br /></>}
            {project.role}
          </p>
        </div>
        <div className="detail-block">
          <h3>Problem</h3>
          <p>{project.problem}</p>
        </div>
        <div className="detail-block">
          <h3>Contribution</h3>
          <ol>
            {project.contributions.map((s, i) => (
              <li key={i}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <p>{s}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="detail-result">
          <span>OUTCOME</span>
          <p>{project.outcome}</p>
        </div>
        <div className="tag-list">
          {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
        {project.links.length > 0 && (
          <div className="dialog-links">
            {project.links.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                {link.label}
                <ArrowUpRight size={16} />
              </a>
            ))}
          </div>
        )}
        {project.id === "exile-match" && (
          <figure className="project-screens">
            <div>
              <img src="./images/exile-omok.png" width={390} height={844} loading="lazy"
                alt={language === "ko" ? "포인트 오목에서 입찰할 세 자리를 고르는 화면" : "Selecting three positions to bid on in Point Omok"} />
              <img src="./images/exile-hit.png" width={390} height={844} loading="lazy"
                alt={language === "ko" ? "HIT, STAY 5인전에서 공개할 카드를 고르는 화면" : "Choosing a card to reveal in a five-player HIT, STAY round"} />
            </div>
            <figcaption>{language === "ko" ? "포인트 오목과 HIT, STAY의 모바일 화면" : "Point Omok and HIT, STAY on mobile"}</figcaption>
          </figure>
        )}
        {project.id === "neatree" && (
          <figure className="project-screens project-screens--wide">
            <a href="./images/neatree-review.webp" target="_blank" rel="noopener noreferrer"
              aria-label={language === "ko" ? "NeaTree 검토 화면 크게 보기" : "Open the NeaTree review screenshot full-size"}>
              <img
                src="./images/neatree-review.webp"
                width={2304}
                height={1440}
                alt={language === "ko"
                  ? "NeaTree 검토함에서 파일 세 개의 제안 이름과 보관 위치를 확인하고 적용할 수 있는 화면"
                  : "NeaTree review inbox showing proposed names and destinations for three files before batch approval"}
                loading="lazy"
                decoding="async"
              />
            </a>
            <figcaption>
              {language === "ko" ? "NeaTree 개발판에서 샘플 파일을 일괄 검토하는 화면"
                : "Batch review of sample files in the NeaTree development preview"}
            </figcaption>
          </figure>
        )}
        {project.id === "mote" && (
          <figure className="project-screens">
            <div>
              <img src="./images/mote-recording.jpg" alt={t.moteRecording} loading="lazy" />
              <img src="./images/mote-summary.jpg" alt={t.moteSummary} loading="lazy" />
            </div>
            <figcaption>{t.moteCaption}</figcaption>
          </figure>
        )}
        {project.id === "wallbaduk" && (
          <section className="detail-block project-screens">
            <h3>App Screens</h3>
            <div className="wallbaduk-gallery">
              {Object.entries(t.wallbadukScreens).map(([screen, label]) => {
                const src = `./images/wallbaduk/${screen}.webp`;
                return (
                  <a key={screen} href={src} target="_blank" rel="noopener noreferrer"
                    aria-label={language === "ko" ? `${label} 화면 크게 보기 (새 탭)` : `Open ${label} full size in a new tab`}>
                    <img src={src} alt="" loading="lazy" decoding="async"
                      width={780} height={screen === "home" || screen === "pieces" ? 1508 : 1688} />
                    <span>{label}<ArrowUpRight size={14} aria-hidden="true" /></span>
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </motion.dialog>
  );
}

export default function ProjectDialog(props: ProjectDialogProps) {
  return (
    <AnimatePresence mode="wait">
      {props.project && <DialogContent key={props.project.id} {...props} project={props.project} />}
    </AnimatePresence>
  );
}
