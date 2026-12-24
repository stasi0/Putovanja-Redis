using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PlazaController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SvePlaze")]
    public async Task<ActionResult<List<Plaza>>> SvePlaze() =>
        Ok(await repository.SvePlazeAsync());


    [HttpGet("PronadjiPlazu/{id}")]
    public async Task<ActionResult<Plaza>> PronadjiPlazu(int id)
    {
        var plaza = await repository.PronadjiPlazuAsync(id);
        var p = plaza.FirstOrDefault();

        if (p == null)
            return BadRequest("Plaza nije pronadjena.");

        return Ok(p);
    }

    //kombinovano filtriranje
    [HttpGet("FiltrirajPlaze")]
    public async Task<IActionResult> FiltrirajPlaze(
        bool? javna = null,
        bool? imaSuncobrane = null,
        bool? imaUgostiteljskiObjekat = null,
        bool? imaLezaljke = null,
        bool? imaParking = null,
        bool? imaTuseve = null)
    {
        var rezultat = await repository.FiltrirajPlazeAsync(
            javna,
            imaSuncobrane,
            imaUgostiteljskiObjekat,
            imaLezaljke,
            imaParking,
            imaTuseve
        );

        return Ok(rezultat);
    }
   

}