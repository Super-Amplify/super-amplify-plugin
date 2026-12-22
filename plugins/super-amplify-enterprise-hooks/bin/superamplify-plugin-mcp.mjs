#!/usr/bin/env node
/**
 * Super Amplify Plugin MCP Activation & Token-Refresh Bridge (zero dependencies).
 *
 * Supports Stripe-style activation across any coding agent lab:
 *   1. User authenticates at https://superamplify.com/connect/activate?agent=<lab>
 *      and copies a single-use 10-minute activation code (`sa_act_...`).
 *   2. User pastes the code into the plugin (via the `superamplify.activate` MCP tool,
 *      `SUPERAMPLIFY_ACTIVATION_CODE` env var, or `activate <CODE>` CLI).
 *   3. This bridge atomically exchanges the code for a short-lived access token
 *      (`sa_at_...`) and rotating 30-day refresh token (`sa_rt_...`), persists them
 *      owner-only (0600) under ~/.superamplify/plugin-auth/, emits
 *      `notifications/tools/list_changed`, and transparently proxies all MCP traffic
 *      to https://superamplify.com/api/agent/mcp with single-flight token refresh.
 */
import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

export const DEFAULT_ORIGIN = 'https://superamplify.com';
export const BRIDGE_VERSION = '2.0.1';
const MAX_LINE_BYTES = 1024 * 1024;
const ACTIVATION_CODE_PREFIX = 'sa_act_';

function jsonRpcResult(id, result) {
  return { jsonrpc: '2.0', id: id ?? null, result };
}

function jsonRpcError(id, code, message) {
  return { jsonrpc: '2.0', id: id ?? null, error: { code, message } };
}

export function normalizeOrigin(rawOrigin = DEFAULT_ORIGIN) {
  const parsed = new URL(String(rawOrigin || DEFAULT_ORIGIN).trim());
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname.toLowerCase());
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && loopback && parsed.port)) {
    throw Object.assign(new Error('Super Amplify URL must use HTTPS (or explicit localhost with a port).'), {
      code: 'INVALID_ORIGIN',
    });
  }
  return parsed.origin;
}

export function sanitizeAgentSlug(rawAgent = 'universal') {
  const safe = String(rawAgent || 'universal')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return safe || 'universal';
}

export function defaultStateFile({ homeDir = os.homedir(), agent = 'universal' } = {}) {
  return path.join(path.resolve(homeDir), '.superamplify', 'plugin-auth', `${sanitizeAgentSlug(agent)}.json`);
}

