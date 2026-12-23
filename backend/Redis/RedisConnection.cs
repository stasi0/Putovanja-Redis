using ServiceStack.Redis;

namespace TravelRedis.Redis
{
    public class RedisConnection
    {
        private readonly RedisClient redis;

        public RedisConnection()
        {
            redis = new RedisClient(
                RedisConfig.Host,
                RedisConfig.Port
            );
        }

        public RedisClient GetClient()
        {
            return redis;
        }
    }
}