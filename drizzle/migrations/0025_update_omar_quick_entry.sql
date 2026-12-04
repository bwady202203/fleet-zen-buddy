CREATE OR REPLACE FUNCTION public.update_omar_quick_entry(p_entry_id uuid, p_date date, p_description text, p_amount numeric, p_expense_id uuid DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
 v_entry public.journal_entries%ROWTYPE;
 v_line public.journal_entry_lines%ROWTYPE;
 v_lines public.journal_entry_lines[];
 v_count integer;
 v_debit numeric;
 v_credit numeric;
 v_code text;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'يجب تسجيل الدخول'; END IF;
 IF p_date IS NULL OR p_amount IS NULL OR p_amount <= 0 OR p_amount::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'أدخل تاريخًا ومبلغًا صحيحين'; END IF;
 SELECT * INTO v_entry FROM public.journal_entries WHERE id=p_entry_id AND reference='omar_custody_quick' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'القيد غير موجود أو غير مسموح بتعديله'; END IF;
 SELECT array_agg(l ORDER BY l.id), count(*), sum(l.debit), sum(l.credit) INTO v_lines,v_count,v_debit,v_credit FROM public.journal_entry_lines l WHERE journal_entry_id=p_entry_id;
 IF v_count <> 2 OR v_debit IS NULL OR v_debit <= 0 OR v_debit <> v_credit THEN RAISE EXCEPTION 'سطور القيد غير مكتملة أو غير متوازنة'; END IF;
 FOREACH v_line IN ARRAY v_lines LOOP
  IF NOT ((coalesce(v_line.debit,0)>0 AND coalesce(v_line.credit,0)=0) OR (coalesce(v_line.credit,0)>0 AND coalesce(v_line.debit,0)=0)) THEN RAISE EXCEPTION 'سطور القيد غير صالحة'; END IF;
 END LOOP;
 IF p_expense_id IS NOT NULL THEN
  SELECT code INTO v_code FROM public.chart_of_accounts WHERE id=p_expense_id AND organization_id=v_entry.organization_id AND code LIKE '5%' AND level>=4;
  IF NOT FOUND THEN RAISE EXCEPTION 'حساب المصروف غير صالح'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.journal_entry_lines l JOIN public.chart_of_accounts a ON a.id=l.account_id WHERE l.journal_entry_id=p_entry_id AND l.debit>0 AND a.code LIKE '5%') THEN RAISE EXCEPTION 'لا يمكن تغيير حساب تعزيز العهدة'; END IF;
 END IF;
 UPDATE public.journal_entries SET date=p_date, description=p_description WHERE id=p_entry_id AND reference='omar_custody_quick';
 IF NOT FOUND THEN RAISE EXCEPTION 'غير مسموح بتعديل القيد'; END IF;
 DELETE FROM public.journal_entry_lines WHERE journal_entry_id=p_entry_id;
 GET DIAGNOSTICS v_count = ROW_COUNT;
 IF v_count<>2 THEN RAISE EXCEPTION 'تعذر تحديث سطور القيد'; END IF;
 FOREACH v_line IN ARRAY v_lines LOOP
  INSERT INTO public.journal_entry_lines(id,journal_entry_id,account_id,description,debit,credit,branch_id,cost_center_id,project_id,created_at)
  VALUES(v_line.id,p_entry_id,CASE WHEN v_line.debit>0 AND p_expense_id IS NOT NULL THEN p_expense_id ELSE v_line.account_id END,p_description,CASE WHEN v_line.debit>0 THEN p_amount ELSE 0 END,CASE WHEN v_line.credit>0 THEN p_amount ELSE 0 END,v_line.branch_id,v_line.cost_center_id,v_line.project_id,v_line.created_at);
 END LOOP;
END;
$$;
REVOKE ALL ON FUNCTION public.update_omar_quick_entry(uuid,date,text,numeric,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_omar_quick_entry(uuid,date,text,numeric,uuid) TO authenticated, service_role;