export default function NoteTimeline({ notes }) {
  if (!notes.length) return <p className="text-sm text-slate-600">No notes yet.</p>;
  return <ol className="space-y-3 border-l-2 border-emerald-100 pl-4">{notes.map((note) => <li key={note.id} className="relative"><span className="absolute -left-[1.42rem] top-1 h-2.5 w-2.5 rounded-full bg-emerald-600" /><p className="text-sm text-slate-800">{note.body}</p><p className="mt-1 text-xs text-slate-500">{note.author.name} · {new Date(note.createdAt).toLocaleString()}</p></li>)}</ol>;
}
