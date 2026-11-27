export default function ApiError({ error }) {
  if (!error) return null;
  return <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
    <strong className="block">{error.code?.replaceAll('_', ' ') ?? 'Request failed'}</strong>
    <span>{error.message}</span>
  </div>;
}
