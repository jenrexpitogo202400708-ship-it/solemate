-- Run after setup.sql. Admin-only customer directory; never exposes passwords.
create or replace function public.admin_customers() returns table(id uuid,email text,full_name text,created_at timestamptz,last_sign_in_at timestamptz) language plpgsql security definer set search_path='' as $$ begin
if not public.is_admin() then raise exception 'Admin required'; end if;
return query select u.id,u.email::text,coalesce(u.raw_user_meta_data->>'full_name',''),u.created_at,u.last_sign_in_at from auth.users u join public.profiles p on p.id=u.id where p.role='customer' order by u.created_at desc;
end; $$;
revoke all on function public.admin_customers() from public;
grant execute on function public.admin_customers() to authenticated;
create or replace function public.admin_order_status(oid uuid,next_status text) returns void language plpgsql security definer set search_path='' as $$ begin
if not public.is_admin() then raise exception 'Admin required'; end if;
update public.orders set status=next_status where id=oid and ((status='pending' and next_status='confirmed' and (payment_method='cod' or payment_status='simulated_paid')) or (status='confirmed' and next_status='shipped') or (status='shipped' and next_status='delivered'));
if not found then raise exception 'Invalid status transition'; end if;
end; $$;
revoke all on function public.admin_order_status(uuid,text) from public;
grant execute on function public.admin_order_status(uuid,text) to authenticated;
