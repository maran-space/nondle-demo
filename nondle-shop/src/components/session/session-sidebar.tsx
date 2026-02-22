"use client";

import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../ui/sidebar";
import { useUser } from "../providers/user-provider";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useState } from "react";
import { SessionCart } from "./sidebar/session-sidebar-cart";
import { SessionDetails } from "./sidebar/session-sidebar-details";
import { signOut } from "@/services/auth";
import { isNative } from "@/lib/native";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { closeUserSessionClient } from "@/lib/db/client-actions";
import { useBranch } from "../providers/branch-provider";
import { useTheme } from "next-themes";
import { SessionSidebarUser } from "./sidebar/session-sidebar-user";
import { SessionSidebarNotifications } from "./sidebar/session-sidebar-notifications";
import { SessionSidebarGuides } from "./sidebar/session-sidebar-guides";
import { openUrl } from '@tauri-apps/plugin-opener';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogMedia, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";
import { AlertDescription } from "../ui/alert";
import { IconBook, IconHelpCircle, IconHistory, IconLogout, IconMoon2, IconShoppingCart, IconSun, IconUser } from "@tabler/icons-react";

const items = [
  { name: 'cart', label: 'Carrito', icon: IconShoppingCart },
  { name: 'history', label: 'Historial', icon: IconHistory },
  { name: 'user', label: 'Cuenta', icon: IconUser },
  { name: 'guides', label: 'Manuales', icon: IconBook },
]

export function SessionSidebar() {
  const { user } = useUser();
  const { theme, setTheme } = useTheme();
  const { branch } = useBranch();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"cart" | "history" | "user" | "notifications" | "guides">("cart");

  const handleLogout = async () => {
    try {
      if (typeof window !== 'undefined' && isNative() && user && branch) {
        try {
          const closeResult = await closeUserSessionClient(user.id, branch.id);
          if (!closeResult.success) {
            console.warn('[handleLogout] No se pudo cerrar sesión de trabajo:', closeResult.error);
          }
        } catch (e) {
          console.warn('[handleLogout] Error al cerrar sesión de trabajo:', e);
        }
      }

      if (typeof window !== 'undefined' && isNative()) {
        try {
          localStorage.removeItem('kapok-session-token');
          localStorage.removeItem('kapok-session-user');
        } catch (e) {
          console.warn('[handleLogout] No se pudo limpiar localStorage:', e);
        }
      }

      // Esperar un momento para asegurar que la sesión se cerró antes de signOut
      await new Promise(resolve => setTimeout(resolve, 100));

      const result = await signOut();
      if (result?.shouldRedirect && result?.redirectTo) {
        toast.success("Sesión cerrada exitosamente");
        navigate(result.redirectTo, { replace: true });
      } else {
        toast.success("Sesión cerrada exitosamente");
        navigate("/login", { replace: true });
      }
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      toast.error("Error al cerrar sesión");
      // Limpiar localStorage de todos modos
      if (typeof window !== 'undefined' && isNative()) {
        try {
          localStorage.removeItem('kapok-session-token');
          localStorage.removeItem('kapok-session-user');
        } catch (e) {
          // Ignorar error
        }
      }
      // Intentar redirigir de todos modos
      navigate("/login", { replace: true });
    }
  };

  return (
    <Sidebar 
      collapsible="icon"
      className="overflow-hidden *:data-[sidebar=sidebar]:flex-row"
    >
      <Sidebar
        collapsible="none"
        className="w-[calc(var(--sidebar-width-icon)+1px)]! border-r"
      >
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild className="md:h-8 md:p-0">
                <a href="#">
                  <div className="flex aspect-square size-8 items-center justify-center">
                    <img src="/iso-light.png" alt="Logo" className="size-5 block dark:hidden" />
                    <img src="/iso-dark.png" alt="Logo" className="size-5 hidden dark:block" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">Acme Inc</span>
                    <span className="truncate text-xs">Enterprise</span>
                  </div>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent className="px-1.5 md:px-0">
              <SidebarMenu className="gap-0.5">
                {items.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      isActive={tab === item.name}
                      className="px-2.5 md:px-2"
                      onClick={() => setTab(item.name as "cart" | "history" | "user")}
                    >
                      <item.icon />
                      {item.label}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={async () => await openUrl('https://nondle.app.vercel/help')}>
                <IconHelpCircle />
                Soporte
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuButton onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              <IconMoon2 className="block dark:hidden" />
              <IconSun className="hidden dark:block" />
              Apariencia
            </SidebarMenuButton>
          </SidebarMenu>
          <SidebarMenu>
            <AlertDialog>
              <AlertDialogTrigger>
                <SidebarMenuItem>
                  <Avatar>
                    <AvatarImage src="/avatar.png" className="rounded-lg" />
                    <AvatarFallback>
                      {user?.name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </SidebarMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent size="sm">
                <AlertDialogHeader>
                  <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
                    <IconLogout/>
                  </AlertDialogMedia>
                  <AlertDialogTitle>
                    Cerrar sesión
                  </AlertDialogTitle>
                  <AlertDescription>Perderás acceso a su sesión actual y deberás iniciar sesión nuevamente</AlertDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel variant="outline">
                    Cancelar
                  </AlertDialogCancel>
                  <AlertDialogAction variant="destructive" onClick={handleLogout}>
                    Cerrar sesión
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      {
        tab === "cart" && (
          <SessionCart />
        )
      }
      {
        tab === "history" && (
          <SessionDetails />
        )
      }
      {
        tab === "user" && (
          <SessionSidebarUser />
        )
      }
      {
        tab === "notifications" && (
          <SessionSidebarNotifications />
        )
      }
      {
        tab === "guides" && (
          <SessionSidebarGuides />
        )
      }
    </Sidebar >
  );
}