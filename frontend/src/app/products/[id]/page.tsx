"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-hot-toast";
import { ArrowLeft, Save, Package } from "lucide-react";
import { productosApi } from "@/lib/api";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Spinner from "@/components/ui/Spinner";

import type { Producto } from "@/types";

const schema = z.object({
  nombre: z
    .string()
    .min(1, "El nombre es requerido")
    .max(200, "Máximo 200 caracteres"),
  descripcion: z.string().max(1000, "Máximo 1000 caracteres").optional(),
  precio: z.coerce
    .number({ invalid_type_error: "Debe ser un número" })
    .min(0.01, "El precio debe ser mayor a 0"),
  estado: z.boolean(),
});

type FormData = z.infer<typeof schema>;

export default function ProductFormPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const isNew = id === "new";

  const [loadingData, setLoadingData] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  const [producto, setProducto] = useState<Producto | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { estado: true },
  });

  const estadoValue = watch("estado");

  useEffect(() => {
    if (isNew) return;
    setLoadingData(true);
    productosApi
      .getById(id)
      .then((res) => {
        if (res.exitoso && res.data) {
          setProducto(res.data);
          reset({
            nombre: res.data.nombre,
            descripcion: res.data.descripcion ?? "",
            precio: res.data.precio,
            estado: res.data.estado,
          });
        } else {
          toast.error("Producto no encontrado");
          router.push("/products");
        }
      })
      .catch(() => {
        toast.error("Error al cargar el producto");
        router.push("/products");
      })
      .finally(() => setLoadingData(false));
  }, [id, isNew, reset, router]);

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      if (isNew) {
        await productosApi.create(data);
        toast.success("Producto creado correctamente");
      } else {
        await productosApi.update(id, data);
        toast.success("Producto actualizado correctamente");
      }
      router.push("/products");
    } catch (err: unknown) {
      const errData = (
        err as { response?: { data?: { mensaje?: string; errores?: string[] } } }
      )?.response?.data;
      const msg =
        errData?.errores?.join(", ") ??
        errData?.mensaje ??
        "Error al guardar el producto";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loadingData) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Page header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isNew ? "Nuevo Producto" : "Editar Producto"}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {isNew
              ? "Completa los campos para crear un nuevo producto"
              : "Modifica los campos que necesites actualizar"}
          </p>
        </div>
      </div>

      {/* Form card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Card header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3 bg-gray-50">
          <div className="p-2 bg-primary-100 rounded-lg">
            <Package className="w-5 h-5 text-primary-700" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-800 text-sm">
              Información del producto
            </h2>
            <p className="text-xs text-gray-500">
              Los campos marcados con * son requeridos
            </p>
          </div>
        </div>

        {/* Fields */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          <Input
            label="Nombre"
            type="text"
            placeholder="Ej: Laptop Pro 15"
            error={errors.nombre?.message}
            required
            {...register("nombre")}
          />

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Descripción{" "}
              <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <textarea
              rows={4}
              placeholder="Descripción detallada del producto..."
              className={`w-full px-3 py-2 rounded-lg border text-sm transition-colors resize-none
                focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
                placeholder:text-gray-400
                ${errors.descripcion ? "border-red-400 bg-red-50" : "border-gray-300 hover:border-gray-400"}`}
              {...register("descripcion")}
            />
            {errors.descripcion && (
              <p className="text-xs text-red-600">{errors.descripcion.message}</p>
            )}
          </div>

          <Input
            label="Precio"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            error={errors.precio?.message}
            hint="Ingresa el precio en dólares (USD)"
            required
            {...register("precio")}
          />

          {/* Estado toggle */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Estado <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={() => setValue("estado", !estadoValue, { shouldDirty: true })}
              className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                estadoValue ? "bg-primary-600" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${
                  estadoValue ? "translate-x-8" : "translate-x-1"
                }`}
              />
            </button>
            <p className="text-xs text-gray-500 mt-1">
              Estado actual:{" "}
              <span
                className={`font-semibold ${
                  estadoValue ? "text-green-700" : "text-red-600"
                }`}
              >
                {estadoValue ? "Activo" : "Inactivo"}
              </span>
            </p>
          </div>

          {/* Panel de auditoría - solo visible al editar */}
          {!isNew && (
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Información de Auditoría
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400">Creado por</p>
                <p className="text-sm font-medium text-gray-700">
                  {producto?.usuarioCreacion}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {producto?.fechaCreacion &&
                    new Date(producto.fechaCreacion).toLocaleDateString("es-PA", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Modificado por</p>
                {producto?.usuarioModificacion ? (
                  <>
                    <p className="text-sm font-medium text-gray-700">
                      {producto.usuarioModificacion}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(producto.fechaModificacion!).toLocaleDateString("es-PA", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-gray-400 italic">Sin modificaciones</p>
                )}
              </div>
            </div>
          </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/products")}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              loading={saving}
              disabled={!isDirty && !isNew}
            >
              <Save className="w-4 h-4" />
              {isNew ? "Crear Producto" : "Guardar Cambios"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
