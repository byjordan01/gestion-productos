// ── Auth ──────────────────────────────────────────────────────────────────────
export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  nombreCompleto: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  nombreCompleto: string;
  rol: string;
  expiracion: string;
}

export interface UserSession {
  token: string;
  email: string;
  nombreCompleto: string;
  rol: string;
  expiracion: string;
}

// ── Productos ─────────────────────────────────────────────────────────────────
export interface Producto {
  id: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  estado: boolean;
  usuarioCreacion: string;
  fechaCreacion: string;
  usuarioModificacion?: string;
  fechaModificacion?: string;
}

export interface ProductoCreateDto {
  nombre: string;
  descripcion?: string;
  precio: number;
  estado: boolean;
}

export interface ProductoUpdateDto {
  nombre: string;
  descripcion?: string;
  precio: number;
  estado: boolean;
}

export interface ProductoFiltros {
  busqueda?: string;
  estado?: boolean | string;
  precioMin?: number;
  precioMax?: number;
  pagina: number;
  tamanoPagina: number;
  ordenarPor: string;
  descendente: boolean;
}

// ── API Response ──────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  exitoso: boolean;
  mensaje: string;
  data: T;
  errores: string[];
}

export interface PagedResponse<T> {
  items: T[];
  totalRegistros: number;
  pagina: number;
  tamanoPagina: number;
  totalPaginas: number;
}
