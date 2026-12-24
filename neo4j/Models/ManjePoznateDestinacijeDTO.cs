namespace Neo4JProjekat.Models;

public class ManjePoznateDestinacijeDTO
{
    public int Id { get; set; }

    public string? Naziv { get; set; }

    public string? Drzava { get; set; }

    public string? Opis { get; set; }

    public string? SlikaUrl { get; set; }

    public string? Posecenost { get; set; }

    public List<string> PoklopljenePreferencije { get; set; } = new();

    public int BrojPoklapanja { get; set; }

    public int UkupanBrojPreferencija { get; set; }

    public int BrojSadrzaja { get; set; }

    public double ProcenatPoklapanja { get; set; }

    public List<string> RelevantniSadrzaji { get; set; } = new();
}
