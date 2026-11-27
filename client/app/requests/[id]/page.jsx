'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

import AppHeader from '../../../components/AppHeader';
import NoteTimeline from '../../../components/NoteTimeline';
import RequestForm from '../../../components/RequestForm';
import RequireAuth from '../../../components/RequireAuth';
import StatusBadge, { label } from '../../../components/StatusBadge';
import {
  addRequestNote,
  changeRequestStatus,
  fetchRequest,
  removeRequest,
  updateRequest
} from '../../../controllers/request.controller';
import {
  DECIDED_STATUSES,
  NEXT_STATUS,
  REMOVABLE_STATUSES
} from '../../../models/request.model';

function DetailsList({ request }) {
  const items = [
    ['Email', request.customerEmail],
    ['Phone', request.customerPhone],
    ['Order', request.orderReference],
    [
      'Item',
      `${request.itemName} (${request.itemSku}) x ${request.quantity}`
    ],
    ['Reason', label(request.reason)]
  ];

  if (request.resolution) {
    const amount = request.refundAmount
      ? ` - INR ${request.refundAmount}`
      : '';

    items.push([
      'Resolution',
      `${label(request.resolution)}${amount}`
    ]);
  }

  return (
    <dl className="grid gap-4 text-sm sm:grid-cols-2">
      {items.map(([term, description]) => (
        <div key={term}>
          <dt className="text-slate-500">{term}</dt>
          <dd className="font-medium">{description}</dd>
        </div>
      ))}
    </dl>
  );
}

function ApprovalAction({ disabled, onApprove }) {
  const [resolution, setResolution] = useState('REFUND');
  const [refundAmount, setRefundAmount] = useState('');
  const [expanded, setExpanded] = useState(false);

  if (!expanded) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => setExpanded(true)}
        className="rounded-md bg-emerald-800 px-3 py-2 text-sm font-semibold text-white"
      >
        Approve request
      </button>
    );
  }

  const approvalData = resolution === 'REFUND'
    ? { resolution, refundAmount: Number(refundAmount) }
    : { resolution };

  return (
    <div className="w-full rounded-lg border border-emerald-200 bg-emerald-50 p-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <select
          value={resolution}
          onChange={(event) => setResolution(event.target.value)}
        >
          <option value="REFUND">Refund</option>
          <option value="REPLACEMENT">Replacement</option>
          <option value="STORE_CREDIT">Store Credit</option>
        </select>

        {resolution === 'REFUND' && (
          <input
            aria-label="Refund amount"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Refund amount"
            value={refundAmount}
            onChange={(event) => setRefundAmount(event.target.value)}
          />
        )}
      </div>

      <button
        type="button"
        disabled={
          disabled ||
          (resolution === 'REFUND' && !(Number(refundAmount) > 0))
        }
        onClick={() => onApprove(approvalData)}
        className="mt-2 rounded-md bg-emerald-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        Confirm approval
      </button>
    </div>
  );
}

function DetailScreen() {
  const { id } = useParams();
  const router = useRouter();
  const [request, setRequest] = useState(null);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [note, setNote] = useState('');
  const [isActing, setIsActing] = useState(false);

  async function loadRequest() {
    setIsLoading(true);
    setHasLoadError(false);

    try {
      setRequest(await fetchRequest(id));
    } catch {
      setHasLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadRequest();
  }, [id]);

  async function performAction(action) {
    setIsActing(true);

    try {
      await action();
      await loadRequest();
    } catch {
      // api() emits the user-facing error toast.
    } finally {
      setIsActing(false);
    }
  }

  if (isLoading) {
    return (
      <>
        <AppHeader />
        <main className="p-8 text-center text-slate-600">
          Loading request...
        </main>
      </>
    );
  }

  if (hasLoadError || !request) {
    return (
      <>
        <AppHeader />
        <main className="mx-auto max-w-3xl p-6">
          <Link
            className="font-semibold text-emerald-800 underline"
            href="/requests"
          >
            Back to requests
          </Link>
        </main>
      </>
    );
  }

  const nextStatus = NEXT_STATUS[request.status];
  const isInReview = request.status === 'IN_REVIEW';
  const isLocked = DECIDED_STATUSES.includes(request.status);

  async function saveRequest(values) {
    const updatedRequest = await updateRequest(id, values);
    setRequest(updatedRequest);
    setIsEditing(false);
  }

  function updateStatus(status, extra = {}) {
    return performAction(() =>
      changeRequestStatus(id, status, extra)
    );
  }

  async function removeFromDesk() {
    const confirmed = window.confirm(
      'Remove this request from the desk? The record will remain in the database.'
    );

    if (!confirmed) {
      return;
    }

    await performAction(async () => {
      await removeRequest(id);
      router.replace('/requests');
    });
  }

  function submitNote(event) {
    event.preventDefault();

    performAction(async () => {
      await addRequestNote(id, note);
      setNote('');
    });
  }

  return (
    <>
      <AppHeader />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <Link
          className="text-sm font-semibold text-emerald-800 underline"
          href="/requests"
        >
          &larr; All requests
        </Link>

        <header className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7">
          <div>
            <p className="text-sm font-semibold text-emerald-800">
              {request.reference}
            </p>
            <h1 className="mt-1 text-2xl font-bold">
              {request.customerName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Created {new Date(request.createdAt).toLocaleString()}
            </p>
          </div>
          <StatusBadge status={request.status} />
        </header>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
          {!isEditing && (
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Request details</h2>
                <p className="text-sm text-slate-600">
                  {isLocked
                    ? 'This request is locked because it has been decided.'
                    : 'Details can be corrected until a decision is made.'}
                </p>
              </div>

              {!isLocked && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm font-semibold"
                >
                  Edit
                </button>
              )}
            </div>
          )}

          {isEditing ? (
            <RequestForm
              initialValue={request}
              submitLabel="Save changes"
              onSubmit={saveRequest}
            />
          ) : (
            <DetailsList request={request} />
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold">Workflow</h2>

          <div className="mt-4 flex flex-wrap gap-2">
            {nextStatus && nextStatus !== 'APPROVED' && (
              <button
                type="button"
                disabled={isActing}
                onClick={() => updateStatus(nextStatus)}
                className="rounded-md bg-emerald-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                Move to {label(nextStatus)}
              </button>
            )}

            {isInReview && (
              <ApprovalAction
                disabled={isActing}
                onApprove={(values) =>
                  updateStatus('APPROVED', values)
                }
              />
            )}

            {isInReview && (
              <button
                type="button"
                disabled={isActing}
                onClick={() => updateStatus('REJECTED')}
                className="rounded-md border border-red-300 px-3 py-2 text-sm font-semibold text-red-800"
              >
                Reject request
              </button>
            )}

            {REMOVABLE_STATUSES.includes(request.status) && (
              <button
                type="button"
                disabled={isActing}
                onClick={removeFromDesk}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
              >
                Remove from desk
              </button>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold">Notes</h2>

          <form
            className="mt-4 space-y-3"
            onSubmit={submitNote}
          >
            <label htmlFor="note">Add an immutable note</label>
            <textarea
              id="note"
              required
              maxLength="2000"
              rows="3"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Add context for the next agent..."
            />
            <button
              disabled={isActing}
              className="rounded-md bg-slate-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              Add note
            </button>
          </form>

          <div className="mt-6">
            <NoteTimeline notes={request.notes} />
          </div>
        </section>
      </main>
    </>
  );
}

export default function RequestDetailPage() {
  return (
    <RequireAuth>
      <DetailScreen />
    </RequireAuth>
  );
}
