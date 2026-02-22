'use client';

import { FormEvent, useState, useEffect } from "react";
import { toast } from "sonner";
import { Field, FieldGroup } from "../ui/field";
import { Button } from "../ui/button";
import { Spinner } from "@/components/ui/spinner";
import { loginUser } from "@/services/auth-actions";
import { loginUserClient } from "@/lib/db/client-actions";
import { isNative } from "@/lib/native";
import { getDatabaseClient } from "@/lib/db/client";
import { query } from "@/lib/database";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { User } from "@/types";
import { LoadingOverlay } from "../loading-overlay";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "../ui/item";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Empty, EmptyContent } from "../ui/empty";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";


export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("set-user");
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | undefined>(undefined);
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Fetch users with auth accounts - ONLY OWNERS
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoadingUsers(true);

        if (typeof window !== 'undefined' && isNative()) {
          // In native mode, use direct database query - ONLY FETCH OWNERS
          const authUsers = await query<{ user_id: string; email: string; user_name: string }>(
            `SELECT 
              au.user_id as user_id,
              au.email as email,
              u.name as user_name
             FROM auth_users au
             INNER JOIN users u ON u.id = au.user_id
             INNER JOIN businesses_users bu ON bu.user_id = au.user_id AND bu.role = 'owner' AND bu.is_active = 1
             ORDER BY u.name ASC`,
            []
          );

          const mappedUsers = authUsers.map((row) => ({
            id: row.user_id,
            email: row.email,
            name: row.user_name,
            phone: "",
            avatar_url: "",
            created_at: "",
            user_metadata: {
              name: row.user_name,
              phone: "",
            },
          }));
          setUsers(mappedUsers);
        } else {
          // In server mode, use database client - ONLY FETCH OWNERS
          const db = getDatabaseClient();
          const authUsers = await db.select<{ user_id: string; email: string; user_name: string }>(
            `SELECT 
              au.user_id as user_id,
              au.email as email,
              u.name as user_name
             FROM auth_users au
             INNER JOIN users u ON u.id = au.user_id
             INNER JOIN businesses_users bu ON bu.user_id = au.user_id AND bu.role = 'owner' AND bu.is_active = 1
             ORDER BY u.name ASC`
          );

          const mappedUsers = authUsers.map((row) => ({
            id: row.user_id,
            email: row.email,
            name: row.user_name,
            phone: "",
            avatar_url: "",
            created_at: "",
            user_metadata: {
              name: row.user_name,
              phone: "",
            },
          }));
          setUsers(mappedUsers);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
        toast.error('Error al cargar usuarios');
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, []);

  // Set the first user as selected when users are loaded
  useEffect(() => {
    if (users.length > 0 && selectedUserId === undefined) {
      setSelectedUserId(users[0].id);
    }
  }, [users, selectedUserId]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Get email from selected user if in set-user tab
    if (activeTab === "set-user") {
      if (!selectedUserId) {
        toast.error("Por favor, seleccione un usuario");
        return;
      }
      const selectedUser = users.find((u) => u.id === selectedUserId);
      if (selectedUser) {
        setEmail(selectedUser.email);
        setActiveTab("set-password");
        return;
      }
    }

    if (!email || !password) {
      toast.error("Por favor, complete todos los campos");
      return;
    }

    setIsLoading(true);

    try {
      // En modo Electron, usar la versión cliente que usa IPC
      // En modo servidor, usar la Server Action
      let result;
      if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
        result = await loginUserClient({ email, password });
      } else {
        result = await loginUser({ email, password });
      }

      if (!result.success || 'error' in result) {
        toast.error(('error' in result ? result.error : undefined) || "Error al iniciar sesión");
        setIsLoading(false);
        return;
      }

      if (!result.userId) {
        toast.error("No se pudo autenticar el usuario.");
        setIsLoading(false);
        return;
      }

      // Debug: verificar qué contiene result
      console.log('[LoginForm] Result del login:', result);
      console.log('[LoginForm] isCashier:', 'isCashier' in result ? result.isCashier : 'no presente');
      console.log('[LoginForm] role:', result.role);
      console.log('[LoginForm] isOwner:', 'isOwner' in result ? result.isOwner : 'no presente');

      // Redirigir según el rol - SOLO PERMITIR OWNERS
      if (('isOwner' in result && result.isOwner) || result.role === 'owner') {
        // Owner → redirigir a /dashboard/subscription
        toast.success(`¡Bienvenido! Accediendo al dashboard`);
        setIsLoading(false);
        // Esperar un momento para que las cookies/localStorage se guarden
        await new Promise(resolve => setTimeout(resolve, 300));

        // Trigger session update event for SessionProvider
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('nondle-session-update'));
        }

        // En Electron, usar window.location para forzar recarga completa y que useUser detecte el token
        // Redirigir a la página de suscripción después del login
        if (typeof window !== 'undefined') {
          window.location.href = "/dashboard/subscription";
        }
      } else {
        console.log('[LoginForm] Usuario no es owner - acceso denegado');
        // Usuario sin permisos de owner - DENEGAR ACCESO
        toast.error("Esta aplicación es solo para propietarios. Contacta al administrador.");
        setIsLoading(false);
      }

    } catch (error) {
      console.error("Error inesperado:", error);
      toast.error("Ocurrió un error. Por favor, intente nuevamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="z-10 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96">
      <CardHeader>
        <CardTitle>Bienvenido nuevamente</CardTitle>
        <CardDescription>Ingrese con su contraseña para acceder</CardDescription>
      </CardHeader>
      <CardContent>
        {loadingUsers && (
          <LoadingOverlay isLoading={true} />
        )}
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              {users.map((user) => (
                <Item key={user.id} variant="outline" className="bg-card!">
                  <ItemMedia>
                    <Avatar>
                      <AvatarImage src="/gradient.png" className="rounded-lg" />
                      <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </ItemMedia>
                  <ItemContent className="gap-0">
                    <ItemTitle >{user.name}</ItemTitle>
                    <ItemDescription >{user.email}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Badge variant="secondary">Dueño</Badge>
                  </ItemActions>
                </Item>
              ))}
              {users.length === 0 && !loadingUsers && (
                <Empty>
                  <EmptyContent>
                    No hay usuarios disponibles
                  </EmptyContent>
                </Empty>
              )}
            </Field>
            <Field>
              <Label>Contraseña</Label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
            </Field>
            <Field>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Spinner /> : "Ingresar"}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
