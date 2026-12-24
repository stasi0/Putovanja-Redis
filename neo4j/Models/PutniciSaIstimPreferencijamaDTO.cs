namespace Neo4JProjekat.Models;

public class PutniciSaIstimPreferencijamaDTO
{
    public int PutnikId { get; set; }

    public string Ime { get; set; } = string.Empty;
    
    public string Prezime { get; set; } = string.Empty;
   
    public List<string> ZajednickePreferencije { get; set; } = new();
    
    public int BrojZajednickih { get; set; }
    
    public double ProcenatSlicnosti { get; set; }
}
