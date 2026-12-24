using System.Text.Json.Serialization;

namespace Neo4JProjekat.Models;

public class Muzeji
{
    
    public int id { get; set; }

    public string? naziv { get; set; }

    public string? lokacija { get; set; }

    public string? opis { get; set; }

    public int ulaznica {get;set;}

    public string? radnoVreme {get;set;}

    public int dodatniTroskovi {get;set;}

    public string? tip{get;set;}

    public string? slikaUrl { get; set; }

    //veze:
    [JsonIgnore]
    public List<PreferencijaPutnika>? PreferencijePutnika {get;set;}

}