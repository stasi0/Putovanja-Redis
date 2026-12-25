using Microsoft.AspNetCore.Mvc;
using TravelRedis.Services;

namespace TravelRedis.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OfferViewersController : ControllerBase
    {
        private readonly OfferViewerService offerViewerService;

        public OfferViewersController()
        {
            offerViewerService = new OfferViewerService();
        }

        [HttpPost("start")]
        public IActionResult StartViewing(string offerId, string userId)
        {
            offerViewerService.UserStartedViewing(offerId, userId);

            return Ok("User started viewing the offer.");
        }

        [HttpPost("stop")]
        public IActionResult StopViewing(string offerId, string userId)
        {
            offerViewerService.UserStoppedViewing(offerId, userId);

            return Ok("User stopped viewing the offer.");
        }

        [HttpGet("count")]
        public IActionResult GetViewerCount(string offerId)
        {
            offerViewerService.RemoveInactiveViewers(offerId);

            long count = offerViewerService.GetActiveViewerCount(offerId);

            return Ok(count);
        }

        [HttpDelete("remove-inactive")]
        public IActionResult RemoveInactiveViewers(string offerId)
        {
            offerViewerService.RemoveInactiveViewers(offerId);

            return Ok("Inactive viewers removed.");
        }

        [HttpPost("heartbeat")]
        public IActionResult RefreshActivity(string offerId, string userId)
        {
            offerViewerService.RefreshActivity(offerId, userId);

            return Ok("User activity refreshed.");
        }

        [HttpGet("viewers")]
        public IActionResult GetActiveViewers(string offerId)
        {
            var viewers = offerViewerService.GetActiveViewers(offerId);

            return Ok(viewers);
        }

        [HttpGet("daily-views")]
        public IActionResult GetDailyViews(string offerId)
        {
            long count = offerViewerService.GetDailyViewCount(offerId);

            return Ok(count);
        }
    }
}