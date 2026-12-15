using Npgsql;

static class StatusEndpoints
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
}
