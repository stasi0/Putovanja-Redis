using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RezervacijaAktivnostiController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SveRezervacijeAktivnosti")]
    public async Task<ActionResult<List<RezervacijaAktivnosti>>> SveRezervacijeAktivnosti() =>
        Ok(await repository.SveRezervacijeAktivnostiAsync());


    [HttpGet("PronadjiRezervacijuAktivnosti/{id}")]
    public async Task<ActionResult<RezervacijaAktivnosti>> PronadjiRezervacijuAktivnosti(int id)
    {
        var r = await repository.PronadjiRezervacijuAktivnostiAsync(id);
        var p = r.FirstOrDefault();

        if (p == null)
            return BadRequest("Rezervacija aktivnosti nije pronadjena.");

        return Ok(p);
    }

    [HttpPost("KreirajRezervaciju")]
    public async Task<IActionResult> KreirajRezervaciju([FromBody] NovaRezervacijaAktivnostiDTO zahtev)
    {
        var dozvoljeneKategorije = new[]
        {
            "Znamenitosti", "Muzeji", "Plaza", "Restoran", "Dogadjaj"
        };

        if (zahtev.IdPutnika <= 0 || zahtev.IdAktivnosti <= 0 ||
            zahtev.BrojOsoba < 1 || zahtev.BrojOsoba > 20)
        {
            return BadRequest("Izabrani putnik, aktivnost i broj osoba moraju biti ispravni.");
        }

        if (string.IsNullOrWhiteSpace(zahtev.TipAktivnosti) ||
            !dozvoljeneKategorije.Contains(zahtev.TipAktivnosti))
        {
            return BadRequest("Nepoznata kategorija aktivnosti.");
        }

        if (zahtev.DatumPosete == default)
            return BadRequest("Datum posete je obavezan.");

        if (zahtev.DatumPosete.Date < DateTime.Today)
            return BadRequest("Datum posete ne moze biti u proslosti.");

        var rezultat = await repository.KreirajPovezanuRezervacijuAktivnostiAsync(zahtev);
        var rezervacija = rezultat.FirstOrDefault();

        if (rezervacija == null)
        {
            return NotFound(
                "Putnik ili aktivnost nisu pronadjeni, ili datum posete nije u terminu izabranog dogadjaja.");
        }

        return Ok(rezervacija);
    }

}