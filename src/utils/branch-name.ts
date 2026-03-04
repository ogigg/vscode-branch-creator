export type BranchPrefix = 'bugfix' | 'feature';

export function buildBranchName(prefix: BranchPrefix, ticket: string): string {
  const normalized = ticket.trim().toUpperCase();
  return `${prefix}/${normalized}`;
}
