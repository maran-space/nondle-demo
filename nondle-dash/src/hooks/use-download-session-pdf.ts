import { useCallback } from 'react';
import { generateAndDownloadSessionPdf } from '@/lib/download-session-pdf';
import { getSessionReportForPdfClient } from '@/lib/db/client-actions';
import { toast } from 'sonner';

/**
 * Hook para descargar el informe PDF de una sesión
 */
export function useDownloadSessionPdf() {
  const downloadSessionPdf = useCallback(async (sessionId: string) => {
    try {
      const result = await getSessionReportForPdfClient(sessionId);

      if (!result.success) {
        console.error('Error al obtener el reporte:', result.error);
        toast.error('Error al generar el informe');
        return;
      }

      if (!result.report) {
        toast.error('No se encontraron datos para generar el informe');
        return;
      }

      // Generar y descargar el PDF
      generateAndDownloadSessionPdf(result.report);
      toast.success('Informe descargado correctamente');
    } catch (error) {
      console.error('Error descargando PDF:', error);
      toast.error('Error al descargar el informe');
    }
  }, []);

  return { downloadSessionPdf };
}
