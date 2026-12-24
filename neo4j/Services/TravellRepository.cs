using Neo4JProjekat.Models;
using Neo4jClient;
using Neo4jClient.Cypher;

namespace Neo4JProjekat.Services;

public class TravellRepository(IGraphClient client)
{
    
    //DESTINACIJA
    public Task<IEnumerable<Destinacije>> SveDestinacijeAsync()
    {
        return client.Cypher
            .Match("(d:Destinacija)")
            .ReturnDistinct(d => d.As<Destinacije>())
            .ResultsAsync;
    }

    public Task<IEnumerable<Destinacije>> PronadjiDestinacijuAsync(int id)
    {
        return client.Cypher
            .Match("(d:Destinacija)")
            .Where("d.id = $id")
            .WithParam("id", id)
            .Return(d => d.As<Destinacije>())
            .ResultsAsync;
    }

    //najkraca putanja izmedju dve destinacije kroz mrezu veza izvedenih iz susednih stanica
    public Task<IEnumerable<PutanjaIzmedjuDestinacijaDTO>> PronadjiPutanjuIzmedjuDestinacijaAsync(int polaznaDestinacijaId, int odredisnaDestinacijaId)
    {
        return client.Cypher
            .Match("putanja = shortestPath((polazna:Destinacija)-[:POVEZANA_SA*..15]-(odredisna:Destinacija))")
            .Where("polazna.id = $polaznaId AND odredisna.id = $odredisnaId")
            .WithParam("polaznaId", polaznaDestinacijaId)
            .WithParam("odredisnaId", odredisnaDestinacijaId)
            .Return(() => new PutanjaIzmedjuDestinacijaDTO
            {
                Destinacije = Return.As<List<DestinacijaPutanjeDTO>>(
                    "[d IN nodes(putanja) | { Id: d.id, Naziv: d.naziv, Drzava: d.drzava } ]"),
                Veze = Return.As<List<VezaIzmedjuDestinacijaDTO>>(
                    "[r IN relationships(putanja) | { PutovanjeId: r.putovanjeId, NazivPutovanja: r.nazivPutovanja, RedosledOd: r.redosledOd, RedosledDo: r.redosledDo } ]"),
                BrojKoraka = Return.As<int>("length(putanja)")
            })
            .ResultsAsync;
    }

    public async Task<bool> PostojiPutnikAsync(int id)
    {
        var rezultat = await client.Cypher
            .Match("(p:Putnik)")
            .Where((Putnik p) => p.id == id)
            .Return(p => p.As<Putnik>())
            .ResultsAsync;

        return rezultat.Any();
    }

    //pronalazenje manje poznatih mesta povezanih s mestima koja putnik vec voli na osnovu kategorija
    //turistickih sadrzaja za koje je putnik iskazao interesovanje  
    public Task<IEnumerable<ManjePoznateDestinacijeDTO>> PreporuciManjePoznateDestinacijeAsync(int id)
    {
        return client.Cypher
            .Match("(putnik:Putnik)-[:IMA_PREFERENCIJU]->(prefPutnika:PreferencijaPutnika)")
            .Where("putnik.id = $id")
            .WithParam("id", id)
            .With("collect(DISTINCT prefPutnika) AS preferencijePutnika")
            .Match("(destinacija:Destinacija)-[:SADRZI]->(sadrzaj)-[:PRIPADA_PREFERENCIJI]->(pref:PreferencijaPutnika)")
            .Where("destinacija.posecenost = 'mala' AND pref IN preferencijePutnika")
            .With("destinacija, preferencijePutnika, collect(DISTINCT pref) AS poklopljenePreferencije, collect(DISTINCT sadrzaj) AS relevantniSadrzaji")
            .With("destinacija, preferencijePutnika, poklopljenePreferencije, relevantniSadrzaji, size(preferencijePutnika) AS ukupanBrojPreferencija, size(poklopljenePreferencije) AS brojPoklapanja, size(relevantniSadrzaji) AS brojSadrzaja")
            .With("destinacija, poklopljenePreferencije, relevantniSadrzaji, ukupanBrojPreferencija, brojPoklapanja, brojSadrzaja, round(100.0 * brojPoklapanja / ukupanBrojPreferencija, 1) AS procenatPoklapanja")
            .OrderByDescending("procenatPoklapanja")
            .ThenByDescending("brojSadrzaja")
            .Return(() => new ManjePoznateDestinacijeDTO
            {
                Id = Return.As<int>("destinacija.id"),
                Naziv = Return.As<string>("destinacija.naziv"),
                Drzava = Return.As<string>("destinacija.drzava"),
                Opis = Return.As<string>("destinacija.opis"),
                SlikaUrl = Return.As<string>("destinacija.slikaUrl"),
                Posecenost = Return.As<string>("destinacija.posecenost"),
                PoklopljenePreferencije = Return.As<List<string>>("[p IN poklopljenePreferencije | p.naziv]"),
                BrojPoklapanja = Return.As<int>("brojPoklapanja"),
                UkupanBrojPreferencija = Return.As<int>("ukupanBrojPreferencija"),
                BrojSadrzaja = Return.As<int>("brojSadrzaja"),
                ProcenatPoklapanja = Return.As<double>("procenatPoklapanja"),
                RelevantniSadrzaji = Return.As<List<string>>("[s IN relevantniSadrzaji | s.naziv]")
            })
            .ResultsAsync;
    }

    //sve znamenitosti, restorani, muzeji, plaze, dogadjaji i ponude koje imaju veze sa destinacijom koju korisnik izabere
    public Task<IEnumerable<TuristickiSadrzajDTO>> PrikaziSveSadrzajeDestinacijeAsync(string nazivDestinacije)
    {
        return client.Cypher
            .Match("(d:Destinacija)-[:SADRZI]->(s)")
            .Where("d.naziv = $nazivDestinacije")
            .WithParam("nazivDestinacije", nazivDestinacije)
            .Return(() => new TuristickiSadrzajDTO
            {
                Kategorija = Return.As<string>("labels(s)[0]"),
                Naziv = Return.As<string>("s.naziv")
            })
            .ResultsAsync;
    }

