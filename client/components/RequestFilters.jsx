import { label } from './StatusBadge';

const statuses = ['', 'OPEN', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'COMPLETED'];
const reasons = ['', 'DAMAGED', 'WRONG_ITEM', 'SIZE_ISSUE', 'NOT_AS_DESCRIBED', 'CHANGED_MIND'];

export default function RequestFilters({ filters, onChange }) {
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    <input aria-label="Search requests" placeholder="Search customer, order or reference" value={filters.search} onChange={(event) => onChange('search', event.target.value)} />
    <select aria-label="Filter by status" value={filters.status} onChange={(event) => onChange('status', event.target.value)}>
      <option value="">All statuses</option>{statuses.slice(1).map((status) => <option key={status} value={status}>{label(status)}</option>)}
    </select>
    <select aria-label="Filter by reason" value={filters.reason} onChange={(event) => onChange('reason', event.target.value)}>
      <option value="">All reasons</option>{reasons.slice(1).map((reason) => <option key={reason} value={reason}>{label(reason)}</option>)}
    </select>
    <select aria-label="Sort requests" value={`${filters.sortBy}:${filters.sortOrder}`} onChange={(event) => {
      const [sortBy, sortOrder] = event.target.value.split(':'); onChange('sortBy', sortBy); onChange('sortOrder', sortOrder);
    }}>
      <option value="createdAt:desc">Newest first</option><option value="createdAt:asc">Oldest first</option>
      <option value="customerName:asc">Customer A–Z</option><option value="reference:asc">Reference A–Z</option>
    </select>
  </div>;
}
