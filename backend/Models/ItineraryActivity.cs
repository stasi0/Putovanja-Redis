
namespace TravelRedis.Models
{
    public class ItineraryActivity
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();

        public string GroupId { get; set; } = "";

        public string Title { get; set; } = "";

        public string Description { get; set; } = "";

        public DateTime Date { get; set; }

        public string Time { get; set; } = "";

        public string AddedBy { get; set; } = "";
    }
}
