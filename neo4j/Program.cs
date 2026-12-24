
using Neo4JProjekat.Configurations;
using Neo4JProjekat.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddApi();
builder.Services.AddScoped<TravellRepository>();
await builder.Services.AddNeo4jAsync();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .WithOrigins(
                "http://127.0.0.1:5500",
                "http://localhost:5500"
            )
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("FrontendPolicy");

app.MapApi();

app.Run();
