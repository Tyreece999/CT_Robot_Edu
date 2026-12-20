/** Build API: /api/compile on Cloudflare Pages, Netlify (via netlify.toml redirect), and Vite dev middleware. */
export function resolveBuildApiUrl() {
  return "/api/compile";
}

export const BUILD_API_MISSING_MESSAGE =
  "Chưa cấu hình GitHub Actions cho dịch vụ biên dịch CT ROBOT EDU. Quản trị viên cần đặt GH_ACTIONS_TOKEN, GH_OWNER và GH_REPO trong Cloudflare Pages / Netlify.";
