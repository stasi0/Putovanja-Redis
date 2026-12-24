using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PonudaController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SvePonude")]
    public async Task<IActionResult> SvePonude()
    {
        var ponude = await repository.SvePonudeSaDetaljimaAsync();
        return Ok(ponude);
    }


    [HttpGet("PronadjiPonudu/{id}")]
    public async Task<ActionResult<Ponuda>> PronadjiPonudu(int id)
    {
        var ponuda = await repository.PronadjiPonuduSaDetaljimaAsync(id);
        var p = ponuda.FirstOrDefault();

        if (p == null)
            return BadRequest("Ponuda nije pronadjena.");

        return Ok(p);
    }



}