// src/lib/transaction-exporter.ts
import * as XLSX from "xlsx";
import type { TransactionModel } from "@/models/transaction.model";

/** 📤 بيصدّر المعاملات لملف Excel بنفس أعمدة الجدول */
export class TransactionExporter {
  private static readonly COLUMN_WIDTHS = [
    { wch: 14 }, // Date
    { wch: 20 }, // User
    { wch: 12 }, // Type
    { wch: 30 }, // From / To
    { wch: 30 }, // Description
    { wch: 10 }, // Currency
    { wch: 14 }, // Amount
    { wch: 12 }, // Status
  ];

  static download(transactions: readonly TransactionModel[]): void {
    const worksheet = XLSX.utils.json_to_sheet(transactions.map((t) => t.toExportRow()));
    worksheet["!cols"] = TransactionExporter.COLUMN_WIDTHS;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");

    const dateStamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `lnf-pay-transactions-${dateStamp}.xlsx`);
  }
}
