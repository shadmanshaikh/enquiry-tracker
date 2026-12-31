"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

export function Search({ tag, query, sort }: { tag?: string; query: string; sort?: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Follow the URL (back button, links), but never overwrite what is being typed.
  useEffect(() => {
    if (input.current && document.activeElement !== input.current) input.current.value = query;
  }, [query]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (value: string, order = sort) => {
    const q = value.trim();
    const params = new URLSearchParams({ ...(tag && { tag }), ...(q && { q }), ...(order && { sort: order }) });
    router.replace(`/admin?${params}`, { scroll: false });
  };

  const search = (value: string) => {
    clearTimeout(timer.current);
    // Wait for a pause in typing so each keystroke does not query the database.
    timer.current = setTimeout(() => show(value), 300);
  };

  return (
    <Form action="/admin" role="search">
      {tag && <input type="hidden" name="tag" value={tag} />}
      <input ref={input} type="search" name="q" defaultValue={query} onChange={(e) => search(e.target.value)} placeholder="Search name, contact or message" aria-label="Search enquiries" />
      <select
        key={sort}
        name="sort"
        defaultValue={sort ?? ""}
        aria-label="Sort enquiries"
        onChange={(e) => {
          clearTimeout(timer.current);
          show(input.current?.value ?? "", e.target.value);
        }}
      >
        <option value="">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="name">Name A–Z</option>
      </select>
    </Form>
  );
}
