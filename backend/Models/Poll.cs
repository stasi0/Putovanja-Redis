namespace TravelRedis.Models
{
    public class Poll
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();

        public string GroupId { get; set; } = "";

        public string Title { get; set; } = "";

        public List<string> Options { get; set; } = new();

        public bool IsActive { get; set; } = true;
    }
}
