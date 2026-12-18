#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { audit, levels, type Report } from './engine/index.ts'
import { format, formats } from './engine/reports.ts'
import { serveMcp } from './mcp.ts'

const [command, file, ...args] = process.argv.slice(2)
const usage = `corsgate check <file|-> [--format ${formats.join('|')}] [--fail-on low|medium|high|critical|none]\ncorsgate mcp`
if (command === 'mcp') serveMcp()
else if (!command || command === '--help') console.log(usage)
else {
  try {
    if (command !== 'check' || !file) throw Error(usage)
    let kind = 'text', threshold = 'high'
    for (let i = 0; i < args.length; i += 2) {
      if (args[i] === '--format') kind = args[i+1]
      else if (args[i] === '--fail-on') threshold = args[i+1]
      else throw Error(usage)
    }
    const ranks: string[] = [...levels, 'none']
    if (!ranks.includes(threshold) || !formats.includes(kind)) throw Error(usage)
    const report: Report = audit(readFileSync(file === '-' ? 0 : file, 'utf8'))
    console.log(format(report, kind, file))
    if (report.findings.some(f => ranks.indexOf(f.severity) >= ranks.indexOf(threshold))) process.exitCode = 1
  } catch (error) {
    console.error('corsgate:', (error as Error).message.replace(/[\r\n]/g, ' '))
    process.exitCode = 2
  }
}
