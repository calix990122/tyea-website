import { homeBCopy } from "@/content/copy/home-b";
import { ROUTES, localePath, type Lang } from "@/lib/i18n";
import { SectionHeader } from "../ui/SectionHeader";
import { ProcessDialScene } from "./b/ProcessDialScene";

/**
 * "How an episode is made": five steps from the brief's format and guest
 * notes. The heading sits in the normal flow; from `lg` up the steps become
 * a pinned dial scene (see b/ProcessDialScene.tsx), elsewhere a ruled list.
 */
export function ProcessDial({ lang }: { lang: Lang }) {
  const c = homeBCopy[lang].process;
  return (
    <section aria-labelledby="home-process-title" className="pt-[calc(var(--section-y)*0.6)]">
      <div className="y-container">
        <SectionHeader id="home-process-title" eyebrow={c.eyebrow} title={c.title} intro={c.intro} />
      </div>
      <ProcessDialScene
        lang={lang}
        steps={c.steps}
        stepLabel={c.stepLabel}
        listJoiner={c.listJoiner}
        more={{ label: c.moreLabel, href: localePath(lang, ROUTES.guests) }}
      />
    </section>
  );
}
