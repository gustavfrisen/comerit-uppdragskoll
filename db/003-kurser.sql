\set ON_ERROR_STOP on
BEGIN;
LOCK TABLE tidrapport IN ACCESS EXCLUSIVE MODE;

CREATE TABLE IF NOT EXISTS kurs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    uppdrag_id uuid NOT NULL REFERENCES uppdrag(id),
    namn text NOT NULL CHECK (btrim(namn) <> ''),
    avtalade_timmar numeric(10,2) NOT NULL CHECK (avtalade_timmar > 0),
    avtalat_belopp numeric(14,2) NOT NULL CHECK (avtalat_belopp >= 0)
);

INSERT INTO kurs (id, uppdrag_id, namn, avtalade_timmar, avtalat_belopp) VALUES
('30000000-0000-4000-8000-000000000001','f1eed7b2-0fc0-48d3-94be-91351aa902cc','Frontend',20,20000),
('30000000-0000-4000-8000-000000000002','f1eed7b2-0fc0-48d3-94be-91351aa902cc','Backend',20,20000)
ON CONFLICT (id) DO NOTHING;

SELECT EXISTS (SELECT FROM information_schema.columns WHERE table_schema='public'
    AND table_name='tidrapport' AND column_name='uppdrag_id') AS gammal_modell \gset
\if :gammal_modell
-- Explicit fördelning av projektets exempeldata. Okända rader stoppar transaktionen.
CREATE TEMP TABLE fordelning (rapport_id uuid PRIMARY KEY, kurs_id uuid NOT NULL) ON COMMIT DROP;
INSERT INTO fordelning VALUES
('205db7d1-7261-4349-969d-647b9cb0942c','30000000-0000-4000-8000-000000000001'),
('2c50dc78-bb60-4082-8d75-f9aa6494ec7c','30000000-0000-4000-8000-000000000001'),
('e4963365-d87c-43f5-a452-157bf7c0dd05','30000000-0000-4000-8000-000000000001'),
('35fe37fe-3796-4183-ad3a-0ed580c65a12','30000000-0000-4000-8000-000000000002'),
('759b13c3-3147-4a44-9b63-728810c35b7d','30000000-0000-4000-8000-000000000002');

CREATE TEMP TABLE fore ON COMMIT DROP AS SELECT * FROM tidrapport;
ALTER TABLE tidrapport ADD COLUMN kurs_id uuid REFERENCES kurs(id);
UPDATE tidrapport t SET kurs_id = k.id FROM fordelning f JOIN kurs k ON k.id = f.kurs_id
WHERE t.id = f.rapport_id AND t.uppdrag_id = k.uppdrag_id;
ALTER TABLE tidrapport ALTER COLUMN kurs_id SET NOT NULL;
ALTER TABLE tidrapport DROP COLUMN uppdrag_id;

DO $$
BEGIN
    IF EXISTS (
        SELECT id, uppdrag_id, konsult_id, veckostart, timmar FROM fore
        EXCEPT
        SELECT t.id, k.uppdrag_id, t.konsult_id, t.veckostart, t.timmar
        FROM tidrapport t JOIN kurs k ON k.id = t.kurs_id
    ) OR (SELECT count(*) FROM fore) <> (SELECT count(*) FROM tidrapport) THEN
        RAISE EXCEPTION 'Avstämningen av tidrapporter misslyckades';
    END IF;
END $$;
\endif

CREATE OR REPLACE VIEW kurssaldo AS
WITH saldon AS (
    SELECT k.*, coalesce(sum(t.timmar), 0) AS anvanda
    FROM kurs k LEFT JOIN tidrapport t ON t.kurs_id = k.id
    GROUP BY k.id
)
SELECT *, avtalade_timmar - anvanda AS kvar, anvanda >= avtalade_timmar * 0.8 AS varning
FROM saldon;

-- Veckans måndag bestämmer månad. Avrunda varje kursrad till ören före uppdragssumman.
CREATE OR REPLACE VIEW fakturarad AS
SELECT date_trunc('month', t.veckostart)::date AS manad, k.uppdrag_id, k.id AS kurs_id,
       sum(t.timmar) AS timmar,
       round(sum(t.timmar) * k.avtalat_belopp / k.avtalade_timmar, 2) AS belopp
FROM tidrapport t JOIN kurs k ON k.id = t.kurs_id
GROUP BY manad, k.id;

COMMIT;
