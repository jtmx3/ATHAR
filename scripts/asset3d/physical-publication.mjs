import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** One isolated staging directory per run, on the destination filesystem. */
export async function publishVerified({ output, bytes, priorBytes, runId, verify, publication }) {
  const parent = path.dirname(output);
  const staging = await fs.mkdtemp(path.join(parent, `.athar-asset3d-${runId}-`));
  const stagedFile = path.join(staging, 'generated.glb');
  const backup = path.join(staging, 'previous.glb');
  let published = false, finalVerified = false;
  try {
    await fs.writeFile(stagedFile, bytes, { flag: 'wx' });
    const staged = await verify(stagedFile);
    publication.staging = staged;
    let current = null;
    try { current = await fs.readFile(output); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    if ((current ? sha(current) : null) !== (priorBytes ? sha(priorBytes) : null)) throw new Error('Destination changed before publication.');
    if (priorBytes) {
      await fs.writeFile(backup, priorBytes, { flag: 'wx' });
      if (sha(await fs.readFile(backup)) !== sha(priorBytes)) throw new Error('Destination backup verification failed.');
      await fs.rename(stagedFile, output);
    } else {
      // Exclusive publication cannot replace a destination that appeared concurrently.
      await fs.link(stagedFile, output);
    }
    published = true;
    publication.status = 'PUBLISHED_PENDING_VERIFICATION';
    const final = await verify(output);
    publication.final = final;
    finalVerified = true;
    publication.status = 'PASS';
    return { staged, final };
  } catch (error) {
    publication.status = 'FAIL';
    if (published && !finalVerified) {
      try {
        let info = null;
        try { info = await fs.lstat(output); } catch (e) { if (e.code !== 'ENOENT') throw e; }
        if (info && (!info.isFile() || info.isSymbolicLink())) throw new Error('Destination is no longer a regular file; rollback refused.');
        if (priorBytes) {
          await fs.rename(backup, output);
          if (sha(await fs.readFile(output)) !== sha(priorBytes)) throw new Error('Restored destination verification failed.');
          publication.rollback = 'RESTORED_PREVIOUS';
        }
        else { if (info) await fs.unlink(output); publication.rollback = 'REMOVED_UNVERIFIED_OUTPUT'; }
      } catch (rollbackError) {
        publication.rollback = `FAILED: ${rollbackError.message}`;
        // Retain the backup for recovery if safe restoration was impossible.
        error.recoveryPath = staging;
      }
    }
    throw error;
  } finally {
    // Only remove the unique directory created here; never computed broad paths.
    if (path.dirname(staging) !== parent || !path.basename(staging).startsWith(`.athar-asset3d-${runId}-`)) throw new Error('Unsafe staging cleanup path.');
    if (!publication.rollback?.startsWith('FAILED:')) await fs.rm(staging, { recursive: true, force: true });
  }
}
