using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Neo4JProjekat.Models;

public class Putnik
{
    public int id { get; set; }

    public string? ime { get; set; }

    public string? prezime { get; set; }

    public string? email { get; set; }

    public string? brojTelefona { get; set; }

    public string? korisnickoIme { get; set; }

    // [MaxLength(9)]
    public int brojPasosa { get; set; }
    
    public DateTime datumRodjenja {get;set;}
    
    //veze:
    [JsonIgnore]
    public List<PreferencijaPutnika>? Preferencije {get;set;}

    [JsonIgnore]
    public List<RezervacijaAktivnosti>? RezervacijaAktivnosti {get; set;}

    [JsonIgnore]
    public List<RezervacijaPutovanja>? RezervacijaPutovanja {get;set;}

}
