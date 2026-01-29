/**
 * PDF SERVICE - HITRO
 * 
 * Serwis do generowania raportów PDF
 * Używa jsPDF dla generowania PDF w przeglądarce
 */

import { Order } from '../App';

export type CancellationReportData = {
  order: Order;
  refundAmount: number;
  completedTasksValue: number;
  totalPaid: number;
  cancelledBy: string;
  cancelledAt: string;
  reason?: string;
  clientName: string;
  clientEmail: string;
};

class PDFService {
  /**
   * Generate cancellation report PDF
   */
  async generateCancellationReport(data: CancellationReportData): Promise<void> {
    // Dynamically import jsPDF (only when needed)
    const { default: jsPDF } = await import('jspdf');

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 20;

    // Helper function to add text
    const addText = (text: string, fontSize: number = 12, isBold: boolean = false) => {
      doc.setFontSize(fontSize);
      doc.setFont('helvetica', isBold ? 'bold' : 'normal');
      doc.text(text, 20, yPosition);
      yPosition += fontSize * 0.5 + 2;
    };

    const addLine = () => {
      doc.setDrawColor(200, 200, 200);
      doc.line(20, yPosition, pageWidth - 20, yPosition);
      yPosition += 10;
    };

    // Header
    doc.setFillColor(79, 70, 229); // Indigo-600
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('HITRO', 20, 20);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Potwierdzenie Anulowania Projektu', 20, 30);

    // Reset text color
    doc.setTextColor(0, 0, 0);
    yPosition = 60;

    // Document title
    addText('RAPORT ANULOWANIA ZAMÓWIENIA', 18, true);
    yPosition += 5;
    addLine();

    // Order information
    addText('INFORMACJE O ZAMÓWIENIU', 14, true);
    yPosition += 2;

    addText(`Numer zamówienia: ${data.order.orderNumber || data.order.id}`, 11);
    addText(`Klient: ${data.clientName}`, 11);
    addText(`Email: ${data.clientEmail}`, 11);
    addText(`Pakiet: ${data.order.packageName}`, 11);
    addText(`Data zamówienia: ${new Date(data.order.createdAt).toLocaleDateString('pl-PL')}`, 11);
    yPosition += 5;
    addLine();

    // Cancellation details
    addText('SZCZEGÓŁY ANULOWANIA', 14, true);
    yPosition += 2;

    addText(`Data anulowania: ${new Date(data.cancelledAt).toLocaleDateString('pl-PL')} ${new Date(data.cancelledAt).toLocaleTimeString('pl-PL')}`, 11);
    addText(`Anulowane przez: ${data.cancelledBy}`, 11);
    
    if (data.reason) {
      addText(`Powód: ${data.reason}`, 11);
    }
    
    yPosition += 5;
    addLine();

    // Financial summary
    addText('PODSUMOWANIE FINANSOWE', 14, true);
    yPosition += 2;

    const currency = data.order.currency || 'PLN';
    const formatCurrency = (amount: number) => 
      `${amount.toFixed(2)} ${currency}`;

    // Table-like structure
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);

    const lineHeight = 7;
    const col1X = 20;
    const col2X = pageWidth - 60;

    doc.text('Zapłacono łącznie:', col1X, yPosition);
    doc.setFont('helvetica', 'bold');
    doc.text(formatCurrency(data.totalPaid), col2X, yPosition);
    yPosition += lineHeight;

    doc.setFont('helvetica', 'normal');
    doc.text('Wartość wykonanych zadań:', col1X, yPosition);
    doc.setFont('helvetica', 'bold');
    doc.text(formatCurrency(data.completedTasksValue), col2X, yPosition);
    yPosition += lineHeight + 5;