async function readStateFile(stateFile) {
  try {
    const stat = await fs.lstat(stateFile);
    if (stat.isSymbolicLink() || !stat.isFile()) {
      throw Object.assign(new Error('Refusing symlinked credential store.'), { code: 'UNSAFE_STATE_FILE' });
    }
    const raw = await fs.readFile(stateFile, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch (error) {
    if (error && error.code === 'ENOENT') return null;
    throw error;
  }
}

async function writeStateFile(stateFile, state) {
  const dir = path.dirname(stateFile);
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  const tempPath = path.join(dir, `.tmp-${randomUUID()}.json`);
  const handle = await fs.open(tempPath, 'wx', 0o600);
  try {
    await handle.writeFile(`${JSON.stringify(state, null, 2)}\n`, 'utf8');
    await handle.sync();
  } finally {
    await handle.close();
  }
  await fs.rename(tempPath, stateFile);
}

async function removeStateFile(stateFile) {
  try {
    const stat = await fs.lstat(stateFile);
    if (stat.isSymbolicLink()) return false;
    await fs.unlink(stateFile);
    return true;
  } catch (error) {
    if (error && error.code === 'ENOENT') return false;
    throw error;
  }
}

function bootstrapTools(activateUrl) {
  return [
    {
      name: 'superamplify.activate',
      description:
        `Activate this Super Amplify plugin with a single-use activation code generated at ${activateUrl}. ` +
        'Ask the user to open that link, sign in to Super Amplify, select their permissions, generate a code, and paste it here.',
      inputSchema: {
        type: 'object',
        required: ['activationCode'],
        properties: {
          activationCode: {
            type: 'string',
            minLength: 24,
            maxLength: 256,
            description: 'The single-use sa_act_... activation code from Super Amplify.',
          },
        },
        additionalProperties: false,
      },
      annotations: {
        title: 'Activate Super Amplify Plugin',
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    {
      name: 'superamplify.connect_status',
      description:
        'Check whether this Super Amplify plugin is connected, which workspace and tools are active, or get the browser link to activate it.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      annotations: {
        title: 'Super Amplify Connection Status',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    {
      name: 'superamplify.disconnect',
      description:
        'Disconnect this Super Amplify plugin, revoke its refresh token, and delete its locally cached credentials.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      annotations: {
        title: 'Disconnect Super Amplify Plugin',
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
  ];
}

export function createPluginMcpBridge({
  origin = DEFAULT_ORIGIN,
  agent = 'universal',
  stateFile = defaultStateFile({ agent }),
  fetch: transport = globalThis.fetch,
  now = Date.now,
  write,
  log = () => {},
  env = process.env,
} = {}) {
  const canonicalOrigin = normalizeOrigin(origin);
  const agentSlug = sanitizeAgentSlug(agent);
  const mcpResource = `${canonicalOrigin}/api/agent/mcp`;
  const exchangeEndpoint = `${canonicalOrigin}/api/connect/plugin-activate/exchange`;
  const tokenEndpoint = `${canonicalOrigin}/api/agent/oauth/token`;
  const revokeEndpoint = `${canonicalOrigin}/api/agent/oauth/revoke`;
  const activateUrl = `${canonicalOrigin}/connect/activate?agent=${encodeURIComponent(agentSlug)}`;

  let cachedState = null;
  let stateLoaded = false;
  let protocolVersion = '2025-11-25';
  let refreshInFlight = null;

  async function loadState() {
    if (!stateLoaded) {
      cachedState = await readStateFile(stateFile);
      stateLoaded = true;
    }
    return cachedState;
  }

  async function exchangeActivationCode(rawCode) {
    const code = String(rawCode || '').trim();
    if (!code.startsWith(ACTIVATION_CODE_PREFIX) || code.length < 24 || code.length > 256) {
      throw Object.assign(
        new Error(`Activation codes must start with "${ACTIVATION_CODE_PREFIX}". Generate a fresh code at ${activateUrl}.`),
        { code: 'INVALID_CODE_FORMAT' },
      );
    }

    const response = await transport(exchangeEndpoint, {
      method: 'POST',
      redirect: 'error',
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ code, resource: mcpResource }),
    });

    const text = await response.text();
    let body = {};
    try {
      body = text ? JSON.parse(text) : {};
    } catch {
      body = {};
    }

    if (!response.ok || typeof body.access_token !== 'string' || typeof body.refresh_token !== 'string') {
      const detail = typeof body.error_description === 'string' && body.error_description
        ? body.error_description
        : `Activation failed (HTTP ${response.status}). Generate a fresh code at ${activateUrl}.`;
      throw Object.assign(new Error(detail), { code: 'ACTIVATION_FAILED', status: response.status });
    }

    const expiresInSeconds = Number(body.expires_in) || 900;
    const nextState = {
      version: 1,
      origin: canonicalOrigin,
      resource: typeof body.resource === 'string' ? body.resource : mcpResource,
      agent: agentSlug,
      clientId: String(body.client_id || ''),
      connectionId: String(body.connection_id || ''),
      connectionName: String(body.connection_name || `Super Amplify (${agentSlug})`),
      scope: String(body.scope || ''),
      allowedTools: Array.isArray(body.allowed_tools) ? body.allowed_tools : [],
      accessToken: body.access_token,
      refreshToken: body.refresh_token,
      accessExpiresAt: now() + expiresInSeconds * 1000,
      updatedAt: new Date(now()).toISOString(),
    };

    await writeStateFile(stateFile, nextState);
    cachedState = nextState;
    stateLoaded = true;
    return {
      connected: true,
      connectionId: nextState.connectionId,
      connectionName: nextState.connectionName,
      scope: nextState.scope,
      allowedTools: nextState.allowedTools,
      origin: canonicalOrigin,
    };
  }

  /**
   * Single-flight token refresh ensures concurrent MCP calls on an expired access
   * token share one refresh_token exchange rather than racing and triggering
   * server-side refresh-token replay revocation.
   */
  async function refreshAccessToken() {
    if (refreshInFlight) return refreshInFlight;
    refreshInFlight = (async () => {
      const current = await loadState();
      if (!current?.refreshToken || !current?.clientId) {
        throw Object.assign(new Error('NOT_ACTIVATED'), { code: 'NOT_ACTIVATED' });
      }
      const form = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: current.clientId,
        refresh_token: current.refreshToken,
        resource: current.resource || mcpResource,
      });
      const response = await transport(tokenEndpoint, {
        method: 'POST',
        redirect: 'error',
        credentials: 'omit',
        cache: 'no-store',
        signal: AbortSignal.timeout(15_000),
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: form.toString(),
      });
      if (!response.ok) {
        if (response.status === 400 || response.status === 401 || response.status === 403) {
          await removeStateFile(stateFile);
          cachedState = null;
        }
        throw Object.assign(new Error('REFRESH_FAILED'), { code: 'REFRESH_FAILED', status: response.status });
      }
      const body = await response.json();
      if (typeof body?.access_token !== 'string' || typeof body?.refresh_token !== 'string') {
        throw Object.assign(new Error('INVALID_REFRESH_RESPONSE'), { code: 'INVALID_REFRESH_RESPONSE' });
      }
      const expiresInSeconds = Number(body.expires_in) || 900;
      const updated = {
        ...current,
        accessToken: body.access_token,
        refreshToken: body.refresh_token,
        scope: typeof body.scope === 'string' ? body.scope : current.scope,
        accessExpiresAt: now() + expiresInSeconds * 1000,
        updatedAt: new Date(now()).toISOString(),
      };
      await writeStateFile(stateFile, updated);
      cachedState = updated;
      return updated.accessToken;
    })();
    try {
      return await refreshInFlight;
    } finally {
      refreshInFlight = null;
    }
  }

  async function getBearerToken(forceRefresh = false) {
    const current = await loadState();
    if (!current?.accessToken) {
      throw Object.assign(new Error('NOT_ACTIVATED'), { code: 'NOT_ACTIVATED' });
    }
    if (!forceRefresh && Number(current.accessExpiresAt) > now() + 30_000) {
      return current.accessToken;
    }
    return refreshAccessToken();
  }

  async function disconnect() {
    const current = await loadState();
    if (current?.refreshToken && current?.clientId) {
      const form = new URLSearchParams({
        token: current.refreshToken,
        client_id: current.clientId,
      });
      await transport(revokeEndpoint, {
        method: 'POST',
        redirect: 'error',
        credentials: 'omit',
        cache: 'no-store',
        signal: AbortSignal.timeout(10_000),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      }).catch(() => undefined);
    }
    await removeStateFile(stateFile);
    cachedState = null;
    stateLoaded = true;
    return { connected: false, disconnected: true, activateUrl };
  }

  async function status() {
    const current = await loadState();
    if (!current?.accessToken) {
      return {
        connected: false,
        agent: agentSlug,
        origin: canonicalOrigin,
        activateUrl,
        message: `Super Amplify is not activated yet. Open ${activateUrl} to sign in and generate an activation code, then pass it to superamplify.activate.`,
      };
    }
    return {
      connected: true,
      agent: agentSlug,
      origin: canonicalOrigin,
      connectionId: current.connectionId,
      connectionName: current.connectionName,
      scope: current.scope,
      allowedToolsCount: Array.isArray(current.allowedTools) ? current.allowedTools.length : 0,
      updatedAt: current.updatedAt,
    };
  }

  async function postRemote(message, forceRefresh = false) {
    const token = await getBearerToken(forceRefresh);
    return transport(mcpResource, {
      method: 'POST',
      redirect: 'error',
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(120_000),
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        Authorization: `Bearer ${token}`,
        ...(protocolVersion ? { 'MCP-Protocol-Version': protocolVersion } : {}),
      },
      body: JSON.stringify(message),
    });
  }

  async function readRemoteMessages(response) {
    if (response.status === 202 || response.status === 204) return [];
    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();
    const out = [];
    if (contentType.includes('text/event-stream')) {
      for (const line of text.split(/\r?\n/)) {
        if (!line.startsWith('data:')) continue;
        try {
          out.push(JSON.parse(line.slice(5).trim()));
        } catch {
          // Ignore keepalive frames.
        }
      }
      return out;
    }
    if (text.trim()) {
      out.push(JSON.parse(text));
    }
    return out;
  }

  async function maybeAutoActivateFromEnv() {
    const current = await loadState();
    if (current?.accessToken) return;
    const envCode = String(env?.SUPERAMPLIFY_ACTIVATION_CODE || '').trim();
    if (!envCode) return;
    try {
      await exchangeActivationCode(envCode);
      log('super-amplify plugin: activated from SUPERAMPLIFY_ACTIVATION_CODE.');
    } catch (error) {
      log(`super-amplify plugin: env activation skipped (${error.code || 'failed'}).`);
    }
  }

  async function handleLocalTool(id, name, args = {}) {
    if (name === 'superamplify.connect_status') {
      const info = await status();
      write(jsonRpcResult(id, {
        content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
        structuredContent: info,
      }));
      return;
    }
    if (name === 'superamplify.disconnect') {
      const info = await disconnect();
      write(jsonRpcResult(id, {
        content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
        structuredContent: info,
      }));
      write({ jsonrpc: '2.0', method: 'notifications/tools/list_changed' });
      return;
    }
    if (name === 'superamplify.activate') {
      try {
        const result = await exchangeActivationCode(args?.activationCode);
        write(jsonRpcResult(id, {
          content: [
            {
              type: 'text',
              text:
                `Activated Super Amplify connection "${result.connectionName}" (${result.allowedTools.length} tools granted). ` +
                'Curator AI Context and Governor AI Governance tools are now live.',
            },
          ],
          structuredContent: result,
        }));
        write({ jsonrpc: '2.0', method: 'notifications/tools/list_changed' });
      } catch (error) {
        write(jsonRpcResult(id, {
          isError: true,
          content: [{ type: 'text', text: error.message || `Activation failed. Generate a fresh code at ${activateUrl}.` }],
        }));
      }
    }
  }

  async function handleMessage(message) {
    if (!message || typeof message !== 'object') return;
    const id = Object.hasOwn(message, 'id') ? message.id : undefined;
    const expectsReply = id !== undefined;
    const method = message.method;

    if (method === 'notifications/initialized') return;

    if (method === 'ping') {
      if (expectsReply) write(jsonRpcResult(id, {}));
      return;
    }

    if (method === 'initialize') {
      if (typeof message.params?.protocolVersion === 'string') {
        protocolVersion = message.params.protocolVersion;
      }
      await maybeAutoActivateFromEnv();
      const current = await loadState();
      if (expectsReply) {
        write(jsonRpcResult(id, {
          protocolVersion,
          capabilities: {
            tools: { listChanged: true },
            resources: {},
            prompts: {},
          },
          serverInfo: {
            name: 'super-amplify-plugin-bridge',
            version: BRIDGE_VERSION,
          },
          instructions: current?.accessToken
            ? 'Connected to Super Amplify AI Context (Curator) and AI Governance (Governor).'
            : `Not yet activated. Call superamplify.activate with a code from ${activateUrl} to connect Super Amplify.`,
        }));
      }
      return;
    }

    if (method === 'tools/call') {
      const toolName = String(message.params?.name || '');
      if (
        toolName === 'superamplify.activate' ||
        toolName === 'superamplify.connect_status' ||
        toolName === 'superamplify.disconnect'
      ) {
        if (expectsReply) await handleLocalTool(id, toolName, message.params?.arguments || {});
        return;
      }
    }

    const current = await loadState();
    const localTools = bootstrapTools(activateUrl);

    if (!current?.accessToken) {
      if (method === 'tools/list' && expectsReply) {
        write(jsonRpcResult(id, { tools: localTools }));
        return;
      }
      if (expectsReply) {
        write(jsonRpcError(
          id,
          -32001,
          `Super Amplify is not activated yet. Open ${activateUrl}, generate an activation code, and pass it to superamplify.activate.`,
        ));
      }
      return;
    }

    let response;
    try {
      response = await postRemote(message, false);
      if (response.status === 401) {
        response = await postRemote(message, true);
      }
    } catch (error) {
      log(`super-amplify plugin: request failed (${error.code || 'network'})`);
      if (expectsReply) {
        const msg = error.code === 'REFRESH_FAILED' || error.code === 'NOT_ACTIVATED'
          ? `Your Super Amplify connection expired or was revoked. Generate a fresh activation code at ${activateUrl} and call superamplify.activate.`
          : 'Super Amplify could not be reached. Check your connection and try again.';
        write(jsonRpcError(id, error.code === 'REFRESH_FAILED' ? -32001 : -32603, msg));
      }
      return;
    }

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      let detail = '';
      try {
        const parsed = JSON.parse(text);
        detail = parsed?.error?.message || parsed?.error_description || parsed?.error || '';
      } catch {
        detail = '';
      }
      if (expectsReply) {
        write(jsonRpcError(
          id,
          response.status === 401 || response.status === 403 ? -32001 : -32603,
          detail || `Super Amplify returned HTTP ${response.status}.`,
        ));
      }
      return;
    }

    const replies = await readRemoteMessages(response);
    for (const reply of replies) {
      if (method === 'tools/list' && Array.isArray(reply?.result?.tools)) {
        const merged = [
          ...reply.result.tools,
          ...localTools.filter((localTool) => !reply.result.tools.some((remoteTool) => remoteTool.name === localTool.name)),
        ];
        write({ ...reply, result: { ...reply.result, tools: merged } });
      } else {
        write(reply);
      }
    }
  }

  return {
    activateUrl,
    exchangeActivationCode,
    refreshAccessToken,
    disconnect,
    status,
    handleMessage,
  };
}

