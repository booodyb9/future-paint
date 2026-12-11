import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const url=new URL(request.url);
    if(env.DB&&['GET','HEAD'].includes(request.method)&&!/^\/(api|admin|media|assets|catalog-assets)(\/|$)/.test(url.pathname)&&!url.pathname.includes('.')){
      try{const row=await env.DB.prepare("SELECT data FROM content_records WHERE type='redirects' AND status='published' AND json_extract(data,'$.from')=? LIMIT 1").bind(url.pathname.replace(/\/$/,'')||'/').first<{data:string}>();if(row){const {to}=JSON.parse(row.data);if(typeof to==='string'&&/^\/(?!\/)[a-z0-9\-_/]*$/.test(to)&&to!==url.pathname)return Response.redirect(url.origin+to+url.search,301)}}catch{}
    }
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    const response = await runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
    if (/^\/(admin|api)(\/|$)/.test(url.pathname) || url.pathname === '/catalog-embed.html') {
      const headers = new Headers(response.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
    }
    return response;
  },
};

export default worker;
