// Absolute, per-component tolerance only for node transforms. Royal Tombs' largest
// observed TRS/matrix serialization delta is 2.659e-8; 3e-8 is the smallest rounded
// bound above it. No relative tolerance: large coordinates do not widen the limit.
export const NODE_TRANSFORM_EPSILON = 3e-8;
const nodeTransformComponent = /^nodes\[\d+\]\.(matrix|translation|rotation|scale)\[\d+\]$/;
const printable = (value) => value === undefined ? '<missing>' : typeof value === 'number' && !Number.isFinite(value) ? String(value) : value;

/** Compare every structural field exactly except finite numeric node transform components. */
export function compareStructure(before, after) {
  const differences = [];
  const mismatch = (path, a, b, reason) => differences.push({ path, before: printable(a), after: printable(b), reason });
  function visit(a, b, path) {
    if (nodeTransformComponent.test(path) && typeof a === 'number' && typeof b === 'number') {
      if (!Number.isFinite(a) || !Number.isFinite(b)) mismatch(path, a, b, 'non-finite node transform');
      else if (Math.abs(a - b) > NODE_TRANSFORM_EPSILON) mismatch(path, a, b, 'node transform exceeds absolute epsilon');
      return;
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) mismatch(`${path}.length`, a.length, b.length, 'array length changed');
      for (let i = 0; i < Math.max(a.length, b.length); i++) visit(a[i], b[i], `${path}[${i}]`);
      return;
    }
    if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
      for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const field = path ? `${path}.${key}` : key;
        if (!Object.hasOwn(a, key) || !Object.hasOwn(b, key)) mismatch(field, a[key], b[key], 'field presence changed');
        else visit(a[key], b[key], field);
      }
      return;
    }
    if (!Object.is(a, b)) mismatch(path, a, b, 'exact structural value changed');
  }
  visit(before, after, '');
  return differences;
}
