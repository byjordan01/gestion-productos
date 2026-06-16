import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ROUTES = ["/login", "/register"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic = PUBLIC_ROUTES.some((r) => pathname.startsWith(r));
  const session = request.cookies.get("productos_session");

  let isValid = false;
  if (session?.value) {
    try {
      const parsed = JSON.parse(session.value);
      isValid = parsed?.token && new Date(parsed.expiracion) > new Date();
    } catch {
      isValid = false;
    }
  }

  // Redirigir a login si ruta protegida y no hay sesión válida
  if (!isPublic && !isValid) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Redirigir a products si ya está autenticado y va a login/register
  if (isPublic && isValid) {
    return NextResponse.redirect(new URL("/products", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"],
};
