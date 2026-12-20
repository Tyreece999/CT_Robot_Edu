import compile from "./netlify/functions/compile.mjs";

const FORWARDED_ENV_KEYS = [
  "GH_ACTIONS_TOKEN",
  "GH_OWNER",
  "GH_REPO",
  "GH_WORKFLOW_FILE",
  "GH_REF",
  "CT_BUILD_ALLOWED_ORIGIN",
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/compile") {
      if (typeof process !== "undefined" && process.env && env) {
        for (const key of FORWARDED_ENV_KEYS) {
          if (env[key] != null) process.env[key] = String(env[key]);
        }
      }
      return compile(request);
    }
    return env.ASSETS.fetch(request);
  },
};