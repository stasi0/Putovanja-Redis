using ServiceStack.Redis;

namespace TravelRedis.Services
{
    public class SearchCacheService
    {
        public string? GetSearchResults(string searchTerm)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string key = $"travel:search:{searchTerm.ToLower()}";

            return redis.Get<string>(key);
        }

        public void SaveSearchResults(string searchTerm, string results)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string key = $"travel:search:{searchTerm.ToLower()}";

            redis.Set(key, results, TimeSpan.FromMinutes(30));
        }
    }
}