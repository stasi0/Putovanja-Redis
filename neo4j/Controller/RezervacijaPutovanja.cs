using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RezervacijaPutovanjaController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SveRezervacijePutovanja")]
    public async Task<ActionResult<List<RezervacijaPutovanja>>> SveRezervacijePutovanja() =>
        Ok(await repository.SveRezervacijePutovanjaAsync());


    [HttpGet("PronadjiRezervacijuPutovanja/{id}")]
    public async Task<ActionResult<RezervacijaPutovanja>> PronadjiRezervacijuPutovanja(int id)
    {
        var r = await repository.PronadjiRezervacijuPutovanjaAsync(id);
        var p = r.FirstOrDefault();

        if (p == null)
            return BadRequest("Rezervacija putovanja nije pronadjena.");

        return Ok(p);
    }

    [HttpPost("KreirajRezervaciju")]
    public async Task<IActionResult> KreirajRezervaciju(
        [FromBody] NovaRezervacijaPutovanjaDTO zahtev)
    {
        if (zahtev.IdPutnika <= 0 || zahtev.IdPutovanja <= 0 ||
            zahtev.BrojOsoba < 1 || zahtev.BrojOsoba > 20)
        {
            return BadRequest("Izaberite putnika i putovanje i unesite broj osoba od 1 do 20.");
        }

        var rezultat = await repository.KreirajPovezanuRezervacijuPutovanjaAsync(zahtev);
        var rezervacija = rezultat.FirstOrDefault();

        if (rezervacija == null)
            return NotFound("Putnik ili izabrano putovanje nisu pronadjeni, ili je putovanje otkazano.");

        return Ok(rezervacija);
    }



}