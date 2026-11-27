import { api } from '../lib/api';

export async function fetchRequests(query) {
  return api(`/requests?${query}`);
}

export function fetchRequest(id) {
  return api(`/requests/${id}`);
}

export function createRequest(values) {
  return api('/requests', {
    method: 'POST',
    body: JSON.stringify(values)
  });
}

export function updateRequest(id, values) {
  return api(`/requests/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(values)
  });
}

export function changeRequestStatus(id, status, extra = {}) {
  return api(`/requests/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, ...extra })
  });
}

export function removeRequest(id) {
  return api(`/requests/${id}`, {
    method: 'DELETE'
  });
}

export function addRequestNote(id, body) {
  return api(`/requests/${id}/notes`, {
    method: 'POST',
    body: JSON.stringify({ body })
  });
}
