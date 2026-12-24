namespace Neo4JProjekat.Models;

public class GrupnaPreporukaZahtevDTO
{
    public List<int> PutnikIds { get; set; } = new();
}

public class GrupnaPreporukaPutovanjaDTO
{
    public Putovanje Putovanje { get; set; } = new();
    
    public double ProcenatGrupe { get; set; }
    
    public double NajmanjeIndividualnoPoklapanje { get; set; }
    
    public int BrojPutnikaSaPoklapanjem { get; set; }
    
    public List<AnalizaPutnikaZaGrupnuPreporukuDTO> AnalizaPutnika { get; set; } = new();
    
    public List<StanicaGrupnePreporukeDTO> Ruta { get; set; } = new();
    
    public List<GrafCvorDTO> GrafCvorovi { get; set; } = new();
    
    public List<GrafVezaDTO> GrafVeze { get; set; } = new();
}

public class GrupnaPreporukaRedDTO
{
    public Putovanje Putovanje { get; set; } = new();
    
    public int PutnikId { get; set; }
    
    public string? Ime { get; set; }
    
    public string? Prezime { get; set; }
    
    public List<PreferencijaZaPreporukuDTO> Preferencije { get; set; } = new();
    
    public List<PreferencijaZaPreporukuDTO> PoklopljenePreferencije { get; set; } = new();
    
    public int DestinacijaId { get; set; }
    
    public string? NazivDestinacije { get; set; }
    
    public string? DrzavaDestinacije { get; set; }
    
    public int? Redosled { get; set; }
    
    public int? BrojNocenja { get; set; }
    
    public List<SadrzajZaGrupnuPreporukuDTO> Sadrzaji { get; set; } = new();
}

public class PreferencijaZaPreporukuDTO
{
    public int Id { get; set; }

    public string? Naziv { get; set; }
}

public class SadrzajZaGrupnuPreporukuDTO
{
    public int? Id { get; set; }

    public string? Naziv { get; set; }

    public string? Kategorija { get; set; }

    public int? PreferencijaId { get; set; }

    public string? PreferencijaNaziv { get; set; }
}

public class AnalizaPutnikaZaGrupnuPreporukuDTO
{
    public int PutnikId { get; set; }

    public string? Ime { get; set; }

    public string? Prezime { get; set; }

    public List<PreferencijaZaPreporukuDTO> Preferencije { get; set; } = new();

    public List<PreferencijaZaPreporukuDTO> PoklopljenePreferencije { get; set; } = new();

    public int BrojPoklapanja { get; set; }

    public int UkupanBrojPreferencija { get; set; }

    public double ProcenatPoklapanja { get; set; }

    public List<string> PogodjeneDestinacije { get; set; } = new();
}

public class StanicaGrupnePreporukeDTO
{
    public int DestinacijaId { get; set; }

    public string? Naziv { get; set; }

    public string? Drzava { get; set; }

    public int? Redosled { get; set; }

    public int? BrojNocenja { get; set; }

    public List<SadrzajZaGrupnuPreporukuDTO> Sadrzaji { get; set; } = new();
}


public class GrafCvorDTO
{
    public string Id { get; set; } = string.Empty;

    public string Tip { get; set; } = string.Empty;

    public string Naziv { get; set; } = string.Empty;

    public string? Podtip { get; set; }
}

public class GrafVezaDTO
{
    public string IzvorId { get; set; } = string.Empty;

    public string CiljId { get; set; } = string.Empty;

    public string Tip { get; set; } = string.Empty;
}
