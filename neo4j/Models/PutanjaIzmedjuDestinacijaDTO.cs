namespace Neo4JProjekat.Models;

public class PutanjaIzmedjuDestinacijaDTO
{
    public List<DestinacijaPutanjeDTO> Destinacije { get; set; } = new();
    
    public List<VezaIzmedjuDestinacijaDTO> Veze { get; set; } = new();
    
    public int BrojKoraka { get; set; }
}

public class DestinacijaPutanjeDTO
{
    public int Id { get; set; }
    
    public string? Naziv { get; set; }
    
    public string? Drzava { get; set; }
}

public class VezaIzmedjuDestinacijaDTO
{
    public int? PutovanjeId { get; set; }
    
    public string? NazivPutovanja { get; set; }
    
    public int? RedosledOd { get; set; }
    
    public int? RedosledDo { get; set; }
}
