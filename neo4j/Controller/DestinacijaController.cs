using Microsoft.AspNetCore.Mvc;
using Neo4JProjekat.Models;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DestinacijaController(TravellRepository repository) : ControllerBase
{
    
    [HttpGet("SveDestinacije")]
    public async Task<ActionResult<List<Destinacije>>> SveDestinacije() =>
        Ok(await repository.SveDestinacijeAsync());


    [HttpGet("PronadjiDestinaciju/{id}")]
    public async Task<ActionResult<Destinacije>> PronadjiDestinaciju(int id)
    {
        var destinacije = await repository.PronadjiDestinacijuAsync(id);
        var destinacija = destinacije.FirstOrDefault();

        if (destinacija == null)
            return BadRequest("Destinacija nije pronadjena.");

        return Ok(destinacija);
    }

    //pronalazi najkracu grafovsku putanju izmedju dve destinacije
    [HttpGet("PutanjaIzmedjuDestinacija")]
    public async Task<IActionResult> PutanjaIzmedjuDestinacija(
        [FromQuery] int polaznaId,
        [FromQuery] int odredisnaId)
    {
        if (polaznaId <= 0 || odredisnaId <= 0)
            return BadRequest("ID-jevi destinacija moraju biti pozitivni brojevi.");

        if (polaznaId == odredisnaId)
            return BadRequest("Izaberi dve razlicite destinacije.");

        var putanja = (await repository.PronadjiPutanjuIzmedjuDestinacijaAsync(polaznaId, odredisnaId)).FirstOrDefault();

        if (putanja is null)
            return NotFound("Nije pronadjena putanja izmedju izabranih destinacija kroz postojece itinerere.");

        return Ok(putanja);
    }

    //pronalazenje manje poznatih mesta povezanih sa mestima koja korisnik vec voli
    [HttpGet("PreporuciManjePoznateDestinacije/{putnikId}")]
    public async Task<ActionResult<List<ManjePoznateDestinacijeDTO>>> PreporuciManjePoznateDestinacije(int putnikId)
    {
        if (!await repository.PostojiPutnikAsync(putnikId))
        return NotFound("Putnik ne postoji.");

        var preporuke = await repository.PreporuciManjePoznateDestinacijeAsync(putnikId);

        return Ok(preporuke);
    }

    //sve znamenitosti, restorani, muzeji, plaze, dogadjaji i ponude koje imaju veze sa destinacijom koju korisnik izabere
    [HttpGet("SviSadrzajiDestinacije")]
    public async Task<IActionResult> SviSadrzajiDestinacije(string nazivDestinacije)
    {
        var rezultat = await repository.PrikaziSveSadrzajeDestinacijeAsync(nazivDestinacije);

        return Ok(rezultat);
    }

    //pretraga destinacija prema preferencama tj kategorijama
    //npr kategorija gastronomija - prikaz destinacije sa restoranima koji pripadaju toj preferenciji
    [HttpGet("PretragaDestinacijaPoPreferenciji")]
    public async Task<IActionResult> PretragaDestinacijaPoPreferenciji(string kategorija)
    {
        var rezultat = await repository.PretraziDestinacijePoPreferencijiAsync(kategorija);

        return Ok(rezultat);
    }

    //predlog drugih destinacija koje imaju slican sadrzaj kao ona koju je korisnik vec odabrao
    [HttpGet("PredloziSlicneDestinacije")]
    public async Task<IActionResult> PredloziSlicneDestinacije(string nazivDestinacije)
    {
        var rezultat = await repository.PredloziSlicneDestinacijeAsync(nazivDestinacije);

        return Ok(rezultat);
    }

    //prikaz svih sadrzaja odredjenje kategorije u izabranoj destinaciji - npr svi restorani ili sve znamenitosti u parizu
    [HttpGet("SadrzajKategorije")]
    public async Task<IActionResult> SadrzajKategorije(string nazivDestinacije, string kategorija)
    {
        switch (kategorija.ToLower())
        {
            case "restoran":
                return Ok(await repository
                    .PrikaziSadrzajKategorijeAsync<Restoran>(
                        nazivDestinacije, "Restoran"));

            case "znamenitosti":
                return Ok(await repository
                    .PrikaziSadrzajKategorijeAsync<Znamenitosti>(
                        nazivDestinacije, "Znamenitosti"));

            case "muzeji":
                return Ok(await repository
                    .PrikaziSadrzajKategorijeAsync<Muzeji>(
                        nazivDestinacije, "Muzeji"));

            case "plaza":
                return Ok(await repository
                    .PrikaziSadrzajKategorijeAsync<Plaza>(
                        nazivDestinacije, "Plaza"));

            default:
                return BadRequest("Nepoznata kategorija turistickog sadrzaja.");
        }
    }

    //prikaz svih dogadjaja koji se organizuju na izabranoj destinaciji
    [HttpGet("DogadjajiNaDestinaciji")]
    public async Task<IActionResult> DogadjajiNaDestinaciji(string nazivDestinacije)
    {
        var rezultat = await repository.PrikaziDogadjajeNaDestinacijiAsync(nazivDestinacije);

        return Ok(rezultat);
    }
    

}