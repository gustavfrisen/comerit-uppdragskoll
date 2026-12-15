record NyTidrapport(Guid KonsultId, DateOnly? Veckostart, decimal Timmar);
record Tidrapport(
    Guid Id,
    Guid KursId,
    Guid KonsultId,
    string KonsultNamn,
    DateOnly Veckostart,
    decimal Timmar);

record Veckorapport(Guid KonsultId, DateOnly? Veckostart, Kursrad[]? Rader);
record Kursrad(Guid KursId, decimal Timmar);
