import Image from "next/image";
import { Icon } from "@/design/product-icons";
import { labels } from "@/prayer-times/content";
import { Heading } from "./heading";

export function Education() {
  return (
    <section className="sa-page-section pt-education" id="understanding">
      <Heading
        eyebrow="A lifetime of devotion"
        title="The five daily prayers"
        text="Salah is one of the five pillars of Islam. The five obligatory daily prayers structure a Muslim’s day around remembrance, devotion and worship of Allah."
      />
      <blockquote className="pt-reflection">
        <p lang="ar" dir="rtl">
          إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَوْقُوتًا
        </p>
        <p>Prayer is prescribed for believers at appointed times.</p>
        <cite>Surah An-Nisa · 4:103 · excerpt, paraphrased meaning</cite>
      </blockquote>
      <div className="pt-education-grid">
        <div className="pt-education-art">
          <Image
            src="/prayer-times/interior-arches.svg"
            fill
            sizes="(max-width: 760px) 90vw, 45vw"
            alt="Architectural illustration of a sunlit mosque arcade"
            unoptimized
          />
          <div>
            <p className="lp-eyebrow">Faith · Time · Devotion</p>
            <h3>A day oriented around prayer.</h3>
          </div>
        </div>
        <div className="pt-education-list">
          {labels
            .filter((p) => p.name !== "Sunrise")
            .map((p) => (
              <div key={p.name}>
                <Icon name={p.icon} />
                <div>
                  <h3>
                    {p.name} <small lang="ar">{p.arabic}</small>
                  </h3>
                  <p>{p.detail}</p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
