using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PutnikController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SviPutnici")]
    public async Task<ActionResult<List<Putnik>>> SviPutnici() =>
        Ok(await repository.SviPutniciAsync());


    [HttpGet("PronadjiPutnika/{id}")]
    public async Task<ActionResult<Ponuda>> PronadjiPutnika(int id)
    {
        var pp = await repository.PronadjiPutnikaAsync(id);
        var p = pp.FirstOrDefault();

        if (p == null)
            return BadRequest("Putnik nije pronadjen.");

        return Ok(p);
    }

    //pronalazenje putnika sa istim preferencijama
    [HttpGet("PutniciSaIstimPreferencijama")]
    public async Task<IActionResult> PutniciSaIstimPreferencijama([FromQuery] int? putnikId)
    {
         if (putnikId is null)
            return BadRequest("ID izabranog putnika nije prosleđen.");

        if (!await repository.PostojiPutnikAsync(putnikId.Value))
            return NotFound("Putnik sa prosleđenim ID-jem nije pronađen.");

        var rezultat = await repository.PronalazenjePutnikaSaIstimPreferencijamaAsync(putnikId.Value);

        return Ok(rezultat);
    }

    //prikaz svih rezervacija aktivnosti za konkretnog putnika
    [HttpGet("RezervacijeAktivnostiPutnika")]
    public async Task<IActionResult> RezervacijeAktivnostiPutnika(int idPutnika)
    {
        var rezultat = await repository.PrikaziRezervacijeAktivnostiPutnikaAsync(idPutnika);

        return Ok(rezultat);
    }

    [HttpGet("PutniciZaRezervaciju")]
    public async Task<IActionResult> PutniciZaRezervaciju()
    {
        var rezultat = await repository.PutniciZaRezervacijuAsync();
        return Ok(rezultat);
    }
    

}