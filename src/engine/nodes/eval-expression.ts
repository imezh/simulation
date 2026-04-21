const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

/**
 * Evaluates a user-authored expression against a scope of variables.
 * Identifiers not present in the scope (e.g. the upstream node that produces
 * them was removed) resolve to `undefined` instead of throwing — this keeps
 * a partially broken workflow runnable so the author can see the symptoms.
 */
export function evalExpression(expression: string, scope: Record<string, unknown>): unknown {
  const entries = Object.entries(scope).filter(([k]) => IDENT.test(k));
  const names = entries.map(([k]) => k);
  const values = entries.map(([, v]) => v);
  const fn = new Function(...names, `"use strict"; return (${expression});`);
  try {
    return fn(...values);
  } catch (e) {
    if (e instanceof ReferenceError) return undefined;
    throw e;
  }
}
