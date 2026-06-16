using Microsoft.EntityFrameworkCore;
using ProductosAPI.Data;
using ProductosAPI.DTOs;
using ProductosAPI.Models;

namespace ProductosAPI.Services;

public interface IProductoService
{
    Task<PagedResponseDto<ProductoResponseDto>> ObtenerProductosAsync(ProductoFiltroDto filtro);
    Task<ProductoResponseDto?> ObtenerPorIdAsync(Guid id);
    Task<ProductoResponseDto> CrearAsync(ProductoCreateDto dto, string usuarioEmail);
    Task<ProductoResponseDto?> ActualizarAsync(Guid id, ProductoUpdateDto dto, string usuarioEmail);
    Task<bool> EliminarAsync(Guid id);
    Task<List<ProductoResponseDto>> ObtenerTodosParaReporteAsync(ProductoFiltroDto filtro);
}

public class ProductoService : IProductoService
{
    private readonly AppDbContext _context;

    public ProductoService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<PagedResponseDto<ProductoResponseDto>> ObtenerProductosAsync(ProductoFiltroDto filtro)
    {
        var query = _context.Productos.AsQueryable();

        // Filtros
        if (!string.IsNullOrWhiteSpace(filtro.Busqueda))
        {
            var busqueda = filtro.Busqueda.ToLower();
            query = query.Where(p =>
                p.Nombre.ToLower().Contains(busqueda) ||
                (p.Descripcion != null && p.Descripcion.ToLower().Contains(busqueda)));
        }

        if (filtro.Estado.HasValue)
            query = query.Where(p => p.Estado == filtro.Estado.Value);

        if (filtro.PrecioMin.HasValue)
            query = query.Where(p => p.Precio >= filtro.PrecioMin.Value);

        if (filtro.PrecioMax.HasValue)
            query = query.Where(p => p.Precio <= filtro.PrecioMax.Value);

        // Ordenamiento
        query = filtro.OrdenarPor switch
        {
            "Nombre" => filtro.Descendente ? query.OrderByDescending(p => p.Nombre) : query.OrderBy(p => p.Nombre),
            "Precio" => filtro.Descendente ? query.OrderByDescending(p => p.Precio) : query.OrderBy(p => p.Precio),
            "Estado" => filtro.Descendente ? query.OrderByDescending(p => p.Estado) : query.OrderBy(p => p.Estado),
            _ => filtro.Descendente ? query.OrderByDescending(p => p.FechaCreacion) : query.OrderBy(p => p.FechaCreacion)
        };

        var total = await query.CountAsync();

        var items = await query
            .Skip((filtro.Pagina - 1) * filtro.TamanoPagina)
            .Take(filtro.TamanoPagina)
            .Select(p => MapearADto(p))
            .ToListAsync();

        return new PagedResponseDto<ProductoResponseDto>
        {
            Items = items,
            TotalRegistros = total,
            Pagina = filtro.Pagina,
            TamanoPagina = filtro.TamanoPagina
        };
    }

    public async Task<ProductoResponseDto?> ObtenerPorIdAsync(Guid id)
    {
        var producto = await _context.Productos.FindAsync(id);
        return producto == null ? null : MapearADto(producto);
    }

    public async Task<ProductoResponseDto> CrearAsync(ProductoCreateDto dto, string usuarioEmail)
    {
        var producto = new Producto
        {
            Nombre = dto.Nombre,
            Descripcion = dto.Descripcion,
            Precio = dto.Precio,
            Estado = dto.Estado,
            UsuarioCreacion = usuarioEmail,
            FechaCreacion = DateTime.UtcNow
        };

        _context.Productos.Add(producto);
        await _context.SaveChangesAsync();

        return MapearADto(producto);
    }

    public async Task<ProductoResponseDto?> ActualizarAsync(Guid id, ProductoUpdateDto dto, string usuarioEmail)
    {
        var producto = await _context.Productos.FindAsync(id);
        if (producto == null) return null;

        producto.Nombre = dto.Nombre;
        producto.Descripcion = dto.Descripcion;
        producto.Precio = dto.Precio;
        producto.Estado = dto.Estado;
        producto.UsuarioModificacion = usuarioEmail;
        producto.FechaModificacion = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return MapearADto(producto);
    }

    public async Task<bool> EliminarAsync(Guid id)
    {
        var producto = await _context.Productos.FindAsync(id);
        if (producto == null) return false;

        _context.Productos.Remove(producto);
        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<List<ProductoResponseDto>> ObtenerTodosParaReporteAsync(ProductoFiltroDto filtro)
    {
        var query = _context.Productos.AsQueryable();

        if (!string.IsNullOrWhiteSpace(filtro.Busqueda))
        {
            var busqueda = filtro.Busqueda.ToLower();
            query = query.Where(p =>
                p.Nombre.ToLower().Contains(busqueda) ||
                (p.Descripcion != null && p.Descripcion.ToLower().Contains(busqueda)));
        }

        if (filtro.Estado.HasValue)
            query = query.Where(p => p.Estado == filtro.Estado.Value);

        if (filtro.PrecioMin.HasValue)
            query = query.Where(p => p.Precio >= filtro.PrecioMin.Value);

        if (filtro.PrecioMax.HasValue)
            query = query.Where(p => p.Precio <= filtro.PrecioMax.Value);

        return await query
            .OrderByDescending(p => p.FechaCreacion)
            .Select(p => MapearADto(p))
            .ToListAsync();
    }

    private static ProductoResponseDto MapearADto(Producto p) => new()
    {
        Id = p.Id,
        Nombre = p.Nombre,
        Descripcion = p.Descripcion,
        Precio = p.Precio,
        Estado = p.Estado,
        UsuarioCreacion = p.UsuarioCreacion,
        FechaCreacion = p.FechaCreacion,
        UsuarioModificacion = p.UsuarioModificacion,
        FechaModificacion = p.FechaModificacion
    };
}
