import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function ReceiptNote({ initialNote = "", save }: { initialNote?: string; save: (note: string) => Promise<void> }) {
  const [note, setNote] = useState(initialNote);
  const [draft, setDraft] = useState(initialNote);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = draft.trim();
    if (!value || pending.current) return;
    pending.current = true;
    setSaving(true);
    setError("");
    try {
      await save(value);
      setNote(value);
      setEditing(false);
    } catch (failure) {
      setError((failure as { data?: { message?: string } }).data?.message || "Could not save the note. Try again.");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  if (!editing) return <div className="grid gap-2">
    {note && <p className="break-words rounded-xl bg-muted px-3 py-2 text-left text-sm"><strong>Note</strong> {note}</p>}
    <Button type="button" variant="outline" className="w-full rounded-full" onClick={() => { setDraft(note); setEditing(true); }}>
      {note ? "Edit note" : "Add a note"}
    </Button>
  </div>;

  return <form onSubmit={submit} className="grid gap-2 text-left">
    <label className="grid gap-1.5 text-sm font-semibold">Note (optional)
      <Textarea autoFocus value={draft} onChange={event => setDraft(event.target.value)} maxLength={80} required />
    </label>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <div className="grid grid-cols-2 gap-2">
      <Button type="button" variant="ghost" disabled={saving} onClick={() => { setEditing(false); setError(""); }}>Cancel</Button>
      <Button type="submit" disabled={saving || !draft.trim()} className="rounded-full">{saving ? "Saving…" : "Save note"}</Button>
    </div>
  </form>;
}
