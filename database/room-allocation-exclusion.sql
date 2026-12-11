CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA public;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.room_allocation'::regclass
      AND conname = 'room_allocation_active_overlap'
  ) THEN
    ALTER TABLE public.room_allocation
      ADD CONSTRAINT room_allocation_active_overlap
      EXCLUDE USING gist (
        room_id WITH =,
        daterange(starts_on, ends_on, '[)') WITH &&
      ) WHERE (released_at IS NULL);
  END IF;
END $$;
