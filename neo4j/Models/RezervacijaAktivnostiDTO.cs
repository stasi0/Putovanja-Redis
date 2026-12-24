namespace Neo4JProjekat.Models;

public class RezervacijaAktivnostiDTO
{
    public int IdRezervacije { get; set; }

    public DateTime DatumPosete { get; set; }

    public DateTime DatumKreiranja { get; set; }
    
    public string? Status { get; set; }

    public int BrojOsoba { get; set; }

    public int? UkupnaCena { get; set; }

    public string? TipAktivnosti { get; set; }

    public string? NazivAktivnosti { get; set; }
}