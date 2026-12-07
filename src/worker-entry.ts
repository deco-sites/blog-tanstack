/**
 * The Worker's entry: TanStack Start behind the blog's `createDecoWorker` (src/edge/worker.ts),
 * which owns drafts, the CMS redirects, Studio framing and the security headers.
 */
import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { blogWorker } from "./edge/worker";
// @ts-ignore Vite ?url import
import appCss from "./styles/app.css?url";

export default blogWorker({
  serverEntry: createServerEntry({ fetch: handler.fetch }),
  dev: import.meta.env.DEV,
  styles: [appCss],
});