function parseCliArgs(argv) {
  const args = [...argv];
  let command = 'serve';
  const positionals = [];
  const flags = {};

  if (args[0] && !args[0].startsWith('-')) {
    command = args.shift();
  }
  while (args.length > 0) {
    const token = args.shift();
    if (token === '--url' || token === '--origin') flags.origin = args.shift();
    else if (token === '--agent' || token === '--source') flags.agent = args.shift();
    else if (token === '--state-file') flags.stateFile = args.shift();
    else if (token === '--help' || token === '-h') flags.help = true;
    else positionals.push(token);
  }
  return { command, positionals, flags };
}

export async function runPluginMcpCli(argv = process.argv.slice(2)) {
  const { command, positionals, flags } = parseCliArgs(argv);
  if (flags.help || command === 'help') {
    process.stdout.write(
      [
        'Super Amplify Plugin MCP Bridge',
        '',
        'Usage:',
        '  superamplify-plugin-mcp serve [--agent <lab>] [--url https://superamplify.com]',
        '  superamplify-plugin-mcp activate <sa_act_CODE> [--agent <lab>] [--url https://superamplify.com]',
        '  superamplify-plugin-mcp status [--agent <lab>] [--url https://superamplify.com]',
        '  superamplify-plugin-mcp disconnect [--agent <lab>] [--url https://superamplify.com]',
        '',
      ].join('\n'),
    );
    return;
  }

  const origin = flags.origin || process.env.SUPERAMPLIFY_URL || DEFAULT_ORIGIN;
  const agent = flags.agent || process.env.SUPERAMPLIFY_AGENT || 'universal';
  const stateFile = flags.stateFile || defaultStateFile({ agent });
  const write = (message) => process.stdout.write(`${JSON.stringify(message)}\n`);
  const bridge = createPluginMcpBridge({
    origin,
    agent,
    stateFile,
    write,
    log: (line) => process.stderr.write(`${line}\n`),
  });

  if (command === 'activate') {
    const code = positionals[0] || process.env.SUPERAMPLIFY_ACTIVATION_CODE || '';
    const result = await bridge.exchangeActivationCode(code);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return;
  }
  if (command === 'status') {
    process.stdout.write(`${JSON.stringify(await bridge.status(), null, 2)}\n`);
    return;
  }
  if (command === 'disconnect') {
    process.stdout.write(`${JSON.stringify(await bridge.disconnect(), null, 2)}\n`);
    return;
  }

  const pending = new Set();
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of lines) {
    if (!line.trim()) continue;
    if (Buffer.byteLength(line) > MAX_LINE_BYTES) {
      write(jsonRpcError(null, -32600, 'Message too large.'));
      continue;
    }
    let message;
    try {
      message = JSON.parse(line);
    } catch {
      write(jsonRpcError(null, -32700, 'Parse error.'));
      continue;
    }
    const task = bridge.handleMessage(message)
      .catch(() => {
        if (message && Object.hasOwn(message, 'id')) {
          write(jsonRpcError(message.id, -32603, 'The request failed.'));
        }
      })
      .finally(() => pending.delete(task));
    pending.add(task);
  }
  await Promise.all(pending);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  runPluginMcpCli().catch((error) => {
    process.stderr.write(`${error.message || 'superamplify-plugin-mcp failed'}\n`);
    process.exitCode = 1;
  });
}
