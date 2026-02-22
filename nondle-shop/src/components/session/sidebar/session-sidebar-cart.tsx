import { useState, useCallback, useMemo } from "react";
import { useCart } from "../../providers/cart-provider";
import { useBranch } from "../../providers/branch-provider";
import { useUser } from "../../providers/user-provider";
import { useCreateSaleMutation } from "@/hooks/use-sales-mutation";
import { type SaleTicketData, printReceipt } from "../sale-ticket";
import { CartProduct, PaymentMethod } from "@/types";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "../../ui/item";

import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { formatCurrency } from "@/lib/currency";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../../ui/empty";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldSet, FieldTitle } from "../../ui/field";
import { RadioGroup, RadioGroupItem } from "../../ui/radio-group";
import { Spinner } from "../../ui/spinner";
import { useEffect } from "react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from "../../ui/sidebar";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { CartItem } from "../session-cart-item";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { IconCash, IconCreditCard, IconDevices, IconShoppingCart } from "@tabler/icons-react";


const paymentMethods = [
  {
    id: "cash",
    name: "Efectivo",
    description: "Paga con efectivo en soles",
    icon: IconCash,
  },
  {
    id: "digital_wallet",
    name: "Billetera digital",
    description: "Paga con tu billetera digital Yape o Plin",
    icon: IconDevices,
  },
  {
    id: "card",
    name: "Tarjeta",
    description: "Tarjeta de crédito o débito",
    icon: IconCreditCard,
  },
];

