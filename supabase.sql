-- Replace YOU@EMAIL.COM (3 places) with your admin email, then run in the SQL editor.
create table site (id int primary key, data jsonb not null);
alter table site enable row level security;
create policy "read" on site for select using (true);
create policy "admin" on site for all using (auth.jwt()->>'email' = 'YOU@EMAIL.COM') with check (auth.jwt()->>'email' = 'YOU@EMAIL.COM');
insert into storage.buckets (id,name,public) values ('media','media',true);
create policy "upload" on storage.objects for insert with check (bucket_id='media' and auth.jwt()->>'email' = 'YOU@EMAIL.COM');
