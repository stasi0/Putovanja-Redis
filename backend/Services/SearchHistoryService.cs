using ServiceStack.Redis;

namespace TravelRedis.Services
{
    public class SearchHistoryService
    {
        public void SaveSearch(string userId, string searchTerm)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string key = $"travel:search-history:{userId}";

            // Ako ista pretraga već postoji, obriši je.
            redis.RemoveItemFromList(key, searchTerm);

            // Najnovija pretraga ide na početak liste.
            redis.PrependItemToList(key, searchTerm);

            // Čuvaj samo 10 poslednjih pretraga.
            redis.TrimList(key, 0, 9);
        }

        public List<string> GetSearchHistory(string userId)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string key = $"travel:search-history:{userId}";

            // Distinct sakriva duplikate koji su ranije sačuvani.
            return redis.GetAllItemsFromList(key).Distinct().ToList();
        }
    }
}