
using ServiceStack.Redis;
using System.Text;
using System.Text.Json;

namespace TravelRedis.BackgroundServices
{
    public class ReservationQueueProcessor : BackgroundService
    {
        private const string QueueKey = "travel:reservations:queue";
        
        private const string ProcessingKey = "travel:reservations:processing";

        private const string FailedKey = "travel:reservations:failed";

        private const string TripUrl =
            "http://localhost:5170/api/RezervacijaPutovanja/KreirajRezervaciju";

        private const string ActivityUrl =
            "http://localhost:5170/api/RezervacijaAktivnosti/KreirajRezervaciju";

        private readonly IHttpClientFactory _httpClientFactory;

        public ReservationQueueProcessor(IHttpClientFactory httpClientFactory)
        {
            _httpClientFactory = httpClientFactory;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            using (var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port))
            {
                var pendingReservations = redis.GetAllItemsFromList(ProcessingKey);

                foreach (var item in pendingReservations)
                {
                    redis.RemoveItemFromList(ProcessingKey, item);
                    redis.EnqueueItemOnList(QueueKey, item);
                }
            }
            while (!stoppingToken.IsCancellationRequested)
            {
                string? reservation = null;

                try
                {
                    using (var redis = new RedisClient(
                        TravelRedis.Redis.RedisConfig.Host,
                        TravelRedis.Redis.RedisConfig.Port))
                    {
                        reservation = redis.PopAndPushItemBetweenLists(
                            QueueKey,
                            ProcessingKey
                        );
                    }

                    if (reservation == null)
                    {
                        await Task.Delay(1000, stoppingToken);
                        continue;
                    }

                    using var document = JsonDocument.Parse(reservation);

                    string type = document.RootElement
                        .GetProperty("type")
                        .GetString() ?? "";

                    string payload = document.RootElement
                        .GetProperty("payload")
                        .GetRawText();

                    string url;

                    if (type == "putovanje")
                    {
                        url = TripUrl;
                    }
                    else if (type == "aktivnost")
                    {
                        url = ActivityUrl;
                    }
                    else
                    {
                        using var redis = new RedisClient(
                            TravelRedis.Redis.RedisConfig.Host,
                            TravelRedis.Redis.RedisConfig.Port
                        );

                        redis.RemoveItemFromList(ProcessingKey, reservation);
                        redis.EnqueueItemOnList(FailedKey, reservation);

                        Console.WriteLine($"Nepoznat tip rezervacije ({type}). Premeštena je u listu neuspešnih rezervacija.");
                        continue;
                    }
                    var client = _httpClientFactory.CreateClient();

                    var content = new StringContent(
                        payload,
                        Encoding.UTF8,
                        "application/json"
                    );

                    var response = await client.PostAsync(
                        url,
                        content,
                        stoppingToken
                    );

                    if (response.IsSuccessStatusCode)
                    {
                        using var redis = new RedisClient(
                            TravelRedis.Redis.RedisConfig.Host,
                            TravelRedis.Redis.RedisConfig.Port
                        );

                        redis.RemoveItemFromList(ProcessingKey, reservation);

                        Console.WriteLine(
                            $"Rezervacija ({type}) je uspešno upisana u Neo4j."
                        );
                    }
                    else
                    {
                        Console.WriteLine($"Neo4j je odbio rezervaciju ({type}): {(int)response.StatusCode}");

                        if ((int)response.StatusCode >= 500 ||
                            response.StatusCode == System.Net.HttpStatusCode.RequestTimeout ||
                            (int)response.StatusCode == 429)
                        {
                            VratiURedis(reservation);
                            await Task.Delay(3000, stoppingToken);
                        }
                        else
                        {
                            using var redis = new RedisClient(
                                TravelRedis.Redis.RedisConfig.Host,
                                TravelRedis.Redis.RedisConfig.Port
                            );

                            redis.RemoveItemFromList(ProcessingKey, reservation);
                            redis.EnqueueItemOnList(FailedKey, reservation);

                            Console.WriteLine("Rezervacija je premeštena u listu neuspešnih rezervacija.");
                        }
                    }
                }
                catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
                {
                    break;
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Greška pri obradi rezervacije: {ex.Message}");

                    if (reservation != null)
                    {
                        VratiURedis(reservation);
                    }

                    await Task.Delay(3000, stoppingToken);
                }
            }
        }

        private void VratiURedis(string reservation)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            redis.RemoveItemFromList(ProcessingKey, reservation);
            redis.EnqueueItemOnList(QueueKey, reservation);
        }
    }
}
