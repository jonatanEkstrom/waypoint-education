-- Existing records retain their progress and use the learner's profile language
-- until Little Readers saves its own language selection.
set local lock_timeout = '3s';
alter table public.little_readers_progress add column if not exists language text;
notify pgrst, 'reload schema';