export function SessionCart() {
  const [customer, setCustomer] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const { cart, updateQuantity, updatePresentation, clearCart, removeFromCart } = useCart();
  const createSaleMutation = useCreateSaleMutation();
  const [activeTab, setActiveTab] = useState("cart");
  const { branch, isLoading: isBranchLoading } = useBranch();
  const [openConfirmSaleDialog, setOpenConfirmSaleDialog] = useState(false);
  const { user, isLoading: isUserLoading } = useUser();
  const queryClient = useQueryClient();

  // Función helper para obtener el precio del producto según la presentación seleccionada (memoizada)
  const getProductPrice = useCallback((product: CartProduct) => {
    if (!product.selectedPresentationId || product.presentations.length === 0) {
      return product.basePrice || 0;
    }
    const selectedPresentation = product.presentations.find((p: CartProduct['presentations'][0]) => p.id === product.selectedPresentationId);
    // Si la presentación no tiene precio, usar el precio base del producto
    const price = selectedPresentation?.price ?? product.basePrice;
    return price || 0; // Asegurar que nunca sea null/undefined
  }, []);

  // Función helper para obtener la presentación seleccionada (memoizada)
  const getSelectedPresentation = useCallback((product: CartProduct) => {
    if (!product.selectedPresentationId || product.presentations.length === 0) {
      return null;
    }
    return product.presentations.find((p: CartProduct['presentations'][0]) => p.id === product.selectedPresentationId);
  }, []);

  // Memoizar el total del carrito para evitar recalcularlo en cada render
  const cartTotal = useMemo(() => {
    return cart.reduce((acc, cartItem) => {
      const price = getProductPrice(cartItem);
      return acc + price * cartItem.quantity;
    }, 0);
  }, [cart, getProductPrice]);

  const handleConfirmSale = useCallback(async () => {
    // Verificar que no esté cargando
    if (isBranchLoading || isUserLoading) {
      toast.error("Por favor espera un momento...");
      return;
    }

    if (!branch || !user) {
      toast.error("No se pudo identificar la sucursal o el usuario");
      return;
    }

    if (cart.length === 0) {
      toast.error("El carrito está vacío");
      return;
    }

    // Preparar los items para la venta
    const items = cart.map((item) => {
      const price = getProductPrice(item);
      const selectedPresentation = getSelectedPresentation(item);

      // Obtener el ID de la presentación
      let presentationId = item.selectedPresentationId;
      if (!presentationId && item.presentations.length > 0) {
        // Si no hay presentación seleccionada pero hay presentaciones disponibles, usar la primera
        presentationId = item.presentations[0].id;
      }

      // Validar que tengamos un ID de presentación válido
      if (!presentationId) {
        throw new Error(`El producto "${item.name}" no tiene una presentación válida`);
      }

      const presentationUnits = selectedPresentation?.units || 1;

      return {
        productId: item.id,
        productPresentationId: presentationId,
        quantity: item.quantity,
        unitPrice: price,
        bonification: item.bonification || 0,
        presentationUnits: presentationUnits,
      };
    });

    try {
      // Usar la mutación que maneja la invalidación de queries automáticamente
      const result = await createSaleMutation.mutateAsync({
        branchId: branch.id,
        userId: user.id,
        customer: customer || undefined,
        paymentMethod: paymentMethod,
        items: items,
      });

      // Si hay datos de la venta, preparar los datos de la boleta e imprimir automáticamente
      if (result?.saleData) {
        const receiptData: SaleTicketData = {
          saleId: result.saleData.id,
          saleNumber: result.saleData.saleNumber,
          businessName: result.saleData.businessName,
          taxId: result.saleData.taxId,
          businessLocation: (result.saleData as any).businessLocation || null,
          branchName: result.saleData.branchName,
          branchLocation: result.saleData.branchLocation,
          customer: result.saleData.customer,
          date: result.saleData.date,
          paymentMethod: result.saleData.paymentMethod,
          items: result.saleData.items,
          total: result.saleData.total,
        };

        // Imprimir automáticamente la boleta
        try {
          const printingToast = toast.loading("Imprimiendo boleta...");
          await printReceipt(receiptData);
          toast.dismiss(printingToast);
          toast.success("Boleta impresa correctamente");
        } catch (error) {
          console.error('Error al imprimir boleta:', error);
          toast.error("Error al imprimir la boleta");
        }
      }

      // Limpiar carrito después de procesar la impresión
      clearCart();
      setCustomer("");

      // Invalidar queries relacionadas para refrescar los datos
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      if (branch?.id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.branchProducts.all(branch.id) });
      }
    } catch (error) {
      // El error ya se maneja en el onError de la mutación
      console.error("Error inesperado:", error);
    }
  }, [isBranchLoading, isUserLoading, branch, user, cart, customer, paymentMethod, createSaleMutation, clearCart, queryClient, getProductPrice, getSelectedPresentation]);

  // Atajos de teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // No activar atajos si el usuario está escribiendo en un input o textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Command/Control + K para "Continuar" (abrir diálogo de confirmación)
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (cart.length > 0 && !createSaleMutation.isPending && !openConfirmSaleDialog) {
          setOpenConfirmSaleDialog(true);
        }
      }

      // Command/Control + L para "Confirmar venta"
      if ((e.metaKey || e.ctrlKey) && (e.key === 'l' || e.key === 'L')) {
        e.preventDefault();
        if (cart.length > 0 && !createSaleMutation.isPending) {
          // Si el diálogo está abierto, cerrarlo
          if (openConfirmSaleDialog) {
            setOpenConfirmSaleDialog(false);
          }
          // Confirmar la venta directamente (funciona con o sin cliente)
          handleConfirmSale();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [cart.length, createSaleMutation.isPending, openConfirmSaleDialog, handleConfirmSale]);

  return (
    <Sidebar collapsible="none" className="hidden flex-1 md:flex">
      <Tabs className="flex flex-col h-full gap-0" value={activeTab} onValueChange={setActiveTab}>
        <SidebarHeader className="p-4">
          <div className="flex items-center justify-between">
            <span className="font-medium">Carrito</span>
            <TabsList>
              <TabsTrigger value="cart">Productos</TabsTrigger>
              <TabsTrigger value="payment">Realizar pago</TabsTrigger>
            </TabsList>
          </div>
        </SidebarHeader>
        <TabsContent value="cart" className="flex flex-col h-full flex-1">
          <SidebarContent className={cn("flex-1 p-4 pt-0", !cart.length && "flex items-center justify-center")}>
            <ItemGroup className={cn("gap-4 overflow-y-scroll", cart.length == 0 && "hidden")}>
              {cart.map((cartItem) => {
                const selectedPresentation = getSelectedPresentation(cartItem);
                const currentPrice = getProductPrice(cartItem);

                // Calcular stock efectivo basado en las unidades de la presentación
                const presentationUnits = selectedPresentation?.units || 1;
                const maxStock = Math.floor(cartItem.stock / presentationUnits);

                const subtotal = currentPrice * cartItem.quantity;

                // Helper para obtener la presentación por defecto (unidad primero)
                const getDefaultPresentationId = () => {
                  if (cartItem.selectedPresentationId) {
                    return cartItem.selectedPresentationId;
                  }
                  // Buscar "unidad" primero
                  const unidadPresentation = cartItem.presentations.find(
                    (p: CartProduct['presentations'][0]) => p.variant.toLowerCase() === 'unidad'
                  );
                  return unidadPresentation?.id || cartItem.presentations[0]?.id;
                };

                return (
                  <CartItem
                    cartItem={cartItem}
                    removeFromCart={removeFromCart}
                    selectedPresentation={selectedPresentation || null}
                    updateQuantity={updateQuantity}
                    updatePresentation={updatePresentation}
                    key={cartItem.id}
                    getDefaultPresentationId={getDefaultPresentationId}
                    presentationUnits={presentationUnits}
                    maxStock={maxStock}
                    subtotal={subtotal}
                  />
                );
              })}
            </ItemGroup>
            {cart.length == 0 && (
              <Empty className="">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><IconShoppingCart /></EmptyMedia>
                  <EmptyTitle>No hay pedidos pendientes</EmptyTitle>
                  <EmptyDescription>
                    Añade productos al carrito para continuar.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </SidebarContent>
          <SidebarFooter className="p-4 pt-0">
            <Item variant='muted' className="bg-muted">
              <ItemContent>
                <ItemDescription>Total</ItemDescription>
              </ItemContent>
              <ItemContent>
                <ItemTitle>{formatCurrency(cartTotal)}</ItemTitle>
              </ItemContent>
            </Item>
            <Button onClick={() => setActiveTab("payment")} disabled={createSaleMutation.isPending || cart.length === 0}>Continuar</Button>
          </SidebarFooter>
        </TabsContent>
        <TabsContent value="payment" className="flex flex-col h-full flex-1">
          <SidebarContent>
            <FieldGroup className="p-4">
              <Field>
                <FieldLabel>Cliente</FieldLabel>
                <Input
                  type="text"
                  placeholder="Nombre del cliente o RUC"
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  disabled={createSaleMutation.isPending}
                />
              </Field>
              <FieldSet>
                <FieldLabel htmlFor="payment-method-p8w">Método de pago</FieldLabel>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
                  disabled={createSaleMutation.isPending}
                  className="gap-4"
                >
                  {
                    paymentMethods.map((method) => (
                      <FieldLabel htmlFor={`${method.id}-r2h`}>
                        <Field orientation="horizontal">
                          <FieldContent>
                            <FieldTitle>{method.name}</FieldTitle>
                            <FieldDescription>
                              {method.description}
                            </FieldDescription>
                          </FieldContent>
                          <RadioGroupItem value={method.id} id={`${method.id}-r2h`} />
                        </Field>
                      </FieldLabel>
                    ))
                  }
                </RadioGroup>
              </FieldSet>
            </FieldGroup>
          </SidebarContent>
          <SidebarFooter>
            <Button
              variant="default"
              onClick={() => {
                handleConfirmSale();
                setOpenConfirmSaleDialog(false);
                setActiveTab("cart");
              }}
              disabled={createSaleMutation.isPending || cart.length === 0}
            >
              {createSaleMutation.isPending ? <Spinner /> :
                "Confirmar"
              }
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setActiveTab("cart");
              }}
            >
              Regresar
            </Button>
          </SidebarFooter>
        </TabsContent>
      </Tabs>
    </Sidebar>
  );
}