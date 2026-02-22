/**
 * Genera y descarga un PDF con el informe de ventas de una sesión
 * Muestra los productos vendidos y totales durante la sesión
 */

import jsPDF from 'jspdf';
import { formatCurrency } from '@/lib/currency';

interface SaleItem {
  id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface SessionReport {
  sessionId: string;
  userName: string;
  branchName: string;
  startDate: string;
  endDate: string | null;
  items: SaleItem[];
  totals: {
    cash: number;
    card: number;
    digital_wallet: number;
    transfer: number;
    total: number;
  };
  business?: {
    name: string;
    taxId?: string;
  };
}

function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '-';
  try {
    return new Date(dateString).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(dateString);
  }
}

function formatDuration(startDate: string, endDate: string | null): string {
  if (!endDate) return 'En curso';

  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffMs = end.getTime() - start.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;

    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  } catch {
    return '-';
  }
}

export function generateAndDownloadSessionPdf(report: SessionReport): void {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const margin = 15;
  let yPosition = margin;
  const contentWidth = pageWidth - 2 * margin;

  // Configurar fuentes
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);

  // Título
  pdf.text('INFORME DE SESIÓN', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 8;

  // Información del negocio
  if (report.business?.name) {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text(report.business.name, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 5;
    
    if (report.business.taxId) {
      pdf.text(`RUC: ${report.business.taxId}`, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 5;
    }
  }

  yPosition += 2;

  // Línea divisoria
  pdf.setLineWidth(0.5);
  pdf.setDrawColor(100, 100, 100);
  pdf.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 8;

  // Información de la sesión
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);

  const sessionInfo = [
    [`Usuario: ${report.userName}`, `Sucursal: ${report.branchName}`],
    [`Inicio: ${formatDate(report.startDate)}`, `Fin: ${formatDate(report.endDate)}`],
    [`Duración: ${formatDuration(report.startDate, report.endDate)}`, ''],
  ];

  for (const [left, right] of sessionInfo) {
    pdf.text(left, margin, yPosition);
    if (right) {
      pdf.text(right, pageWidth / 2, yPosition);
    }
    yPosition += 5;
  }

  yPosition += 3;

  // Línea divisoria
  pdf.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 8;

  // Tabla de productos
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);

  // Encabezados de tabla
  const colWidths = {
    product: contentWidth * 0.35,
    quantity: contentWidth * 0.15,
    unitPrice: contentWidth * 0.25,
    subtotal: contentWidth * 0.25,
  };

  const headerY = yPosition;
  pdf.text('Producto', margin, headerY);
  pdf.text('Cant.', margin + colWidths.product, headerY, { align: 'center' });
  pdf.text('P. Unitario', margin + colWidths.product + colWidths.quantity, headerY, { align: 'right' });
  pdf.text('Subtotal', margin + contentWidth, headerY, { align: 'right' });

  yPosition += 6;

  // Línea bajo encabezados
  pdf.setLineWidth(0.3);
  pdf.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 3;

  // Contenido de tabla
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);

  const pageHeightLimit = 270; // Límite de altura para nueva página

  for (const item of report.items) {
    // Verificar si necesitamos una nueva página
    if (yPosition > pageHeightLimit) {
      pdf.addPage();
      yPosition = margin;
    }

    // Nombre del producto (puede ser multilinea)
    const productLines = pdf.splitTextToSize(item.product_name, colWidths.product - 2);
    const itemHeight = productLines.length * 4;

    // Dibujar las líneas del producto
    pdf.text(productLines, margin + 1, yPosition);
    pdf.text(String(item.quantity), margin + colWidths.product, yPosition + (itemHeight / 2), { align: 'center' });
    pdf.text(formatCurrency(item.unit_price), margin + colWidths.product + colWidths.quantity, yPosition + (itemHeight / 2), { align: 'right' });
    pdf.text(formatCurrency(item.subtotal), margin + contentWidth, yPosition + (itemHeight / 2), { align: 'right' });

    yPosition += itemHeight + 2;
  }

  // Línea divisoria final de tabla
  pdf.setLineWidth(0.3);
  pdf.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 5;

  // Resumen de totales
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);

  const totalsData = [
    { label: 'Efectivo:', amount: report.totals.cash },
    { label: 'Tarjeta:', amount: report.totals.card },
    { label: 'Billetera Digital:', amount: report.totals.digital_wallet },
    { label: 'Transferencia:', amount: report.totals.transfer },
  ];

  for (const item of totalsData) {
    if (item.amount > 0) {
      pdf.text(item.label, pageWidth - margin - 60, yPosition, { align: 'left' });
      pdf.text(formatCurrency(item.amount), pageWidth - margin, yPosition, { align: 'right' });
      yPosition += 5;
    }
  }

  // Total general
  yPosition += 2;
  pdf.setLineWidth(0.5);
  pdf.line(pageWidth - margin - 60, yPosition, pageWidth - margin, yPosition);
  yPosition += 5;

  pdf.setFontSize(11);
  pdf.text('TOTAL:', pageWidth - margin - 60, yPosition, { align: 'left' });
  pdf.text(formatCurrency(report.totals.total), pageWidth - margin, yPosition, { align: 'right' });

  // Descargar PDF
  const fileName = `informe-sesion-${new Date(report.startDate).toISOString().split('T')[0]}.pdf`;
  pdf.save(fileName);
}
