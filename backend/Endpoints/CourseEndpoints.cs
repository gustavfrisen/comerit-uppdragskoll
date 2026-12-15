using Npgsql;

static class CourseEndpoints
{
    public static async Task<IResult> ListCourses(Guid uppdragId, NpgsqlDataSource database, CancellationToken ct)
    {
        await using var command = database.CreateCommand("""
            SELECT id, namn, avtalade_timmar, avtalat_belopp, anvanda, kvar, varning
            FROM kurssaldo WHERE uppdrag_id = $1 ORDER BY namn, id
            """);
        command.Parameters.AddWithValue(uppdragId);
        await using var reader = await command.ExecuteReaderAsync(ct);
        var courses = new List<Kurssaldo>();
        while (await reader.ReadAsync(ct))
        {
            courses.Add(new Kurssaldo(reader.GetGuid(0), reader.GetString(1), reader.GetDecimal(2),
                reader.GetDecimal(3), reader.GetDecimal(4), reader.GetDecimal(5), reader.GetBoolean(6)));
        }
        return Results.Ok(courses);
    }
}
