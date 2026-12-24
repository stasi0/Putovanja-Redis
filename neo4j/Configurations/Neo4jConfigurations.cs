using DotNetEnv;

namespace Neo4JProjekat.Configurations;

public class Neo4jConfiguration
{
    public string? Uri { get; init; }
    public string? Username { get; init; }
    public string? Password { get; init; }
    public string? Database { get; init; }

    public static Neo4jConfiguration Load()
    {
        Env.Load();

        //da li u lokalu ili cloud 
        var target = Environment.GetEnvironmentVariable("NEO4J_TARGET");

        var config = new Neo4jConfiguration
        {
            Uri = Environment.GetEnvironmentVariable($"NEO4J_URI_{target}"),
            Username = Environment.GetEnvironmentVariable($"NEO4J_USERNAME_{target}"),
            Password = Environment.GetEnvironmentVariable($"NEO4J_PASSWORD_{target}"),
            Database = Environment.GetEnvironmentVariable($"NEO4J_DATABASE_{target}")
        };
        config.Validate();

        return config;
    }

    private void Validate()
    {
        if (string.IsNullOrWhiteSpace(Uri))
            throw new InvalidOperationException("Neo4j URI is required");

        if (string.IsNullOrWhiteSpace(Username))
            throw new InvalidOperationException("Neo4j Username is required");

        if (string.IsNullOrWhiteSpace(Password))
            throw new InvalidOperationException("Neo4j Password is required");
    }
}