    //pretraga destinacija prema preferencama tj kategorijama
    //npr kategorija gastronomija - prikaz destinacije sa restoranima koji pripadaju toj preferenciji
    public Task<IEnumerable<Destinacije>> PretraziDestinacijePoPreferencijiAsync(string kategorija)
    {
        return client.Cypher
            .Match("(d:Destinacija)-[:SADRZI]->(s)-[:PRIPADA_PREFERENCIJI]->(p:PreferencijaPutnika)")
            .Where("p.kategorija = $kategorija")
            .WithParam("kategorija", kategorija)
            .Return<Destinacije>("DISTINCT d")
            .ResultsAsync;
    }

    //predlog drugih destinacija koje imaju slican sadrzaj kao ona koju je korisnik vec odabrao
    public Task<IEnumerable<SlicneDestinacijeDTO>> PredloziSlicneDestinacijeAsync(string nazivDestinacije)
    {
        return client.Cypher
            .Match("(izabrana:Destinacija)-[:SADRZI]->(sadrzaj1)-[:PRIPADA_PREFERENCIJI]->(pref1:PreferencijaPutnika)")
            .Where("izabrana.naziv = $nazivDestinacije")
            .WithParam("nazivDestinacije", nazivDestinacije)
            .With("izabrana, collect(DISTINCT pref1) AS preferencijeIzabrane")
            .Match("(druga:Destinacija)")
            .Where("druga <> izabrana")
            .Match("(druga)-[:SADRZI]->(sadrzaj2)-[:PRIPADA_PREFERENCIJI]->(pref2:PreferencijaPutnika)")
            .With("druga, preferencijeIzabrane, collect(DISTINCT pref2) AS preferencijeDruge")
            .With("druga, preferencijeIzabrane, preferencijeDruge, [p IN preferencijeIzabrane WHERE p IN preferencijeDruge] AS zajednickePreferencije")
            .With("druga, zajednickePreferencije, size(preferencijeIzabrane) + size(preferencijeDruge) - size(zajednickePreferencije) AS unija")
            .Where("size(zajednickePreferencije) > 0 AND unija > 0")
            .With("druga, zajednickePreferencije, size(zajednickePreferencije) AS brojPoklapanja, round(100.0 * size(zajednickePreferencije) / unija, 1) AS procenatSlicnosti")
            .OrderByDescending("procenatSlicnosti")
            .ThenByDescending("brojPoklapanja")
            .Return(() => new SlicneDestinacijeDTO
            {
                Id = Return.As<int>("druga.id"),
                Naziv = Return.As<string>("druga.naziv"),
                Drzava = Return.As<string>("druga.drzava"),
                Opis = Return.As<string>("druga.opis"),
                Posecenost = Return.As<string>("druga.posecenost"),
                ProsecnaCenaBoravka = Return.As<int>("druga.prosecnaCenaBoravka"),
                SlikaUrl = Return.As<string>("druga.slikaUrl"),
                ZajednickePreferencije = Return.As<List<string>>("[p IN zajednickePreferencije | p.naziv]"),
                BrojPoklapanja = Return.As<int>("brojPoklapanja"),
                ProcenatSlicnosti = Return.As<double>("procenatSlicnosti")
            })
            .ResultsAsync;
    }

    //prikaz svih sadrzaja odredjenje kategorije u izabranoj destinaciji - npr svi restorani ili sve znamenitosti u parizu
    public Task<IEnumerable<T>> PrikaziSadrzajKategorijeAsync<T>(string nazivDestinacije, string kategorija)
    {
        return client.Cypher
            .Match("(d:Destinacija)-[:SADRZI]->(s)")
            .Where("d.naziv = $nazivDestinacije AND $kategorija IN labels(s)")
            .WithParams(new
            {
                nazivDestinacije,
                kategorija
            })
            .Return<T>("s")
            .ResultsAsync;
    }

     //prikaz svih dogadjaja koji se organizuju na izabranoj destinaciji
    public Task<IEnumerable<Dogadjaj>> PrikaziDogadjajeNaDestinacijiAsync(string nazivDestinacije)
    {
        return client.Cypher
            .Match("(d:Destinacija)-[:SADRZI]->(dog:Dogadjaj)")
            .Where("d.naziv = $nazivDestinacije")
            .WithParam("nazivDestinacije", nazivDestinacije)
            .Return<Dogadjaj>("dog")
            .ResultsAsync;
    }


    //DOGADJAJ
    public Task<IEnumerable<Dogadjaj>> SviDogadjajiAsync()
    {
        return client.Cypher
            .Match("(d:Dogadjaj)")
            .ReturnDistinct(d => d.As<Dogadjaj>())
            .ResultsAsync;
    }

    public Task<IEnumerable<Dogadjaj>> PronadjiDogadjajAsync(int id)
    {
        return client.Cypher
            .Match("(d:Dogadjaj)")
            .Where("d.id = $id")
            .WithParam("id", id)
            .Return(d => d.As<Dogadjaj>())
            .ResultsAsync;
    }
        

    //MUZEJ
    public Task<IEnumerable<Muzeji>> SviMuzejiAsync()
    {
        return client.Cypher
            .Match("(m:Muzeji)")
            .ReturnDistinct(m => m.As<Muzeji>())
            .ResultsAsync;
    }

    public Task<IEnumerable<Muzeji>> PronadjiMuzejAsync(int id)
    {
        return client.Cypher
            .Match("(m:Muzeji)")
            .Where("m.id = $id")
            .WithParam("id", id)
            .Return(m => m.As<Muzeji>())
            .ResultsAsync;
    }

