# Invoice Check: setup and CSV columns

Invoice Check compares what you ordered, what arrived, and what you were charged. It returns a CSV you can review or send to the person who can resolve a discrepancy. A matched line is **not approval to pay**.

## Pick how to run it

- **Browser checker:** Open the portfolio's **Try the checker** page. Run the sample, or select your three CSVs. The page reads them on your device. It doesn't send those CSVs to the website. Download the report if you need to keep it.
- **n8n starter workflow:** Download `Invoice_Check_n8n.json`. In n8n choose **Import from File**, then **Execute workflow**. The workflow comes with fictional CSVs. In **Review report**, look at **JSON** for the checks or **Binary** to download `invoice-review.csv`. No API key, community node, or internet call is needed to run the sample.
- **Optional private upload form:** Download `Invoice_Check_Private_Form_n8n.json`, import it, and create your own **HTTP Basic Auth** credential for **Private upload**. Test with the sample CSVs on an instance protected by HTTPS and network/access restrictions. Do not publish an unprotected upload form or use the test form for real supplier data. The starter and browser checker work without making an upload endpoint.

## Prepare your three exports

Save each as comma-separated UTF-8 with a header, up to 1 MiB and 5,000 data rows per file. Additional columns are ignored. Use consistent IDs, positive whole-number quantities, prices with no thousands separators and at most two decimal places, and three uppercase currency letters (for example INR). Enter invoice dates as YYYY-MM-DD. Use one consistent unit of measure for each order line throughout the three files: this tool does not convert boxes to units.

| File | Required columns |
| --- | --- |
| Purchase orders | supplier, po, po_line, qty_ordered, unit_price, currency |
| Goods received | supplier, po, po_line, receipt, receipt_line, qty_received |
| Invoice lines | supplier, invoice, invoice_line, invoice_date, po, po_line, qty_billed, unit_price, currency |

Include all invoices allocated to those order lines, not just the latest invoice, so split bills can be checked against cumulative quantities. Use one consistent receipts snapshot. It is not a historical check of what had arrived on the invoice date. An empty receipts file may have just the header; missing receipts will be flagged. Inspect any rejected file before retrying.

## Read the report

- `BILLED_ABOVE_RECEIPTS`: this line added units beyond the recorded receipts. Any excess already flagged on an earlier line is not counted a second time.
- `BILLED_ABOVE_ORDER`: this line added units beyond the quantity ordered. Do not add this to the receipt exception: they may refer to the same units.
- `UNIT_PRICE_MISMATCH`: billed minus ordered **per unit**, within the same currency. This template flags either direction with no tolerance.
- `DUPLICATE_INVOICE_LINE`: repeated supplier + invoice number + invoice line in the input. The affected order line is held from cumulative matching; reconcile duplicates before rerunning.
- `MISSING_PO_LINE`, `NO_RECEIPT`, and `CURRENCY_MISMATCH` require review, too.

The sample has seven invoice rows. Six are marked for review and one matches. These are fictional checks, not a measurement of savings or accuracy on company records.

The workflow does not look up past invoices or approve or pay bills. It does not handle credits, tax, freight, currency conversion, partial receipt reversals, or amount tolerances. Validate the report against your source records and follow your organization's review process. The optional upload flow processes files on **your** n8n instance; configure its access, file-size limits, and retention before using it with real data.

Sources: [Microsoft Learn: accounts payable invoice matching](https://learn.microsoft.com/en-us/dynamics365/finance/accounts-payable/accounts-payable-invoice-matching) · [Oracle: match approval levels](https://docs.oracle.com/en/cloud/saas/procurement/26a/oapro/match-approval-level-options.html) · [n8n import/export](https://docs.n8n.io/workflows/export-import/).
