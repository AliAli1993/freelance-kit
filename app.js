// FreelanceKit — App Logic

// ── Rate Calculator ──
function calcRate() {
  const income   = parseFloat(document.getElementById('rc-income').value)   || 0;
  const hours    = parseFloat(document.getElementById('rc-hours').value)    || 1;
  const vacation = parseFloat(document.getElementById('rc-vacation').value) || 0;
  const expenses = parseFloat(document.getElementById('rc-expenses').value) || 0;
  const taxRate  = parseFloat(document.getElementById('rc-tax').value)      || 0;
  const buffer   = parseFloat(document.getElementById('rc-buffer').value)   || 0;

  const workingWeeks  = 52 - vacation;
  const billableHours = workingWeeks * hours;

  // Gross needed: desired net income / (1 - tax rate)
  const grossNeeded  = income / (1 - taxRate / 100);
  const totalNeeded  = grossNeeded + expenses;
  const withBuffer   = totalNeeded * (1 + buffer / 100);
  const hourlyRate   = withBuffer / billableHours;

  const daily   = hourlyRate * 8;
  const weekly  = hourlyRate * hours;
  const monthly = (withBuffer) / 12;

  let tier, tip;
  if (hourlyRate < 30)        { tier = '🟡 Entry Level';    tip = 'Consider raising your rate as you build your portfolio. Many clients equate low rates with lower quality.'; }
  else if (hourlyRate < 75)   { tier = '🟢 Mid-Market';     tip = 'You\'re well-positioned. Focus on specializing in a niche to push into higher brackets.'; }
  else if (hourlyRate < 150)  { tier = '🔵 Senior/Expert';  tip = 'Strong rate. Productize your services or move toward retainers for more predictable income.'; }
  else                        { tier = '🟣 Premium/Niche';   tip = 'Top-tier positioning. Ensure your brand, case studies, and portfolio match this rate level.'; }

  document.getElementById('rc-hourly').textContent  = '$' + Math.ceil(hourlyRate);
  document.getElementById('rc-daily').textContent   = '$' + Math.ceil(daily).toLocaleString();
  document.getElementById('rc-weekly').textContent  = '$' + Math.ceil(weekly).toLocaleString();
  document.getElementById('rc-monthly').textContent = '$' + Math.ceil(monthly).toLocaleString();
  document.getElementById('rc-bh').textContent      = billableHours.toLocaleString() + ' hrs';
  document.getElementById('rc-tier').textContent    = tier;
  document.getElementById('rc-tip').textContent     = tip;
}

// Run on load with defaults
calcRate();
document.querySelectorAll('#rate-calc input').forEach(el => el.addEventListener('input', calcRate));


// ── Invoice Generator ──
let invoiceItems = [];

function addItem(desc='', qty=1, rate=0) {
  const id = Date.now();
  invoiceItems.push({ id, desc, qty, rate });
  renderItems();
  updateInvoicePreview();
}

function removeItem(id) {
  invoiceItems = invoiceItems.filter(i => i.id !== id);
  renderItems();
  updateInvoicePreview();
}

function renderItems() {
  const list = document.getElementById('inv-item-list');
  list.innerHTML = invoiceItems.map(item => `
    <div class="inv-item" data-id="${item.id}">
      <input type="text" placeholder="Description" value="${item.desc}"
        oninput="updateItemField(${item.id},'desc',this.value)" />
      <input type="number" placeholder="1" value="${item.qty}" min="0"
        oninput="updateItemField(${item.id},'qty',+this.value)" />
      <input type="number" placeholder="0.00" value="${item.rate}" min="0" step="0.01"
        oninput="updateItemField(${item.id},'rate',+this.value)" />
      <span class="inv-item-total">$${(item.qty * item.rate).toFixed(2)}</span>
      <button class="inv-remove" onclick="removeItem(${item.id})">×</button>
    </div>
  `).join('');
}

function updateItemField(id, field, value) {
  const item = invoiceItems.find(i => i.id === id);
  if (item) {
    item[field] = value;
    // Update total shown in that row
    const row = document.querySelector(`[data-id="${id}"]`);
    if (row) row.querySelector('.inv-item-total').textContent = '$' + (item.qty * item.rate).toFixed(2);
    updateInvoicePreview();
  }
}

function fmt$$(n) { return '$' + parseFloat(n || 0).toFixed(2); }

