ALTER TABLE public.samman_serial_numbers ADD COLUMN reusable boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.guard_samman_consumed_serial() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF coalesce(current_setting('samman.serial_purge', true),'')='on' THEN
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
 END IF;
 IF TG_OP='UPDATE' AND NEW.reusable AND NOT OLD.reusable AND (OLD.used_at IS NOT NULL OR OLD.status<>'available') THEN RAISE EXCEPTION 'السريال مستخدم وغير متاح مرة أخرى'; END IF;
 IF OLD.used_at IS NOT NULL THEN
  IF TG_OP='DELETE' THEN RAISE EXCEPTION 'لا يمكن حذف سريال مستخدم'; END IF;
  IF NEW.status='available' OR NEW.used_at IS NULL OR NEW.serial_code IS DISTINCT FROM OLD.serial_code OR NEW.organization_id IS DISTINCT FROM OLD.organization_id THEN RAISE EXCEPTION 'السريال مستخدم وغير متاح مرة أخرى'; END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.issue_samman_serial() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_prev public.samman_serial_numbers%ROWTYPE; v_next text; v_id uuid; i integer;
BEGIN
 IF TG_OP='UPDATE' THEN
  NEW.serial_enforced:=OLD.serial_enforced;
  IF coalesce(current_setting('samman.serial_purge', true),'')='on' THEN RETURN NEW; END IF;
  IF OLD.serial_enforced AND (NEW.previous_serial_code IS DISTINCT FROM OLD.previous_serial_code OR NEW.previous_serial_id IS DISTINCT FROM OLD.previous_serial_id OR NEW.serial_code IS DISTINCT FROM OLD.serial_code OR NEW.serial_id IS DISTINCT FROM OLD.serial_id OR NEW.organization_id IS DISTINCT FROM OLD.organization_id) THEN RAISE EXCEPTION 'لا يمكن تغيير سريالات الفاتورة الصادرة أو شركتها'; END IF;
  RETURN NEW;
 END IF;
 IF auth.uid() IS NULL OR NOT public.user_in_org(auth.uid(),NEW.organization_id) THEN RAISE EXCEPTION 'غير مصرح بإصدار فاتورة لهذه الشركة'; END IF;
 NEW.previous_serial_code:=btrim(coalesce(NEW.previous_serial_code,''));
 IF NEW.previous_serial_code !~ '^[0-9]{8}$' THEN RAISE EXCEPTION 'أدخل رقم سريال متاح من 8 أرقام'; END IF;
 SELECT * INTO v_prev FROM public.samman_serial_numbers WHERE organization_id=NEW.organization_id AND serial_code=NEW.previous_serial_code FOR UPDATE;
 IF NOT FOUND OR v_prev.status<>'available' OR v_prev.used_at IS NOT NULL THEN RAISE EXCEPTION 'السريال غير متاح أو مستخدم سابقًا'; END IF;
 NEW.previous_serial_id:=v_prev.id;
 IF NOT v_prev.reusable THEN
  IF EXISTS(SELECT 1 FROM public.samman_shipments WHERE organization_id=NEW.organization_id AND previous_serial_code=NEW.previous_serial_code) THEN RAISE EXCEPTION 'السريال مستخدم في فاتورة سابقة'; END IF;
  UPDATE public.samman_serial_numbers SET status='used',used_at=now(),used_by_shipment_id=NEW.id WHERE id=v_prev.id;
 END IF;
 FOR i IN 1..100 LOOP
  v_next := (10000000+floor(random()*90000000)::bigint)::text;
  IF EXISTS(SELECT 1 FROM public.samman_shipments WHERE serial_code=v_next OR previous_serial_code=v_next) THEN CONTINUE; END IF;
  BEGIN
   INSERT INTO public.samman_serial_numbers(organization_id,serial_code,status,created_by) VALUES(NEW.organization_id,v_next,'available',auth.uid()) RETURNING id INTO v_id;
   EXIT;
  EXCEPTION WHEN unique_violation THEN CONTINUE;
  END;
 END LOOP;
 IF v_id IS NULL THEN RAISE EXCEPTION 'تعذر توليد السريال'; END IF;
 NEW.serial_code:=v_next; NEW.serial_id:=v_id; NEW.serial_enforced:=true; NEW.created_by:=auth.uid(); RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.issue_samman_serial() FROM PUBLIC,anon,authenticated;