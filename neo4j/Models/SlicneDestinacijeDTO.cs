namespace Neo4JProjekat.Models;

public class SlicneDestinacijeDTO
{
    public int Id { get; set; }
    
    public string? Naziv { get; set; }
    
    public string? Drzava { get; set; }
    
    public string? Opis { get; set; }
    
    public string? Posecenost { get; set; }
    
    public int ProsecnaCenaBoravka { get; set; }
    
    public string? SlikaUrl { get; set; }
    
    public List<string> ZajednickePreferencije { get; set; } = new();
    
    public int BrojPoklapanja { get; set; }
    
    public double ProcenatSlicnosti { get; set; }
}
