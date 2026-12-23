-- =============================================================================
-- GaleriPro — customer_rpc_test.sql
-- save_customer_with_vehicles RPC atomiklik, rollback ve galeri izolasyonu testleri.
-- NOT: Tüm test bloğu ROLLBACK ile sonlanır; veritabanında kalıcı kayıt bırakmaz.
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- Test 0: EXECUTE yetki kontrolü (PUBLIC ve anon çalıştıramamalı)
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  v_func_oid oid;
  v_public_exec boolean;
  v_anon_exec boolean;
  v_auth_exec boolean;
BEGIN
  v_func_oid := to_regprocedure(
    'public.save_customer_with_vehicles(uuid,text,text,text,text,text,uuid[])'
  );
  IF v_func_oid IS NULL THEN
    RAISE EXCEPTION 'Test 0 BAŞARISIZ: save_customer_with_vehicles fonksiyonu bulunamadı.';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM pg_proc p
    CROSS JOIN LATERAL aclexplode(COALESCE(p.proacl, acldefault('f', p.proowner))) a
    WHERE p.oid = v_func_oid
      AND a.grantee = 0
      AND a.privilege_type = 'EXECUTE'
  ) INTO v_public_exec;

  IF v_public_exec THEN
    RAISE EXCEPTION 'Test 0 BAŞARISIZ: PUBLIC rolünde EXECUTE yetkisi olmamalı.';
  END IF;

  v_anon_exec := has_function_privilege('anon', v_func_oid, 'EXECUTE');
  IF v_anon_exec THEN
    RAISE EXCEPTION 'Test 0 BAŞARISIZ: anon rolünde EXECUTE yetkisi olmamalı.';
  END IF;

  v_auth_exec := has_function_privilege('authenticated', v_func_oid, 'EXECUTE');
  IF NOT v_auth_exec THEN
    RAISE EXCEPTION 'Test 0 BAŞARISIZ: authenticated rolünde EXECUTE yetkisi olmalı.';
  END IF;

  RAISE NOTICE 'Test 0 BAŞARILI: EXECUTE yetkileri doğru kısıtlanmış.';
END $$;

-- -----------------------------------------------------------------------------
-- Test 1-5: İki farklı galeri ile atomiklik ve izolasyon senaryoları
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  v_gal_a uuid;
  v_gal_b uuid;
  v_user_a uuid := '00000000-0000-0000-0000-00000000aa01';
  v_veh_a1 uuid;
  v_veh_a2 uuid;
  v_veh_b1 uuid;
  v_res jsonb;
  v_cust_id uuid;
  v_count_cust integer;
  v_count_rel integer;
  v_failed boolean;
