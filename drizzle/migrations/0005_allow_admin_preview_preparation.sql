GRANT UPDATE(original_path) ON public.album_photos TO authenticated;
CREATE POLICY photos_update ON public.album_photos FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
ALTER POLICY album_files_read ON storage.objects USING (bucket_id='album-photos' AND ((select public.has_role((select auth.uid()), 'admin')) OR EXISTS (SELECT 1 FROM public.album_photos p JOIN public.albums a ON a.id=p.album_id WHERE p.storage_path=name AND p.original_path IS NOT NULL AND a.status='published')));
CREATE OR REPLACE FUNCTION public.validate_cart_photo() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 PERFORM 1 FROM public.carts WHERE id=NEW.cart_id FOR UPDATE;
 IF NOT EXISTS(SELECT 1 FROM public.album_photos p JOIN public.albums a ON a.id=p.album_id WHERE p.id=NEW.photo_id AND p.original_path IS NOT NULL AND a.status='published') THEN RAISE EXCEPTION 'Fotografia indisponível para compra.'; END IF;
 IF (SELECT count(*) FROM public.cart_items WHERE cart_id=NEW.cart_id AND photo_id<>NEW.photo_id)>=100 THEN RAISE EXCEPTION 'O carrinho permite até 100 fotos por pedido.'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_cart_photo BEFORE INSERT OR UPDATE ON public.cart_items FOR EACH ROW EXECUTE FUNCTION public.validate_cart_photo();
REVOKE EXECUTE ON FUNCTION public.validate_cart_photo() FROM public,anon,authenticated;