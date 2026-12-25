using System.Net.Http.Json;
using TravelRedis.Services;
using ServiceStack.Redis;
using TravelRedis.Redis;

namespace TravelRedis.BackgroundServices
{
    public class OfferNotificationService : BackgroundService
    {
        private readonly NotificationService notificationService;
        private readonly HttpClient httpClient;
        private readonly ILogger<OfferNotificationService> logger;

        public OfferNotificationService(
            NotificationService notificationService,
            IHttpClientFactory httpClientFactory,
            ILogger<OfferNotificationService> logger)
        {
            this.notificationService = notificationService;
            this.httpClient = httpClientFactory.CreateClient();
            this.logger = logger;
        }

        protected override async Task ExecuteAsync(
            CancellationToken stoppingToken)
        {
            await Task.Delay(TimeSpan.FromSeconds(10), stoppingToken);

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    var ponude = await httpClient.GetFromJsonAsync<List<PonudaDto>>(
                        "http://localhost:5170/api/Ponuda/SvePonude",
                        stoppingToken
                    );

                    if (ponude != null && ponude.Count > 0)
                    {
                        int poslednjaPonudaId;

                        using (var redis = new RedisClient(
                                                            TravelRedis.Redis.RedisConfig.Host,
                                                            TravelRedis.Redis.RedisConfig.Port
                                                        ))
                        {
                            poslednjaPonudaId = redis.Get<int>("travel:notifications:last-offer-id");
                        }

                        var mogucePonude = ponude
                            .Where(p => p.Id != poslednjaPonudaId)
                            .ToList();

                        if (mogucePonude.Count == 0)
                        {
                            mogucePonude = ponude;
                        }

                        var random = Random.Shared;
                        var ponuda = mogucePonude[random.Next(mogucePonude.Count)];

                        using (var redis = new RedisClient(
                                            TravelRedis.Redis.RedisConfig.Host,
                                            TravelRedis.Redis.RedisConfig.Port
                                        ))
                        {
                            redis.Set(
                                "travel:notifications:last-offer-id",
                                ponuda.Id,
                                TimeSpan.FromHours(24)
                            );
                        }

                        string poruka = System.Text.Json.JsonSerializer.Serialize(new
                        {
                            id = ponuda.Id,
                            naziv = ponuda.Naziv,
                            destinacija = ponuda.nazivDestinacije,
                            opis = ponuda.Opis,
                            cena = ponuda.Cena
                        });

                        notificationService.SendNotification(poruka);
                    }
                }
                catch (Exception ex)
                {
                    logger.LogError(ex, "Greška pri slanju obaveštenja o ponudi.");
                }

                await Task.Delay(TimeSpan.FromMinutes(10), stoppingToken);
            }
        }
    }

    public class PonudaDto
    {
        public int Id { get; set; }
        public string Naziv { get; set; } = "";
        public string Opis { get; set; } = "";
        public decimal Cena { get; set; }
        public string nazivDestinacije { get; set; } = "";
    }
}