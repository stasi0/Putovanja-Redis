using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PreferencijePutnikaController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SvePreferencije")]
    public async Task<ActionResult<List<PreferencijaPutnika>>> SvePreferencije() =>
        Ok(await repository.SvePreferencijeAsync());


    [HttpGet("PronadjiPreferenciju/{id}")]
    public async Task<ActionResult<PreferencijaPutnika>> PronadjiPreferenciju(int id)
    {
        var pp = await repository.PronadjiPreferencijuAsync(id);
        var p = pp.FirstOrDefault();

        if (p == null)
            return BadRequest("Preferencija nije pronadjena.");

        return Ok(p);
    }


}