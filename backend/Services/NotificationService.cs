using ServiceStack.Redis;

namespace TravelRedis.Services
{
    public class NotificationService
    {
        private const string Channel = "travel:notifications";

        public void SendNotification(string message)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            redis.PublishMessage(Channel, message);
        }
    }
}