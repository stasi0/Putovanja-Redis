using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TuristickaAgencijaController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SveTuristickeAgencije")]
    public async Task<ActionResult<List<TuristickaAgencija>>> SveTuristickeAgencije() =>
        Ok(await repository.SveTuristickeAgencijeAsync());


    [HttpGet("PronadjiTuristickuAgenciju/{id}")]
    public async Task<ActionResult<TuristickaAgencija>> PronadjiTuristickuAgenciju(int id)
    {
        var r = await repository.PronadjiTuristickuAgencijuAsync(id);
        var p = r.FirstOrDefault();

        if (p == null)
            return BadRequest("Turisticka agencija nije pronadjena.");

        return Ok(p);
    }


}