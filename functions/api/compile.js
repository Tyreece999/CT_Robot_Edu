/** Cloudflare Pages Function adapter for /api/compile.
 * Reuses netlify/functions/compile.mjs so Netlify and Cloudflare stay in sync.
 * Enable the `nodejs_compat` compatibility flag in Cloudflare Pages settings.
 */
import compile from "../../netlify/functions/compile.mjs";

const FORWARDED_ENV_KEYS = [
  "GH_ACTIONS_TOKEN",
  "GH_OWNER",
  "GH_REPO",
  "GH_WORKFLOW_FILE",
  "GH_REF",
  "CT_BUILD_ALLOWED_ORIGIN",
];

export async function onRequest(context) {
  const env = context?.env || {};
  if (typeof process !== "undefined" && process.env) {
    for (const key of FORWARDED_ENV_KEYS) {
      if (env[key] != null) process.env[key] = String(env[key]);
    }
  }
  return compile(context.request);
}
