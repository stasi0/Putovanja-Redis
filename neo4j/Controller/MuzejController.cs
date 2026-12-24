using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MuzejController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SviMuzeji")]
    public async Task<ActionResult<List<Muzeji>>> SviMuzeji() =>
        Ok(await repository.SviMuzejiAsync());


    [HttpGet("PronadjiMuzej/{id}")]
    public async Task<ActionResult<Muzeji>> PronadjiMuzej(int id)
    {
        var muzej = await repository.PronadjiMuzejAsync(id);
        var m = muzej.FirstOrDefault();

        if (m == null)
            return BadRequest("Muzej nije pronadjen.");

        return Ok(m);
    }

    //filtriranje muzeja po ceni ulaznice
    [HttpGet("FiltriranjePoCeniUlaznice")]
    public async Task<IActionResult> FiltriranjePoCeniUlaznice()
    {
        var rezultat = await repository.FiltriranjePoCeniUlazniceAsync();
       
        return Ok(rezultat);
    }

    //filtriranje muzeja po tipu
    [HttpGet("FiltriranjePoTipu")]
    public async Task<IActionResult> FiltriranjePoTipu()
    {
        var rezultat = await repository.FiltriranjePoTipuAsync();

        return Ok(rezultat);
    }


}