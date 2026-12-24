using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ZnamenitostController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SveZnamenitosti")]
    public async Task<ActionResult<List<Znamenitosti>>> SveZnamenitosti() =>
        Ok(await repository.SveZnamenitostiAsync());


    [HttpGet("PronadjiZnamenitost/{id}")]
    public async Task<ActionResult<Znamenitosti>> PronadjiZnamenitost(int id)
    {
        var znamenitost = await repository.PronadjiZnamenitostAsync(id);
        var z = znamenitost.FirstOrDefault();

        if (z == null)
            return BadRequest("Znamenitost nije pronadjena.");

        return Ok(z);
    }


}