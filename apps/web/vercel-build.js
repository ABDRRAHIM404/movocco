// Vercel build step (step 12): copy ONLY the server.js STATIC whitelist
// into public/ for CDN serving. Anything not whitelisted (server.js,
// auth.js, supabase.js, test.js, README.md) cannot be fetched as a file.
// Single source of truth: STATIC_FILES exported by server.js.
const fs = require('fs');
const path = require('path');
const { STATIC_FILES } = require('./server.js');

function build(outDir = path.join(__dirname, 'public')) {
  fs.rmSync(outDir, { recursive: true, force: true });
  for (const file of STATIC_FILES) {
    const dest = path.join(outDir, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(__dirname, file), dest);
  }
  return STATIC_FILES;
}
if (require.main === module) {
  const files = build();
  console.log(`vercel-build: copied ${files.length} whitelisted static files to public/`);
}
module.exports = { build };
