import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { readableError } from "@/lib/errors";

export default function ObjectiveComposer({ onAdd, pending }) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState(null);

  async function submit(event) {
    event.preventDefault();
    const value = title.trim();
    if (!value) return;
    setError(null);
    try {
      await onAdd(value);
      setTitle("");
    } catch (submitError) {
      setError(readableError(submitError, "The objective could not be added."));
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Add today's objective"
          aria-label="New objective"
          maxLength={160}
          className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
        />
        <Button
          type="submit"
          disabled={pending || !title.trim()}
          className="h-11 shrink-0 rounded-[12px]"
        >
          {pending ? "Adding" : "Add"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-caption text-danger">
          {error}
        </p>
      )}
    </form>
  );
}