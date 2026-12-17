globalThis.INVOICE_SAMPLE = {
  "orders": "supplier,po,po_line,qty_ordered,unit_price,currency\nSUP-01,PO-41,1,20,100.00,INR\nSUP-02,PO-42,1,15,50.00,INR\nSUP-03,PO-43,1,8,90.00,INR\nSUP-04,PO-44,1,4,25.00,INR\n",
  "receipts": "supplier,po,po_line,receipt,receipt_line,qty_received\nSUP-01,PO-41,1,GR-10,1,10\nSUP-02,PO-42,1,GR-20,1,3\nSUP-02,PO-42,1,GR-21,1,7\nSUP-03,PO-43,1,GR-30,1,8\n",
  "invoices": "supplier,invoice,invoice_line,invoice_date,po,po_line,qty_billed,unit_price,currency\nSUP-01,INV-190,1,2026-10-12,PO-41,1,15,120.00,INR\nSUP-02,INV-201,1,2026-10-12,PO-42,1,5,50.00,INR\nSUP-02,INV-202,1,2026-10-13,PO-42,1,6,50.00,INR\nSUP-03,INV-301,1,2026-10-12,PO-43,1,4,90.00,INR\nSUP-03,INV-301,1,2026-10-12,PO-43,1,4,90.00,INR\nSUP-04,INV-401,1,2026-10-12,PO-44,1,4,25.00,INR\nSUP-05,INV-501,1,2026-10-12,PO-45,1,3,30.00,INR\n"
};
