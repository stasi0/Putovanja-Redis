
using ServiceStack.Redis;
using TravelRedis.Models;

namespace TravelRedis.Services
{
    public class ItineraryService
    {
        public void AddActivity(ItineraryActivity activity)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string key = $"travel:itinerary:{activity.GroupId}";

            string activityJson =
                System.Text.Json.JsonSerializer.Serialize(activity);

            redis.SetEntryInHash(key, activity.Id, activityJson);
            NotifyItineraryChanged(activity.GroupId);
        }


        public List<ItineraryActivity> GetActivities(string groupId)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string key = $"travel:itinerary:{groupId}";

            var activities = redis.GetAllEntriesFromHash(key);

            var result = new List<ItineraryActivity>();

            foreach (var activityJson in activities.Values)
            {
                var activity =
                    System.Text.Json.JsonSerializer.Deserialize<ItineraryActivity>(
                        activityJson
                    );

                if (activity != null)
                {
                    result.Add(activity);
                }
            }

            return result.OrderBy(a => a.Date).ThenBy(a => a.Time).ToList();
        }


        public void UpdateActivity(ItineraryActivity activity)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string key = $"travel:itinerary:{activity.GroupId}";

            if (!redis.HashContainsEntry(key, activity.Id))
                throw new Exception("Aktivnost ne postoji.");

            string activityJson =
                System.Text.Json.JsonSerializer.Serialize(activity);

            redis.SetEntryInHash(key, activity.Id, activityJson);
            NotifyItineraryChanged(activity.GroupId);
        }

        public void DeleteActivity(string groupId, string activityId)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string key = $"travel:itinerary:{groupId}";

            if (!redis.HashContainsEntry(key, activityId))
                throw new Exception("Aktivnost ne postoji.");

            redis.RemoveEntryFromHash(key, activityId);
            NotifyItineraryChanged(groupId);
        }


        private void NotifyItineraryChanged(string groupId)
        {
            var notification = System.Text.Json.JsonSerializer.Serialize(new
            {
                type = "itineraryUpdated",
                groupId = groupId
            });

            new NotificationService().SendNotification(notification);
        }

    }
}