function updateInvoicePreview() {
  const fromName = document.getElementById('inv-from-name').value || 'Your Name';
  const fromEmail = document.getElementById('inv-from-email').value;
  const fromAddr  = document.getElementById('inv-from-addr').value;
  const toName   = document.getElementById('inv-to-name').value || 'Client Name';
  const toEmail  = document.getElementById('inv-to-email').value;
  const toAddr   = document.getElementById('inv-to-addr').value;
  const invNum   = document.getElementById('inv-num').value || 'INV-001';
  const invDate  = document.getElementById('inv-date').value;
  const invDue   = document.getElementById('inv-due').value;
  const notes    = document.getElementById('inv-notes').value;
  const taxPct   = parseFloat(document.getElementById('inv-tax').value) || 0;

  const subtotal = invoiceItems.reduce((s, i) => s + i.qty * i.rate, 0);
  const taxAmt   = subtotal * (taxPct / 100);
  const total    = subtotal + taxAmt;

  const itemsHtml = invoiceItems.length
    ? invoiceItems.map(i => `
        <tr>
          <td>${i.desc || '—'}</td>
          <td>${i.qty}</td>
          <td>${fmt$$(i.rate)}</td>
          <td><strong>${fmt$$(i.qty * i.rate)}</strong></td>
        </tr>`).join('')
    : `<tr><td colspan="4" style="color:#94a3b8;font-style:italic">Add line items to your invoice</td></tr>`;

  document.getElementById('invoice-preview').innerHTML = `
    <div class="inv-header">
      <div>
        <div class="inv-title">INVOICE</div>
        <div style="font-weight:700;font-size:1rem;margin-top:0.2rem">${fromName}</div>
        ${fromEmail ? `<div style="color:#64748b;font-size:0.8rem">${fromEmail}</div>` : ''}
        ${fromAddr  ? `<div style="color:#64748b;font-size:0.8rem">${fromAddr.replace(/\n/g,'<br>')}</div>` : ''}
      </div>
      <div class="inv-meta">
        <div><strong>Invoice #</strong> ${invNum}</div>
        ${invDate ? `<div><strong>Date:</strong> ${invDate}</div>` : ''}
        ${invDue  ? `<div><strong>Due:</strong> ${invDue}</div>` : ''}
      </div>
    </div>
    <div class="inv-parties">
      <div class="inv-party">
        <h4>From</h4>
        <p><strong>${fromName}</strong>${fromEmail ? '<br>'+fromEmail : ''}${fromAddr ? '<br>'+fromAddr.replace(/\n/g,'<br>') : ''}</p>
      </div>
      <div class="inv-party">
        <h4>Bill To</h4>
        <p><strong>${toName}</strong>${toEmail ? '<br>'+toEmail : ''}${toAddr ? '<br>'+toAddr.replace(/\n/g,'<br>') : ''}</p>
      </div>
    </div>
    <table class="inv-items-table">
      <thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Total</th></tr></thead>
      <tbody>${itemsHtml}</tbody>
    </table>
    <div class="inv-totals">
      <div class="total-row"><span>Subtotal</span><span>${fmt$$(subtotal)}</span></div>
      ${taxPct > 0 ? `<div class="total-row"><span>Tax (${taxPct}%)</span><span>${fmt$$(taxAmt)}</span></div>` : ''}
      <div class="total-row grand-total"><span>Total Due</span><span>${fmt$$(total)}</span></div>
    </div>
    ${notes ? `<div class="inv-notes-preview"><strong>Notes:</strong><br>${notes.replace(/\n/g,'<br>')}</div>` : ''}
    <div class="inv-footer-brand">Created with FreelanceKit · aliali1993.github.io/freelance-kit</div>
  `;
}

function printInvoice() {
  const printArea = document.getElementById('print-area');
  printArea.innerHTML = `
    <style>
      body { font-family: 'Segoe UI', sans-serif; font-size: 13px; color: #1e293b; margin: 2cm; }
      .inv-title { font-size: 2.5rem; font-weight: 900; color: #6366f1; }
      .inv-header { display: flex; justify-content: space-between; margin-bottom: 2rem; }
      .inv-meta   { text-align: right; font-size: 0.85rem; color: #64748b; }
      .inv-parties { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem; }
      .inv-party h4 { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8; margin-bottom: 0.3rem; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; font-size: 0.9rem; }
      th { text-align: left; font-size: 0.7rem; text-transform: uppercase; color: #94a3b8; padding: 0.4rem; border-bottom: 2px solid #e2e8f0; }
      td { padding: 0.5rem 0.4rem; border-bottom: 1px solid #e2e8f0; }
      .totals { text-align: right; }
      .total-row { display: flex; justify-content: flex-end; gap: 3rem; margin-bottom: 0.3rem; }
      .grand { font-size: 1.2rem; font-weight: 900; color: #6366f1; border-top: 2px solid #e2e8f0; padding-top: 0.4rem; }
      .notes { margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid #e2e8f0; font-size: 0.82rem; color: #64748b; }
      .brand { text-align: center; margin-top: 2rem; font-size: 0.65rem; color: #d1d5db; }
    </style>
    ${document.getElementById('invoice-preview').innerHTML}
  `;
  printArea.style.display = 'block';
  window.print();
  setTimeout(() => { printArea.style.display = 'none'; }, 500);
}

