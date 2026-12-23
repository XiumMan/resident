const fs = require('node:fs');
const path = require('node:path');

const TOKEN = process.env.VERCEL_TOKEN;
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

if (!TOKEN) {
  console.error('VERCEL_TOKEN environment variable is not set.');
  console.error('Import the repository directly in Vercel or provide VERCEL_TOKEN and run npm run deploy:vercel.');
  process.exit(1);
}

function collectFiles(dir, baseDir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(fullPath, baseDir));
    } else {
      const relPath = path.relative(baseDir, fullPath).split(path.sep).join('/');
      const buf = fs.readFileSync(fullPath);
      files.push({
        file: relPath,
        data: buf.toString('base64'),
        encoding: 'base64',
      });
    }
  }
  return files;
}

async function deploy() {
  const files = collectFiles(PUBLIC_DIR, PUBLIC_DIR);
  console.log(`Uploading ${files.length} files from public/ to Vercel...`);

  const response = await fetch(
    'https://api.vercel.com/v13/deployments?skipAutoDetectionConfirmation=1',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'osler-med',
        target: 'production',
        files,
        projectSettings: {
          framework: null,
        },
      }),
    }
  );

  const payload = await response.json();
  if (!response.ok) {
    console.error('Vercel deployment failed:', response.status, JSON.stringify(payload, null, 2));
    process.exit(1);
  }

  const liveUrl = payload.url ? `https://${payload.url}` : '';
  console.log(`Deployment created (${payload.readyState || 'QUEUED'}): ${liveUrl}`);
  if (payload.inspectorUrl) {
    console.log(`Inspector: ${payload.inspectorUrl}`);
  }
}

deploy().catch((err) => {
  console.error('Unexpected Vercel deployment error:', err.message);
  process.exit(1);
});
