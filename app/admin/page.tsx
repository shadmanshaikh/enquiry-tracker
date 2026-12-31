import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { logout } from "../login/actions";
import { fontClasses } from "../fonts";
import { Reply } from "./reply";
import { Search } from "./search";

export const metadata = { title: "Enquiries" };
// Admin data is per request, so block on it instead of prerendering a shell.
export const instant = false;
// Covers the AI call made by the generateReply action.
export const maxDuration = 30;

const FILTERS = ["all", "pricing", "booking", "complaint", "other", "not tagged"];
const PAGE_SIZE = 5;

// Access is restricted by proxy.ts.
export default async function Admin({ searchParams }: PageProps<"/admin">) {
  await connection(); // render per request, never at build time
  // shortcut: loads every row and pages in memory, move to skip/take once there are thousands.
  const enquiries = await db.enquiry.findMany({ orderBy: { createdAt: "desc" } });
  const { tag, q, sort, page } = await searchParams;
  const order = sort === "oldest" || sort === "name" ? sort : undefined;
  const query = typeof q === "string" ? q.trim() : "";
  const found = enquiries.filter((e) => `${e.name} ${e.contact} ${e.message}`.toLowerCase().includes(query.toLowerCase()));
  const active = FILTERS.find((f) => f === tag) ?? "all";
  const matching = (filter: string) => found.filter((e) => filter === "all" || (e.intent ?? "not tagged") === filter);
  // Rows arrive newest first, which is the default.
  const shown = matching(active);
  if (order === "oldest") shown.reverse();
  if (order === "name") shown.sort((a, b) => a.name.localeCompare(b.name));
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, Math.trunc(Number(page)) || 1), pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = shown.slice(start, start + PAGE_SIZE);

  // Changing the tag leaves `page` out, so a new filter starts on page 1.
  const href = (filter: string, n = 1) => ({
    pathname: "/admin",
    query: { ...(filter !== "all" && { tag: filter }), ...(query && { q: query }), ...(order && { sort: order }), ...(n > 1 && { page: n }) },
  });

  return (
    <div className={`shell admin ${fontClasses}`}>
      <header>
        Enquiry tracker
        <form action={logout}>
          <button>Log out</button>
        </form>
      </header>
      <main>
        <h1>Enquiries</h1>
        <nav className="tabs" aria-label="Filter by tag">
          {FILTERS.map((f) => (
            <Link key={f} href={href(f)} aria-current={f === active ? "page" : undefined}>
              {f} <span>{matching(f).length}</span>
            </Link>
          ))}
        </nav>
        <Search tag={active === "all" ? undefined : active} query={query} sort={order} />
        <div className="list">
          {shown.length === 0 && <p className="none">No matching enquiries.</p>}
          {rows.map((e) => (
            <details key={e.id}>
              <summary>
                <strong>{e.name}</strong>
                <span className="preview">{e.message}</span>
                <span className="tag" data-intent={e.intent ?? "none"}>{e.intent ?? "not tagged"}</span>
                <time dateTime={e.createdAt.toISOString()}>{e.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</time>
              </summary>
              <div className="detail">
                <p className="meta">
                  {e.contact} · {e.createdAt.toUTCString()}
                </p>
                <p className="text">{e.message}</p>
                <Reply id={e.id} contact={e.contact} saved={e.draftReply} />
              </div>
            </details>
          ))}
          <div className="pager">
            <span>
              {shown.length ? `${start + 1}–${start + rows.length} of ${shown.length}` : "0 of 0"}
            </span>
            {pages > 1 && (
              <nav aria-label="Pages">
                {current > 1 && <Link href={href(active, current - 1)}>Previous</Link>}
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <Link key={n} href={href(active, n)} aria-current={n === current ? "page" : undefined}>
                    {n}
                  </Link>
                ))}
                {current < pages && <Link href={href(active, current + 1)}>Next</Link>}
              </nav>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
