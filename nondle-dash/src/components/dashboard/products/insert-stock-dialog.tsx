import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ProductWithPresentations } from "@/types";
import { useUpdateProduct } from "@/hooks";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";

interface InsertStockDialogProps {
  product: ProductWithPresentations | null;
  open: boolean;
  setOpen: (open: boolean) => void;
  onSuccess?: () => void;
}

export function InsertStockDialog({ product, open, setOpen, onSuccess }: InsertStockDialogProps) {
  const [quantity, setQuantity] = useState<string>('');
  const updateProductMutation = useUpdateProduct();

  // Reset quantity when dialog opens/closes
  useEffect(() => {
    if (open) {
      setQuantity('');
    }
  }, [open]);

  const handleConfirm = async () => {
    if (!product || !quantity) return;

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      toast.error("La cantidad debe ser un número positivo");
      return;
    }

    const currentStock = product.stock || 0;
    const newStock = currentStock + qty;

    try {
      const result = await updateProductMutation.mutateAsync({
        productId: product.id,
        data: {
          stock: newStock
        }
      });

      if (result.success) {
        toast.success("Stock actualizado correctamente");
        setQuantity('');
        setOpen(false);
        onSuccess?.();
      } else {
        toast.error(result.error || "Error al actualizar stock");
      }
    } catch (error) {
      console.error(error);
      toast.error("Ocurrió un error inesperado");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Insertar stock</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <Field>
            <FieldLabel>Producto</FieldLabel>
            <Input value={product?.name || ''} readOnly />
          </Field>
          <Field>
            <FieldLabel>Stock Actual</FieldLabel>
            <Input value={product?.stock || 0} readOnly disabled />
          </Field>
          <Field>
            <FieldLabel>Cantidad a ingresar</FieldLabel>
            <Input
              min={1}
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Ej: 10"
              disabled={updateProductMutation.isPending}
            />
            <FieldDescription>Esta cantidad se sumará al stock existente</FieldDescription>
          </Field>
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant='outline' disabled={updateProductMutation.isPending}>Cerrar</Button>
          </DialogClose>
          <Button onClick={handleConfirm} disabled={!quantity || updateProductMutation.isPending}>
            {updateProductMutation.isPending && <Spinner className="mr-2" />}
            Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}