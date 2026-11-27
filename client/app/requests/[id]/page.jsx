'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import RequireAuth from '../../../components/RequireAuth';
import AppHeader from '../../../components/AppHeader';
import ApiError from '../../../components/ApiError';
import StatusBadge, { label } from '../../../components/StatusBadge';
import RequestForm from '../../../components/RequestForm';
import NoteTimeline from '../../../components/NoteTimeline';
import { api } from '../../../lib/api';

function DetailScreen() {
  const { id } = useParams(); const router = useRouter();
  const [request, setRequest] = useState(null); const [error, setError] = useState(null); const [loading, setLoading] = useState(true); const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(''); const [actionError, setActionError] = useState(null); const [acting, setActing] = useState(false);
  async function load() { setLoading(true); setError(null); try { setRequest(await api(`/requests/${id}`)); } catch (caught) { setError(caught); } finally { setLoading(false); } }
  useEffect(() => { load(); }, [id]);
  async function perform(action) { setActionError(null); setActing(true); try { await action(); await load(); } catch (caught) { setActionError(caught); } finally { setActing(false); } }
  if (loading) return <><AppHeader /><main className="p-8 text-center text-slate-600">Loading request…</main></>;
  if (error || !request) return <><AppHeader /><main className="mx-auto max-w-3xl space-y-4 p-6"><ApiError error={error} /><Link className="font-semibold text-emerald-800 underline" href="/requests">Back to requests</Link></main></>;
  const locked = ['APPROVED', 'REJECTED', 'COMPLETED'].includes(request.status);
  const nextStatus = { OPEN: 'IN_REVIEW', IN_REVIEW: 'APPROVED', APPROVED: 'COMPLETED' }[request.status];
  return <><AppHeader /><main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
    <Link className="text-sm font-semibold text-emerald-800 underline" href="/requests">← All requests</Link>
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7"><div><p className="text-sm font-semibold text-emerald-800">{request.reference}</p><h1 className="mt-1 text-2xl font-bold">{request.customerName}</h1><p className="mt-1 text-sm text-slate-600">Created {new Date(request.createdAt).toLocaleString()}</p></div><StatusBadge status={request.status} /></div>
    <ApiError error={actionError} />
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7"><div className="mb-5 flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold">Request details</h2><p className="text-sm text-slate-600">{locked ? 'This request is locked because it has been decided.' : 'Details can be corrected until a decision is made.'}</p></div>{!locked && !editing && <button onClick={() => setEditing(true)} className="rounded border border-slate-300 px-3 py-1.5 text-sm font-semibold">Edit</button>}</div>
      {editing ? <RequestForm initialValue={request} submitLabel="Save changes" onSubmit={async (values) => { const updated = await api(`/requests/${id}`, { method: 'PATCH', body: JSON.stringify(values) }); setRequest(updated); setEditing(false); }} /> : <dl className="grid gap-4 text-sm sm:grid-cols-2"><div><dt className="text-slate-500">Email</dt><dd className="font-medium">{request.customerEmail}</dd></div><div><dt className="text-slate-500">Phone</dt><dd className="font-medium">{request.customerPhone}</dd></div><div><dt className="text-slate-500">Order</dt><dd className="font-medium">{request.orderReference}</dd></div><div><dt className="text-slate-500">Item</dt><dd className="font-medium">{request.itemName} ({request.itemSku}) × {request.quantity}</dd></div><div><dt className="text-slate-500">Reason</dt><dd className="font-medium">{label(request.reason)}</dd></div>{request.resolution && <div><dt className="text-slate-500">Resolution</dt><dd className="font-medium">{label(request.resolution)}{request.refundAmount ? ` · ₹${request.refundAmount}` : ''}</dd></div>}</dl>}
    </section>
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7"><h2 className="text-lg font-bold">Workflow</h2><div className="mt-4 flex flex-wrap gap-2">{nextStatus && nextStatus !== 'APPROVED' && <button disabled={acting} onClick={() => perform(() => api(`/requests/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) }))} className="rounded-md bg-emerald-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Move to {label(nextStatus)}</button>}{request.status === 'IN_REVIEW' && <ApprovalAction disabled={acting} onApprove={(values) => perform(() => api(`/requests/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'APPROVED', ...values }) }))} />}{request.status === 'IN_REVIEW' && <button disabled={acting} onClick={() => perform(() => api(`/requests/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'REJECTED' }) }))} className="rounded-md border border-red-300 px-3 py-2 text-sm font-semibold text-red-800">Reject request</button>}{['OPEN', 'REJECTED'].includes(request.status) && <button disabled={acting} onClick={() => { if (window.confirm('Remove this request from the desk? The record will remain in the database.')) perform(async () => { await api(`/requests/${id}`, { method: 'DELETE' }); router.replace('/requests'); }); }} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold">Remove from desk</button>}</div></section>
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7"><h2 className="text-lg font-bold">Notes</h2><form className="mt-4 space-y-3" onSubmit={(event) => { event.preventDefault(); perform(async () => { await api(`/requests/${id}/notes`, { method: 'POST', body: JSON.stringify({ body: note }) }); setNote(''); }); }}><label htmlFor="note">Add an immutable note</label><textarea id="note" required maxLength="2000" rows="3" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add context for the next agent…" /><button disabled={acting} className="rounded-md bg-slate-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Add note</button></form><div className="mt-6"><NoteTimeline notes={request.notes} /></div></section>
  </main></>;
}

function ApprovalAction({ onApprove, disabled }) {
  const [resolution, setResolution] = useState('REFUND'); const [refundAmount, setRefundAmount] = useState(''); const [expanded, setExpanded] = useState(false);
  if (!expanded) return <button disabled={disabled} onClick={() => setExpanded(true)} className="rounded-md bg-emerald-800 px-3 py-2 text-sm font-semibold text-white">Approve request</button>;
  return <div className="w-full rounded-lg border border-emerald-200 bg-emerald-50 p-3"><div className="flex flex-col gap-2 sm:flex-row"><select value={resolution} onChange={(event) => setResolution(event.target.value)}><option value="REFUND">Refund</option><option value="REPLACEMENT">Replacement</option><option value="STORE_CREDIT">Store Credit</option></select>{resolution === 'REFUND' && <input aria-label="Refund amount" type="number" min="0.01" step="0.01" placeholder="Refund amount" value={refundAmount} onChange={(event) => setRefundAmount(event.target.value)} />}</div><button disabled={disabled || (resolution === 'REFUND' && !(Number(refundAmount) > 0))} onClick={() => onApprove(resolution === 'REFUND' ? { resolution, refundAmount: Number(refundAmount) } : { resolution })} className="mt-2 rounded-md bg-emerald-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Confirm approval</button></div>;
}

export default function RequestDetailPage() { return <RequireAuth><DetailScreen /></RequireAuth>; }
