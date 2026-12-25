
using Microsoft.AspNetCore.Mvc;
using TravelRedis.Services;

namespace TravelRedis.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SearchController : ControllerBase
    {
        private readonly SearchCacheService searchCacheService;
        private readonly SearchHistoryService searchHistoryService;

        public SearchController()
        {
            searchCacheService = new SearchCacheService();
            searchHistoryService = new SearchHistoryService();
        }

        // CUVANJE PRETRAGE U ISTORIJI
        [HttpPost("history")]
        public IActionResult SaveSearch([FromQuery] string userId, [FromQuery] string searchTerm)
        {
            if (string.IsNullOrWhiteSpace(userId) ||
                string.IsNullOrWhiteSpace(searchTerm))
            {
                return BadRequest("Korisnički ID i pojam pretrage su obavezni.");
            }

            searchHistoryService.SaveSearch(userId, searchTerm);

            return Ok(new { message = "Pretraga je sačuvana." });
        }

        // DOHVATANJE ISTORIJE PRETRAGE
        [HttpGet("history")]
        public IActionResult GetSearchHistory([FromQuery] string userId)
        {
            if (string.IsNullOrWhiteSpace(userId))
            {
                return BadRequest("Korisnički ID je obavezan.");
            }

            var history = searchHistoryService.GetSearchHistory(userId);

            return Ok(history);
        }

        // PROVERA REZULTATA U REDIS KEŠU
        [HttpGet("cache")]
        public IActionResult GetCachedSearch([FromQuery] string searchTerm)
        {
            if (string.IsNullOrWhiteSpace(searchTerm))
            {
                return BadRequest("Ključ pretrage je obavezan.");
            }

            var results = searchCacheService.GetSearchResults(searchTerm);

            if (results == null)
            {
                return NotFound();
            }

            return Content(results, "application/json");
        }

        // ČUVANJE REZULTATA U REDIS KEŠU
        [HttpPost("cache")]
        public IActionResult SaveCachedSearch([FromBody] SaveSearchCacheRequest request)
        {
            if (request == null ||
                string.IsNullOrWhiteSpace(request.SearchTerm) ||
                string.IsNullOrWhiteSpace(request.Results))
            {
                return BadRequest("Ključ pretrage i rezultati su obavezni.");
            }

            searchCacheService.SaveSearchResults(
                request.SearchTerm,
                request.Results
            );

            return Ok(new { message = "Rezultati su sačuvani u Redis kešu." });
        }
    }

    public class SaveSearchCacheRequest
    {
        public string SearchTerm { get; set; } = "";
        public string Results { get; set; } = "";
    }
}
