using System.Globalization;
using Npgsql;

static class InvoiceEndpoints
{
    public static async Task<IResult> GetInvoice(string manad, NpgsqlDataSource database, CancellationToken ct)
    {
        if (!DateOnly.TryParseExact(manad + "-01", "yyyy-MM-dd", CultureInfo.InvariantCulture,
                DateTimeStyles.None, out var firstDay))
        {
            return Results.BadRequest("Ange en månad som ÅÅÅÅ-MM.");
        }

        await using var command = database.CreateCommand("""
            SELECT u.id, u.namn, k.id, k.namn, f.timmar, f.belopp, round(k.avtalat_belopp / k.avtalade_timmar, 2) AS timpris
            FROM fakturarad f
            JOIN kurs k ON k.id = f.kurs_id
            JOIN uppdrag u ON u.id = f.uppdrag_id
            WHERE f.manad = $1 ORDER BY u.namn, u.id, k.namn, k.id
            """);
        command.Parameters.AddWithValue(firstDay);
        await using var reader = await command.ExecuteReaderAsync(ct);
        var rows = new List<Fakturarad>();
        while (await reader.ReadAsync(ct))
        {
            rows.Add(new Fakturarad(reader.GetGuid(0), reader.GetString(1), reader.GetGuid(2),
                reader.GetString(3), reader.GetDecimal(4), reader.GetDecimal(5), reader.GetDecimal(6)));
        }

        // Summera samma avrundade kursrader som användaren ser i underlaget.
        var assignments = rows.GroupBy(row => new { row.UppdragId, row.UppdragNamn })
            .Select(group => new {
                group.Key.UppdragId, group.Key.UppdragNamn,
                timmar = group.Sum(row => row.Timmar),
                belopp = group.Sum(row => row.Belopp),
                kurser = group.ToList()
            });
        return Results.Ok(assignments);
    }
}
