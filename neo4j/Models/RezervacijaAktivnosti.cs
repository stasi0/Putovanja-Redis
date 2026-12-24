using System.Text.Json.Serialization;

namespace Neo4JProjekat.Models;

public class RezervacijaAktivnosti
{
    
    public int id { get; set; }

    public DateTime datumPosete {get;set;}

    public DateTime datumKreiranja {get;set;}

    public int brojOsoba { get; set; }

    public string? status {get;set;}

    public int? ukupnaCena { get; set; }

    //veze:
    [JsonIgnore]
    public List<Znamenitosti>? Znamenitosti {get;set;}

    [JsonIgnore]
    public List<Plaza>? Plaze {get;set;}

    [JsonIgnore]
    public List<Restoran>? Restorani {get;set;}

    [JsonIgnore]
    public List<Dogadjaj>? Dogadjaji {get;set;}
}