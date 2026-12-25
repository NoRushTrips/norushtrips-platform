import type { ReactNode } from "react";
import type { AccommodationPhoto, AccommodationResearch } from "@norush/database";
import { FormSection } from "@/components/form/fields";

const RIGHTS: Record<AccommodationResearch["photos"][number]["rights"], string> = {
  permission_given: "Permission given",
  free_with_credit: "Free to use with credit",
  ask_hotel: "Ask the hotel first",
};

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-small font-medium">{title}</h3>
      {children}
    </div>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  if (!href.startsWith("https://")) return children;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="underline hover:text-dusk">
      {children}
    </a>
  );
}

function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-1 pl-5 text-small">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

const points = (items: AccommodationResearch["good"]) =>
  items.map((p) => `${p.point} (${p.seen_on.join(", ")})`);

function PhotoGrid({ photos }: { photos: AccommodationPhoto[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {photos.map((photo) => (
        <li key={photo.id} className="flex flex-col gap-1 text-small">
          <a href={photo.src ?? photo.sourceUrl} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element -- private file, signed URL */}
            <img
              src={photo.src ?? undefined}
              alt={photo.caption}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-input bg-mist object-cover"
            />
          </a>
          <span>{photo.caption}</span>
          <span className="text-dusk">
            <ExternalLink href={photo.sourcePage}>{photo.credit}</ExternalLink>, {photo.license}.{" "}
            {RIGHTS[photo.rights]}.
          </span>
        </li>
      ))}
    </ul>
  );
}

/** What the hotel-collector agent found. Read-only, and never shown on the website. */
export function HotelResearch({
  research: r,
  photos,
}: {
  research: AccommodationResearch;
  photos: AccommodationPhoto[];
}) {
  const saved = photos.filter((photo) => photo.src);
  const savedLinks = new Set(saved.map((photo) => photo.sourceUrl));
  const linksOnly = r.photos.filter((photo) => !savedLinks.has(photo.image_url));
  const facts = [
    r.location.address,
    r.star_rating ? `${r.star_rating} stars` : null,
    r.room_count,
    r.check_in ? `Check-in ${r.check_in}` : null,
    r.check_out ? `Check-out ${r.check_out}` : null,
    r.season,
    r.contact?.phone,
    r.contact?.email,
    r.contact?.website ? (
      <ExternalLink key="website" href={r.contact.website}>
        {r.contact.website}
      </ExternalLink>
    ) : null,
  ].filter(Boolean);

  return (
    <FormSection
      title="Hotel research"
      description={`For staff only, never shown on the website. Checked on ${r.checked_on}.`}
    >
      {facts.length > 0 && (
        <Part title="Details">
          <List items={facts} />
        </Part>
      )}
      {r.rooms.length > 0 && (
        <Part title="Rooms">
          <List
            items={r.rooms.map((room) =>
              [
                room.name,
                room.bed,
                room.view,
                room.size_sqm ? `${room.size_sqm} sq m` : null,
                room.max_guests ? `up to ${room.max_guests} guests` : null,
              ]
                .filter(Boolean)
                .join(" · "),
            )}
          />
        </Part>
      )}
      {r.ratings.length > 0 && (
        <Part title="Ratings">
          <List
            items={r.ratings.map((rating) => (
              <>
                <ExternalLink href={rating.url}>{rating.platform}</ExternalLink>: {rating.score} /{" "}
                {rating.out_of}
                {rating.review_count != null && ` from ${rating.review_count} reviews`} (
                {rating.checked_on})
              </>
            ))}
          />
        </Part>
      )}
      <div className="grid gap-5 md:grid-cols-2">
        {r.good.length > 0 && (
          <Part title="Good">
            <List items={points(r.good)} />
          </Part>
        )}
        {r.bad.length > 0 && (
          <Part title="Not so good">
            <List items={points(r.bad)} />
          </Part>
        )}
      </div>
      {!!r.dining?.length && (
        <Part title="Dining">
          <List items={r.dining} />
        </Part>
      )}
      {!!r.amenities?.length && (
        <Part title="Amenities">
          <p className="text-small">{r.amenities.join(", ")}</p>
        </Part>
      )}
      {saved.length > 0 && (
        <Part title="Photos">
          <PhotoGrid photos={saved} />
        </Part>
      )}
      {linksOnly.length > 0 && (
        <Part title="Photo links (not saved)">
          <List
            items={linksOnly.map((photo) => (
              <>
                <ExternalLink href={photo.image_url}>{photo.caption}</ExternalLink> ({photo.credit},{" "}
                {photo.license}). {RIGHTS[photo.rights]}.
              </>
            ))}
          />
        </Part>
      )}
      {!!r.notes?.length && (
        <Part title="Check before using">
          <List items={r.notes} />
        </Part>
      )}
    </FormSection>
  );
}
