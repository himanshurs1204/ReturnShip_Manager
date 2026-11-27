'use client';

import { useState } from 'react';
import ApiError from './ApiError';
import { label } from './StatusBadge';

const reasons = ['DAMAGED', 'WRONG_ITEM', 'SIZE_ISSUE', 'NOT_AS_DESCRIBED', 'CHANGED_MIND'];
const empty = { customerName: '', customerEmail: '', customerPhone: '', orderReference: '', itemName: '', itemSku: '', quantity: 1, reason: 'DAMAGED' };

export default function RequestForm({ initialValue = empty, submitLabel, onSubmit, disabled = false }) {
  const [values, setValues] = useState({ ...empty, ...initialValue });
  const [error, setError] = useState(null); const [saving, setSaving] = useState(false);
  function update(field, value) { setValues((current) => ({ ...current, [field]: value })); }
  async function submit(event) {
    event.preventDefault(); setError(null); setSaving(true);
    try { await onSubmit({ ...values, quantity: Number(values.quantity) }); } catch (caught) { setError(caught); } finally { setSaving(false); }
  }
  const fields = [
    ['customerName', 'Customer name', 'text'], ['customerEmail', 'Customer email', 'email'], ['customerPhone', 'Customer phone', 'tel'],
    ['orderReference', 'Order reference', 'text'], ['itemName', 'Item name', 'text'], ['itemSku', 'Item SKU', 'text'], ['quantity', 'Quantity', 'number']
  ];
  return <form onSubmit={submit} className="space-y-5">
    <ApiError error={error} />
    <div className="grid gap-4 sm:grid-cols-2">{fields.map(([name, fieldLabel, type]) => <div key={name} className={name === 'customerName' || name === 'itemName' ? 'sm:col-span-2' : ''}>
      <label htmlFor={name}>{fieldLabel}</label><input id={name} required disabled={disabled || saving} type={type} min={name === 'quantity' ? 1 : undefined} value={values[name]} onChange={(event) => update(name, event.target.value)} />
    </div>)}</div>
    <div><label htmlFor="reason">Return reason</label><select id="reason" disabled={disabled || saving} value={values.reason} onChange={(event) => update('reason', event.target.value)}>{reasons.map((reason) => <option key={reason} value={reason}>{label(reason)}</option>)}</select></div>
    {!disabled && <button disabled={saving} className="rounded-md bg-emerald-800 px-4 py-2.5 font-semibold text-white hover:bg-emerald-900 disabled:opacity-60">{saving ? 'Saving…' : submitLabel}</button>}
  </form>;
}
