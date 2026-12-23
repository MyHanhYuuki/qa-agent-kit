-- Revert of 001_rental_channel.up.sql: the column goes away; last_update keeps the values set by the backfill.
ALTER TABLE public.rental DROP COLUMN channel;
