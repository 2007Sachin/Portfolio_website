'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const limit = 1024 * 1024;
  const pageSize = 50;
  const keys = ['orders', 'receipts', 'invoices'];
  const labels = {orders: 'Purchase orders', receipts: 'Goods receipts', invoices: 'Supplier invoices'};
  const flagLabels = {
    DUPLICATE_INVOICE_LINE: 'Duplicate invoice line',
    DUPLICATE_ON_SAME_PO_LINE: 'Duplicate elsewhere on this purchase-order line',
    MISSING_PO_LINE: 'No matching purchase-order line',
    NO_RECEIPT: 'No matching receipt',
    BILLED_ABOVE_RECEIPTS: 'Cumulative billed quantity exceeds receipts',
    BILLED_ABOVE_ORDER: 'Cumulative billed quantity exceeds order',
    CURRENCY_MISMATCH: 'Invoice and order currencies differ',
    UNIT_PRICE_MISMATCH: 'Billed unit price differs from order'
  };
  let current = null;
  let page = 0;
  let running = false;
  const node = (type, text, cls) => {
    const el = document.createElement(type);
    if (text !== undefined) el.textContent = String(text);
    if (cls) el.className = cls;
    return el;
  };
  const value = (x) => x === null || x === undefined ? '—' : String(x);

  function clearResult() {
    current = null;
    page = 0;
    $('result').hidden = true;
    $('rows').replaceChildren();
    $('notes').replaceChildren();
    $('filter').value = 'ALL';
  }

  function resetStatus() {
    $('error').textContent = '';
    $('error').hidden = true;
    $('progress').textContent = '';
  }

  function showError(message) {
    $('error').textContent = message;
    $('error').hidden = false;
  }

  function busy(on) {
    running = on;
    $('file-controls').disabled = on;
    $('sample').disabled = on;
    $('file-form').setAttribute('aria-busy', String(on));
  }

  function flagCell(record) {
    const cell = node('td');
    const flags = record.reasons ? record.reasons.split(' | ') : [];
    if (flags.length) {
      const list = node('ul');
      for (const flag of flags) list.append(node('li', flagLabels[flag] || flag));
      cell.append(list);
    } else cell.append(node('span', 'No flag from these files'));
    const details = node('details');
    details.append(node('summary', 'Line details'));
    const list = node('dl');
    for (const [name, v] of [
      ['Invoice date', record.invoice_date],
      ['Ordered quantity', record.ordered_qty],
      ['Received quantity', record.received_qty],
      ['Cumulative billed', record.cumulative_billed],
      ['Additional units over receipts', record.units_over_received_on_this_line],
      ['Additional units over order', record.units_over_ordered_on_this_line],
      ['PO unit price', record.po_unit_price],
      ['Invoice unit price', record.invoice_unit_price === null ? null : record.invoice_unit_price + ' ' + record.currency],
      ['Unit-price difference', record.unit_price_difference],
      ['Invoice CSV row', record.source_row]
    ]) {
      const row = node('div');
      row.append(node('dt', name + ':'), node('dd', value(v)));
      list.append(row);
    }
    details.append(list);
    cell.append(details);
    return cell;
  }

  function rowNode(record) {
    const tr = node('tr');
    const status = node('td');
    const review = record.status === 'REVIEW';
    status.append(node('span', review ? 'Needs review' : 'No exception', 'tag ' + (review ? 'review' : 'matched')));
    const invoice = node('td', record.invoice + ' · ' + record.invoice_line);
    invoice.append(node('small', record.supplier));
    const po = node('td', record.po + ' · ' + record.po_line);
    tr.append(status, invoice, po, node('td', record.billed_qty), flagCell(record));
    return tr;
  }

  function renderRows() {
    if (!current) return;
    const filter = $('filter').value;
    const filtered = filter === 'ALL' ? current.rows : current.rows.filter((r) => r.status === filter);
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pages - 1);
    $('prev').disabled = page === 0;
    $('next').disabled = page >= pages - 1;
    const start = page * pageSize;
    const end = Math.min(start + pageSize, filtered.length);
    $('page-label').textContent = filtered.length ? (start + 1) + '–' + end + ' of ' + filtered.length : '0 lines';
    const segment = filtered.slice(start, end);
    const fragment = document.createDocumentFragment();
    for (const record of segment) fragment.append(rowNode(record));
    if (!segment.length) {
      const tr = node('tr');
      const td = node('td', 'No lines in this view.');
      td.colSpan = 5;
      tr.append(td);
      fragment.append(tr);
    }
    $('rows').replaceChildren(fragment);
  }

  function showResult(result, isSample) {
    current = result;
    for (const k of ['total', 'review', 'matched']) $(k).textContent = String(result.summary[k]);
    $('mode').textContent = isSample ? 'Fictional sample data · No file uploaded' : 'Your local files · No file uploaded';
    $('notes').replaceChildren(...result.notes.map((n) => node('li', n)));
    $('result').hidden = false;
    renderRows();
    $('progress').textContent = 'Check complete. ' + result.summary.review + ' of ' + result.summary.total + ' invoice lines need review.';
    $('result-title').focus();
  }

  async function run(isSample) {
    if (running) return;
    clearResult();
    resetStatus();
    busy(true);
    $('progress').textContent = isSample ? 'Checking the sample…' : 'Reading and checking files locally…';
    try {
      if (typeof invoiceCheck !== 'function') throw Error('The checker could not load. Open this page with engine.js in the same folder.');
      let input;
      if (isSample) {
        if (typeof INVOICE_SAMPLE === 'undefined' || keys.some((key) => typeof INVOICE_SAMPLE[key] !== 'string')) {
          throw Error('Sample files did not load. You can still choose your own three CSVs.');
        }
        $('file-form').reset();
        input = INVOICE_SAMPLE;
      } else {
        const files = keys.map((key) => $(key).files[0]);
        for (let i = 0; i < files.length; i++) {
          if (!files[i]) throw Error('Choose a CSV for ' + labels[keys[i]].toLowerCase() + '.');
          if (files[i].size > limit) throw Error(labels[keys[i]] + ': the file is larger than 1 MiB.');
        }
        const texts = await Promise.all(files.map(async (file, i) => {
          try {
            const text = await file.text();
            if (text.includes('\uFFFD')) throw Error('Invalid encoding');
            return text;
          } catch {
            throw Error(labels[keys[i]] + ': the file could not be read as UTF-8.');
          }
        }));
        input = Object.fromEntries(keys.map((key, i) => [key, texts[i]]));
      }
      showResult(invoiceCheck(input), isSample);
    } catch (err) {
      $('progress').textContent = '';
      showError(err instanceof Error ? err.message : 'The files could not be checked.');
    } finally {
      busy(false);
    }
  }

  $('file-form').addEventListener('submit', (event) => { event.preventDefault(); run(false); });
  $('sample').addEventListener('click', () => run(true));
  $('clear').addEventListener('click', () => {
    $('file-form').reset();
    clearResult();
    resetStatus();
    $('progress').textContent = 'Files and results cleared from the page.';
  });
  for (const key of keys) $(key).addEventListener('change', () => {
    clearResult();
    resetStatus();
  });
  $('filter').addEventListener('change', () => { page = 0; renderRows(); });
  $('prev').addEventListener('click', () => { page--; renderRows(); });
  $('next').addEventListener('click', () => { page++; renderRows(); });
  $('download').addEventListener('click', () => {
    if (!current) return;
    const url = URL.createObjectURL(new Blob([current.csv], {type: 'text/csv;charset=utf-8'}));
    const link = node('a');
    link.href = url;
    link.download = 'invoice-check-results.csv';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
