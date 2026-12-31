let pendingLogout: Promise<void> = Promise.resolve();

export function trackLogout(work: Promise<unknown>): Promise<void> {
  pendingLogout = work.then(
    () => undefined,
    () => undefined,
  );
  return pendingLogout;
}

export function waitForLogout(): Promise<void> {
  return pendingLogout;
}
