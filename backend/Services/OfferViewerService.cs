using ServiceStack.Redis;

namespace TravelRedis.Services
{
    public class OfferViewerService
    {
        public void UserStartedViewing(string offerId, string userId)
        {
            using var redis = new RedisClient(
                Redis.RedisConfig.Host,
                Redis.RedisConfig.Port
            );

            string key = $"travel:offer:{offerId}:viewers";

            double timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();

            redis.AddItemToSortedSet(key, userId, timestamp);
            redis.AddItemToSet("travel:offers:tracked", offerId);

            string today = DateTime.Now.ToString("yyyyMMdd");

            string dailyViewsKey = $"travel:offer:{offerId}:views:{today}";

            string dailyUsersKey = $"travel:offer:{offerId}:daily-viewers:{today}";

            bool alreadyViewed = redis.SetContainsItem(dailyUsersKey, userId);

            if (!alreadyViewed)
            {
                redis.AddItemToSet(dailyUsersKey, userId);
                redis.IncrementValue(dailyViewsKey);
            }
        }

        public void UserStoppedViewing(string offerId, string userId)
        {
            using var redis = new RedisClient(
                Redis.RedisConfig.Host,
                Redis.RedisConfig.Port
            );

            string key = $"travel:offer:{offerId}:viewers";

            redis.RemoveItemFromSortedSet(key, userId);
        }

        public long GetActiveViewerCount(string offerId)
        {
            using var redis = new RedisClient(
                Redis.RedisConfig.Host,
                Redis.RedisConfig.Port
            );

            string key = $"travel:offer:{offerId}:viewers";

            double inactiveBefore = DateTimeOffset.UtcNow.AddMinutes(-2).ToUnixTimeSeconds();
            redis.RemoveRangeFromSortedSetByScore(key, 0, inactiveBefore);

            return redis.GetSortedSetCount(key);
        }

        public void RemoveInactiveViewers(string offerId)
        {
            using var redis = new RedisClient(
                Redis.RedisConfig.Host,
                Redis.RedisConfig.Port
            );

            string key = $"travel:offer:{offerId}:viewers";

            double inactiveBefore = DateTimeOffset.UtcNow
                .AddMinutes(-2)
                .ToUnixTimeSeconds();

            redis.RemoveRangeFromSortedSetByScore(
                key,
                double.NegativeInfinity,
                inactiveBefore
            );
        }

        public void RefreshActivity(string offerId, string userId)
        {
            using var redis = new RedisClient(
                Redis.RedisConfig.Host,
                Redis.RedisConfig.Port
            );

            string key = $"travel:offer:{offerId}:viewers";

            double timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();

            redis.AddItemToSortedSet(key, userId, timestamp);
        }

        public List<string> GetActiveViewers(string offerId)
        {
            using var redis = new RedisClient(
                Redis.RedisConfig.Host,
                Redis.RedisConfig.Port
            );

            string key = $"travel:offer:{offerId}:viewers";

            return redis.GetAllItemsFromSortedSet(key).ToList();
        }

        public void RemoveAllInactiveViewers()
        {
            using var redis = new RedisClient(
                Redis.RedisConfig.Host,
                Redis.RedisConfig.Port
            );

            var offers = redis.GetAllItemsFromSet("travel:offers:tracked");

            foreach (var offerId in offers)
            {
                string key = $"travel:offer:{offerId}:viewers";

                double inactiveBefore = DateTimeOffset.UtcNow
                    .AddMinutes(-2)
                    .ToUnixTimeSeconds();

                redis.RemoveRangeFromSortedSetByScore(
                    key,
                    double.NegativeInfinity,
                    inactiveBefore
                );
            }
        }

        public long GetDailyViewCount(string offerId)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string today = DateTime.Now.ToString("yyyyMMdd");

            string key = $"travel:offer:{offerId}:views:{today}";

            return redis.Get<long>(key);
        }
    }
}