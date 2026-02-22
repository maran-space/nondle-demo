import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { IconDashboard, IconUser } from "@tabler/icons-react";

export function CustomersPage() {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-center h-dvh">
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant='icon'>
          <IconUser />
        </EmptyMedia>
        <EmptyTitle>Funcionalidad no disponible</EmptyTitle>
        <EmptyDescription>Esta funcionalidad aún no está disponible</EmptyDescription>
        <EmptyContent>
          <Button variant="outline" onClick={() => navigate('/dashboard', { replace: true })}>
            <IconDashboard />
            Regresar al dashboard
          </Button>
        </EmptyContent>
      </EmptyHeader>
    </Empty>
  </div>
  );
}
