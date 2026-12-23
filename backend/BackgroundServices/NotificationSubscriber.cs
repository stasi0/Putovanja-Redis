using Microsoft.AspNetCore.SignalR;
using ServiceStack.Redis;
using TravelRedis.Hubs;

namespace TravelRedis.BackgroundServices
{
    public class NotificationSubscriber : BackgroundService
    {
        private readonly IHubContext<NotificationHub> hubContext;

        public NotificationSubscriber(
            IHubContext<NotificationHub> hubContext)
        {
            this.hubContext = hubContext;
        }

        protected override async Task ExecuteAsync(
            CancellationToken stoppingToken)
        {
            await Task.Run(() =>
            {
                using var redis = new RedisClient(
                    TravelRedis.Redis.RedisConfig.Host,
                    TravelRedis.Redis.RedisConfig.Port
                );

                using var subscription = redis.CreateSubscription();

                subscription.OnMessage = (channel, message) =>
                {
                    hubContext.Clients.All
                        .SendAsync("ReceiveNotification", message)
                        .GetAwaiter()
                        .GetResult();
                };

                subscription.SubscribeToChannels("travel:notifications");

            }, stoppingToken);
        }
    }
}