"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-hot-toast";
import { Package, Mail, Lock } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

const schema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login, loading } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    const result = await login(data);
    if (!result.ok) {
      toast.error(result.message || "Credenciales incorrectas");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-blue-50 p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="bg-primary-600 px-8 py-8 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-white/20 rounded-2xl mb-4">
              <Package className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Bienvenido</h1>
            <p className="text-primary-200 text-sm mt-1">
              Sistema de Gestión de Productos
            </p>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Iniciar Sesión
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="relative">
                <Mail className="absolute left-3 top-9 w-4 h-4 text-gray-400" />
                <Input
                  label="Correo electrónico"
                  type="email"
                  placeholder="admin@productos.com"
                  error={errors.email?.message}
                  className="pl-10"
                  required
                  {...register("email")}
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-9 w-4 h-4 text-gray-400" />
                <Input
                  label="Contraseña"
                  type="password"
                  placeholder="••••••••"
                  error={errors.password?.message}
                  className="pl-10"
                  required
                  {...register("password")}
                />
              </div>

              <Button type="submit" fullWidth loading={loading} size="lg">
                Ingresar
              </Button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-6">
              ¿No tienes cuenta?{" "}
              <Link
                href="/register"
                className="text-primary-600 font-medium hover:underline"
              >
                Regístrate aquí
              </Link>
            </p>

            {/* Demo hint */}
            <div className="mt-6 p-3 bg-blue-50 rounded-lg border border-blue-100">
              <p className="text-xs text-blue-700 font-medium mb-1">
                🔑 Cuenta de demo:
              </p>
              <p className="text-xs text-blue-600">
                Email: <strong>admin@productos.com</strong>
              </p>
              <p className="text-xs text-blue-600">
                Contraseña: <strong>Admin@2026</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
