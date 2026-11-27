import Link from 'next/link';
import StatusBadge, { label } from './StatusBadge';

export default function RequestTable({ requests }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-[760px] w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Reference</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Order / item</th>
            <th className="px-4 py-3">Reason</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {requests.map((request) => (
            <tr
              key={request.id}
              className="hover:bg-emerald-50/40"
            >
              <td className="px-4 py-3 font-semibold text-emerald-800">
                {request.reference}
              </td>
              <td className="px-4 py-3">
                <div>{request.customerName}</div>
                <div className="text-slate-500">
                  {request.customerEmail}
                </div>
              </td>
              <td className="px-4 py-3">
                <div>{request.orderReference}</div>
                <div className="text-slate-500">
                  {request.itemName} · {request.quantity}
                </div>
              </td>
              <td className="px-4 py-3">
                {label(request.reason)}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={request.status} />
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/requests/${request.id}`}
                  className="font-semibold text-emerald-800 underline"
                >
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
