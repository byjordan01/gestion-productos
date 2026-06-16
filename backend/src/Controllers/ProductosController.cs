using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using ProductosAPI.DTOs;
using ProductosAPI.Services;

namespace ProductosAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProductosController : ControllerBase
{
    private readonly IProductoService _productoService;
    private readonly IPdfService _pdfService;

    public ProductosController(IProductoService productoService, IPdfService pdfService)
    {
        _productoService = productoService;
        _pdfService = pdfService;
    }

    private string GetCurrentUserEmail() =>
        User.FindFirstValue(ClaimTypes.Email) ?? "sistema";

    /// <summary>Obtener productos con filtros y paginación</summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponseDto<PagedResponseDto<ProductoResponseDto>>>> ObtenerProductos(
        [FromQuery] string? busqueda,
        [FromQuery] bool? estado,
        [FromQuery] decimal? precioMin,
        [FromQuery] decimal? precioMax,
        [FromQuery] int pagina = 1,
        [FromQuery] int tamanoPagina = 10,
        [FromQuery] string ordenarPor = "FechaCreacion",
        [FromQuery] bool descendente = true)
    {
        var filtro = new ProductoFiltroDto
        {
            Busqueda = busqueda,
            Estado = estado,
            PrecioMin = precioMin,
            PrecioMax = precioMax,
            Pagina = pagina,
            TamanoPagina = Math.Min(tamanoPagina, 100),
            OrdenarPor = ordenarPor,
            Descendente = descendente
        };

        var resultado = await _productoService.ObtenerProductosAsync(filtro);
        return Ok(ApiResponseDto<PagedResponseDto<ProductoResponseDto>>.Ok(resultado));
    }

    /// <summary>Obtener producto por ID</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponseDto<ProductoResponseDto>>> ObtenerPorId(Guid id)
    {
        var producto = await _productoService.ObtenerPorIdAsync(id);

        if (producto == null)
            return NotFound(ApiResponseDto<ProductoResponseDto>.Fail("Producto no encontrado"));

        return Ok(ApiResponseDto<ProductoResponseDto>.Ok(producto));
    }

    /// <summary>Crear nuevo producto</summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponseDto<ProductoResponseDto>>> Crear([FromBody] ProductoCreateDto dto)
    {
        if (!ModelState.IsValid)
        {
            var errores = ModelState.Values
                .SelectMany(v => v.Errors)
                .Select(e => e.ErrorMessage)
                .ToList();
            return BadRequest(ApiResponseDto<ProductoResponseDto>.Fail("Datos inválidos", errores));
        }

        var producto = await _productoService.CrearAsync(dto, GetCurrentUserEmail());
        return CreatedAtAction(nameof(ObtenerPorId), new { id = producto.Id },
            ApiResponseDto<ProductoResponseDto>.Ok(producto, "Producto creado correctamente"));
    }

    /// <summary>Actualizar producto</summary>
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponseDto<ProductoResponseDto>>> Actualizar(Guid id, [FromBody] ProductoUpdateDto dto)
    {
        if (!ModelState.IsValid)
        {
            var errores = ModelState.Values
                .SelectMany(v => v.Errors)
                .Select(e => e.ErrorMessage)
                .ToList();
            return BadRequest(ApiResponseDto<ProductoResponseDto>.Fail("Datos inválidos", errores));
        }

        var producto = await _productoService.ActualizarAsync(id, dto, GetCurrentUserEmail());

        if (producto == null)
            return NotFound(ApiResponseDto<ProductoResponseDto>.Fail("Producto no encontrado"));

        return Ok(ApiResponseDto<ProductoResponseDto>.Ok(producto, "Producto actualizado correctamente"));
    }

    /// <summary>Eliminar producto</summary>
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponseDto<object>>> Eliminar(Guid id)
    {
        var eliminado = await _productoService.EliminarAsync(id);

        if (!eliminado)
            return NotFound(ApiResponseDto<object>.Fail("Producto no encontrado"));

        return Ok(ApiResponseDto<object>.Ok(null!, "Producto eliminado correctamente"));
    }

    /// <summary>Descargar reporte PDF de productos</summary>
    [HttpGet("reporte/pdf")]
    public async Task<IActionResult> DescargarReportePdf(
        [FromQuery] string? busqueda,
        [FromQuery] bool? estado,
        [FromQuery] decimal? precioMin,
        [FromQuery] decimal? precioMax)
    {
        var filtro = new ProductoFiltroDto
        {
            Busqueda = busqueda,
            Estado = estado,
            PrecioMin = precioMin,
            PrecioMax = precioMax,
            Pagina = 1,
            TamanoPagina = int.MaxValue
        };

        var productos = await _productoService.ObtenerTodosParaReporteAsync(filtro);
        var pdfBytes = _pdfService.GenerarReporteProductos(productos, GetCurrentUserEmail());

        var nombreArchivo = $"Reporte_Productos_{DateTime.Now:yyyyMMdd_HHmmss}.pdf";
        return File(pdfBytes, "application/pdf", nombreArchivo);
    }
}
