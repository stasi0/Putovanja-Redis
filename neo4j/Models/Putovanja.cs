using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Neo4JProjekat.Models;

public class Putovanje
{
    public int id { get; set; }

    public string? naziv { get; set; }

    public string? lokacija { get; set; }

    public string? opis { get; set; }

    public string? status { get; set; }

    public DateTime datumPolaska { get; set; }

    public DateTime datumPovratka { get; set; }

    public int cenaPoOsobi {get;set;}

    public string? tipPrevoza {get;set;}

    //veze:
    [JsonIgnore]
    public List<Destinacije>? Destinacije {get;set;}

    [JsonIgnore]
    public List<Putnik>? Putnici {get; set;}

    [JsonIgnore]
    public List<Znamenitosti>? Znamenitosti {get;set;}

    [JsonIgnore]
    public List<Dogadjaj>? Dogadjaji {get;set;}

    [JsonIgnore]
    public List<Plaza>? Plaze {get;set;}

    [JsonIgnore]
    public List<Muzeji>? Muzeji {get;set;}
}
