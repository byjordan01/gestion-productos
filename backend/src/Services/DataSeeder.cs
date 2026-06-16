using Microsoft.EntityFrameworkCore;
using ProductosAPI.Data;
using ProductosAPI.Models;

namespace ProductosAPI.Services;

/// <summary>
/// Ejecuta el seed de datos DESPUÉS de las migraciones.
/// Así el hash de BCrypt se genera en tiempo de ejecución, no en la migración.
/// </summary>
public static class DataSeeder
{
    public static async Task SeedAsync(AppDbContext db, ILogger logger)
    {
        try
        {
            // ── Usuario Admin ─────────────────────────────────────────────────
            if (!await db.Usuarios.AnyAsync())
            {
                logger.LogInformation("Insertando usuario administrador inicial...");
                db.Usuarios.Add(new Usuario
                {
                    Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    NombreCompleto = "Administrador",
                    Email = "admin@productos.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@2026"),
                    Rol = "Admin",
                    Activo = true,
                    FechaCreacion = new DateTime(2026, 6, 13, 0, 0, 0, DateTimeKind.Utc)
                });
                await db.SaveChangesAsync();
                logger.LogInformation("Usuario admin creado: admin@productos.com / Admin@2026");
            }

            // ── Productos de ejemplo ──────────────────────────────────────────
            if (!await db.Productos.AnyAsync())
            {
                logger.LogInformation("Insertando productos de ejemplo...");
                db.Productos.AddRange(
                    new Producto
                    {
                        Id = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
                        Nombre = "Laptop Pro 15",
                        Descripcion = "Laptop de alto rendimiento con procesador Intel Core i7",
                        Precio = 1299.99m,
                        Estado = true,
                        UsuarioCreacion = "admin@productos.com",
                        FechaCreacion = new DateTime(2026, 6, 13, 0, 0, 0, DateTimeKind.Utc)
                    },
                    new Producto
                    {
                        Id = Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
                        Nombre = "Mouse Inalámbrico",
                        Descripcion = "Mouse ergonómico con conectividad Bluetooth",
                        Precio = 45.99m,
                        Estado = true,
                        UsuarioCreacion = "admin@productos.com",
                        FechaCreacion = new DateTime(2026, 6, 13, 0, 0, 0, DateTimeKind.Utc)
                    },
                    new Producto
                    {
                        Id = Guid.Parse("cccccccc-cccc-cccc-cccc-cccccccccccc"),
                        Nombre = "Teclado Mecánico",
                        Descripcion = "Teclado mecánico RGB con switches Cherry MX",
                        Precio = 129.99m,
                        Estado = true,
                        UsuarioCreacion = "admin@productos.com",
                        FechaCreacion = new DateTime(2026, 6, 13, 0, 0, 0, DateTimeKind.Utc)
                    },
                    new Producto
                    {
                        Id = Guid.Parse("dddddddd-dddd-dddd-dddd-dddddddddddd"),
                        Nombre = "Monitor 4K 27\"",
                        Descripcion = "Monitor UHD con panel IPS y 144Hz",
                        Precio = 549.99m,
                        Estado = false,
                        UsuarioCreacion = "admin@productos.com",
                        FechaCreacion = new DateTime(2026, 6, 14, 0, 0, 0, DateTimeKind.Utc)
                    },
                    new Producto
                    {
                        Id = Guid.Parse("eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee"),
                        Nombre = "Auriculares Noise Cancelling",
                        Descripcion = "Auriculares con cancelación de ruido activa y 30h de batería",
                        Precio = 249.99m,
                        Estado = true,
                        UsuarioCreacion = "admin@productos.com",
                        FechaCreacion = new DateTime(2026, 6, 14, 0, 0, 0, DateTimeKind.Utc)
                    }
                );
                await db.SaveChangesAsync();
                logger.LogInformation("5 productos de ejemplo creados.");
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error durante el seed de datos: {Message}", ex.Message);
        }
    }
}
