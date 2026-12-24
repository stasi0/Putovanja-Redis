using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RestoranController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SviRestorani")]
    public async Task<ActionResult<List<Restoran>>> SviRestorani() =>
        Ok(await repository.SviRestoraniAsync());


    [HttpGet("PronadjiRestoran/{id}")]
    public async Task<ActionResult<Restoran>> PronadjiRestoran(int id)
    {
        var r = await repository.PronadjiRestoranAsync(id);
        var p = r.FirstOrDefault();

        if (p == null)
            return BadRequest("Restoran nije pronadjen.");

        return Ok(p);
    }

    //sortitanje restorana rastuce i opadajuce po oceni
    [HttpGet("SortitajRestoranPoOceni")]
    public async Task<IActionResult> SortitajRestoranPoOceni(bool rastuce = true)
    {
        var rezultat = await repository.FiltriranjePoOceniAsync(rastuce);
        
        return Ok(rezultat);
    }

    //filtriranje restorana po tipu kuhinje
    [HttpGet("SortitajRestoranPoTipuKuhinje")]
    public async Task<IActionResult> SortitajRestoranPoTipuKuhinje()
    {
        var rezultat = await repository.FiltriranjePoTipuKuhinjeAsync();
        
        return Ok(rezultat);
    }

    //filtriranje i sortiranje restorana po cenovnom rangu
    [HttpGet("SortitajRestoranPoCenovniRang")]
    public async Task<IActionResult> SortitajRestoranPoCenovniRang(bool rastuce = true)
    {
        var rezultat = await repository.FiltriranjePoCenovniRangAsync(rastuce);

        return Ok(rezultat);
    }
    
   

}