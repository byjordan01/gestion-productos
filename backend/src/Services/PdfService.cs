using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using ProductosAPI.DTOs;

namespace ProductosAPI.Services;

public interface IPdfService
{
    byte[] GenerarReporteProductos(List<ProductoResponseDto> productos, string generadoPor);
}

public class PdfService : IPdfService
{
    public byte[] GenerarReporteProductos(List<ProductoResponseDto> productos, string generadoPor)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(30);
                page.DefaultTextStyle(x => x.FontSize(10).FontFamily("Arial"));

                page.Header().Element(ComposeHeader);
                page.Content().Element(c => ComposeContent(c, productos));
                page.Footer().Element(c => ComposeFooter(c, generadoPor, productos.Count));
            });
        });

        return document.GeneratePdf();
    }

    private void ComposeHeader(IContainer container)
    {
        container.Column(col =>
        {
            col.Item().Row(row =>
            {
                row.RelativeItem().Column(c =>
                {
                    c.Item()
                        .Text("REPORTE DE PRODUCTOS")
                        .Bold()
                        .FontSize(20)
                        .FontColor(Color.FromHex("#1e40af"));

                    c.Item()
                        .Text($"Generado: {DateTime.Now:dd/MM/yyyy HH:mm}")
                        .FontSize(9)
                        .FontColor(Color.FromHex("#6b7280"));
                });

                row.ConstantItem(100).AlignRight().Column(c =>
                {
                    c.Item()
                        .Background(Color.FromHex("#1e40af"))
                        .Padding(8)
                        .Text("PRODUCTOS")
                        .Bold()
                        .FontColor(Colors.White)
                        .FontSize(12)
                        .AlignCenter();
                });
            });

            col.Item()
                .PaddingTop(8)
                .BorderBottom(2)
                .BorderColor(Color.FromHex("#1e40af"))
                .PaddingBottom(4);
        });
    }

    private void ComposeContent(IContainer container, List<ProductoResponseDto> productos)
    {
        container.PaddingTop(16).Column(col =>
        {
            // Summary cards
            var activos = productos.Count(p => p.Estado);
            var inactivos = productos.Count(p => !p.Estado);
            var totalValor = productos.Where(p => p.Estado).Sum(p => p.Precio);

            col.Item().Row(row =>
            {
                row.RelativeItem().Element(c => SummaryCard(c, "Total Productos", productos.Count.ToString(), "#3b82f6"));
                row.ConstantItem(10);
                row.RelativeItem().Element(c => SummaryCard(c, "Activos", activos.ToString(), "#10b981"));
                row.ConstantItem(10);
                row.RelativeItem().Element(c => SummaryCard(c, "Inactivos", inactivos.ToString(), "#ef4444"));
                row.ConstantItem(10);
                row.RelativeItem().Element(c => SummaryCard(c, "Valor Total (Activos)", $"${totalValor:N2}", "#8b5cf6"));
            });

            col.Item().PaddingTop(16);

            // Table
            col.Item().Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    /*columns.ConstantColumn(35);   // #
                    columns.RelativeColumn(3);    // Nombre
                    columns.RelativeColumn(4);    // Descripción
                    columns.ConstantColumn(90);   // Precio
                    columns.ConstantColumn(60);   // Estado
                    columns.RelativeColumn(2);    // Creado por
                    columns.ConstantColumn(85);   // Fecha*/

                    columns.ConstantColumn(28);   // #
                    columns.RelativeColumn(3);    // Nombre
                    columns.RelativeColumn(3);    // Descripción
                    columns.ConstantColumn(75);   // Precio
                    columns.ConstantColumn(52);   // Estado
                    columns.RelativeColumn(2);    // Creado por
                    columns.ConstantColumn(72);   // Fecha Creación
                    columns.RelativeColumn(2);    // Modificado por
                    columns.ConstantColumn(72);   // Fecha Modificación
                });

                // Header
                table.Header(header =>
                {
                    var headerStyle = TextStyle.Default.Bold().FontSize(9).FontColor(Colors.White);

                    header.Cell().Background(Color.FromHex("#1e40af")).Padding(6).Text("#").Style(headerStyle).AlignCenter();
                    header.Cell().Background(Color.FromHex("#1e40af")).Padding(6).Text("Nombre").Style(headerStyle);
                    header.Cell().Background(Color.FromHex("#1e40af")).Padding(6).Text("Descripción").Style(headerStyle);
                    header.Cell().Background(Color.FromHex("#1e40af")).Padding(6).Text("Precio").Style(headerStyle).AlignRight();
                    header.Cell().Background(Color.FromHex("#1e40af")).Padding(6).Text("Estado").Style(headerStyle).AlignCenter();
                    header.Cell().Background(Color.FromHex("#1e40af")).Padding(6).Text("Creado por").Style(headerStyle);
                    header.Cell().Background(Color.FromHex("#1e40af")).Padding(6).Text("Fecha Creación").Style(headerStyle);
                    header.Cell().Background(Color.FromHex("#1e40af")).Padding(6).Text("Modificado por").Style(headerStyle);
                    header.Cell().Background(Color.FromHex("#1e40af")).Padding(6).Text("Fecha Modif.").Style(headerStyle);
                });

                // Rows
                for (int i = 0; i < productos.Count; i++)
                {
                    var producto = productos[i];
                    var bgColor = i % 2 == 0 ? Colors.White : Color.FromHex("#f8fafc");

                    table.Cell().Background(bgColor).BorderBottom(0.5f).BorderColor(Color.FromHex("#e2e8f0"))
                        .Padding(5).Text((i + 1).ToString()).FontSize(9).AlignCenter();

                    table.Cell().Background(bgColor).BorderBottom(0.5f).BorderColor(Color.FromHex("#e2e8f0"))
                        .Padding(5).Text(producto.Nombre).Bold().FontSize(9);

                    table.Cell().Background(bgColor).BorderBottom(0.5f).BorderColor(Color.FromHex("#e2e8f0"))
                        .Padding(5).Text(producto.Descripcion ?? "-").FontSize(8).FontColor(Color.FromHex("#6b7280"));

                    table.Cell().Background(bgColor).BorderBottom(0.5f).BorderColor(Color.FromHex("#e2e8f0"))
                        .Padding(5).Text($"${producto.Precio:N2}").Bold().FontSize(9).FontColor(Color.FromHex("#059669")).AlignRight();

                    var estadoColor = producto.Estado ? Color.FromHex("#d1fae5") : Color.FromHex("#fee2e2");
                    var estadoTextoColor = producto.Estado ? Color.FromHex("#065f46") : Color.FromHex("#991b1b");
                    table.Cell().Background(bgColor).BorderBottom(0.5f).BorderColor(Color.FromHex("#e2e8f0"))
                        .Padding(4).AlignCenter().Element(c =>
                        {
                            c.Background(estadoColor).Padding(3).Text(producto.Estado ? "Activo" : "Inactivo")
                                .FontSize(8).Bold().FontColor(estadoTextoColor).AlignCenter();
                        });

                    table.Cell().Background(bgColor).BorderBottom(0.5f).BorderColor(Color.FromHex("#e2e8f0"))
                        .Padding(5).Text(producto.UsuarioCreacion).FontSize(8);

                    table.Cell().Background(bgColor).BorderBottom(0.5f).BorderColor(Color.FromHex("#e2e8f0"))
                        .Padding(5).Text(producto.FechaCreacion.ToLocalTime().ToString("dd/MM/yyyy")).FontSize(7);

                    /*table.Cell().Background(bgColor).BorderBottom(0.5f).BorderColor(Color.FromHex("#e2e8f0"))
                        .Padding(5).Text(producto.UsuarioModificacion).FontSize(7);*/

                    table.Cell().Background(bgColor).BorderBottom(0.5f).BorderColor(Color.FromHex("#e2e8f0"))
                        .Padding(5).Text(producto.UsuarioModificacion ?? "-").FontSize(7)
                        .FontColor(producto.UsuarioModificacion != null ? Color.FromHex("#374151") : Color.FromHex("#9ca3af"));

                    // Fecha Modificación
                    table.Cell().Background(bgColor).BorderBottom(0.5f).BorderColor(Color.FromHex("#e2e8f0"))
                        .Padding(5).Text(producto.FechaModificacion.HasValue? 
                        producto.FechaModificacion.Value.ToLocalTime().ToString("dd/MM/yyyy HH:mm"): "-").FontSize(7)
                        .FontColor(producto.FechaModificacion.HasValue ? Color.FromHex("#374151") : Color.FromHex("#9ca3af"));
                }
            });
        });
    }

    private void SummaryCard(IContainer container, string label, string value, string colorHex)
    {
        container
            .Border(1)
            .BorderColor(Color.FromHex(colorHex))
            .Padding(10)
            .Column(col =>
            {
                col.Item().Text(label).FontSize(8).FontColor(Color.FromHex("#6b7280"));
                col.Item().Text(value).Bold().FontSize(16).FontColor(Color.FromHex(colorHex));
            });
    }

    private void ComposeFooter(IContainer container, string generadoPor, int totalProductos)
    {
        container
            .BorderTop(1)
            .BorderColor(Color.FromHex("#e2e8f0"))
            .PaddingTop(6)
            .Row(row =>
            {
                row.RelativeItem()
                    .Text($"Generado por: {generadoPor}")
                    .FontSize(8).FontColor(Color.FromHex("#9ca3af"));

                row.RelativeItem()
                    .AlignCenter()
                    .Text($"Total de registros: {totalProductos}")
                    .FontSize(8).FontColor(Color.FromHex("#9ca3af"));

                row.RelativeItem().AlignRight().Text(txt =>
                {
                    txt.Span("Página ").FontSize(8).FontColor(Color.FromHex("#9ca3af"));
                    txt.CurrentPageNumber();
                    txt.Span(" de ");
                    txt.TotalPages();
                });
            });
    }
}
