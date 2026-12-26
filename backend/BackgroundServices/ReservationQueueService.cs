
using ServiceStack.Redis;
using System.Text.Json;

namespace TravelRedis.Services
{
    public class ReservationQueueService
    {
        private const string QueueKey = "travel:reservations:queue";

        public void AddReservation(string type, object reservation)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            var message = new
            {
                type = type,
                payload = reservation
            };

            string json = JsonSerializer.Serialize(message);

            redis.EnqueueItemOnList(QueueKey, json);
        }
    }
}