function resetInvoice() {
  invoiceItems = [];
  renderItems();
  ['inv-from-name','inv-from-email','inv-from-addr','inv-to-name','inv-to-email','inv-to-addr','inv-notes'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('inv-num').value  = 'INV-001';
  document.getElementById('inv-tax').value  = '0';
  setDefaultDates();
  updateInvoicePreview();
}

function setDefaultDates() {
  const today = new Date();
  const due   = new Date(today);
  due.setDate(due.getDate() + 30);
  document.getElementById('inv-date').value = today.toISOString().split('T')[0];
  document.getElementById('inv-due').value  = due.toISOString().split('T')[0];
}

// Live preview on input
['inv-from-name','inv-from-email','inv-from-addr','inv-to-name','inv-to-email','inv-to-addr','inv-num','inv-date','inv-due','inv-notes','inv-tax'].forEach(id => {
  document.getElementById(id)?.addEventListener('input', updateInvoicePreview);
});

// Init invoice
setDefaultDates();
addItem('Website Design', 1, 1500);
addItem('SEO Setup', 1, 500);
updateInvoicePreview();


// ── Proposal Generator ──
function generateProposal() {
  const yourName    = document.getElementById('prop-your-name').value    || '[Your Name]';
  const client      = document.getElementById('prop-client').value       || '[Client]';
  const title       = document.getElementById('prop-title').value        || '[Project Title]';
  const problem     = document.getElementById('prop-problem').value      || '[Problem description]';
  const solution    = document.getElementById('prop-solution').value     || '[Solution description]';
  const deliverables = document.getElementById('prop-deliverables').value || '[Deliverables]';
  const timeline    = document.getElementById('prop-timeline').value     || '[Timeline]';
  const fee         = document.getElementById('prop-fee').value;
  const experience  = document.getElementById('prop-experience').value   || '[Your experience]';

  const today = new Date().toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' });
  const feeStr = fee ? `$${parseFloat(fee).toLocaleString()}` : '[Fee]';

  const delList = deliverables.split(',').map(d => `• ${d.trim()}`).join('\n');

  const proposal = `PROPOSAL
${title}

Prepared by: ${yourName}
Prepared for: ${client}
Date: ${today}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

OVERVIEW

Dear ${client},

Thank you for the opportunity to submit this proposal. I'm excited about the possibility of working with you on ${title}.

This document outlines my understanding of your needs, my proposed approach, and the investment required to bring this project to life.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

THE CHALLENGE

${problem}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MY APPROACH

${solution}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DELIVERABLES

${delList}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TIMELINE

Estimated project duration: ${timeline}

I will provide regular progress updates and am available for questions throughout the project.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

INVESTMENT

Project Fee: ${feeStr}

Payment terms:
• 50% deposit to begin work
• 50% upon project completion

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WHY WORK WITH ME

${experience}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NEXT STEPS

If you're happy to proceed, simply reply to confirm and I'll send over the contract and invoice for the deposit. I look forward to working together!

Warm regards,
${yourName}`;

  const output = document.getElementById('proposal-output');
  output.innerHTML = `<pre style="white-space:pre-wrap;font-family:inherit;font-size:0.85rem">${proposal}</pre>`;
  document.getElementById('copy-prop-btn').style.display = 'block';
}

function copyProposal() {
  const pre = document.querySelector('#proposal-output pre');
  if (!pre) return;
  navigator.clipboard.writeText(pre.textContent).then(() => {
    const btn = document.getElementById('copy-prop-btn');
    btn.textContent = '✅ Copied!';
    setTimeout(() => btn.textContent = '📋 Copy to Clipboard', 2000);
  });
}
