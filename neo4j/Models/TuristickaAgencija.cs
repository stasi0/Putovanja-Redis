using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Neo4JProjekat.Models;

public class TuristickaAgencija
{
    public int id { get; set; }

    public string? naziv { get; set; }

    public string? adresa { get; set; }

    public string? email { get; set; }

    public string? telefon { get; set; }

    public string? opis {get;set;}

    public int ocena {get;set;}

    //veze:
    [JsonIgnore]
    public List<Putovanje>? Putovanje {get;set;}

    [JsonIgnore]
    public List<Ponuda>? Ponuda {get; set;}

}