    // Refund amount (highlighted)
    doc.setFillColor(220, 252, 231); // Green-100
    doc.rect(15, yPosition - 5, pageWidth - 30, 15, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('KWOTA ZWROTU:', col1X, yPosition + 5);
    doc.setFontSize(14);
    doc.setTextColor(21, 128, 61); // Green-700
    doc.text(formatCurrency(data.refundAmount), col2X, yPosition + 5);
    doc.setTextColor(0, 0, 0);
    
    yPosition += 20;
    addLine();

    // Tasks summary
    if (data.order.tasks && data.order.tasks.length > 0) {
      addText('ZADANIA', 14, true);
      yPosition += 2;

      const doneTasksCount = data.order.tasks.filter(t => t.status === 'DONE').length;
      const cancelledTasksCount = data.order.tasks.filter(t => t.status === 'CANCELLED').length;
      const totalTasksCount = data.order.tasks.length;

      addText(`Ukończone: ${doneTasksCount}/${totalTasksCount}`, 11);
      addText(`Anulowane: ${cancelledTasksCount}/${totalTasksCount}`, 11);
      
      yPosition += 5;
      addLine();
    }

    // Terms and conditions
    addText('WARUNKI ZWROTU', 14, true);
    yPosition += 2;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const terms = [
      '• Zwrot zostanie przetworzony w ciągu 5-7 dni roboczych.',
      '• Środki zostaną zwrócone na konto, z którego dokonano płatności.',
      '• Kwota zwrotu nie obejmuje wynagrodzenia za zadania już wykonane.',
      '• W przypadku pytań, skontaktuj się z nami: support@hitro.app',
    ];

    terms.forEach(term => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(term, 20, yPosition, { maxWidth: pageWidth - 40 });
      yPosition += 6;
    });

    // Footer
    const footerY = doc.internal.pageSize.getHeight() - 20;
    doc.setFontSize(9);
    doc.setTextColor(128, 128, 128);
    doc.text(
      `Wygenerowano: ${new Date().toLocaleDateString('pl-PL')} ${new Date().toLocaleTimeString('pl-PL')}`,
      20,
      footerY
    );
    doc.text(
      'Hitro - Uber Eats dla produkcji filmowej',
      pageWidth - 20,
      footerY,
      { align: 'right' }
    );

    // Save PDF
    const filename = `Anulowanie_${data.order.orderNumber || data.order.id}_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(filename);

    console.log('✅ PDF generated:', filename);
  }

  /**
   * Generate refund confirmation PDF
   */
  async generateRefundConfirmation(data: {
    orderNumber: string;
    clientName: string;
    refundAmount: number;
    currency: string;
    processedAt: string;
    paymentMethod: string;
  }): Promise<void> {
    const { default: jsPDF } = await import('jspdf');

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 20;

    // Header
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('HITRO', 20, 20);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Potwierdzenie Zwrotu Środków', 20, 30);

    doc.setTextColor(0, 0, 0);
    yPosition = 70;

    // Content
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('POTWIERDZENIE ZWROTU', 20, yPosition);
    yPosition += 15;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Klient: ${data.clientName}`, 20, yPosition);
    yPosition += 10;
    doc.text(`Zamówienie: ${data.orderNumber}`, 20, yPosition);
    yPosition += 10;
    doc.text(`Data przetworzenia: ${new Date(data.processedAt).toLocaleDateString('pl-PL')}`, 20, yPosition);
    yPosition += 20;

    // Refund box
    doc.setFillColor(220, 252, 231);
    doc.rect(15, yPosition - 10, pageWidth - 30, 40, 'F');
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('KWOTA ZWROTU:', 20, yPosition);
    yPosition += 15;
    
    doc.setFontSize(24);
    doc.setTextColor(21, 128, 61);
    doc.text(`${data.refundAmount.toFixed(2)} ${data.currency}`, 20, yPosition);
    doc.setTextColor(0, 0, 0);
    yPosition += 30;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Metoda płatności: ${data.paymentMethod}`, 20, yPosition);
    yPosition += 10;
    doc.text('Środki zostaną zwrócone w ciągu 5-7 dni roboczych.', 20, yPosition);

    // Save
    const filename = `Zwrot_${data.orderNumber}_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(filename);
  }
}

export const pdfService = new PDFService();
