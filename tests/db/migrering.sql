\set ON_ERROR_STOP on
-- Kör endast i en ny, tom testdatabas med projektets db-mapp monterad.
DO $$
BEGIN
    IF to_regclass('public.uppdrag') IS NOT NULL THEN
        RAISE EXCEPTION 'Migreringstestet kräver en tom testdatabas';
    END IF;
END $$;
\i /docker-entrypoint-initdb.d/001-uppdrag.sql
\i /docker-entrypoint-initdb.d/002-tidrapportering.sql

CREATE TEMP TABLE exempel (id uuid PRIMARY KEY, konsult text, vecka date, timmar numeric, kurs text);
INSERT INTO exempel VALUES
('205db7d1-7261-4349-969d-647b9cb0942c','Sara Lind','2026-11-23',6.5,'Frontend'),
('2c50dc78-bb60-4082-8d75-f9aa6494ec7c','Sara Lind','2026-11-30',6.5,'Frontend'),
('e4963365-d87c-43f5-a452-157bf7c0dd05','Sara Lind','2026-11-30',12,'Frontend'),
('35fe37fe-3796-4183-ad3a-0ed580c65a12','Albin Berg','2026-11-30',6.5,'Backend'),
('759b13c3-3147-4a44-9b63-728810c35b7d','Albin Berg','2026-11-23',2,'Backend');

INSERT INTO tidrapport (id, uppdrag_id, konsult_id, veckostart, timmar)
SELECT e.id, u.id, k.id, e.vecka, e.timmar
FROM exempel e JOIN konsult k ON k.namn = e.konsult
CROSS JOIN uppdrag u WHERE u.namn = 'Webbutveckling';

\i /docker-entrypoint-initdb.d/003-kurser.sql
DO $$
BEGIN
    IF (SELECT count(*) FROM tidrapport) <> 5 OR EXISTS (
        SELECT * FROM exempel
        EXCEPT
        SELECT t.id, p.namn, t.veckostart, t.timmar, k.namn
        FROM tidrapport t JOIN kurs k ON k.id = t.kurs_id
        JOIN konsult p ON p.id = t.konsult_id
    ) THEN RAISE EXCEPTION 'Rapporter ändrades, försvann eller dubblerades'; END IF;
    IF (SELECT sum(timmar) FROM fakturarad) IS DISTINCT FROM 33.5
        OR (SELECT sum(belopp) FROM fakturarad) IS DISTINCT FROM 33500 THEN
        RAISE EXCEPTION 'Fel fakturaunderlag efter migrering';
    END IF;
END $$;
\echo Alla fem rapporter har bevarats på rätt kurs.
