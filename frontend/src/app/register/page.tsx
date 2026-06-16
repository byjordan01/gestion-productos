"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-hot-toast";
import { Package, User, Mail, Lock } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

const schema = z
  .object({
    nombreCompleto: z
      .string()
      .min(3, "Mínimo 3 caracteres")
      .max(100, "Máximo 100 caracteres"),
    email: z.string().email("Email inválido"),
    password: z.string().min(6, "Mínimo 6 caracteres"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: registerUser, loading } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    const result = await registerUser(data);
    if (!result.ok) {
      toast.error(result.message || "Error al registrarse");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-blue-50 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="bg-primary-600 px-8 py-8 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-white/20 rounded-2xl mb-4">
              <Package className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Crear Cuenta</h1>
            <p className="text-primary-200 text-sm mt-1">
              Sistema de Gestión de Productos
            </p>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="relative">
                <User className="absolute left-3 top-9 w-4 h-4 text-gray-400" />
                <Input
                  label="Nombre completo"
                  type="text"
                  placeholder="Juan Pérez"
                  error={errors.nombreCompleto?.message}
                  className="pl-10"
                  required
                  {...register("nombreCompleto")}
                />
              </div>

              <div className="relative">
                <Mail className="absolute left-3 top-9 w-4 h-4 text-gray-400" />
                <Input
                  label="Correo electrónico"
                  type="email"
                  placeholder="juan@ejemplo.com"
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
                  placeholder="Mínimo 6 caracteres"
                  error={errors.password?.message}
                  className="pl-10"
                  hint="Usa al menos 6 caracteres"
                  required
                  {...register("password")}
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-9 w-4 h-4 text-gray-400" />
                <Input
                  label="Confirmar contraseña"
                  type="password"
                  placeholder="Repite tu contraseña"
                  error={errors.confirmPassword?.message}
                  className="pl-10"
                  required
                  {...register("confirmPassword")}
                />
              </div>

              <div className="pt-2">
                <Button type="submit" fullWidth loading={loading} size="lg">
                  Crear cuenta
                </Button>
              </div>
            </form>

            <p className="text-center text-sm text-gray-500 mt-6">
              ¿Ya tienes cuenta?{" "}
              <Link
                href="/login"
                className="text-primary-600 font-medium hover:underline"
              >
                Inicia sesión
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
