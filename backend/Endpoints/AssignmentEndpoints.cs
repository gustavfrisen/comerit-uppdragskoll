using Npgsql;

static class AssignmentEndpoints
{
    public static async Task<IResult> ListAssignments(
        NpgsqlDataSource database,
        CancellationToken cancellationToken)
    {
        await using var command = database.CreateCommand("""
            SELECT u.id, u.namn, u.avtalade_timmar, u.avtalat_belopp,
                   coalesce(sum(k.anvanda), 0) AS anvanda,
                   u.avtalade_timmar - coalesce(sum(k.anvanda), 0) AS kvar
            FROM uppdrag u LEFT JOIN kurssaldo k ON k.uppdrag_id = u.id
            GROUP BY u.id
            ORDER BY u.namn, u.id
            """);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        var uppdrag = new List<Uppdrag>();
        while (await reader.ReadAsync(cancellationToken))
        {
            uppdrag.Add(new Uppdrag(
                Id: reader.GetGuid(0),
                Namn: reader.GetString(1),
                AvtaladeTimmar: reader.GetDecimal(2),
                AvtalatBelopp: reader.GetDecimal(3),
                Anvanda: reader.GetDecimal(4),
                Kvar: reader.GetDecimal(5)));
        }

        return Results.Ok(uppdrag);
    }
}
