import jsPDF from 'jspdf';
import type { InvoiceData } from '@/lib/actions/invoice';

export function generateInvoicePDF(invoice: InvoiceData) {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    let y = 20;

    // Header
    pdf.setFontSize(24);
    pdf.text('INVOICE', 20, y);

    pdf.setFontSize(12);
    y += 10;
    pdf.text(invoice.invoiceNumber, 20, y);

    y += 5;
    pdf.setFontSize(10);
    pdf.text(new Date(invoice.orderDate).toLocaleDateString(), 20, y);

    // Customer Info
    y += 15;
    pdf.setFontSize(10);
    pdf.text('BILL TO:', 20, y);
    y += 5;
    pdf.text(invoice.customer.name || 'Guest', 20, y);
    y += 5;
    pdf.text(invoice.customer.email, 20, y);

    // From Info
    y = 50;
    pdf.text('FROM:', pageWidth - 60, y);
    y += 5;
    pdf.text('Nike Store', pageWidth - 60, y);
    y += 5;
    pdf.text('support@nike.com', pageWidth - 60, y);

    // Items Table
    y = 80;
    pdf.setFontSize(12);
    pdf.text('Items', 20, y);

    y += 8;
    pdf.setFontSize(9);
    // Table headers
    pdf.text('Item', 20, y);
    pdf.text('SKU', 80, y);
    pdf.text('Qty', 130, y);
    pdf.text('Price', 150, y);
    pdf.text('Total', 170, y);

    y += 2;
    pdf.line(20, y, pageWidth - 20, y);

    // Table rows
    invoice.items.forEach(item => {
        y += 7;
        pdf.text(item.name.substring(0, 30), 20, y);
        pdf.text(item.sku, 80, y);
        pdf.text(item.quantity.toString(), 130, y);
        pdf.text(`$${item.unitPrice}`, 150, y);
        pdf.text(`$${item.totalPrice}`, 170, y);
    });

    // Totals
    y += 10;
    pdf.line(20, y, pageWidth - 20, y);

    y += 7;
    pdf.text('Subtotal:', 130, y);
    pdf.text(`$${invoice.subtotal}`, 170, y);

    y += 7;
    pdf.text('Tax (15%):', 130, y);
    pdf.text(`$${invoice.tax}`, 170, y);

    y += 7;
    pdf.setFontSize(12);
    pdf.text('TOTAL:', 130, y);
    pdf.text(`$${invoice.total}`, 170, y);

    // Footer
    y += 20;
    pdf.setFontSize(9);
    pdf.text('Thank you for your business!', pageWidth / 2, y, { align: 'center' });
    y += 5;
    pdf.text('For questions, contact: support@nike.com', pageWidth / 2, y, { align: 'center' });

    // Download
    pdf.save(`invoice-${invoice.invoiceNumber}.pdf`);
}