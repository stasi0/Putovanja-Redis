using System.Text.Json.Serialization;

namespace Neo4JProjekat.Models;

public class Destinacije
{
    
    public int id { get; set; }

    public string? drzava { get; set; }

    public string? naziv { get; set; }

    public string? opis { get; set; }

    public string? posecenost { get; set; }

    public int prosecnaCenaBoravka { get; set; }

    public string? slikaUrl { get; set; }

    //veze:
    [JsonIgnore]
    public List<Ponuda>? Ponude {get;set;}

    [JsonIgnore]
    public List<Znamenitosti>? Znamenitosti {get;set;}

    [JsonIgnore]
    public List<Restoran>? Restorani {get;set;} 

    [JsonIgnore]
    public List<Muzeji>? Muzeji {get;set;}

    [JsonIgnore]
    public List<Plaza>? Plaze{get;set;}

    [JsonIgnore]
    public List<Dogadjaj>? Dogadjaji {get;set;}

}