
using Microsoft.AspNetCore.Mvc;
using TravelRedis.Models;
using TravelRedis.Services;

namespace TravelRedis.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ItineraryController : ControllerBase
    {
        private readonly ItineraryService itineraryService =
            new ItineraryService();

        [HttpPost("add")]
        public IActionResult AddActivity(ItineraryActivity activity)
        {
            itineraryService.AddActivity(activity);

            return Ok("Aktivnost je uspešno dodata u plan.");
        }

        [HttpGet("{groupId}")]
        public IActionResult GetActivities(string groupId)
        {
            var activities = itineraryService.GetActivities(groupId);

            return Ok(activities);
        }


        [HttpPut("update")]
        public IActionResult UpdateActivity(ItineraryActivity activity)
        {
            try
            {
                itineraryService.UpdateActivity(activity);
                return Ok("Aktivnost je uspešno izmenjena.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


        [HttpDelete("delete")]
        public IActionResult DeleteActivity(string groupId, string activityId)
        {
            try
            {
                itineraryService.DeleteActivity(groupId, activityId);
                return Ok("Aktivnost je uspešno obrisana.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


    }
}
