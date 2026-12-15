using Npgsql;

static class ConsultantEndpoints
{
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
