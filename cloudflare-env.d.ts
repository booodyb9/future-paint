declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    ADMIN_EMAIL?: string;
    SEO_AI_ENCRYPTION_KEY?: string;
    GEMINI_API_KEY?: string;
    GEMINI_MODEL?: string;
    BUCKET?: R2Bucket;
  }
}
