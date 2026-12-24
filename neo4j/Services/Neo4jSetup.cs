using Neo4JProjekat.Configurations;
using Neo4jClient;
using Neo4JProjekat.Services;

namespace Neo4JProjekat.Services;

public static class Neo4jSetup
{
    public static async Task AddNeo4jAsync(this IServiceCollection services)
    {
        var config = Neo4jConfiguration.Load();

        var client = new BoltGraphClient(new Uri(config.Uri!), config.Username, config.Password);
        if (!string.IsNullOrWhiteSpace(config.Database))
            client.DefaultDatabase = config.Database;

        await client.ConnectAsync();

        services.AddSingleton<IGraphClient>(client);
        services.AddSingleton<TravellRepository>();
    }
}
