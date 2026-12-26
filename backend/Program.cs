using TravelRedis.Redis;
using TravelRedis.BackgroundServices;
using TravelRedis.Hubs;
using TravelRedis.Services;
using TravelRedis.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddHostedService<ViewerCleanupService>();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddSignalR();
builder.Services.AddHostedService<NotificationSubscriber>();
builder.Services.AddSingleton<NotificationService>();
builder.Services.AddHttpClient();
builder.Services.AddSingleton<ReservationQueueService>();
builder.Services.AddHostedService<ReservationQueueProcessor>();
builder.Services.AddHostedService<OfferNotificationService>();


builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
        policy.WithOrigins(
            "http://127.0.0.1:5500",
            "http://localhost:5500",
            "http://127.0.0.1:5501",
            "http://localhost:5501"
        )
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials());
});

var app = builder.Build();

// Kreiranje početne javne ankete ako još ne postoji
var pollService = new PollService();
var existingPolls = pollService.GetAllPolls();

if (!existingPolls.Any(p => p.Title == "Koju destinaciju biste najviše voleli da posetite?"))
{
    pollService.CreatePoll(new Poll
    {
        Title = "Koju destinaciju biste najviše voleli da posetite?",
        Options = new List<string>
        {
            "Sicilija",
            "Malta",
            "Krit",
            "Tenerife"
        }
    });
}

app.UseCors("FrontendPolicy");

app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "TravelRedis v1");
    options.RoutePrefix = string.Empty;
});

app.MapGet("/redis-test", () =>
{
    using var redis = new RedisConnection().GetClient();

    var response = redis.Ping();

    return response ? "Redis connection successful!" : "Redis connection failed!";
});

app.MapControllers();

app.MapHub<NotificationHub>("/notificationHub");

app.Run();
