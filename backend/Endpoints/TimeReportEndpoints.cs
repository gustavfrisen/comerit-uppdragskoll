using Npgsql;

static class TimeReportEndpoints
{
    static bool ValidHours(decimal hours) =>
        hours > 0 && hours <= 99_999_999.99m && decimal.Round(hours, 2) == hours;

    public static async Task<IResult> CreateWeek(
        Guid uppdragId, Veckorapport rapport, NpgsqlDataSource database, CancellationToken ct)
    {
        if (rapport.Veckostart is not DateOnly monday || monday.DayOfWeek != DayOfWeek.Monday)
            return Results.BadRequest("Ange veckans måndagsdatum.");

        var rows = rapport.Rader;
        if (rows is not { Length: > 0 } || rows.Any(row => row is null || !ValidHours(row.Timmar)))
            return Results.BadRequest("Ange positiva timmar med högst åtta heltalssiffror och två decimaler.");
        if (rows.Select(row => row.KursId).Distinct().Count() != rows.Length)
            return Results.BadRequest("Ange bara en rad per kurs.");

        await using var connection = await database.OpenConnectionAsync(ct);
        await using var transaction = await connection.BeginTransactionAsync(ct);
        try
        {
            await using var command = new NpgsqlCommand("""
                INSERT INTO tidrapport (kurs_id, konsult_id, veckostart, timmar)
                SELECT k.id, $2, $3, r.timmar
                FROM unnest($4::uuid[], $5::numeric[]) AS r(kurs_id, timmar)
                JOIN kurs k ON k.id = r.kurs_id
                WHERE k.uppdrag_id = $1
                """, connection, transaction);
            command.Parameters.AddWithValue(uppdragId);
            command.Parameters.AddWithValue(rapport.KonsultId);
            command.Parameters.AddWithValue(monday);
            command.Parameters.AddWithValue(rows.Select(row => row.KursId).ToArray());
            command.Parameters.AddWithValue(rows.Select(row => row.Timmar).ToArray());
            // Om någon kurs saknas rullas hela veckan tillbaka när transaktionen stängs.
            if (await command.ExecuteNonQueryAsync(ct) != rows.Length)
                return Results.BadRequest("Alla kurser måste tillhöra uppdraget.");
            await transaction.CommitAsync(ct);
            return Results.NoContent();
        }
        catch (PostgresException ex) when (ex.SqlState == PostgresErrorCodes.ForeignKeyViolation)
        {
            return Results.BadRequest("Kursen eller konsulten finns inte.");
        }
    }

    public static async Task<IResult> ListTimeReports(
        Guid kursId,
        NpgsqlDataSource database,
        CancellationToken cancellationToken)
    {
        await using var command = database.CreateCommand("""
            SELECT t.id, t.konsult_id, k.namn, t.veckostart, t.timmar
            FROM tidrapport t
            JOIN konsult k ON k.id = t.konsult_id
            WHERE t.kurs_id = $1
            ORDER BY t.veckostart DESC, k.namn, t.id
            """);
        command.Parameters.AddWithValue(kursId);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        var tidrapporter = new List<Tidrapport>();
        while (await reader.ReadAsync(cancellationToken))
        {
            tidrapporter.Add(new Tidrapport(
                Id: reader.GetGuid(0),
                KursId: kursId,
                KonsultId: reader.GetGuid(1),
                KonsultNamn: reader.GetString(2),
                Veckostart: reader.GetFieldValue<DateOnly>(3),
                Timmar: reader.GetDecimal(4)));
        }

        return Results.Ok(tidrapporter);
    }

    public static async Task<IResult> CreateTimeReport(
        Guid kursId,
        NyTidrapport rapport,
        NpgsqlDataSource database,
        CancellationToken cancellationToken)
    {
        // Kolumnen numeric(10, 2) rymmer åtta heltalssiffror och två decimaler.
        if (!ValidHours(rapport.Timmar))
        {
            return Results.BadRequest("Ange positiva timmar med högst åtta heltalssiffror och två decimaler.");
        }
        if (rapport.Veckostart is not DateOnly vecka || vecka.DayOfWeek != DayOfWeek.Monday)
        {
            return Results.BadRequest("Ange veckans måndagsdatum.");
        }

        await using var command = database.CreateCommand("""
            INSERT INTO tidrapport (kurs_id, konsult_id, veckostart, timmar)
            VALUES ($1, $2, $3, $4)
            RETURNING id
            """);
        // Parametrarna motsvarar $1–$4 i samma ordning som kolumnerna ovan.
        command.Parameters.AddWithValue(kursId);
        command.Parameters.AddWithValue(rapport.KonsultId);
        command.Parameters.AddWithValue(vecka);
        command.Parameters.AddWithValue(rapport.Timmar);
        try
        {
            var id = (Guid)(await command.ExecuteScalarAsync(cancellationToken))!;
            return Results.Json(new { id, kursId, rapport.KonsultId, veckostart = vecka, rapport.Timmar },
                statusCode: StatusCodes.Status201Created);
        }
        catch (PostgresException ex) when (ex.SqlState == PostgresErrorCodes.ForeignKeyViolation)
        {
            return Results.BadRequest("Kursen eller konsulten finns inte.");
        }
    }
}
