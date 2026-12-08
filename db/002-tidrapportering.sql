BEGIN;

CREATE TABLE IF NOT EXISTS konsult (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    namn text NOT NULL CHECK (btrim(namn) <> '')
);

CREATE TABLE IF NOT EXISTS tidrapport (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    uppdrag_id uuid NOT NULL REFERENCES uppdrag (id),
    konsult_id uuid NOT NULL REFERENCES konsult (id),
    -- Veckan sparas som ett datum. ISO-veckodag 1 är måndag.
    veckostart date NOT NULL CHECK (extract(isodow FROM veckostart) = 1),
    timmar numeric(10, 2) NOT NULL CHECK (timmar > 0 AND timmar <> 'NaN')
);

INSERT INTO konsult (id, namn)
VALUES
    ('55d202b3-cfb9-4095-a4fd-a97240bf61ce', 'Sara Lind'),
    ('c2fe280b-4e56-439b-9432-7b721f7b5706', 'Albin Berg')
ON CONFLICT (id) DO NOTHING;

COMMIT;
