// Vendored from @decocms/apps (blog/core/records.ts) by @decocms/blocks-migrate. It's your code now.
import type { Client } from "@decocms/blocks";
import { requestState } from "../../../request-state.server";

/**
 * Every saved block of `type` (the v7 collection loaders, such as
 * "blog/loaders/Blogpost.ts"), as saved, with the nested value at `accessor`
 * and an `id` taken from the entry's name after `path`.
 *
 * The collection is read the way the SDK documents collections
 * (/next/content-shapes#collections): `client.entries(type)` lists the
 * documents from the content index (no body fetched), then each one is read
 * with `resolve(name, { run: false })`, as saved: nothing inside runs.
 * Never `client.list()`: it was removed (it fetched every block of the type
 * per call) and throws.
 *
 * The bodies are content-addressed and the SDK keeps them per isolate by
 * hash, so a document fetches once per isolate until it changes. Nothing is
 * kept here: the SDK's own cache is the only one.
 */
export async function getRecordsByPath<T>(type: string, path: string, accessor: string): Promise<T[]> {
	const client = requestState().client;
	const values = await readCollection(client, type);
	const results: T[] = [];

	for (const { name, value } of values) {
		const record = value[accessor] as T | undefined;
		if (!record) continue;

		// The id is the entry's name after `path` (v7 read the `name` field
		// saved content stores; the index carries the same name). A record
		// saved under another prefix gets its `slug`.
		const id =
			(((value.name as string | undefined) ?? name).split(path)[1]?.replace("/", "") || undefined) ??
			((record as { slug?: unknown }).slug as string | undefined);

		results.push({ ...record, id } as T);
	}

	return results;
}

interface Saved {
	name: string;
	value: Record<string, unknown>;
}

async function readCollection(client: Client, type: string): Promise<Saved[]> {
	const [entries, error] = await client.entries(type);
	if (error) throw error;
	// Every document starts downloading at once (one wave), each body once per isolate.
	return Promise.all(
		entries.map(async ({ name }) => {
			const [value, readError] = await client.resolve<Record<string, unknown>>(name, { run: false });
			if (readError) throw readError;
			return { name, value: value ?? {} };
		}),
	);
}
