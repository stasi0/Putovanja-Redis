using System.Text.Json.Serialization;

namespace Neo4JProjekat.Models;

public class Plaza
{
    
    public int id { get; set; }

    public string? naziv { get; set; }

    public string? lokacija { get; set; }

    public string? opis { get; set; }

    public bool javna { get; set; }

    public bool privatna {get;set;}

    public string? tip { get; set; }

    public bool imaUgostiteljskiObjekat { get; set; }

    public bool imaLezaljke {get;set;}

    public bool imaTuseve {get;set;}

    public bool imaParking {get;set;}

    public bool imaSuncobrane{get;set;}

    public string? slikaUrl { get; set; }
    
    //veze:
    [JsonIgnore]
    public List<PreferencijaPutnika>? PreferencijePutnika {get;set;}

}