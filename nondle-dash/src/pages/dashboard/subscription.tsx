import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { IconCrown } from "@tabler/icons-react";
import { openUrl } from "@tauri-apps/plugin-opener";

export function SubscriptionPage() {
  return <div className="p-6 flex items-center justify-center h-dvh">
    <FieldSet className="w-md">
      <FieldLegend>Mi suscripción</FieldLegend>
      <FieldDescription>Estas usando una versión de prueba, esta aplicación es totalmente gratuita, y puedes obtenerlo en <a href="https://nondle.vercel.app" target="_blank" rel="noopener noreferrer">https://nondle.vercel.app</a>.
        Para brindar apoyo al desarrollador, puedes hacerlo desde la pagina web.</FieldDescription>
      <FieldGroup>
        <Field className="justify-center" orientation={'horizontal'}>
          <Button onClick={async () => await openUrl('https://nondle.vercel.app')}><IconCrown/> Adquirir Nondle Online</Button>
        </Field>
        <Field>
          <FieldDescription>
            Con Nondle Online, puedes maneja tus ventas desde cualquier parte del mundo, observa tus ventas en tiempo real, obten reportes automaticos y mucho más.
          </FieldDescription>
        </Field>
      </FieldGroup>
    </FieldSet>
  </div>;
}
