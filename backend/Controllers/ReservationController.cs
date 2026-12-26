
using Microsoft.AspNetCore.Mvc;
using TravelRedis.Services;

namespace TravelRedis.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ReservationController : ControllerBase
    {
        private readonly ReservationQueueService _reservationQueueService;

        public ReservationController(ReservationQueueService reservationQueueService)
        {
            _reservationQueueService = reservationQueueService;
        }

        [HttpPost("putovanje")]
        public IActionResult CreateTripReservation(
            [FromBody] TripReservationRequest request)
        {
            if (request.IdPutnika <= 0 ||
                request.IdPutovanja <= 0 ||
                request.BrojOsoba < 1 ||
                request.BrojOsoba > 20)
            {
                return BadRequest("Podaci o rezervaciji nisu ispravni.");
            }

            _reservationQueueService.AddReservation("putovanje", new
            {
                idPutnika = request.IdPutnika,
                idPutovanja = request.IdPutovanja,
                brojOsoba = request.BrojOsoba
            });

            return Accepted(new
            {
                message = "Rezervacija putovanja je primljena i čeka obradu."
            });
        }

        [HttpPost("aktivnost")]
        public IActionResult CreateActivityReservation(
            [FromBody] ActivityReservationRequest request)
        {
            var dozvoljeneKategorije = new[]
            {
                "Znamenitosti", "Muzeji", "Plaza", "Restoran", "Dogadjaj"
            };

            if (request.IdPutnika <= 0 ||
                request.IdAktivnosti <= 0 ||
                request.BrojOsoba < 1 ||
                request.BrojOsoba > 20)
            {
                return BadRequest("Podaci o rezervaciji nisu ispravni.");
            }

            if (string.IsNullOrWhiteSpace(request.TipAktivnosti) ||
                !dozvoljeneKategorije.Contains(request.TipAktivnosti))
            {
                return BadRequest("Nepoznata kategorija aktivnosti.");
            }

            if (request.DatumPosete == default ||
                request.DatumPosete.Date < DateTime.Today)
            {
                return BadRequest("Datum posete nije ispravan.");
            }

            _reservationQueueService.AddReservation("aktivnost", new
            {
                idPutnika = request.IdPutnika,
                tipAktivnosti = request.TipAktivnosti,
                idAktivnosti = request.IdAktivnosti,
                datumPosete = request.DatumPosete,
                brojOsoba = request.BrojOsoba
            });

            return Accepted(new
            {
                message = "Rezervacija aktivnosti je primljena i čeka obradu."
            });
        }
    }

    public class TripReservationRequest
    {
        public int IdPutnika { get; set; }
        public int IdPutovanja { get; set; }
        public int BrojOsoba { get; set; }
    }

    public class ActivityReservationRequest
    {
        public int IdPutnika { get; set; }
        public string TipAktivnosti { get; set; } = "";
        public int IdAktivnosti { get; set; }
        public DateTime DatumPosete { get; set; }
        public int BrojOsoba { get; set; }
    }
}
