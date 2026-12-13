// Vercel serverless entry (step 12). All /api/* rewrites land here
// (see ../vercel.json); the handler is the exact same one `node server.js`
// runs locally. Static files are served by Vercel from public/ (built by
// ../vercel-build.js from the server.js STATIC whitelist), so server-only
// modules (server.js, auth.js, supabase.js) are never static assets.
module.exports = require('../server.js').handler;
