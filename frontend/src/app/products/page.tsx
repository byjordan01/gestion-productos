"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import {
  Plus,
  Search,
  FileDown,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  PackageOpen,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { productosApi } from "@/lib/api";
import type { Producto, ProductoFiltros } from "@/types";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Spinner from "@/components/ui/Spinner";
import Modal from "@/components/ui/Modal";

const COLUMNAS = [
  { label: "Nombre", key: "Nombre" },
  { label: "Precio", key: "Precio" },
  { label: "Estado", key: "Estado" },
  { label: "Fecha Creación", key: "FechaCreacion" },
  { label: "Creado por", key: "Creado por" },
  //{ label: "Última Modificación", key: "FechaModificacion" },
];

const DEFAULT_FILTROS: ProductoFiltros = {
  pagina: 1,
  tamanoPagina: 10,
  ordenarPor: "FechaCreacion",
  descendente: true,
};

export default function ProductsPage() {
  const router = useRouter();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [filtros, setFiltros] = useState<ProductoFiltros>(DEFAULT_FILTROS);
  const [busqueda, setBusqueda] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<string>("");
  const [precioMin, setPrecioMin] = useState("");
  const [precioMax, setPrecioMax] = useState("");
  const [showFiltros, setShowFiltros] = useState(false);
  const [deleteModal, setDeleteModal] = useState<Producto | null>(null);

  const cargarProductos = useCallback(async (f: ProductoFiltros) => {
    setLoading(true);
    try {
      const res = await productosApi.getAll(f);
      if (res.exitoso) {
        setProductos(res.data.items);
        setTotal(res.data.totalRegistros);
        setTotalPaginas(res.data.totalPaginas);
      }
    } catch {
      toast.error("Error al cargar los productos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarProductos(filtros);
  }, [filtros, cargarProductos]);

  const aplicarFiltros = () => {
    setFiltros((prev) => ({
      ...prev,
      pagina: 1,
      busqueda: busqueda || undefined,
      estado:
        estadoFiltro === ""
          ? undefined
          : estadoFiltro === "true"
          ? true
          : false,
      precioMin: precioMin ? parseFloat(precioMin) : undefined,
      precioMax: precioMax ? parseFloat(precioMax) : undefined,
    }));
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setEstadoFiltro("");
    setPrecioMin("");
    setPrecioMax("");
    setFiltros(DEFAULT_FILTROS);
  };

  const handleSort = (key: string) => {
    setFiltros((prev) => ({
      ...prev,
      ordenarPor: key,
      descendente: prev.ordenarPor === key ? !prev.descendente : true,
      pagina: 1,
    }));
  };

  const handlePagina = (p: number) => {
    if (p < 1 || p > totalPaginas) return;
    setFiltros((prev) => ({ ...prev, pagina: p }));
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleteLoading(deleteModal.id);
    try {
      await productosApi.delete(deleteModal.id);
      toast.success("Producto eliminado");
      setDeleteModal(null);
      cargarProductos(filtros);
    } catch {
      toast.error("Error al eliminar el producto");
    } finally {
      setDeleteLoading(null);
    }
  };

  const handlePdf = async () => {
    setPdfLoading(true);
    try {
      await productosApi.downloadPdf({
        busqueda: filtros.busqueda,
        estado: filtros.estado,
        precioMin: filtros.precioMin,
        precioMax: filtros.precioMax,
      });
      toast.success("Reporte descargado");
    } catch {
      toast.error("Error al generar el reporte PDF");
    } finally {
      setPdfLoading(false);
    }
  };

  const hayFiltrosActivos =
    !!filtros.busqueda ||
    filtros.estado !== undefined ||
    !!filtros.precioMin ||
    !!filtros.precioMax;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Productos</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {total > 0 ? `${total} producto${total !== 1 ? "s" : ""} en total` : "Sin resultados"}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            onClick={handlePdf}
            loading={pdfLoading}
            size="sm"
          >
            <FileDown className="w-4 h-4" />
            Exportar PDF
          </Button>
          <Button onClick={() => router.push("/products/new")} size="sm">
            <Plus className="w-4 h-4" />
            Nuevo Producto
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre o descripción..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && aplicarFiltros()}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFiltros((v) => !v)}
              className={showFiltros ? "border-primary-400 text-primary-700 bg-primary-50" : ""}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filtros
              {hayFiltrosActivos && (
                <span className="ml-1 w-2 h-2 rounded-full bg-primary-600 inline-block" />
              )}
            </Button>
            <Button size="sm" onClick={aplicarFiltros}>
              <Search className="w-4 h-4" />
              Buscar
            </Button>
            {hayFiltrosActivos && (
              <Button variant="ghost" size="sm" onClick={limpiarFiltros}>
                <X className="w-4 h-4" />
                Limpiar
              </Button>
            )}
          </div>
        </div>

        {/* Advanced filters */}
        {showFiltros && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Estado
              </label>
              <select
                value={estadoFiltro}
                onChange={(e) => setEstadoFiltro(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Todos</option>
                <option value="true">Activo</option>
                <option value="false">Inactivo</option>
              </select>
            </div>
            <Input
              label="Precio mínimo"
              type="number"
              placeholder="0.00"
              value={precioMin}
              onChange={(e) => setPrecioMin(e.target.value)}
              min={0}
            />
            <Input
              label="Precio máximo"
              type="number"
              placeholder="9999.99"
              value={precioMax}
              onChange={(e) => setPrecioMax(e.target.value)}
              min={0}
            />
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Spinner size="lg" />
          </div>
        ) : productos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <PackageOpen className="w-14 h-14 mb-4 opacity-30" />
            <p className="text-lg font-medium">Sin productos</p>
            <p className="text-sm mt-1">
              {hayFiltrosActivos
                ? "No hay resultados con los filtros aplicados"
                : "Crea tu primer producto"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  {COLUMNAS.map((col) => (
                    <th
                      key={col.key}
                      onClick={() => handleSort(col.key)}
                      className="px-5 py-3 text-left font-semibold text-gray-600 cursor-pointer hover:text-primary-700 select-none whitespace-nowrap"
                    >
                      <span className="flex items-center gap-1">
                        {col.label}
                        {filtros.ordenarPor === col.key && (
                          <span className="text-primary-600">
                            {filtros.descendente ? "↓" : "↑"}
                          </span>
                        )}
                      </span>
                    </th>
                  ))}
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">
                    Modificado por
                  </th>
                  <th className="px-5 py-3 text-right font-semibold text-gray-600">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {productos.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-gray-50 transition-colors group"
                  >
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="font-medium text-gray-900">{p.nombre}</p>
                        {p.descripcion && (
                          <p className="text-gray-400 text-xs mt-0.5 truncate max-w-xs">
                            {p.descripcion}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-emerald-700">
                      ${p.precio.toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          p.estado
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            p.estado ? "bg-green-500" : "bg-red-400"
                          }`}
                        />
                        {p.estado ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">
                      {new Date(p.fechaCreacion).toLocaleDateString("es-PA", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs">
                      {p.usuarioCreacion}
                    </td>

                    <td className="px-5 py-3.5 text-xs">
                      {p.usuarioModificacion ? (
                        <div>
                          <p className="text-gray-700 font-medium">{p.usuarioModificacion}</p>
                          <p className="text-gray-400">
                            {new Date(p.fechaModificacion!).toLocaleDateString("es-PA", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      ) : (
                        <span className="text-gray-300 italic">Sin modificaciones</span>
                      )}
                    </td>  
                    
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => router.push(`/products/${p.id}`)}
                          className="text-primary-600 hover:bg-primary-50"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteModal(p)}
                          className="text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPaginas > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100 bg-gray-50">
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500">Filas:</label>
              <select
                value={filtros.tamanoPagina}
                onChange={(e) =>
                  setFiltros((prev) => ({
                    ...prev,
                    tamanoPagina: parseInt(e.target.value),
                    pagina: 1,
                  }))
                }
                className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                {[5, 10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => handlePagina(1)}
                disabled={filtros.pagina === 1}
                className="p-1.5 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => handlePagina(filtros.pagina - 1)}
                disabled={filtros.pagina === 1}
                className="p-1.5 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-sm text-gray-600 px-3">
                Página <strong>{filtros.pagina}</strong> de{" "}
                <strong>{totalPaginas}</strong>
              </span>

              <button
                onClick={() => handlePagina(filtros.pagina + 1)}
                disabled={filtros.pagina === totalPaginas}
                className="p-1.5 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => handlePagina(totalPaginas)}
                disabled={filtros.pagina === totalPaginas}
                className="p-1.5 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Eliminar producto"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600 text-sm">
            ¿Estás seguro de que deseas eliminar{" "}
            <strong className="text-gray-900">"{deleteModal?.nombre}"</strong>?
            Esta acción no se puede deshacer.
          </p>
          <div className="flex gap-3 justify-end pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteModal(null)}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleDelete}
              loading={!!deleteLoading}
            >
              Eliminar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
