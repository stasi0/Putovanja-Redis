namespace Neo4JProjekat.Models;

public class PutovanjeSaRutomDTO
{
    public Putovanje Putovanje { get; set; } = new();

    public List<StanicaPutovanjaDTO> Ruta { get; set; } = new();

    public List<string> Agencije { get; set; } = new();
}

public class StanicaPutovanjaDTO
{
    public int PutovanjeId { get; set; }

    public int DestinacijaId { get; set; }

    public string? Naziv { get; set; }

    public string? Drzava { get; set; }

    public string? Opis { get; set; }

    public string? SlikaUrl { get; set; }

    //osobine veze POSECUJE
    public int? Redosled { get; set; }

    public int? BrojNocenja { get; set; }

    public List<SadrzajPutovanjaDTO> Sadrzaji { get; set; } = new();
}

public class SadrzajPutovanjaDTO
{
    public string? Naziv { get; set; }

    public string? Kategorija { get; set; }
}

public class AgencijaPutovanjaDTO
{
    public int PutovanjeId { get; set; }

    public string? Naziv { get; set; }
}
