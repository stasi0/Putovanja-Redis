using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Neo4JProjekat.Models;

public class Ponuda
{
    public int id { get; set; }

    public string? naziv { get; set; }

    public string? opis {get;set;}

    public int cena {get;set;}

    public DateTime datumObjavePonude { get; set; }

    public DateTime datumIstekaPonude { get; set; }

    public string? slikaUrl { get; set; }
    
    //veze:
    [JsonIgnore]
    public List<Putovanje>? Putovanje {get;set;}

}
