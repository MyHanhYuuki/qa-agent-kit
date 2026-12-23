-- Example migration (expand): sales channel of a rental. Nullable column first, then backfill.
-- The backfill UPDATE fires the trigger last_updated of rental: every row gets a new last_update, and the down
-- migration cannot give the old values back (rule of tests/test_migration_example.py, tooling section 4).
ALTER TABLE public.rental ADD COLUMN channel text;
UPDATE public.rental SET channel = 'store' WHERE channel IS NULL;
