import { createInterface } from 'node:readline'
import { pathToFileURL } from 'node:url'
import { audit, expression, testOrigins } from './engine/index.ts'

const tools = [
  { name: 'audit_cors_config', description: 'Statically audit supplied CORS headers, JS, JSON or Nginx text. No network access.', inputSchema: { type: 'object', properties: { config: { type: 'string', maxLength: 65536 } }, required: ['config'] } },
  { name: 'test_origin_regex_bypass', description: 'Check a local origin expression against synthetic origin fixtures.', inputSchema: { type: 'object', properties: { regex: { type: 'string', maxLength: 256 }, trustedOrigin: { type: 'string' } }, required: ['regex'] } }
]
export function serveMcp() {
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity })
  lines.on('line', line => {
    let id: unknown = null
    const reply = (body: object) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, ...body }) + '\n')
    let request
    try { request = JSON.parse(line) } catch { reply({ error: { code: -32700, message: 'Parse error' } }); return }
    if (request?.jsonrpc !== '2.0' || typeof request.method !== 'string') {
      reply({ error: { code: -32600, message: 'Invalid request' } }); return
    }
    if (request.id === undefined) return
    id = request.id
    const params = request.params
    switch (request.method) {
      case 'initialize': {
        const supported = ['2024-11-05','2025-03-26','2025-06-18','2025-11-25']
        reply({ result: { protocolVersion: supported.includes(params?.protocolVersion) ? params.protocolVersion : supported.at(-1), capabilities: { tools: {} }, serverInfo: { name: 'corsgate', version: '1.0.0' } } })
        break
      }
      case 'ping': reply({ result: {} }); break
      case 'tools/list': reply({ result: { tools } }); break
      case 'tools/call': {
        if (!tools.some(tool => tool.name === params?.name)) { reply({ error: { code: -32602, message: 'Unknown tool' } }); break }
        try {
          const args = params.arguments
          const result = params.name === 'audit_cors_config' ? audit(args.config) : testOrigins(expression(args.regex), args.trustedOrigin)
          reply({ result: { content: [{ type: 'text', text: JSON.stringify(result) }] } })
        } catch (error) { reply({ result: { isError: true, content: [{ type: 'text', text: (error as Error).message }] } }) }
        break
      }
      default: reply({ error: { code: -32601, message: 'Method not found' } })
    }
  })
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) serveMcp()
