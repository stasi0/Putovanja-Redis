namespace Neo4JProjekat.Configurations;
public static class ApiConfiguration
{
    public static void AddApi(this IServiceCollection services)
    {
        services.AddControllers();
        services.AddSwaggerGen();
        services.AddCors(options =>
            options.AddDefaultPolicy(policy =>
                policy.AllowAnyOrigin()
                      .AllowAnyMethod()
                      .AllowAnyHeader()));
    }

    public static void MapApi(this WebApplication app)
    {
        app.UseCors();

        if (app.Environment.IsDevelopment())
        {
            app.UseSwagger();
            app.UseSwaggerUI(c =>
            {
                c.SwaggerEndpoint("/swagger/v1/swagger.json", "Neo4J API V1");
                c.RoutePrefix = string.Empty;
            });
        }

        app.MapControllers();
    }
}
