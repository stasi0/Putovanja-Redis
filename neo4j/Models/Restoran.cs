namespace Neo4JProjekat.Models;
using System.Text.Json.Serialization;

public class Restoran
{
    
    public int id { get; set; }

    public string? naziv { get; set; }

    public string? lokacija { get; set; }

    public string? radnoVreme { get; set; }

    public int ocena { get; set; }

    public string? tipKuhinje { get; set; }

    public string? cenovniRang { get; set; }

    public string? slikaUrl { get; set; }
    
    //veze:
    [JsonIgnore]
    public List<PreferencijaPutnika>? PreferencijePutnika {get;set;}

}