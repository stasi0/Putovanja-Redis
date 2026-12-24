namespace Neo4JProjekat.Models;

public class NovaRezervacijaAktivnostiDTO
{
    public int IdPutnika { get; set; }

    public string? TipAktivnosti { get; set; }

    public int IdAktivnosti { get; set; }

    public DateTime DatumPosete { get; set; }

    public int BrojOsoba { get; set; }
}
