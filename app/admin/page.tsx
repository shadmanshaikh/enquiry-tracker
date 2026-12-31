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

// Access is restricted by proxy.ts.
export default async function Admin({ searchParams }: PageProps<"/admin">) {
  await connection(); // render per request, never at build time
  // shortcut: loads every row, paginate once there are a few hundred.
  const enquiries = await db.enquiry.findMany({ orderBy: { createdAt: "desc" } });
  const { tag, q, sort } = await searchParams;
  const order = sort === "oldest" || sort === "name" ? sort : undefined;
  const query = typeof q === "string" ? q.trim() : "";
  const found = enquiries.filter((e) => `${e.name} ${e.contact} ${e.message}`.toLowerCase().includes(query.toLowerCase()));
  const active = FILTERS.find((f) => f === tag) ?? "all";
  const matching = (filter: string) => found.filter((e) => filter === "all" || (e.intent ?? "not tagged") === filter);
  // Rows arrive newest first, which is the default.
  const shown = matching(active);
  if (order === "oldest") shown.reverse();
  if (order === "name") shown.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className={`shell admin ${fontClasses}`}>
      <header>
        Enquiry tracker
        <form action={logout}>
          <button>Log out</button>
        </form>
      </header>
      <main>
        <div className="title">
          <h1>Enquiries ({shown.length})</h1>
          <Search tag={active === "all" ? undefined : active} query={query} sort={order} />
        </div>
        <nav aria-label="Filter by tag">
          {FILTERS.map((f) => (
            <Link key={f} href={{ pathname: "/admin", query: { ...(f !== "all" && { tag: f }), ...(query && { q: query }), ...(order && { sort: order }) } }} aria-current={f === active ? "page" : undefined}>
              {f}
              <span>{matching(f).length}</span>
            </Link>
          ))}
        </nav>
        <div className="list">
          {shown.length === 0 && <p>No matching enquiries.</p>}
          {shown.map((e) => (
            <article key={e.id} className="card">
              <div className="title">
                <h2>{e.name}</h2>
                <span className="tag" data-intent={e.intent ?? "none"}>{e.intent ?? "not tagged"}</span>
              </div>
              <p className="meta">
                {e.contact} · <time dateTime={e.createdAt.toISOString()}>{e.createdAt.toUTCString()}</time>
              </p>
              <p className="text">{e.message}</p>
              <Reply id={e.id} contact={e.contact} saved={e.draftReply} />
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
