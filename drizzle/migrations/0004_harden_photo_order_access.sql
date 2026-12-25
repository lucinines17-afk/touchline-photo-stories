REVOKE UPDATE ON public.orders FROM authenticated;
GRANT UPDATE(status, updated_at) ON public.orders TO authenticated;
CREATE OR REPLACE FUNCTION public.validate_order_inputs() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN
 IF char_length(btrim(NEW.full_name)) < 3 OR char_length(NEW.full_name) > 120 OR NOT public.is_valid_cpf(NEW.cpf) OR NEW.phone !~ '^[0-9]{10,11}$' THEN RAISE EXCEPTION 'Dados do cliente inválidos.'; END IF;
 IF NEW.total_cents <> NEW.photo_count * 1200 OR NEW.photo_count < 1 THEN RAISE EXCEPTION 'Valor do pedido inválido.'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_order_inputs BEFORE INSERT ON public.orders FOR EACH ROW EXECUTE FUNCTION public.validate_order_inputs();
CREATE OR REPLACE FUNCTION public.validate_pix_key() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN
 IF char_length(NEW.pix_key) > 255 THEN RAISE EXCEPTION 'A chave Pix deve ter no máximo 255 caracteres.'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_pix_key BEFORE INSERT OR UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.validate_pix_key();
ALTER POLICY photos_public ON public.album_photos USING (original_path IS NOT NULL AND EXISTS (SELECT 1 FROM public.albums WHERE albums.id = album_photos.album_id AND albums.status = 'published'));
ALTER POLICY photos_read ON public.album_photos USING ((select public.has_role((select auth.uid()), 'admin')) OR (original_path IS NOT NULL AND EXISTS (SELECT 1 FROM public.albums WHERE albums.id = album_photos.album_id AND albums.status = 'published')));
ALTER POLICY album_files_public ON storage.objects USING (bucket_id = 'album-photos' AND EXISTS (SELECT 1 FROM public.album_photos p JOIN public.albums a ON a.id=p.album_id WHERE p.storage_path=name AND p.original_path IS NOT NULL AND a.status='published'));
REVOKE EXECUTE ON FUNCTION public.validate_order_inputs() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_pix_key() FROM public, anon, authenticated;