-- Open issues refresh live on every machine, like the ledger and domain codes.
-- Safe to run more than once. Until it runs, issues still work; other machines
-- just see a new issue the next time they open the Registry page.
do $$
begin
  begin alter publication supabase_realtime add table public.registry_issues; exception when duplicate_object then null; end;
end $$;
