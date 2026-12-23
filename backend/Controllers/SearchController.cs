using Microsoft.AspNetCore.Mvc;
using TravelRedis.Services;

namespace TravelRedis.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SearchController : ControllerBase
    {
        private readonly SearchCacheService searchCacheService;

        public SearchController()
        {
            searchCacheService = new SearchCacheService();
        }

        [HttpGet]
        public IActionResult Search(string searchTerm)
        {
            // Proveravamo da li rezultati postoje u Redis-u
            string? cachedResults =
                searchCacheService.GetSearchResults(searchTerm);

            if (cachedResults != null)
            {
                return Ok(new
                {
                    source = "Redis",
                    results = cachedResults
                });
            }

            // Simuliramo pretragu u bazi podataka
            string results = $"Rezultati pretrage za: {searchTerm}";

            // Čuvamo rezultate u Redis-u
            searchCacheService.SaveSearchResults(searchTerm, results);

            return Ok(new
            {
                source = "Database",
                results = results
            });
        }
    }
}