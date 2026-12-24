using System.Text.Json.Serialization;

namespace Neo4JProjekat.Models;

public class RezervacijaPutovanja
{
    
    public int id { get; set; }

    public DateTime datumKreiranjaRezervacije {get;set;}

    public DateTime? datumIstekaRezervacije { get; set; }

    public string? status { get; set; }

    public int brojOsoba { get; set; }

    public int ukupnaCena { get; set; }

    //veze:
    [JsonIgnore]
    public List<Putovanje>? Putovanje {get;set;}

}
