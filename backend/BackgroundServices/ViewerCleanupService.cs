using Microsoft.Extensions.Hosting;
using TravelRedis.Services;

namespace TravelRedis.BackgroundServices
{
    public class ViewerCleanupService : BackgroundService
    {
        private readonly OfferViewerService offerViewerService;

        public ViewerCleanupService()
        {
            offerViewerService = new OfferViewerService();
        }

        protected override async Task ExecuteAsync(
            CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                await Task.Delay(
                    TimeSpan.FromSeconds(30),
                    stoppingToken
                );

                offerViewerService.RemoveAllInactiveViewers();
            }
        }
    }
}