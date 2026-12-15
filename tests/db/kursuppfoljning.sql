\set ON_ERROR_STOP on
-- Kör mot samma vyer som API:t använder. ROLLBACK tar bort alla testuppgifter.
BEGIN;
DO $$
DECLARE
    projekt uuid := gen_random_uuid();
    kurs_a uuid := gen_random_uuid();
    kurs_b uuid := gen_random_uuid();
    person uuid := gen_random_uuid();
    saldo kurssaldo%ROWTYPE;
    summa numeric;
BEGIN
    INSERT INTO uppdrag VALUES (projekt, 'Kontrolluppdrag', 40, 36000);
    INSERT INTO kurs VALUES
        (kurs_a, projekt, 'A', 20, 20000),
        (kurs_b, projekt, 'B', 20, 16000);
    INSERT INTO konsult VALUES (person, 'Testkonsult');

    SELECT * INTO STRICT saldo FROM kurssaldo WHERE id = kurs_a;
    IF saldo.anvanda <> 0 OR saldo.kvar <> 20 OR saldo.varning THEN
        RAISE EXCEPTION 'Fel saldo på tom kurs';
    END IF;

    BEGIN
        INSERT INTO tidrapport (kurs_id, konsult_id, veckostart, timmar)
        VALUES (kurs_a, person, '2026-11-30', -1);
        RAISE EXCEPTION 'Negativa timmar accepterades';
    EXCEPTION WHEN check_violation THEN
        NULL;
    END;
    IF EXISTS (SELECT FROM fakturarad WHERE uppdrag_id = projekt) THEN
        RAISE EXCEPTION 'Tomt uppdrag fick fakturarader';
    END IF;

    -- Måndag 30 november styr även när resten av veckan infaller i december.
    INSERT INTO tidrapport (kurs_id, konsult_id, veckostart, timmar) VALUES
        (kurs_a, person, '2026-11-30', 6),
        (kurs_b, person, '2026-11-30', 2);
    IF (SELECT anvanda FROM kurssaldo WHERE id = kurs_a) IS DISTINCT FROM 6
        OR (SELECT anvanda FROM kurssaldo WHERE id = kurs_b) IS DISTINCT FROM 2
        OR EXISTS (SELECT FROM fakturarad WHERE uppdrag_id = projekt AND manad = '2026-12-01') THEN
        RAISE EXCEPTION 'Fel kursfördelning eller dubbelräkning vid månadsskifte';
    END IF;
    IF (SELECT count(*) FROM fakturarad WHERE uppdrag_id = projekt AND manad = '2026-11-01') <> 2
        OR (SELECT belopp FROM fakturarad WHERE kurs_id = kurs_a AND manad = '2026-11-01') IS DISTINCT FROM 6000
        OR (SELECT belopp FROM fakturarad WHERE kurs_id = kurs_b AND manad = '2026-11-01') IS DISTINCT FROM 1600 THEN
        RAISE EXCEPTION 'Fel månad eller kursbelopp';
    END IF;
    SELECT sum(belopp) INTO summa FROM fakturarad WHERE uppdrag_id = projekt AND manad = '2026-11-01';
    IF summa <> 7600 THEN RAISE EXCEPTION 'Fel uppdragssumma'; END IF;

    INSERT INTO tidrapport (kurs_id, konsult_id, veckostart, timmar) VALUES
        (kurs_b, person, '2026-12-07', 6.5), (kurs_b, person, '2026-12-07', 1.5);
    SELECT * INTO STRICT saldo FROM kurssaldo WHERE id = kurs_b;
    -- Kurs B hade redan två timmar i november.
    IF saldo.anvanda <> 10 OR saldo.kvar <> 10 THEN RAISE EXCEPTION 'Fel summa för delade timmar'; END IF;
    INSERT INTO tidrapport (kurs_id, konsult_id, veckostart, timmar) VALUES (kurs_a, person, '2026-12-07', 9.5);
    SELECT * INTO STRICT saldo FROM kurssaldo WHERE id = kurs_a;
    IF saldo.anvanda <> 15.5 OR saldo.kvar <> 4.5 OR saldo.varning THEN RAISE EXCEPTION 'Fel före gränsen'; END IF;

    INSERT INTO tidrapport (kurs_id, konsult_id, veckostart, timmar) VALUES (kurs_a, person, '2026-12-07', 0.5);
    SELECT * INTO STRICT saldo FROM kurssaldo WHERE id = kurs_a;
    IF saldo.anvanda <> 16 OR saldo.kvar <> 4 OR NOT saldo.varning THEN RAISE EXCEPTION 'Fel vid 80 procent'; END IF;

    INSERT INTO tidrapport (kurs_id, konsult_id, veckostart, timmar) VALUES (kurs_a, person, '2026-12-07', 4);
    SELECT * INTO STRICT saldo FROM kurssaldo WHERE id = kurs_a;
    IF saldo.anvanda <> 20 OR saldo.kvar <> 0 OR NOT saldo.varning THEN
        RAISE EXCEPTION 'Fel vid förbrukad ram';
    END IF;

    INSERT INTO tidrapport (kurs_id, konsult_id, veckostart, timmar) VALUES (kurs_a, person, '2026-12-07', 1);
    SELECT * INTO STRICT saldo FROM kurssaldo WHERE id = kurs_a;
    IF saldo.kvar <> -1 OR NOT saldo.varning THEN RAISE EXCEPTION 'Fel vid överskriden ram'; END IF;
    IF (SELECT anvanda FROM kurssaldo WHERE id = kurs_b) <> 10 THEN RAISE EXCEPTION 'Kurs B påverkades'; END IF;
    IF (SELECT timmar FROM fakturarad WHERE kurs_id = kurs_a AND manad = '2026-11-01') <> 6 THEN
        RAISE EXCEPTION 'December påverkade november';
    END IF;
END $$;
ROLLBACK;
\echo Alla kontroller av kurssaldo och månadsunderlag godkända.
