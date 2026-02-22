import { useState, useEffect } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useUser } from "@/hooks";
import { getNativeAPI, isNative } from "@/lib/native";
import { toast } from "sonner";
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupInput } from "@/components/ui/input-group";
import { updateOwnerProfile } from "@/services/user-actions";
import { updateOwnerProfileClient } from "@/lib/db/client-actions";
import { Spinner } from "@/components/ui/spinner";

export function AccountPage() {
  const { user } = useUser();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        password: '',
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!formData.name.trim()) {
      toast.error("El nombre es requerido");
      return;
    }
    if (!formData.email.trim()) {
      toast.error("El correo es requerido");
      return;
    }

    if (formData.password && formData.password.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    setIsSubmitting(true);

    try {
      let result;
      const isInTauri = typeof window !== 'undefined' && isNative();

      if (isInTauri) {
        result = await updateOwnerProfileClient(user.id, {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password || undefined,
        });
      } else {
        result = await updateOwnerProfile({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password || undefined,
        });
      }

      if (result.success) {
        toast.success("Perfil actualizado correctamente");
        setFormData(prev => ({ ...prev, password: '' }));
        window.location.reload();
      } else {
        toast.error(result.error || "Error al actualizar perfil");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Error inesperado al actualizar perfil");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetDatabase = async () => {
    try {
      const native = await getNativeAPI();
      if (!native) {
        toast.error("No se puede ejecutar en este entorno. Solo funciona en Tauri.");
        return;
      }

      const result = await native.script.resetDatabase();
      toast.success("Base de datos reseteada correctamente");
      const restartToast = toast.loading("La aplicación se reiniciará...");
      console.log(result);

      // Reiniciar la aplicación después de resetear
      setTimeout(async () => {
        try {
          await native.app.restart();
        } catch (error) {
          console.error("Error al reiniciar la aplicación:", error);
          toast.dismiss(restartToast);
          // Si falla el reinicio, intentar recargar la página como fallback
          window.location.href = window.location.href;
        }
      }, 1500);
    } catch (error) {
      console.error("Error al resetear la base de datos:", error);
      toast.error(`Error al resetear la base de datos: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  return (
    <div className='p-6 container mx-auto flex items-center justify-center h-dvh'>
      <form onSubmit={handleSubmit} className='w-full max-w-md'>
        <FieldSet>
          <FieldLegend>Datos de la cuenta</FieldLegend>
          <FieldDescription>Actualiza tus datos de cuenta.</FieldDescription>
          <FieldGroup>
            <Field>
              <FieldLabel>
                Nombre
              </FieldLabel>
              <Input
                type='text'
                placeholder='Nombre'
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={isSubmitting}
              />
            </Field>
            <Field>
              <FieldLabel>Correo electrónico</FieldLabel>
              <Input
                type='email'
                placeholder='Correo electrónico'
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={isSubmitting}
              />
            </Field>
            <Field>
              <FieldLabel>Teléfono</FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <InputGroupText>+51</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  type='tel'
                  placeholder='000 000 000'
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={isSubmitting}
                  maxLength={9}
                />
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel>Nueva contraseña</FieldLabel>
              <FieldDescription>Dejar en blanco para mantener la actual</FieldDescription>
              <Input
                type='password'
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                disabled={isSubmitting}
                minLength={8}
              />
            </Field>
            <Field>
              <div className="flex justify-between items-center">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" type="button" disabled={isSubmitting}>
                      Eliminar cuenta
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Estás seguro de eliminar tu cuenta?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta acción no se puede deshacer. La base de datos será eliminada, se perderán todos los datos asociados a este negocio.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={() => resetDatabase()}>Eliminar cuenta</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Spinner className="mr-2" />}
                  Guardar cambios
                </Button>
              </div>
              <FieldDescription>
                Esta acción no se puede deshacer. La base de datos será eliminada, se perderán todos los datos asociados a este negocio.
              </FieldDescription>
            </Field>
          </FieldGroup>
        </FieldSet>
      </form>
    </div>
  );
}