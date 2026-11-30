import Image from "next/image";
import { Container } from "@norush/ui";
import type { StoryRecord } from "@/lib/stories";
import { SectionEyebrow } from "../site/SectionEyebrow";

// Paper colours and tilts, one per card (docs/05 §6: handwritten touches, −2° to 1.5°).
const PAPER = [
  "bg-[#e8efe6] -rotate-2",
  "bg-[#f3ede2] rotate-[1.5deg] md:mt-9",
  "bg-[#e6edf2] -rotate-1 md:mt-2.5",
];
const TAPE = ["", "rotate-3", "-rotate-2"];

/**
 * From people who stayed (docs/05 §7): travellers' own words on taped notes. Shown only when
 * published stories exist in the admin; up to three. Eyebrow, headline and one line, like every
 * home section.
 */
export function HomeStories({ stories }: { stories: StoryRecord[] }) {
  if (stories.length === 0) return null;
  return (
    <section aria-labelledby="stories-title" className="bg-white py-16 md:py-18 lg:py-22">
      <Container className="flex flex-col gap-12 lg:gap-16">
        <div className="flex flex-col gap-3.5">
          <SectionEyebrow>In their words</SectionEyebrow>
          <h2 id="stories-title" className="text-feature font-headline">
            From people who stayed.
          </h2>
          <p className="max-w-[44ch] text-body-lg text-ink">Short notes from travellers, shared with their permission.</p>
        </div>
        <ul className="grid gap-12 md:grid-cols-3 md:gap-[clamp(1.75rem,3.4vw,3.25rem)]">
          {stories.map((s, i) => (
            <li key={`${s.place}-${i}`}>
              <figure
                className={`relative flex min-h-[clamp(18.75rem,26vw,22.5rem)] flex-col justify-between px-[clamp(1.5rem,2.6vw,2.125rem)] pt-[clamp(1.875rem,3vw,2.5rem)] pb-[clamp(1.5rem,2.4vw,1.875rem)] shadow-[0_12px_26px_rgb(14_30_30/0.1),0_2px_4px_rgb(14_30_30/0.06)] motion-reduce:rotate-0 ${PAPER[i % 3]}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -top-3.5 left-1/2 h-[1.875rem] w-[6.5rem] -translate-x-1/2 bg-[rgb(232_224_204/0.85)] shadow-[0_1px_2px_rgb(14_30_30/0.08)] ${TAPE[i % 3]}`}
                />
                <blockquote className="font-hand text-[clamp(1.625rem,2.2vw,2rem)] leading-[1.14] text-ink">
                  <p>{s.quote}</p>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 text-[0.875rem] text-dusk">
                  <span className="relative flex size-[2.875rem] shrink-0 items-end justify-center overflow-hidden rounded-full bg-white/70">
                    {s.photo ? (
                      <Image src={s.photo.src} alt={s.photo.alt} fill sizes="46px" className="object-cover" />
                    ) : (
                      <svg viewBox="0 0 120 120" aria-hidden="true" className="w-[74%] fill-[#c3d0cd]">
                        <circle cx="60" cy="46" r="22" />
                        <path d="M18 120c4-26 21-40 42-40s38 14 42 40z" />
                      </svg>
                    )}
                  </span>
                  <span>
                    {s.travellerName && <span className="block font-semibold text-ink">{s.travellerName}</span>}
                    Stayed in {s.place}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
