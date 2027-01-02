import { formatDate, formatNumber } from '@angular/common';
import { Appointment } from './appointment';

/**
 * Prints a small appointment slip for the patient, with their serial number.
 * It is drawn in a hidden frame, so the rest of the page is not printed.
 */
export function printSlip(appointment: Appointment, locale: string, document: Document): void {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
  document.body.append(frame);

  const win = frame.contentWindow!;
  win.document.open();
  win.document.write(slipHtml(appointment, locale));
  win.document.close();

  const remove = () => frame.remove();
  win.addEventListener('afterprint', remove, { once: true });
  // Some browsers do not report the end of printing: tidy up later anyway.
  setTimeout(remove, 60_000);
  win.focus();
  win.print();
}

function slipHtml(a: Appointment, locale: string): string {
  const rows: [string, string][] = [
    ['Patient', a.patientName],
    ['Patient ID', a.patientId],
    ['Phone', a.phone],
    ['Service', a.treatment],
    ['Dentist', a.dentist.name],
    ['Date', formatDate(a.time, 'EEE, MMM d, y', locale)],
    ['Time', formatDate(a.time, 'hh:mm a', locale)],
    ['Visit fee', `৳ ${formatNumber(a.fee, locale)}`],
  ];
  return `<!doctype html>
<html><head><meta charset="utf-8"><title>Appointment Slip</title>
<style>
  @page { size: 80mm auto; margin: 6mm; }
  body { font: 13px/1.4 system-ui, sans-serif; color: #0f172a; margin: 0; }
  h1 { font-size: 18px; margin: 0; }
  .muted { color: #64748b; }
  .serial { margin: 14px 0; padding: 10px; border: 2px dashed #0f172a; text-align: center; }
  .serial b { display: block; font-size: 36px; line-height: 1.1; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 4px 0; vertical-align: top; }
  td:last-child { text-align: right; font-weight: 600; }
  footer { margin-top: 14px; text-align: center; }
</style></head>
<body>
  <header style="text-align:center">
    <h1>DentalCare</h1>
    <div class="muted">Appointment Slip</div>
  </header>
  <div class="serial"><span class="muted">Serial No.</span><b>${a.serial}</b></div>
  <table>${rows.map(([label, value]) => `<tr><td class="muted">${label}</td><td>${escape(value)}</td></tr>`).join('')}</table>
  <footer class="muted">Please arrive 10 minutes early.</footer>
</body></html>`;
}

function escape(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
