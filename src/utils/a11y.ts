export function isActivationKey(key: string): boolean {
  return key === "Enter" || key === " ";
}

export function shouldStepBathAnimation(opts: {
  phase: string;
  pageHidden: boolean;
  puffCount: number;
  waterCount: number;
  isSpraying: boolean;
}): boolean {
  if (opts.phase === "dance" || opts.pageHidden) return false;
  return opts.puffCount > 0 || opts.waterCount > 0 || opts.isSpraying;
}
