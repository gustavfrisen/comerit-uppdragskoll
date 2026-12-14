using Npgsql;

static class ProjectEndpoints
{
    public static async Task<IResult> GetDatabaseStatus(
        NpgsqlDataSource database,
        CancellationToken cancellationToken)
    {
        try
        {
            await using var command = database.CreateCommand("SELECT 1");
            await command.ExecuteScalarAsync(cancellationToken);
            return Results.Ok(new { status = "ok", database = "connected" });
        }
        catch (Exception ex) when (ex is NpgsqlException or TimeoutException)
        {
            return Results.Json(new { status = "error", database = "unavailable" },
                statusCode: StatusCodes.Status503ServiceUnavailable);
        }
    }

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

    public static async Task<IResult> ListConsultants(
        NpgsqlDataSource database,
        CancellationToken cancellationToken)
    {
        await using var command = database.CreateCommand("SELECT id, namn FROM konsult ORDER BY namn, id");
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        var konsulter = new List<Konsult>();
        while (await reader.ReadAsync(cancellationToken))
        {
            konsulter.Add(new Konsult(reader.GetGuid(0), reader.GetString(1)));
        }

        return Results.Ok(konsulter);
    }
}

record Uppdrag(Guid Id, string Namn, decimal AvtaladeTimmar, decimal AvtalatBelopp, decimal Anvanda, decimal Kvar);
record Konsult(Guid Id, string Namn);
