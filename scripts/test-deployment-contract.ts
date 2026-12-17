import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const example = path.join(root, 'examples', 'mvp');
const templateDeployment = path.join(root, 'templates', 'base', 'DEPLOYMENT.md');

function read(relativePath: string): string {
  const absolutePath = path.join(root, relativePath);
  assert.ok(fs.existsSync(absolutePath), `Missing required file: ${relativePath}`);
  return fs.readFileSync(absolutePath, 'utf8');
}

function readExample(relativePath: string): string {
  const absolutePath = path.join(example, relativePath);
  assert.ok(fs.existsSync(absolutePath), `Missing generated example file: ${relativePath}`);
  return fs.readFileSync(absolutePath, 'utf8');
}

function assertIncludes(content: string, value: string, context: string): void {
  assert.ok(content.includes(value), `${context} must include ${JSON.stringify(value)}`);
}

function main(): void {
  const manifest = JSON.parse(readExample('.betternest.json')) as {
    database?: { id?: string; orm?: string };
  };
  assert.equal(manifest.database?.id, 'prisma-postgresql');
  assert.equal(manifest.database?.orm, 'Prisma');

  const rootPackage = JSON.parse(readExample('package.json')) as {
    scripts?: Record<string, string>;
  };
  assert.equal(
    rootPackage.scripts?.['db:migrate:deploy'],
    'pnpm --filter @repo/db db:migrate:deploy',
  );
  assert.equal(rootPackage.scripts?.build, 'turbo run build');

  const deployment = readExample('DEPLOYMENT.md');
  const template = fs.readFileSync(templateDeployment, 'utf8');
  for (const [label, content] of [
    ['Generated deployment guide', deployment],
    ['Canonical deployment template', template],
  ] as const) {
    for (const value of [
      '## 4. Backend on Railway',
      '## 5. Backend on Fly.io',
      '## 6. Backend on Render',
      '## 7. Frontend on Vercel',
      'GET https://<backend-url>/api/health',
      'GET https://<backend-url>/api/health/db',
      'DATABASE_URL',
      'BETTER_AUTH_SECRET',
      'WEB_URL',
      'API_URL',
      'pnpm db:migrate:deploy',
    ]) {
      assertIncludes(content, value, label);
    }
  }

  const envExample = readExample('.env.example');
  for (const value of [
    'DATABASE_URL=',
    'BETTER_AUTH_SECRET=',
    'WEB_URL=',
    'PORT=',
    'TRUSTED_PROXY_HOPS=',
  ]) {
    assertIncludes(envExample, value, '.env.example');
  }

  const vercel = JSON.parse(readExample('vercel.json')) as {
    framework?: string;
    buildCommand?: string;
    installCommand?: string;
  };
  assert.equal(vercel.framework, 'nextjs');
  assertIncludes(vercel.buildCommand ?? '', 'turbo run build --filter=web', 'Vercel buildCommand');
  assert.equal(vercel.installCommand, 'pnpm install --frozen-lockfile');

  const railway = JSON.parse(readExample('railway.json')) as {
    build?: { builder?: string; dockerfilePath?: string };
    deploy?: { healthcheckPath?: string };
  };
  assert.equal(railway.build?.builder, 'DOCKERFILE');
  assert.equal(railway.build?.dockerfilePath, 'apps/api/Dockerfile');
  assert.equal(railway.deploy?.healthcheckPath, '/api/health');

  const render = readExample('render.yaml');
  for (const value of [
    'dockerfilePath: apps/api/Dockerfile',
    'healthCheckPath: /api/health',
    'key: DATABASE_URL',
  ]) {
    assertIncludes(render, value, 'Render blueprint');
  }

  const fly = readExample('fly.toml');
  for (const value of [
    'dockerfile = "apps/api/Dockerfile"',
    'internal_port = 4000',
    'path = "/api/health"',
  ]) {
    assertIncludes(fly, value, 'Fly.io configuration');
  }

  const dockerfile = readExample('apps/api/Dockerfile');
  assertIncludes(dockerfile, 'apps/api/docker-entrypoint.sh', 'API Dockerfile');
  const entrypoint = readExample('apps/api/docker-entrypoint.sh');
  assertIncludes(entrypoint, 'db:migrate:deploy', 'API Docker entrypoint');
  assertIncludes(entrypoint, 'node apps/api/dist/main.js', 'API Docker entrypoint');

  console.log(
    'DEPLOYMENT CONTRACT OK — golden path artifacts cover build, migration, health checks, and documented hosts.',
  );
}

main();
