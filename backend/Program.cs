using Npgsql;

var builder = WebApplication.CreateBuilder(args);
var connectionString = builder.Configuration.GetConnectionString("Comerit")
    ?? throw new InvalidOperationException("Anslutningssträngen för Comerit saknas.");
// Alla anrop delar en anslutningspool till Postgres.
builder.Services.AddSingleton(_ => NpgsqlDataSource.Create(connectionString));
var app = builder.Build();

app.MapGet("/api/status", StatusEndpoints.GetDatabaseStatus);
app.MapGet("/api/uppdrag", AssignmentEndpoints.ListAssignments);
app.MapGet("/api/konsulter", ConsultantEndpoints.ListConsultants);

app.MapGet("/api/uppdrag/{uppdragId:guid}/kurser", CourseEndpoints.ListCourses);
app.MapGet("/api/fakturaunderlag", InvoiceEndpoints.GetInvoice);
app.MapPost("/api/uppdrag/{uppdragId:guid}/veckorapporter", TimeReportEndpoints.CreateWeek);

var rapporter = app.MapGroup("/api/kurser/{kursId:guid}/tidrapporter");
rapporter.MapGet("", TimeReportEndpoints.ListTimeReports);
rapporter.MapPost("", TimeReportEndpoints.CreateTimeReport);

app.Run();
