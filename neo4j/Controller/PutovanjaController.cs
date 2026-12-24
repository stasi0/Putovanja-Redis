using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PutovanjeController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SvaPutovanja")]
    public async Task<ActionResult<List<Putovanje>>> SvaPutovanja() =>
        Ok(await repository.SvaPutovanjaAsync());


    [HttpGet("PronadjiPutovanje/{id}")]
    public async Task<ActionResult<Putovanje>> PronadjiPutovanje(int id)
    {
        var pp = await repository.PronadjiPutovanjeAsync(id);
        var p = pp.FirstOrDefault();

        if (p == null)
            return BadRequest("Putovanje nije pronadjeno.");

        return Ok(p);
    }

    // Grafovski prikaz: ruta putovanja, redosled gradova, nocenja, turisticki sadrzaji u gradovima i agencija koja organizuje putovanje
    [HttpGet("SvaPutovanjaSaRutom")]
    public async Task<ActionResult<List<PutovanjeSaRutomDTO>>> SvaPutovanjaSaRutom() =>
        Ok(await repository.SvaPutovanjaSaRutomAsync());


    // Preporuka buducih putovanja za grupu putnika na osnovu povezanih preferencija i turistickih sadrzaja i destinacija koje putovanje obuhvata
    [HttpPost("PreporuciZaGrupu")]
    public async Task<IActionResult> PreporuciZaGrupu([FromBody] GrupnaPreporukaZahtevDTO zahtev)
    {
        if (zahtev?.PutnikIds is null)
            return BadRequest("Lista putnika nije prosledjena.");

        var putnikIds = zahtev.PutnikIds.Distinct().ToList();
        if (putnikIds.Count < 2 || putnikIds.Count > 5)
            return BadRequest("Izaberi najmanje dva, a najvise pet putnika.");

        if (putnikIds.Any(id => id <= 0))
            return BadRequest("ID-jevi putnika moraju biti pozitivni brojevi.");

        var postojeciPutnici = (await repository.PostojecePutnikePoIdAsync(putnikIds))
            .ToHashSet();
        var nepostojeci = putnikIds.Where(id => !postojeciPutnici.Contains(id)).ToList();

        if (nepostojeci.Count > 0)
            return BadRequest($"Putnici sa ID-jevima {string.Join(", ", nepostojeci)} nisu pronadjeni.");

        var preporuke = await repository.PreporuciPutovanjaZaGrupuAsync(putnikIds);
        return Ok(preporuke);
    }    


}