-- Publishing lifecycle gains a Review step (blueprint §12, ADR-012): draft → review → published → archived.
alter type public.publish_status add value if not exists 'review' before 'published';
