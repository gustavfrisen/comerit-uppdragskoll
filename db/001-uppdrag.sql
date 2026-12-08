BEGIN;

CREATE TABLE IF NOT EXISTS uppdrag (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    namn text NOT NULL CHECK (btrim(namn) <> ''),
    avtalade_timmar numeric(10, 2) NOT NULL CHECK (avtalade_timmar >= 0),
    avtalat_belopp numeric(14, 2) NOT NULL CHECK (avtalat_belopp >= 0)
);

-- Ett fast id gör att exempeldatat kan läsas in igen utan att skapa en kopia.
INSERT INTO uppdrag (id, namn, avtalade_timmar, avtalat_belopp)
VALUES ('f1eed7b2-0fc0-48d3-94be-91351aa902cc', 'Webbutveckling', 40, 40000)
ON CONFLICT (id) DO NOTHING;

COMMIT;