    //filtriranje muzeja po ceni ulaznice
    public Task<IEnumerable<Muzeji>> FiltriranjePoCeniUlazniceAsync()
    {
        return client.Cypher
            .Match("(m:Muzeji)")
            .Return<Muzeji>("m")
            .OrderBy("m.ulaznica")
            .ResultsAsync;
    }

    //filtriranje muzeja po tipu
    public Task<IEnumerable<Muzeji>> FiltriranjePoTipuAsync()
    {
        return client.Cypher
            .Match("(m:Muzeji)")
            .Return<Muzeji>("m")
            .OrderBy("m.tip")
            .ResultsAsync;
    }


    //PLAZA
    public Task<IEnumerable<Plaza>> SvePlazeAsync()
    {
        return client.Cypher
            .Match("(p:Plaza)")
            .ReturnDistinct(p => p.As<Plaza>())
            .ResultsAsync;
    }

    public Task<IEnumerable<Plaza>> PronadjiPlazuAsync(int id)
    {
        return client.Cypher
            .Match("(p:Plaza)")
            .Where("p.id = $id")
            .WithParam("id", id)
            .Return(p => p.As<Plaza>())
            .ResultsAsync;
    }

    //kombinovano filtriranje 
    public Task<IEnumerable<Plaza>> FiltrirajPlazeAsync(bool? javna, bool? imaSuncobrane, bool? imaUgostiteljskiObjekat, bool? imaLezaljke, bool? imaParking, bool? imaTuseve)
    {
        return client.Cypher
            .Match("(p:Plaza)")
            .Where(@"
                ($javna IS NULL OR p.javna = $javna)
                AND ($imaSuncobrane IS NULL OR p.imaSuncobrane = $imaSuncobrane)
                AND ($imaUgostiteljskiObjekat IS NULL OR p.imaUgostiteljskiObjekat = $imaUgostiteljskiObjekat)
                AND ($imaLezaljke IS NULL OR p.imaLezaljke = $imaLezaljke)
                AND ($imaParking IS NULL OR p.imaParking = $imaParking)
                AND ($imaTuseve IS NULL OR p.imaTuseve = $imaTuseve)
            ")
            .WithParam("javna", javna)
            .WithParam("imaSuncobrane", imaSuncobrane)
            .WithParam("imaUgostiteljskiObjekat", imaUgostiteljskiObjekat)
            .WithParam("imaLezaljke", imaLezaljke)
            .WithParam("imaParking", imaParking)
            .WithParam("imaTuseve", imaTuseve)
            .Return<Plaza>("p")
            .ResultsAsync;
    }


    //ZNAMENITOST
    public Task<IEnumerable<Znamenitosti>> SveZnamenitostiAsync()
    {
        return client.Cypher
            .Match("(z:Znamenitosti)")
            .ReturnDistinct(z => z.As<Znamenitosti>())
            .ResultsAsync;
    }

    public Task<IEnumerable<Znamenitosti>> PronadjiZnamenitostAsync(int id)
    {
        return client.Cypher
            .Match("(z:Znamenitosti)")
            .Where("z.id = $id")
            .WithParam("id", id)
            .Return(z => z.As<Znamenitosti>())
            .ResultsAsync;
    }


    //PONUDA
    public Task<IEnumerable<Ponuda>> SvePonudeAsync()
    {
        return client.Cypher
            .Match("(p:Ponuda)")
            .ReturnDistinct(p => p.As<Ponuda>())
            .ResultsAsync;
    }

    public Task<IEnumerable<Ponuda>> PronadjiPonuduAsync(int id)
    {
        return client.Cypher
            .Match("(p:Ponuda)")
            .Where("p.id = $id")
            .WithParam("id", id)
            .Return(p => p.As<Ponuda>())
            .ResultsAsync;
    }
    public Task<IEnumerable<PonudaDetaljiDTO>> SvePonudeSaDetaljimaAsync()
    {
        return client.Cypher
            .Match("(p:Ponuda)")
            .OptionalMatch("(d:Destinacija)-[:IMA_PONUDU]->(p)")
            .OptionalMatch("(ag:TuristickaAgencija)-[:PROMOVISE]->(p)")
            .With("DISTINCT p, d, ag")
            .Return(() => new PonudaDetaljiDTO
            {
                Id = Return.As<int>("p.id"),
                Naziv = Return.As<string>("p.naziv"),
                Opis = Return.As<string>("p.opis"),
                Cena = Return.As<int>("p.cena"),
                DatumObjavePonude = Return.As<DateTime?>("p.datumObjavePonude"),
                DatumIstekaPonude = Return.As<DateTime?>("p.datumIstekaPonude"),
                SlikaUrl = Return.As<string>("coalesce(p.slikaUrl, d.slikaUrl)"),
                NazivDestinacije = Return.As<string>("d.naziv"),
                DrzavaDestinacije = Return.As<string>("d.drzava"),
                NazivAgencije = Return.As<string>("ag.naziv"),
                OpisAgencije = Return.As<string>("ag.opis"),
                AdresaAgencije = Return.As<string>("ag.adresa"),
                EmailAgencije = Return.As<string>("ag.email"),
                TelefonAgencije = Return.As<string>("ag.telefon"),
                OcenaAgencije = Return.As<int?>("ag.ocena")
            })
            .ResultsAsync;
    }

    public Task<IEnumerable<PonudaDetaljiDTO>> PronadjiPonuduSaDetaljimaAsync(int id)
    {
        return client.Cypher
            .Match("(p:Ponuda)")
            .Where("p.id = $id")
            .WithParam("id", id)
            .OptionalMatch("(d:Destinacija)-[:IMA_PONUDU]->(p)")
            .OptionalMatch("(ag:TuristickaAgencija)-[:PROMOVISE]->(p)")
            .With("DISTINCT p, d, ag")
            .Return(() => new PonudaDetaljiDTO
            {
                Id = Return.As<int>("p.id"),
                Naziv = Return.As<string>("p.naziv"),
                Opis = Return.As<string>("p.opis"),
                Cena = Return.As<int>("p.cena"),
                DatumObjavePonude = Return.As<DateTime?>("p.datumObjavePonude"),
                DatumIstekaPonude = Return.As<DateTime?>("p.datumIstekaPonude"),
                SlikaUrl = Return.As<string>("coalesce(p.slikaUrl, d.slikaUrl)"),
                NazivDestinacije = Return.As<string>("d.naziv"),
                DrzavaDestinacije = Return.As<string>("d.drzava"),
                NazivAgencije = Return.As<string>("ag.naziv"),
                OpisAgencije = Return.As<string>("ag.opis"),
                AdresaAgencije = Return.As<string>("ag.adresa"),
                EmailAgencije = Return.As<string>("ag.email"),
                TelefonAgencije = Return.As<string>("ag.telefon"),
                OcenaAgencije = Return.As<int?>("ag.ocena")
            })
            .ResultsAsync;
    }
    

   //PREFERENCIJE PUTNIKA
    public Task<IEnumerable<PreferencijaPutnika>> SvePreferencijeAsync()
    {
        return client.Cypher
            .Match("(p:PreferencijaPutnika)")
            .ReturnDistinct(p => p.As<PreferencijaPutnika>())
            .ResultsAsync;
    }

    public Task<IEnumerable<PreferencijaPutnika>> PronadjiPreferencijuAsync(int id)
    {
        return client.Cypher
            .Match("(p:PreferencijaPutnika)")
            .Where("p.id = $id")
            .WithParam("id", id)
            .Return(p => p.As<PreferencijaPutnika>())
            .ResultsAsync;
    }
        

    //PUTNIK
    public Task<IEnumerable<Putnik>> SviPutniciAsync()
    {
        return client.Cypher
            .Match("(p:Putnik)")
            .ReturnDistinct(p => p.As<Putnik>())
            .ResultsAsync;
    }

    public Task<IEnumerable<Putnik>> PronadjiPutnikaAsync(int id)
    {
        return client.Cypher
            .Match("(p:Putnik)")
            .Where("p.id = $id")
            .WithParam("id", id)
            .Return(p => p.As<Putnik>())
            .ResultsAsync;
    }

    //povezivanje putnika koji posecuju istu destinaciju
    public Task<IEnumerable<PutniciSaIstimPreferencijamaDTO>> PronalazenjePutnikaSaIstimPreferencijamaAsync(int putnikId)
    {
        return client.Cypher
            .Match("(izabrani:Putnik)-[:IMA_PREFERENCIJU]->(prefIzabranog:PreferencijaPutnika)")
            .Where("izabrani.id = $putnikId")
            .WithParam("putnikId", putnikId)
            .With("izabrani, collect(DISTINCT prefIzabranog) AS preferencijeIzabranog")
            .Match("(drugi:Putnik)-[:IMA_PREFERENCIJU]->(prefDrugog:PreferencijaPutnika)")
            .Where("drugi.id <> izabrani.id")
            .With("drugi, preferencijeIzabranog, collect(DISTINCT prefDrugog) AS preferencijeDrugog")
            .With("drugi, preferencijeIzabranog, preferencijeDrugog, [p IN preferencijeIzabranog WHERE p IN preferencijeDrugog] AS zajednickePreferencije")
            .With("drugi, zajednickePreferencije, size(preferencijeIzabranog) + size(preferencijeDrugog) - size(zajednickePreferencije) AS unija")
            .Where("size(zajednickePreferencije) > 0 AND unija > 0")
            .With("drugi, zajednickePreferencije, size(zajednickePreferencije) AS brojZajednickih, round(100.0 * size(zajednickePreferencije) / unija, 1) AS procenatSlicnosti")
            .OrderByDescending("procenatSlicnosti")
            .Return(() => new PutniciSaIstimPreferencijamaDTO
            {
                PutnikId = Return.As<int>("drugi.id"),
                Ime = Return.As<string>("drugi.ime"),
                Prezime = Return.As<string>("drugi.prezime"),
                ZajednickePreferencije = Return.As<List<string>>("[p IN zajednickePreferencije | p.naziv]"),
                BrojZajednickih = Return.As<int>("brojZajednickih"),
                ProcenatSlicnosti = Return.As<double>("procenatSlicnosti")
            })
            .ResultsAsync;
    }

    
    //prikaz svih rezervacija aktivnosti konkretnog putnika
    public Task<IEnumerable<RezervacijaAktivnostiDTO>>PrikaziRezervacijeAktivnostiPutnikaAsync(int idPutnika)
    {
        return client.Cypher
            .Match("(p:Putnik)-[:REZERVISAO]->(r:RezervacijaAktivnosti)-[:ODNOSI_SE_NA]->(a)")
            .Where("p.id = $idPutnika")
            .WithParam("idPutnika", idPutnika)
            .Return(() => new RezervacijaAktivnostiDTO
            {
                IdRezervacije = Return.As<int>("r.id"),
                DatumPosete = Return.As<DateTime>("r.datumPosete"),
                DatumKreiranja = Return.As<DateTime>("r.datumKreiranja"),
                Status = Return.As<string>("r.status"),
                BrojOsoba = Return.As<int>("r.brojOsoba"),
                UkupnaCena = Return.As<int?>("r.ukupnaCena"),

                TipAktivnosti = Return.As<string>("labels(a)[0]"),
                NazivAktivnosti = Return.As<string>("a.naziv")
            })
            .ResultsAsync;
    }

    public Task<IEnumerable<PutnikZaRezervacijuDTO>> PutniciZaRezervacijuAsync()
    {
        return client.Cypher
            .Match("(p:Putnik)")
            .Return(() => new PutnikZaRezervacijuDTO
            {
                Id = Return.As<int>("p.id"),
                Ime = Return.As<string>("p.ime"),
                Prezime = Return.As<string>("p.prezime")
            })
            .ResultsAsync;
    }

        

    //PUTOVANJE
    public Task<IEnumerable<Putovanje>> SvaPutovanjaAsync()
    {
        return client.Cypher
            .Match("(p:Putovanje)")
            .ReturnDistinct(p => p.As<Putovanje>())
            .ResultsAsync;
    }

    public Task<IEnumerable<Putovanje>> PronadjiPutovanjeAsync(int id)
    {
        return client.Cypher
            .Match("(p:Putovanje)")
            .Where("p.id = $id")
            .WithParam("id", id)
            .Return(p => p.As<Putovanje>())
            .ResultsAsync;
    }

    // Vraca putovanja zajedno sa gradovima koje posecuju, redosledom obilaska, brojem nocenja, sadrzajima u svakom gradu i agencijom koja organizuje putovanje
    public Task<IEnumerable<PutovanjeSaRutomDTO>> SvaPutovanjaSaRutomAsync()
    {
        return client.Cypher
            .Match("(p:Putovanje)")
            .OptionalMatch("(a:TuristickaAgencija)-[:ORGANIZUJE]->(p)")
            .With("p, collect(DISTINCT a.naziv) AS agencije")
            .OptionalMatch("(p)-[r:POSECUJE]->(d:Destinacija)")
            .OptionalMatch("(d)-[:SADRZI]->(s)")
            .With("p, agencije, r, d, collect(DISTINCT CASE WHEN s IS NULL THEN null ELSE { Naziv: s.naziv, Kategorija: labels(s)[0] } END) AS sadrzaji")
            .OrderBy("r.redosled")
            .With("p, agencije, collect(CASE WHEN d IS NULL THEN null ELSE { PutovanjeId: p.id, DestinacijaId: d.id, Naziv: d.naziv, Drzava: d.drzava, Opis: d.opis, SlikaUrl: d.slikaUrl, Redosled: r.redosled, BrojNocenja: r.brojNocenja, Sadrzaji: [s IN sadrzaji WHERE s IS NOT NULL] } END) AS ruta")
            .OrderBy("p.datumPolaska")
            .ThenBy("p.naziv")
            .Return(() => new PutovanjeSaRutomDTO
            {
                Putovanje = Return.As<Putovanje>("p"),
                Agencije = Return.As<List<string>>("agencije"),
                Ruta = Return.As<List<StanicaPutovanjaDTO>>("[stanica IN ruta WHERE stanica IS NOT NULL]")
            })
            .ResultsAsync;
    }

    //proverava samo trazene identifikatore
    public Task<IEnumerable<int>> PostojecePutnikePoIdAsync(IReadOnlyCollection<int> putnikIds)
    {
        return client.Cypher
            .Match("(p:Putnik)")
            .Where("p.id IN $putnikIds")
            .WithParam("putnikIds", putnikIds.ToList())
            .Return(() => Return.As<int>("p.id"))
            .ResultsAsync;
    }

    //buduca i neotkazana putovanja za grupu odabranih putnika
    public async Task<IEnumerable<GrupnaPreporukaPutovanjaDTO>> PreporuciPutovanjaZaGrupuAsync(IReadOnlyCollection<int> putnikIds)
    {
        var redovi = (await client.Cypher
            .Match("(p:Putovanje)-[r:POSECUJE]->(d:Destinacija)")
            .Where("p.datumPolaska >= date() AND NOT toLower(coalesce(p.status, '')) CONTAINS 'otkaz'")
            .Match("(putnik:Putnik)")
            .Where("putnik.id IN $putnikIds")
            .WithParam("putnikIds", putnikIds.ToList())
            .OptionalMatch("(putnik)-[:IMA_PREFERENCIJU]->(pref:PreferencijaPutnika)")
            .With("p, r, d, putnik, collect(DISTINCT pref) AS preferencije")
            .OptionalMatch("(d)-[:SADRZI]->(s)-[:PRIPADA_PREFERENCIJI]->(sadrzajPref:PreferencijaPutnika)")
            .With("p, r, d, putnik, preferencije, collect(DISTINCT CASE WHEN s IS NULL THEN null ELSE { Id: s.id, Naziv: s.naziv, Kategorija: labels(s)[0], PreferencijaId: sadrzajPref.id, PreferencijaNaziv: sadrzajPref.naziv } END) AS sadrzaji")
            .With("p, r, d, putnik, preferencije, sadrzaji, [pref IN preferencije WHERE any(sadrzaj IN sadrzaji WHERE sadrzaj.PreferencijaId = pref.id)] AS pogodjenePreferencije")
            .OrderBy("p.datumPolaska")
            .ThenBy("r.redosled")
            .Return(() => new GrupnaPreporukaRedDTO
            {
                Putovanje = Return.As<Putovanje>("p"),
                PutnikId = Return.As<int>("putnik.id"),
                Ime = Return.As<string>("putnik.ime"),
                Prezime = Return.As<string>("putnik.prezime"),
                Preferencije = Return.As<List<PreferencijaZaPreporukuDTO>>("[pref IN preferencije | { Id: pref.id, Naziv: pref.naziv } ]"),
                PoklopljenePreferencije = Return.As<List<PreferencijaZaPreporukuDTO>>("[pref IN pogodjenePreferencije | { Id: pref.id, Naziv: pref.naziv } ]"),
                DestinacijaId = Return.As<int>("d.id"),
                NazivDestinacije = Return.As<string>("d.naziv"),
                DrzavaDestinacije = Return.As<string>("d.drzava"),
                Redosled = Return.As<int?>("r.redosled"),
                BrojNocenja = Return.As<int?>("r.brojNocenja"),
                Sadrzaji = Return.As<List<SadrzajZaGrupnuPreporukuDTO>>("[s IN sadrzaji WHERE s IS NOT NULL]")
            })
            .ResultsAsync).ToList();

        var preporuke = redovi
            .GroupBy(red => red.Putovanje.id)
            .Select(grupa =>
            {
                var prviRed = grupa.First();
                var putnici = grupa
                    .GroupBy(red => red.PutnikId)
                    .Select(grupaPutnika =>
                    {
                        var redoviPutnika = grupaPutnika.ToList();
                        var preferencije = redoviPutnika.First().Preferencije
                            .GroupBy(pref => pref.Id)
                            .Select(pref => pref.First())
                            .OrderBy(pref => pref.Naziv)
                            .ToList();
                        var pogodjene = redoviPutnika
                            .SelectMany(red => red.PoklopljenePreferencije)
                            .GroupBy(pref => pref.Id)
                            .Select(pref => pref.First())
                            .OrderBy(pref => pref.Naziv)
                            .ToList();
                        var procenat = preferencije.Count == 0
                            ? 0.0
                            : Math.Round(100.0 * pogodjene.Count / preferencije.Count, 1);

                        return new AnalizaPutnikaZaGrupnuPreporukuDTO
                        {
                            PutnikId = grupaPutnika.Key,
                            Ime = redoviPutnika.First().Ime,
                            Prezime = redoviPutnika.First().Prezime,
                            Preferencije = preferencije,
                            PoklopljenePreferencije = pogodjene,
                            BrojPoklapanja = pogodjene.Count,
                            UkupanBrojPreferencija = preferencije.Count,
                            ProcenatPoklapanja = procenat,
                            PogodjeneDestinacije = redoviPutnika
                                .Where(red => red.PoklopljenePreferencije.Count > 0)
                                .Select(red => red.NazivDestinacije ?? string.Empty)
                                .Where(naziv => !string.IsNullOrWhiteSpace(naziv))
                                .Distinct(StringComparer.OrdinalIgnoreCase)
                                .ToList()
                        };
                    })
                    .OrderBy(putnik => putnik.Ime)
                    .ThenBy(putnik => putnik.Prezime)
                    .ToList();

                var ruta = grupa
                    .GroupBy(red => red.DestinacijaId)
                    .Select(grupaStanice =>
                    {
                        var stanica = grupaStanice.First();
                        var sadrzaji = grupaStanice
                            .SelectMany(red => red.Sadrzaji)
                            .GroupBy(sadrzaj => new { sadrzaj.Id, sadrzaj.Kategorija, sadrzaj.PreferencijaId })
                            .Select(sadrzaj => sadrzaj.First())
                            .OrderBy(sadrzaj => sadrzaj.Naziv)
                            .ToList();

                        return new StanicaGrupnePreporukeDTO
                        {
                            DestinacijaId = stanica.DestinacijaId,
                            Naziv = stanica.NazivDestinacije,
                            Drzava = stanica.DrzavaDestinacije,
                            Redosled = stanica.Redosled,
                            BrojNocenja = stanica.BrojNocenja,
                            Sadrzaji = sadrzaji
                        };
                    })
                    .OrderBy(stanica => stanica.Redosled ?? int.MaxValue)
                    .ToList();

                var procenatGrupe = putnici.Count == 0
                    ? 0.0
                    : Math.Round(putnici.Average(putnik => putnik.ProcenatPoklapanja), 1);

                var preporuka = new GrupnaPreporukaPutovanjaDTO
                {
                    Putovanje = prviRed.Putovanje,
                    ProcenatGrupe = procenatGrupe,
                    NajmanjeIndividualnoPoklapanje = putnici.Count == 0 ? 0.0 : putnici.Min(putnik => putnik.ProcenatPoklapanja),
                    BrojPutnikaSaPoklapanjem = putnici.Count(putnik => putnik.BrojPoklapanja > 0),
                    AnalizaPutnika = putnici,
                    Ruta = ruta
                };

                PopuniGrafovskuStrukturu(preporuka);
                return preporuka;
            })
            .Where(preporuka => preporuka.ProcenatGrupe > 0)
            .OrderByDescending(preporuka => preporuka.NajmanjeIndividualnoPoklapanje)
            .ThenByDescending(preporuka => preporuka.ProcenatGrupe)
            .ThenByDescending(preporuka => preporuka.BrojPutnikaSaPoklapanjem)
            .ThenBy(preporuka => preporuka.Putovanje.cenaPoOsobi)
            .Take(10)
            .ToList();

        return preporuke;
    }

    //priprema za frontend vizuelizaciju
    private static void PopuniGrafovskuStrukturu(GrupnaPreporukaPutovanjaDTO preporuka)
    {
        var cvorovi = new Dictionary<string, GrafCvorDTO>(StringComparer.Ordinal);
        var veze = new Dictionary<string, GrafVezaDTO>(StringComparer.Ordinal);

        void DodajCvor(string id, string tip, string? naziv, string? podtip = null)
        {
            if (string.IsNullOrWhiteSpace(id) || cvorovi.ContainsKey(id))
                return;

            cvorovi[id] = new GrafCvorDTO
            {
                Id = id,
                Tip = tip,
                Naziv = string.IsNullOrWhiteSpace(naziv) ? tip : naziv,
                Podtip = podtip
            };
        }

        void DodajVezu(string izvorId, string ciljId, string tip)
        {
            if (!cvorovi.ContainsKey(izvorId) || !cvorovi.ContainsKey(ciljId))
                return;

            var kljuc = $"{izvorId}|{tip}|{ciljId}";
            if (veze.ContainsKey(kljuc))
                return;

            veze[kljuc] = new GrafVezaDTO
            {
                IzvorId = izvorId,
                CiljId = ciljId,
                Tip = tip
            };
        }

        var putovanje = preporuka.Putovanje;
        var putovanjeNodeId = $"putovanje:{putovanje.id}";
        DodajCvor(putovanjeNodeId, "Putovanje", putovanje.naziv);

        var idRelevantnihPreferencija = preporuka.AnalizaPutnika
            .SelectMany(putnik => putnik.Preferencije)
            .Select(preferencija => preferencija.Id)
            .ToHashSet();

        //putnici i njihove preferencije
        foreach (var putnik in preporuka.AnalizaPutnika)
        {
            var putnikNodeId = $"putnik:{putnik.PutnikId}";
            var imePutnika = string.Join(" ", new[] { putnik.Ime, putnik.Prezime }
                .Where(deo => !string.IsNullOrWhiteSpace(deo)));

            DodajCvor(putnikNodeId, "Putnik", imePutnika);

            foreach (var preferencija in putnik.Preferencije)
            {
                var preferencijaNodeId = $"preferencija:{preferencija.Id}";
                DodajCvor(preferencijaNodeId, "Preferencija", preferencija.Naziv);
                DodajVezu(putnikNodeId, preferencijaNodeId, "IMA_PREFERENCIJU");
            }
        }

        //putovanje posecuje destinacije, a one sadrze relevantne turisticke sadrzaje
        foreach (var stanica in preporuka.Ruta)
        {
            var destinacijaNodeId = $"destinacija:{stanica.DestinacijaId}";
            DodajCvor(destinacijaNodeId, "Destinacija", stanica.Naziv, stanica.Drzava);
            DodajVezu(putovanjeNodeId, destinacijaNodeId, "POSECUJE");

            foreach (var sadrzaj in stanica.Sadrzaji)
            {
                if (!sadrzaj.Id.HasValue || !sadrzaj.PreferencijaId.HasValue ||
                    !idRelevantnihPreferencija.Contains(sadrzaj.PreferencijaId.Value))
                {
                    continue;
                }

                var kategorija = string.IsNullOrWhiteSpace(sadrzaj.Kategorija)
                    ? "TuristickiSadrzaj"
                    : sadrzaj.Kategorija;
                var sadrzajNodeId = $"sadrzaj:{kategorija}:{sadrzaj.Id.Value}";
                var preferencijaNodeId = $"preferencija:{sadrzaj.PreferencijaId.Value}";

                DodajCvor(sadrzajNodeId, "Sadrzaj", sadrzaj.Naziv, kategorija);
                DodajCvor(preferencijaNodeId, "Preferencija", sadrzaj.PreferencijaNaziv);
                DodajVezu(destinacijaNodeId, sadrzajNodeId, "SADRZI");
                DodajVezu(sadrzajNodeId, preferencijaNodeId, "PRIPADA_PREFERENCIJI");
            }
        }

        preporuka.GrafCvorovi = cvorovi.Values.ToList();
        preporuka.GrafVeze = veze.Values.ToList();
    }
        

    //RESTORAN
    public Task<IEnumerable<Restoran>> SviRestoraniAsync()
    {
        return client.Cypher
            .Match("(r:Restoran)")
            .ReturnDistinct(r => r.As<Restoran>())
            .ResultsAsync;
    }

    public Task<IEnumerable<Restoran>> PronadjiRestoranAsync(int id)
    {
        return client.Cypher
            .Match("(r:Restoran)")
            .Where("r.id = $id")
            .WithParam("id", id)
            .Return(r => r.As<Restoran>())
            .ResultsAsync;
    }

    //filtriranje restorana po tipu kuhinje
    public Task<IEnumerable<Restoran>> FiltriranjePoTipuKuhinjeAsync()
    {
        return client.Cypher
            .Match("(r:Restoran)")
            .Return<Restoran>("r")
            .OrderBy("r.tipKuhinje")
            .ResultsAsync;
    }

    //filtriranje i sortiranje restorana po cenovnom rangu
    public Task<IEnumerable<Restoran>> FiltriranjePoCenovniRangAsync(bool rastuce)
    {
        var upit = client.Cypher
        .Match("(r:Restoran)")
        .Return<Restoran>("r");

        if (rastuce)
        {
            return upit
                .OrderBy(@"CASE r.cenovniRang
                    WHEN 'povoljno' THEN 1
                    WHEN 'srednji' THEN 2
                    WHEN 'skuplje' THEN 3
                    WHEN 'luksuz' THEN 4
                    ELSE 5
                END")
                .ResultsAsync;
        }
        else
        {
            return upit
                .OrderByDescending(@"CASE r.cenovniRang
                    WHEN 'povoljno' THEN 1
                    WHEN 'srednji' THEN 2
                    WHEN 'skuplje' THEN 3
                    WHEN 'luksuz' THEN 4
                    ELSE 5
                END")
                .ResultsAsync;
        }
    }
    
    //sortitanje restorana rastuce i opadajuce po oceni
    public Task<IEnumerable<Restoran>> FiltriranjePoOceniAsync(bool rastuce)
    {
        var upit = client.Cypher
        .Match("(r:Restoran)")
        .Return<Restoran>("r");

        if (rastuce)
        {
            return upit
                .OrderBy("r.ocena")
                .ResultsAsync;
        }
        else
        {
            return upit
                .OrderByDescending("r.ocena")
                .ResultsAsync;
        }
    }


    //REZERVACIJA AKTIVNOSTI
    public Task<IEnumerable<RezervacijaAktivnosti>> SveRezervacijeAktivnostiAsync()
    {
        return client.Cypher
            .Match("(r:RezervacijaAktivnosti)")
            .ReturnDistinct(r => r.As<RezervacijaAktivnosti>())
            .ResultsAsync;
    }

    public Task<IEnumerable<RezervacijaAktivnosti>> PronadjiRezervacijuAktivnostiAsync(int id)
    {
        return client.Cypher
            .Match("(pr:RezervacijaAktivnosti)")
            .Where("pr.id = $id")
            .WithParam("id", id)
            .Return(pr => pr.As<RezervacijaAktivnosti>())
            .ResultsAsync;
    }
    public Task<IEnumerable<RezervacijaAktivnosti>> KreirajPovezanuRezervacijuAktivnostiAsync(NovaRezervacijaAktivnostiDTO zahtev)
    {
        return client.Cypher
        .Match("(putnik:Putnik)")
        .Match("(aktivnost)")
        .Where(@"
            putnik.id = $idPutnika
            AND aktivnost.id = $idAktivnosti
            AND $tipAktivnosti IN labels(aktivnost)
            AND (
                $tipAktivnosti <> 'Dogadjaj'
                OR (
                    aktivnost.datumPocetka IS NOT NULL
                    AND aktivnost.datumZavrsetka IS NOT NULL
                    AND date(aktivnost.datumZavrsetka) >= date()
                    AND date($datumPosete) >= date(aktivnost.datumPocetka)
                    AND date($datumPosete) <= date(aktivnost.datumZavrsetka)
                )
            )
        ")
        .WithParams(new
        {
            idPutnika = zahtev.IdPutnika,
            idAktivnosti = zahtev.IdAktivnosti,
            tipAktivnosti = zahtev.TipAktivnosti,
            datumPosete = zahtev.DatumPosete.Date,
            brojOsoba = zahtev.BrojOsoba,
            status = "Evidentirana"
        })
        .OptionalMatch("(postojeca:RezervacijaAktivnosti)")
        .With("putnik, aktivnost, coalesce(max(postojeca.id), 0) + 1 AS noviId")
        .With(@"
            putnik,
            aktivnost,
            noviId,
            CASE
                WHEN $tipAktivnosti IN ['Znamenitosti', 'Dogadjaj']
                    THEN coalesce(aktivnost.ulaznica, 0) * $brojOsoba

                WHEN $tipAktivnosti = 'Muzeji'
                    THEN (
                        coalesce(aktivnost.ulaznica, 0) +
                        coalesce(aktivnost.dodatniTroskovi, 0)
                    ) * $brojOsoba

                ELSE null
            END AS ukupnaCena
        ")
        .Create("(r:RezervacijaAktivnosti)")
        .Set(@"r = {
            id: noviId,
            datumPosete: $datumPosete,
            datumKreiranja: date(),
            brojOsoba: $brojOsoba,
            status: $status,
            ukupnaCena: ukupnaCena
        }")
        .Create("(putnik)-[:REZERVISAO]->(r)")
        .Create("(r)-[:ODNOSI_SE_NA]->(aktivnost)")
        .Return(r => r.As<RezervacijaAktivnosti>())
        .ResultsAsync;
    }


   //REZERVACIJA PUTOVANJA
    public Task<IEnumerable<RezervacijaPutovanja>> SveRezervacijePutovanjaAsync()
    {
        return client.Cypher
            .Match("(r:RezervacijaPutovanja)")
            .ReturnDistinct(r => r.As<RezervacijaPutovanja>())
            .ResultsAsync;
    }

    public Task<IEnumerable<RezervacijaPutovanja>> PronadjiRezervacijuPutovanjaAsync(int id)
    {
        return client.Cypher
            .Match("(rp:RezervacijaPutovanja)")
            .Where("rp.id = $id")
            .WithParam("id", id)
            .Return(rp => rp.As<RezervacijaPutovanja>())
            .ResultsAsync;
    }

    public Task<IEnumerable<RezervacijaPutovanja>> KreirajPovezanuRezervacijuPutovanjaAsync(NovaRezervacijaPutovanjaDTO zahtev)
    {
        return client.Cypher
            .Match("(putnik:Putnik)")
            .Match("(putovanje:Putovanje)")
            .Where(@"
                putnik.id = $idPutnika
                AND putovanje.id = $idPutovanja
                AND NOT toLower(coalesce(putovanje.status, '')) CONTAINS 'otkaz'
            ")
            .WithParams(new
            {
                idPutnika = zahtev.IdPutnika,
                idPutovanja = zahtev.IdPutovanja,
                brojOsoba = zahtev.BrojOsoba,
                status = "Evidentirana"
            })
            .OptionalMatch("(postojeca:RezervacijaPutovanja)")
            .With("putnik, putovanje, coalesce(max(postojeca.id), 0) + 1 AS noviId")
            .Create("(r:RezervacijaPutovanja)")
            .Set(@"r = {
                id: noviId,
                datumKreiranjaRezervacije: date(),
                status: $status,
                brojOsoba: $brojOsoba,
                ukupnaCena: putovanje.cenaPoOsobi * $brojOsoba
            }")
            .Create("(putnik)-[:REZERVISAO]->(r)")
            .Create("(r)-[:JE_REZERVISANO]->(putovanje)")
            .Return(r => r.As<RezervacijaPutovanja>())
            .ResultsAsync;
    }


    //TURISTICKA AGENCIJA
    public Task<IEnumerable<TuristickaAgencija>> SveTuristickeAgencijeAsync()
    {
        return client.Cypher
            .Match("(ta:TuristickaAgencija)")
            .ReturnDistinct(ta => ta.As<TuristickaAgencija>())
            .ResultsAsync;
    }

    public Task<IEnumerable<TuristickaAgencija>> PronadjiTuristickuAgencijuAsync(int id)
    {
        return client.Cypher
            .Match("(t:TuristickaAgencija)")
            .Where("t.id = $id")
            .WithParam("id", id)
            .Return(t => t.As<TuristickaAgencija>())
            .ResultsAsync;
    }



    
}