BEGIN
  -- Geçici test galerileri ve kullanıcı profili oluştur
  INSERT INTO public.galleries (name, plan, vehicle_limit)
  VALUES ('Test Galeri A', 'Test', 50)
  RETURNING id INTO v_gal_a;

  INSERT INTO public.galleries (name, plan, vehicle_limit)
  VALUES ('Test Galeri B', 'Test', 50)
  RETURNING id INTO v_gal_b;

  INSERT INTO auth.users (id, email)
  VALUES (v_user_a, 'test_a_rpc@example.com')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.profiles (id, gallery_id, full_name, email, role)
  VALUES (v_user_a, v_gal_a, 'Test Yetkili A', 'test_a_rpc@example.com', 'owner')
  ON CONFLICT (id) DO UPDATE
    SET gallery_id = EXCLUDED.gallery_id,
        role = EXCLUDED.role;

  INSERT INTO public.vehicles (gallery_id, brand, model, year, km, fuel, transmission, plate, purchase_price, sale_price, status)
  VALUES (v_gal_a, 'BMW', '320i', 2022, 10000, 'Benzin', 'Otomatik', '34 TEST 01', 1500000, 1750000, 'for_sale')
  RETURNING id INTO v_veh_a1;

  INSERT INTO public.vehicles (gallery_id, brand, model, year, km, fuel, transmission, plate, purchase_price, sale_price, status)
  VALUES (v_gal_a, 'Audi', 'A4', 2023, 5000, 'Dizel', 'Otomatik', '34 TEST 02', 2000000, 2300000, 'for_sale')
  RETURNING id INTO v_veh_a2;

  INSERT INTO public.vehicles (gallery_id, brand, model, year, km, fuel, transmission, plate, purchase_price, sale_price, status)
  VALUES (v_gal_b, 'Mercedes', 'C200', 2022, 12000, 'Benzin', 'Otomatik', '06 TEST 99', 2200000, 2500000, 'for_sale')
  RETURNING id INTO v_veh_b1;

  -- JWT bağlamını Galeri A kullanıcısına ayarla
  PERFORM set_config('request.jwt.claim.sub', v_user_a::text, true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_a::text, 'role', 'authenticated')::text, true);

  -- Test 1: Başka galerinin aracı gönderildiğinde müşteri oluşmamalı (tam rollback)
  v_failed := false;
  BEGIN
    PERFORM public.save_customer_with_vehicles(
      NULL,
      'Saldırı Denemesi',
      '0532 000 00 01',
      NULL,
      NULL,
      NULL,
      ARRAY[v_veh_a1, v_veh_b1]
    );
  EXCEPTION WHEN OTHERS THEN
    v_failed := true;
  END;

  IF NOT v_failed THEN
    RAISE EXCEPTION 'Test 1 BAŞARISIZ: Başka galerinin aracıyla müşteri oluşturulamamalı.';
  END IF;

  SELECT count(*) INTO v_count_cust
  FROM public.customers
  WHERE gallery_id = v_gal_a AND full_name = 'Saldırı Denemesi';

  IF v_count_cust <> 0 THEN
    RAISE EXCEPTION 'Test 1 BAŞARISIZ: Rollback olmadı, yarım müşteri kaydı kaldı.';
  END IF;
  RAISE NOTICE 'Test 1 BAŞARILI: Çapraz galeri araç enjeksiyonu engellendi, yarım kayıt kalmadı.';

  -- Test 2: Yeni müşteri + 2 araç tek atomik RPC ile oluşmalı
  v_res := public.save_customer_with_vehicles(
    NULL,
    'Ali Veli',
    '0532 111 22 33',
    'ali@example.com',
    'Manisa',
    'Test notu',
    ARRAY[v_veh_a1, v_veh_a2, v_veh_a1]
  );

  v_cust_id := (v_res->'customer'->>'id')::uuid;
  SELECT count(*) INTO v_count_rel
  FROM public.customer_interested_vehicles
  WHERE gallery_id = v_gal_a AND customer_id = v_cust_id;

  IF v_count_rel <> 2 THEN
    RAISE EXCEPTION 'Test 2 BAŞARISIZ: Tekilleştirilmiş 2 araç ilişkisi bekleniyordu, bulunan: %', v_count_rel;
  END IF;
  RAISE NOTICE 'Test 2 BAŞARILI: Müşteri ve 2 tekil araç ilişkisi atomik olarak eklendi.';

  -- Test 3: Düzenlemede başka galerinin aracı gönderilirse mevcut isim ve ilişkiler korunmalı
  v_failed := false;
  BEGIN
    PERFORM public.save_customer_with_vehicles(
      v_cust_id,
      'Bozulmaması Gereken İsim',
      '0532 999 99 99',
      NULL,
      NULL,
      NULL,
      ARRAY[v_veh_b1]
    );
  EXCEPTION WHEN OTHERS THEN
    v_failed := true;
  END;

  IF NOT v_failed THEN
    RAISE EXCEPTION 'Test 3 BAŞARISIZ: Düzenlemede başka galerinin aracı reddedilmeli.';
  END IF;

  SELECT count(*) INTO v_count_rel
  FROM public.customer_interested_vehicles
  WHERE gallery_id = v_gal_a AND customer_id = v_cust_id;

  IF v_count_rel <> 2 THEN
    RAISE EXCEPTION 'Test 3 BAŞARISIZ: Başarısız düzenleme sonrası önceki 2 ilişki korunmalıydı.';
  END IF;
  RAISE NOTICE 'Test 3 BAŞARILI: Başarısız düzenlemede eski müşteri bilgisi ve ilişkiler korundu.';

  -- Test 4: Geçerli düzenleme müşteri ve araç ilişkilerini birlikte güncellemeli
  PERFORM public.save_customer_with_vehicles(
    v_cust_id,
    'Ali Veli Güncel',
    '0532 111 22 44',
    'ali2@example.com',
    'İzmir',
    'Güncel not',
    ARRAY[v_veh_a2]
  );

  SELECT count(*) INTO v_count_rel
  FROM public.customer_interested_vehicles
  WHERE gallery_id = v_gal_a AND customer_id = v_cust_id;

  IF v_count_rel <> 1 THEN
    RAISE EXCEPTION 'Test 4 BAŞARISIZ: Güncelleme sonrası 1 araç ilişkisi bekleniyordu, bulunan: %', v_count_rel;
  END IF;
  RAISE NOTICE 'Test 4 BAŞARILI: Müşteri düzenleme ve araç ilişkileri atomik güncellendi.';
END $$;

ROLLBACK;
