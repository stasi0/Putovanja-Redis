using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DogadjajController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SviDogadjaji")]
    public async Task<ActionResult<List<Dogadjaj>>> SviDogadjaji() =>
        Ok(await repository.SviDogadjajiAsync());


    [HttpGet("PronadjiDogadjaj/{id}")]
    public async Task<ActionResult<Dogadjaj>> PronadjiDogadjaj(int id)
    {
        var dogadjaj = await repository.PronadjiDogadjajAsync(id);
        var d = dogadjaj.FirstOrDefault();

        if (d == null)
            return BadRequest("Dogadjaj nije pronadjen.");

        return Ok(d);
    }



}