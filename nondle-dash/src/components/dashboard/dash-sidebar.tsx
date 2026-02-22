'use client';

import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem } from "../ui/sidebar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth, useBusiness, useUser } from "@/hooks";
import { useTheme } from "next-themes";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "../ui/command";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { IconBook, IconCreditCard, IconDashboard, IconHistory, IconListSearch, IconLogout, IconPackage, IconSearch, IconSelector, IconSettings, IconShoppingCart, IconSun, IconTruckDelivery, IconUser, IconUsers } from "@tabler/icons-react";

const sidebarItems = {
  home: [
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: <IconDashboard />,
    },
    {
      label: 'Subscripción',
      href: '/dashboard/subscription',
      icon: <IconCreditCard />,
    },
    {
      label: 'Configuración',
      href: '/dashboard/settings',
      icon: <IconSettings />,
    },
  ],
  company: [
    {
      label: 'Productos',
      href: '/dashboard/products',
      icon: <IconPackage />,
    },
    {
      label: 'Proveedores',
      href: '/dashboard/suppliers',
      icon: <IconTruckDelivery />,
    },
    {
      label: 'Equipo',
      href: '/dashboard/team',
      icon: <IconUsers />,
    },
    {
      label: 'Pedidos',
      href: '/dashboard/purchases',
      icon: <IconShoppingCart />,
    },
    {
      label: 'Sesiones',
      href: '/dashboard/sessions',
      icon: <IconHistory />,
    },
    {
      label: 'Clientes',
      href: '/dashboard/customers',
      icon: <IconListSearch />,
    },
  ]
}

export function DashSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { business } = useBusiness();
  const { user } = useUser();
  const { signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false)


  // Helper function to check if a route is active
  const isRouteActive = (href: string) => {
    if (href === '/dashboard') {
      // For dashboard root, only match exactly
      return location.pathname === href;
    }
    // For other routes, check if pathname starts with the href
    return location.pathname === href || location.pathname.startsWith(href + '/');
  };

  return <Sidebar>
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuButton size="lg" asChild className={cn("max-md:h-8 max-md:p-0")}>
          <a href="#">
            <div className="bg-secondary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
              <img src="/iso-light.png" alt="Ape" className="dark:hidden size-4" />
              <img src="/iso-dark.png" alt="Ape" className="hidden dark:block size-4" />
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">Acme Inc</span>
              <span className="truncate text-xs text-muted-foreground">Negocio</span>
            </div>
          </a>
        </SidebarMenuButton>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Principal</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {sidebarItems.home.map(item => (
              <Link to={item.href} key={item.href}>
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton isActive={isRouteActive(item.href)} tooltip={item.label}>
                    {item.icon}
                    {item.label}
                  </SidebarMenuButton>
                  {item.label === 'Configuración' && (!business?.location || !business?.tax_id) && (
                    <SidebarMenuBadge>Completar</SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              </Link>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
      <SidebarGroup>
        <SidebarGroupLabel>Sucursal</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {sidebarItems.company.map(item => (
              <Link to={item.href} key={item.href}>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive={isRouteActive(item.href)} tooltip={item.label}>
                    {item.icon}
                    {item.label}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </Link>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
      <SidebarGroup className="mt-auto">
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setOpen(true)}>
                <IconSearch />
                Busqueda
              </SidebarMenuButton>
            </SidebarMenuItem>
            <Link to={"/dashboard/guides"}>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <IconBook />
                  Manual
                </SidebarMenuButton>
              </SidebarMenuItem>
            </Link>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter>
      <SidebarMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size='lg'>
              <Avatar>
                <AvatarImage src="/gradient.png" className="rounded-md" />
                <AvatarFallback>
                  {(user?.name || user?.user_metadata?.name || user?.email)?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user?.name || user?.user_metadata?.name || 'Usuario'}</span>
                <span className="truncate text-xs text-muted-foreground">Preview</span>
              </div>
              <IconSelector />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="end" className="w-52">
            <DropdownMenuLabel>
              <div className="flex items-center gap-2">
                <Avatar>
                  <AvatarImage src="/gradient.png" className="rounded-lg" />
                  <AvatarFallback>
                    {(user?.name || user?.user_metadata?.name || user?.email)?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <p className="font-medium text-sm text-foreground">{user?.name || user?.user_metadata?.name || 'Usuario'}</p>
                  <p className="text-muted-foreground text-xs">{user?.email}</p>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate('/dashboard/account')}>
              <IconUser />
              Cuenta
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              <IconSun />
              Apariencia
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => signOut()} variant='destructive'>
              <IconLogout />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenu>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput placeholder="Buscar paginas o secciones..." />
          <CommandList>
            <CommandEmpty>No se encontraron resultados.</CommandEmpty>
            <CommandGroup heading="Recomendaciones">
              {
                !business?.tax_id.length && (
                  <CommandItem onSelect={() => { navigate('/dashboard/settings'); setOpen(false) }}>
                    <IconSettings />
                    Completa tu configuración
                  </CommandItem>
                )
              }
              <CommandItem onSelect={() => { navigate('/dashboard'); setOpen(false) }}>
                <IconDashboard />
                Dashboard
              </CommandItem>
              <CommandItem onSelect={() => { navigate('/dashboard/subscription'); setOpen(false) }}>
                <IconCreditCard />
                Subscripcion
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Paginas">
              {sidebarItems.company.map(item => (
                <CommandItem key={item.href} onSelect={() => { navigate(item.href); setOpen(false) }}>
                  {item.icon}
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </SidebarFooter>
  </Sidebar>;
}