# CORSGate

> Audit CORS headers, origin regex bypasses, and credentialed reflection vulnerabilities in CI.

**Live Browser Tool, Rule Docs & Hosted Team Workspaces:** [https://corsgate.borean.dev](https://corsgate.borean.dev)

## Quick Start (CLI)

```bash
bun run src/cli.ts --help
```

## GitHub Action

```yaml
- uses: borean-dev/corsgate@v1
```

## Model Context Protocol (MCP) Server

Run natively over stdio under Node (`node` via the `.mcpb` Desktop Extension in Releases) or `bun run src/mcp.ts`:

- `audit_cors_config`
- `test_origin_regex_bypass`

## Zero Dependencies

Pure TypeScript engine and MCP stdio server — zero runtime npm dependencies.

## License

MIT — © 2026 [Borea](https://borean.dev)
