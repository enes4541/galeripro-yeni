-- =============================================================================
-- GaleriPro — 0005_customer_rpc.sql
-- Müşteri oluşturma/düzenleme ve customer_interested_vehicles ilişkilerini
-- tek PostgreSQL transaction (atomik RPC) içinde güvenli olarak gerçekleştirir.
-- Çalıştırma sırası: 5 / 5 (0001..0004 sonrası isteğe bağlı yeni migration)
-- NOT: Mevcut tablolar, veriler ve RLS politikaları değiştirilmez.
-- =============================================================================

BEGIN;

DROP FUNCTION IF EXISTS public.save_customer_with_vehicles(uuid, text, text, text, text, text, uuid[]);

CREATE OR REPLACE FUNCTION public.save_customer_with_vehicles(
  p_customer_id uuid DEFAULT NULL,
  p_full_name text DEFAULT '',
  p_phone text DEFAULT '',
  p_email text DEFAULT NULL,
  p_address text DEFAULT NULL,
  p_notes text DEFAULT NULL,
  p_vehicle_ids uuid[] DEFAULT ARRAY[]::uuid[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid;
  v_gallery_id uuid;
  v_full_name text;
  v_phone text;
  v_email text;
  v_address text;
  v_notes text;
  v_unique_ids uuid[];
  v_valid_count integer;
  v_customer public.customers%ROWTYPE;
BEGIN
  -- 1. Oturum ve aktif galeri doğrulaması
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Oturum açmanız gerekiyor.';
  END IF;

  v_gallery_id := public.current_gallery_id();
  IF v_gallery_id IS NULL THEN
    RAISE EXCEPTION 'Hesabınıza bağlı aktif bir galeri bulunamadı.';
  END IF;

  -- 2. Zorunlu alan doğrulaması
  v_full_name := btrim(COALESCE(p_full_name, ''));
  v_phone := btrim(COALESCE(p_phone, ''));
  IF v_full_name = '' OR v_phone = '' THEN
    RAISE EXCEPTION 'Müşteri ad soyad ve telefon alanları zorunludur.';
  END IF;

  v_email := NULLIF(btrim(COALESCE(p_email, '')), '');
  v_address := NULLIF(btrim(COALESCE(p_address, '')), '');
  v_notes := NULLIF(btrim(COALESCE(p_notes, '')), '');

  -- 3. Araç kimliklerini tekilleştir ve tamamının aynı galeriye ait olduğunu doğrula
  SELECT COALESCE(array_agg(DISTINCT vid ORDER BY vid), ARRAY[]::uuid[])
  INTO v_unique_ids
  FROM unnest(COALESCE(p_vehicle_ids, ARRAY[]::uuid[])) AS vid
  WHERE vid IS NOT NULL;

  IF COALESCE(array_length(v_unique_ids, 1), 0) > 0 THEN
    SELECT count(*)
    INTO v_valid_count
    FROM public.vehicles v
    WHERE v.id = ANY(v_unique_ids)
      AND v.gallery_id = v_gallery_id;

    IF v_valid_count <> array_length(v_unique_ids, 1) THEN
      RAISE EXCEPTION 'Güvenlik ihlali: seçilen araçlardan biri bulunamadı veya bu galeriye ait değil.';
    END IF;
  END IF;

  -- 4. Tek transaction içinde müşteri ekleme veya güncelleme
  IF p_customer_id IS NULL THEN
    INSERT INTO public.customers (
      gallery_id,
      full_name,
      phone,
      email,
      address,
      notes
    )
    VALUES (
      v_gallery_id,
      v_full_name,
      v_phone,
      v_email,
      v_address,
      v_notes
    )
    RETURNING * INTO v_customer;

    -- Bildirim de aynı atomik işlem içinde oluşturulur
    INSERT INTO public.notifications (
      gallery_id,
      title,
      message,
      is_read
    )
    VALUES (
      v_gallery_id,
      'Yeni Müşteri',
      v_full_name || ' müşteri listesine eklendi.',
      false
    );
  ELSE
    UPDATE public.customers
    SET full_name = v_full_name,
        phone = v_phone,
        email = v_email,
        address = v_address,
        notes = v_notes
    WHERE id = p_customer_id
      AND gallery_id = v_gallery_id
    RETURNING * INTO v_customer;

    IF v_customer.id IS NULL THEN
      RAISE EXCEPTION 'Müşteri bulunamadı veya bu galeriye erişim yetkiniz yok.';
    END IF;

    -- Eski araç ilişkilerini aynı transaction içinde temizle
    DELETE FROM public.customer_interested_vehicles
    WHERE gallery_id = v_gallery_id
      AND customer_id = v_customer.id;
  END IF;

  -- 5. İlgilenilen araç ilişkilerini tek adımda ekle (herhangi bir hata tüm işlemi rollback eder)
  IF COALESCE(array_length(v_unique_ids, 1), 0) > 0 THEN
    INSERT INTO public.customer_interested_vehicles (
      gallery_id,
      customer_id,
      vehicle_id
    )
    SELECT
      v_gallery_id,
      v_customer.id,
      vid
    FROM unnest(v_unique_ids) AS vid;
  END IF;

  RETURN jsonb_build_object(
    'customer', to_jsonb(v_customer),
    'interested_vehicle_ids', to_jsonb(v_unique_ids)
  );
END;
$$;

-- 6. Yetki kısıtlaması: yalnızca authenticated rolü çalıştırabilir
REVOKE ALL ON FUNCTION public.save_customer_with_vehicles(uuid, text, text, text, text, text, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_customer_with_vehicles(uuid, text, text, text, text, text, uuid[]) TO authenticated;

COMMIT;
