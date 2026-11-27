import { REQUEST_REASONS, REQUEST_STATUSES } from '../models/request.model';
import { label } from './StatusBadge';

export default function RequestFilters({ filters, onChange }) {
  function changeSort(value) {
    const [sortBy, sortOrder] = value.split(':');
    onChange('sortBy', sortBy);
    onChange('sortOrder', sortOrder);
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <input
        aria-label="Search requests"
        placeholder="Search customer, order or reference"
        value={filters.search}
        onChange={(event) => onChange('search', event.target.value)}
      />

      <select
        aria-label="Filter by status"
        value={filters.status}
        onChange={(event) => onChange('status', event.target.value)}
      >
        <option value="">All statuses</option>
        {REQUEST_STATUSES.map((status) => (
          <option key={status} value={status}>
            {label(status)}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by reason"
        value={filters.reason}
        onChange={(event) => onChange('reason', event.target.value)}
      >
        <option value="">All reasons</option>
        {REQUEST_REASONS.map((reason) => (
          <option key={reason} value={reason}>
            {label(reason)}
          </option>
        ))}
      </select>

      <select
        aria-label="Sort requests"
        value={`${filters.sortBy}:${filters.sortOrder}`}
        onChange={(event) => changeSort(event.target.value)}
      >
        <option value="createdAt:desc">Newest first</option>
        <option value="createdAt:asc">Oldest first</option>
        <option value="customerName:asc">Customer A–Z</option>
        <option value="reference:asc">Reference A–Z</option>
      </select>
    </div>
  );
}
