CREATE OR REPLACE FUNCTION public.admin_financial_summary(p_month_start timestamptz, p_month_end timestamptz)
RETURNS TABLE(total_revenue bigint, monthly_revenue bigint, sales_count bigint, photos_sold bigint)
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF NOT coalesce(public.has_role(auth.uid(), 'admin'), false) THEN
    RAISE EXCEPTION 'Acesso exclusivo do administrador.' USING ERRCODE = '42501';
  END IF;
  IF p_month_start IS NULL OR p_month_end IS NULL OR p_month_end <= p_month_start THEN
    RAISE EXCEPTION 'Período inválido.' USING ERRCODE = '22023';
  END IF;
  RETURN QUERY SELECT
    coalesce(sum(o.total_cents), 0)::bigint,
    coalesce(sum(o.total_cents) FILTER (WHERE o.created_at >= p_month_start AND o.created_at < p_month_end), 0)::bigint,
    count(*)::bigint,
    coalesce(sum(o.photo_count), 0)::bigint
  FROM public.orders o WHERE o.status = 'payment_approved';
END;
$$;
REVOKE ALL ON FUNCTION public.admin_financial_summary(timestamptz, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_financial_summary(timestamptz, timestamptz) TO authenticated;