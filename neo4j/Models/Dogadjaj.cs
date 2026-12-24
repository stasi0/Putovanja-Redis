using System.Text.Json.Serialization;

namespace Neo4JProjekat.Models;

public class Dogadjaj
{
    
    public int id { get; set; }

    public string? naziv { get; set; }

    public string? lokacija { get; set; }

    public string? opis { get; set; }

    public int ulaznica { get; set; }

    public DateOnly datumPocetka {get;set;}

    public DateOnly datumZavrsetka {get;set;}

    public TimeOnly vremePocetka {get;set;}

    public TimeOnly vremeZavrsetka {get;set;}

    public string? slikaUrl { get; set; }

    //veze:
    [JsonIgnore]
    public List<PreferencijaPutnika>? PreferencijePutnika {get;set;}

}