import { RESOURCES } from "@/data/resources/library";
import type { Resource } from "@/lib/curriculum/types";

const byId = new Map(RESOURCES.map((r) => [r.id, r]));

export function getResource(id: string): Resource | undefined {
  return byId.get(id);
}

/** Resolve ids; an "unavailable" resource is swapped for its alternative when one exists. */
export function getResources(ids: string[]): Resource[] {
  const out: Resource[] = [];
  for (const id of ids) {
    let r = byId.get(id);
    if (r?.availabilityStatus === "unavailable" && r.alternativeId) r = byId.get(r.alternativeId) ?? r;
    if (r && !out.includes(r)) out.push(r);
  }
  return out;
}

export function allResources(): Resource[] {
  return RESOURCES;
}
