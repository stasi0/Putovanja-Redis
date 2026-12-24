namespace Neo4JProjekat.Models;


public class PonudaDetaljiDTO
{
    public int Id { get; set; }
    
    public string? Naziv { get; set; }
    
    public string? Opis { get; set; }
    
    public int Cena { get; set; }
    
    public DateTime? DatumObjavePonude { get; set; }
    
    public DateTime? DatumIstekaPonude { get; set; }
    
    public string? SlikaUrl { get; set; }

    public string? NazivDestinacije { get; set; }
    
    public string? DrzavaDestinacije { get; set; }

    public string? NazivAgencije { get; set; }
    
    public string? OpisAgencije { get; set; }
    
    public string? AdresaAgencije { get; set; }
    
    public string? EmailAgencije { get; set; }
    
    public string? TelefonAgencije { get; set; }
    
    public int? OcenaAgencije { get; set; }

}
