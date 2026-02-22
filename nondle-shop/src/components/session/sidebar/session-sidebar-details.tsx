"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useUser } from "../../providers/user-provider";
import { useBranch } from "../../providers/branch-provider";
import { useSessionSalesQuery } from "@/hooks/use-session-sales-query";
import { Spinner } from "../../ui/spinner";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../../ui/empty";
import { Item, ItemContent, ItemTitle } from "../../ui/item";
import { Badge } from "../../ui/badge";
import { formatCurrency } from "@/lib/currency";
import { Sidebar, SidebarContent, SidebarHeader } from "../../ui/sidebar";
import { cn } from "@/lib/utils";
import { queryKeys } from "@/lib/query-keys";
import { IconShoppingCart } from "@tabler/icons-react";

export function SessionDetails() {
  const { user, isLoading: isUserLoading } = useUser();
  const { branch, isLoading: isBranchLoading } = useBranch();
  const queryClient = useQueryClient();
  const { data, isLoading: isSessionSalesLoading, refetch } = useSessionSalesQuery(
    user?.id,
    branch?.id
  );

  // Refetchear la query cuando user y branch estén disponibles
  useEffect(() => {
    if (user?.id && branch?.id && !isUserLoading && !isBranchLoading) {
      // Invalidar y refetchear la query para asegurar que se obtengan los datos más recientes
      queryClient.invalidateQueries({
        queryKey: queryKeys.sessions.sales(user.id, branch.id),
        refetchType: 'active',
      });
    }
  }, [user?.id, branch?.id, isUserLoading, isBranchLoading, queryClient, refetch]);

  const isLoading = isUserLoading || isBranchLoading || isSessionSalesLoading;
  const sales = data?.sales || [];
  const sessionStartTime = data?.sessionStartTime || null;
  const sessionStats = data?.sessionStats || null;

  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      cash: "Efectivo",
      card: "Tarjeta",
      transfer: "Transferencia",
      digital_wallet: "Billetera digital",
    };
    return labels[method] || method;
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("es-PE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleString("es-PE", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Sidebar collapsible="none" className="hidden flex-1 md:flex">
      <SidebarHeader className="p-4 border-b gap-3.5">
        <div className="flex items-center justify-between">
          <span>Historial</span>
          {
            sessionStartTime && (
              <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                {formatTime(sessionStartTime)}
              </Badge>
            )
          }
        </div>
        {sessionStats && (
          <Item variant="muted" className="sticky bottom-4 z-10 bg-muted">
            <ItemContent>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total ventas</span>
                <span>
                  {formatCurrency(sessionStats.totalSales || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Efectivo</span>
                <span>
                  {formatCurrency(sessionStats.paymentTotals?.cash || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Billetera digital</span>
                <span>
                  {formatCurrency(sessionStats.paymentTotals?.digital_wallet || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Tarjeta</span>
                <span>
                  {formatCurrency(sessionStats.paymentTotals?.card || 0)}
                </span>
              </div>
            </ItemContent>
          </Item>
        )}
      </SidebarHeader>
      <SidebarContent
        className={cn(
          'flex-1',
          sales.length == 0 && 'flex items-center justify-center',
        )}
      >
        <div className="flex-1 overflow-y-scroll">
          {isLoading ? (
            <div className="h-full flex items-center justify-center py-8">
              <Spinner />
            </div>
          ) : sales.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <IconShoppingCart />
                  </EmptyMedia>
                  <EmptyTitle>No hay ventas en esta sesión</EmptyTitle>
                  <EmptyDescription>
                    Las ventas realizadas durante esta sesión aparecerán aquí.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </div>
          ) : (
            <div className="pt-4 flex flex-col">
              {sales.map((sale) => (
                <div key={sale.id} className="border-b p-4 flex flex-col gap-1 first:border-t">
                  <div className="flex justify-between items-center text-sm">
                    <span className="">
                      {sale.customer || 'Cliente general'}
                    </span>
                    <span>
                      {formatCurrency(sale.total)}
                    </span>
                  </div>
                  <span className="text-muted-foreground text-sm">
                    {getPaymentMethodLabel(sale.payment_method)}
                  </span>
                  <div>
                    {sale.sale_items && sale.sale_items.length > 0 && (
                      <div className="flex flex-col gap-1 text-sm">
                        {sale.sale_items.map((item: any) => {
                          const product = item.product_presentation?.product
                          const presentation = item.product_presentation
                          const productName = product?.name || 'Producto'
                          const variant = presentation?.variant || ''
                          return (
                            <span className="font-medium">
                              {productName} x {item.quantity} {variant}
                            </span>
                          )
                        })}
                      </div>
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <ItemTitle>
                          {formatDateTime(sale.created_at || '')}
                        </ItemTitle>
                        <div className="flex items-center gap-1 mt-1"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </SidebarContent>

    </Sidebar>
  )
}