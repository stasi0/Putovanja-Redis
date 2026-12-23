using Microsoft.AspNetCore.Mvc;
using TravelRedis.Services;

namespace TravelRedis.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class NotificationsController : ControllerBase
    {
        private readonly NotificationService notificationService;

        public NotificationsController()
        {
            notificationService = new NotificationService();
        }

        [HttpPost("send")]
        public IActionResult SendNotification(string message)
        {
            notificationService.SendNotification(message);

            return Ok("Notification sent successfully.");
        }
    }
}