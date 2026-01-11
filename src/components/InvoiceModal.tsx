"use client";

import React from "react";
import { X, Download, FileText } from "lucide-react";
import type { InvoiceData } from "@/lib/actions/invoice";
import { generateInvoicePDF } from '@/lib/utils/generatePDF';

interface InvoiceModalProps {
    invoice: InvoiceData;
    onClose: () => void;
}

export default function InvoiceModal({ invoice, onClose }: InvoiceModalProps) {
    const handleDownload = () => {
        generateInvoicePDF(invoice);
        // Get the invoice content
        const content = `
INVOICE
${invoice.invoiceNumber}
Date: ${new Date(invoice.orderDate).toLocaleDateString()}

BILL TO:
${invoice.customer.name || "Guest"}
${invoice.customer.email}

FROM:
Nike Store
support@nike.com

ITEMS:
${invoice.items.map(item =>
            `${item.name} (${item.sku}) - Qty: ${item.quantity} - $${item.unitPrice} - Total: $${item.totalPrice}`
        ).join('\n')}

Subtotal: $${invoice.subtotal}
Tax (15%): $${invoice.tax}
TOTAL: $${invoice.total}

Thank you for your business!
For questions, contact: support@nike.com
    `;

        // Create a blob and download
        const blob = new Blob([content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `invoice-${invoice.invoiceNumber}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        const printWindow = window.open("", "_blank");
        if (!printWindow) return;

        printWindow.document.write(`
      <html>
        <head>
          <title>Invoice ${invoice.invoiceNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            .header { margin-bottom: 40px; }
            .invoice-number { font-size: 24px; font-weight: bold; }
            .info-section { margin: 20px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background-color: #f5f5f5; font-weight: bold; }
            .totals { margin-top: 20px; text-align: right; }
            .totals div { margin: 8px 0; }
            .total { font-size: 20px; font-weight: bold; }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

        printWindow.document.close();
        printWindow.print();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-3xl rounded-xl bg-light-100 shadow-xl max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-light-100 border-b border-light-300 p-6 flex items-center justify-between">
                    <h2 className="text-heading-3 text-dark-900">Invoice</h2>
                    <div className="flex gap-2">
                        <button
                            onClick={handleDownload}
                            className="inline-flex items-center gap-2 rounded-full border border-light-300 px-4 py-2 text-body-medium text-dark-900 transition hover:border-dark-500"
                        >
                            <Download className="h-4 w-4" />
                            Download
                        </button>
                        <button
                            onClick={onClose}
                            className="rounded-full p-2 transition hover:bg-light-200"
                            aria-label="Close"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                <div id="invoice-content" className="p-6">
                    {/* Header */}
                    <div className="mb-8 flex items-start justify-between">
                        <div>
                            <FileText className="mb-2 h-12 w-12 text-dark-900" />
                            <h1 className="text-heading-2 text-dark-900">INVOICE</h1>
                        </div>
                        <div className="text-right">
                            <p className="text-body-medium text-dark-900">{invoice.invoiceNumber}</p>
                            <p className="text-caption text-dark-700">
                                {new Date(invoice.orderDate).toLocaleDateString("en-US", {
                                    month: "long",
                                    day: "numeric",
                                    year: "numeric",
                                })}
                            </p>
                        </div>
                    </div>

                    {/* Customer Info */}
                    <div className="mb-8 grid grid-cols-2 gap-6">
                        <div>
                            <p className="mb-2 text-caption text-dark-700">Billed To:</p>
                            <p className="text-body-medium text-dark-900">{invoice.customer.name || "Guest"}</p>
                            <p className="text-body text-dark-700">{invoice.customer.email}</p>
                        </div>
                        <div>
                            <p className="mb-2 text-caption text-dark-700">From:</p>
                            <p className="text-body-medium text-dark-900">Nike Store</p>
                            <p className="text-body text-dark-700">support@nike.com</p>
                        </div>
                    </div>

                    {/* Items Table */}
                    <table className="w-full">
                        <thead>
                        <tr className="border-b-2 border-dark-900">
                            <th className="pb-3 text-left text-caption text-dark-900">Item</th>
                            <th className="pb-3 text-left text-caption text-dark-900">SKU</th>
                            <th className="pb-3 text-center text-caption text-dark-900">Qty</th>
                            <th className="pb-3 text-right text-caption text-dark-900">Price</th>
                            <th className="pb-3 text-right text-caption text-dark-900">Total</th>
                        </tr>
                        </thead>
                        <tbody>
                        {invoice.items.map((item, index) => (
                            <tr key={index} className="border-b border-light-300">
                                <td className="py-3 text-body text-dark-900">{item.name}</td>
                                <td className="py-3 text-caption text-dark-700">{item.sku}</td>
                                <td className="py-3 text-center text-body text-dark-900">{item.quantity}</td>
                                <td className="py-3 text-right text-body text-dark-900">${item.unitPrice}</td>
                                <td className="py-3 text-right text-body-medium text-dark-900">${item.totalPrice}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    {/* Totals */}
                    <div className="mt-6 flex justify-end">
                        <div className="w-64 space-y-2">
                            <div className="flex justify-between text-body text-dark-700">
                                <span>Subtotal:</span>
                                <span>${invoice.subtotal}</span>
                            </div>
                            <div className="flex justify-between text-body text-dark-700">
                                <span>Tax (15%):</span>
                                <span>${invoice.tax}</span>
                            </div>
                            <div className="flex justify-between border-t-2 border-dark-900 pt-2 text-heading-3 text-dark-900">
                                <span>Total:</span>
                                <span>${invoice.total}</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-12 border-t border-light-300 pt-6 text-center text-caption text-dark-700">
                        <p>Thank you for your business!</p>
                        <p className="mt-2">For questions about this invoice, please contact support@nike.com</p>
                    </div>
                </div>
            </div>
        </div>
    );
}