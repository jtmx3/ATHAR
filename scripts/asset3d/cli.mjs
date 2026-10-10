import { pathToFileURL } from 'node:url';
import { inspectAsset, optimizeAsset } from './pipeline.mjs';
import { formatReport } from './config.mjs';

export function parseArguments(args) {
  const [command, ...rest] = args;
  if (!['inspect', 'optimize'].includes(command)) throw new Error('Use inspect <file> or optimize <input> <output> [options].');
  const count = command === 'inspect' ? 1 : 2;
  const files = rest.slice(0, count);
  if (files.length !== count || files.some((file) => file.startsWith('--'))) throw new Error(`Missing ${command} file argument(s).`);
  const names = { '--mode': 'mode', '--preset': 'preset', '--texture-max': 'textureMax', '--texture-format': 'textureFormat', '--quality': 'quality', '--simplify': 'simplify', '--simplify-error': 'simplifyError', '--report-dir': 'reportDir' };
  const options = {};
  for (let i = count; i < rest.length; i++) {
    const flag = rest[i];
    if (command === 'inspect') throw new Error('Inspection accepts only one file.');
    if (flag === '--overwrite') { options.overwrite = true; continue; }
    if (!names[flag]) throw new Error(`Unknown option: ${flag}`);
    if (!rest[i + 1] || rest[i + 1].startsWith('--')) throw new Error(`Missing value for ${flag}`);
    options[names[flag]] = rest[++i];
  }
  return { command, files, options };
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const { command, files, options } = parseArguments(process.argv.slice(2));
    const report = command === 'inspect' ? await inspectAsset(files[0]) : await optimizeAsset(files[0], files[1], options);
    console.log(formatReport(report));
    if (report.reportPath) console.log(`Saved report: ${report.reportPath}`);
  } catch (error) {
    console.error(`Asset pipeline failed: ${error.message}`);
    if (error.reportPath) console.error(`Failure report: ${error.reportPath}`);
    process.exitCode = 1;
  }
}

