using ServiceStack.Redis;
using TravelRedis.Models;
using TravelRedis.Services;

namespace TravelRedis.Services
{
    public class PollService
    {
        public void CreatePoll(Poll poll)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string key = $"travel:poll:{poll.Id}";

            redis.SetEntryInHash(key, "title", poll.Title);
            redis.SetEntryInHash(key, "options", 
                System.Text.Json.JsonSerializer.Serialize(poll.Options));
            redis.SetEntryInHash(key, "isActive", "true");

            redis.SetEntryInHash(key, "createdAt",
                DateTime.UtcNow.ToString("O"));

            redis.AddItemToSet("travel:polls", poll.Id);
        }


        public void Vote(string pollId, string userId, string option)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string pollKey = $"travel:poll:{pollId}";
            string votesKey = $"travel:poll:{pollId}:votes";

            // Proveravamo da li anketa postoji i da li je aktivna
            if (!redis.ContainsKey(pollKey))
                throw new Exception("Anketa ne postoji.");

            if (redis.GetValueFromHash(pollKey, "isActive") != "true")
                throw new Exception("Anketa je zatvorena.");

            if (redis.GetAllEntriesFromHash(votesKey).ContainsKey(userId))
                throw new Exception("Već ste glasali u ovoj anketi.");

            // Proveravamo da li je opcija validna
            string? optionsJson = redis.GetValueFromHash(pollKey, "options");
            var options = System.Text.Json.JsonSerializer.Deserialize<List<string>>(optionsJson ?? "[]");

            if (options == null || !options.Contains(option))
                throw new Exception("Izabrana opcija ne postoji.");

            // Čuvamo glas korisnika
            redis.SetEntryInHash(votesKey, userId, option);

            var notification = System.Text.Json.JsonSerializer.Serialize(new
            {
                type = "pollUpdated",
                pollId = pollId
            });

            new NotificationService().SendNotification(notification);
        }

        public Dictionary<string, int> GetPollResults(string pollId)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string pollKey = $"travel:poll:{pollId}";
            string votesKey = $"travel:poll:{pollId}:votes";

            if (!redis.ContainsKey(pollKey))
                throw new Exception("Anketa ne postoji.");

            string? optionsJson = redis.GetValueFromHash(pollKey, "options");

            var options = System.Text.Json.JsonSerializer
                .Deserialize<List<string>>(optionsJson ?? "[]");

            var results = new Dictionary<string, int>();

            foreach (var option in options ?? new List<string>())
            {
                results[option] = 0;
            }

            var votes = redis.GetAllEntriesFromHash(votesKey);

            foreach (var vote in votes.Values)
            {
                if (results.ContainsKey(vote))
                {
                    results[vote]++;
                }
            }

            return results;
        }


        public Poll? GetPoll(string pollId)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string key = $"travel:poll:{pollId}";

            if (!redis.ContainsKey(key))
                return null;

            var data = redis.GetAllEntriesFromHash(key);

            return new Poll
            {
                Id = pollId,
                Title = data["title"],
                Options = System.Text.Json.JsonSerializer
                    .Deserialize<List<string>>(data["options"]) ?? new List<string>(),
                IsActive = data["isActive"] == "true"
            };
        }


        public void ClosePoll(string pollId)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string pollKey = $"travel:poll:{pollId}";

            if (!redis.ContainsKey(pollKey))
                throw new Exception("Anketa ne postoji.");

            redis.SetEntryInHash(pollKey, "isActive", "false");

            var notification = System.Text.Json.JsonSerializer.Serialize(new
            {
                type = "pollUpdated",
                pollId = pollId
            });

            new NotificationService().SendNotification(notification);
        }


        public List<Poll> GetAllPolls()
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            var pollIds = redis.GetAllItemsFromSet("travel:polls");
            var polls = new List<Poll>();

            foreach (var pollId in pollIds)
            {
                var poll = GetPoll(pollId);

                if (poll != null)
                {
                    polls.Add(poll);
                }
            }

            return polls;
        }

        public void DeletePoll(string pollId)
        {
            using var redis = new RedisClient(
                TravelRedis.Redis.RedisConfig.Host,
                TravelRedis.Redis.RedisConfig.Port
            );

            string pollKey = $"travel:poll:{pollId}";
            string votesKey = $"travel:poll:{pollId}:votes";

            if (!redis.ContainsKey(pollKey))
                throw new Exception("Anketa ne postoji.");

            redis.Remove(pollKey);
            redis.Remove(votesKey);
            redis.RemoveItemFromSet("travel:polls", pollId);
        }

    }
}
