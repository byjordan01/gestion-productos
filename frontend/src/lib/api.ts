import axios from "axios";
import { getToken, clearSession } from "@/lib/auth";
import type {
  ApiResponse,
  PagedResponse,
  Producto,
  ProductoCreateDto,
  ProductoUpdateDto,
  ProductoFiltros,
  LoginDto,
  RegisterDto,
  AuthResponse,
} from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// ── Request interceptor: attach JWT ──────────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response interceptor: handle 401 ────────────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      clearSession();
      if (typeof window !== "undefined" && !window.location.pathname.includes("/login")) {
        window.location.href = "/login";
    }
    }
    return Promise.reject(error);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: async (dto: LoginDto) => {
    const { data } = await api.post<ApiResponse<AuthResponse>>(
      "/auth/login",
      dto
    );
    return data;
  },
  register: async (dto: RegisterDto) => {
    const { data } = await api.post<ApiResponse<AuthResponse>>(
      "/auth/register",
      dto
    );
    return data;
  },
};

// ── Productos ─────────────────────────────────────────────────────────────────
export const productosApi = {
  getAll: async (filtros: Partial<ProductoFiltros>) => {
    const params: Record<string, string | number | boolean> = {};
    if (filtros.busqueda) params.busqueda = filtros.busqueda;
    if (filtros.estado !== undefined && filtros.estado !== "")
      params.estado = filtros.estado as boolean;
    if (filtros.precioMin !== undefined) params.precioMin = filtros.precioMin;
    if (filtros.precioMax !== undefined) params.precioMax = filtros.precioMax;
    if (filtros.pagina) params.pagina = filtros.pagina;
    if (filtros.tamanoPagina) params.tamanoPagina = filtros.tamanoPagina;
    if (filtros.ordenarPor) params.ordenarPor = filtros.ordenarPor;
    if (filtros.descendente !== undefined)
      params.descendente = filtros.descendente;

    const { data } = await api.get<ApiResponse<PagedResponse<Producto>>>(
      "/productos",
      { params }
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<Producto>>(`/productos/${id}`);
    return data;
  },

  create: async (dto: ProductoCreateDto) => {
    const { data } = await api.post<ApiResponse<Producto>>("/productos", dto);
    return data;
  },

  update: async (id: string, dto: ProductoUpdateDto) => {
    const { data } = await api.put<ApiResponse<Producto>>(
      `/productos/${id}`,
      dto
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(`/productos/${id}`);
    return data;
  },

  downloadPdf: async (filtros?: Partial<ProductoFiltros>) => {
    const params: Record<string, string | number | boolean> = {};
    if (filtros?.busqueda) params.busqueda = filtros.busqueda;
    if (filtros?.estado !== undefined && filtros.estado !== "")
      params.estado = filtros.estado as boolean;
    if (filtros?.precioMin !== undefined) params.precioMin = filtros.precioMin;
    if (filtros?.precioMax !== undefined) params.precioMax = filtros.precioMax;

    const response = await api.get("/productos/reporte/pdf", {
      params,
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `Reporte_Productos_${new Date().toISOString().slice(0, 10)}.pdf`
    );
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

export default api;
