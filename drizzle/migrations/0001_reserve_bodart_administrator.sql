CREATE TABLE public.admin_accounts (email text PRIMARY KEY);
GRANT ALL ON public.admin_accounts TO service_role;
ALTER TABLE public.admin_accounts ENABLE ROW LEVEL SECURITY;
INSERT INTO public.admin_accounts(email) VALUES ('lucinines17@gmail.com');
CREATE FUNCTION public.assign_bodart_admin() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN IF NEW.email_confirmed_at IS NOT NULL AND EXISTS(SELECT 1 FROM public.admin_accounts WHERE email=lower(NEW.email)) THEN INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'admin') ON CONFLICT(user_id,role) DO NOTHING; END IF; RETURN NEW; END $$;
CREATE TRIGGER assign_bodart_admin AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.assign_bodart_admin();
REVOKE EXECUTE ON FUNCTION public.assign_bodart_admin() FROM public,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.create_profile() FROM public,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.sync_album_photos() FROM public,anon,authenticated;