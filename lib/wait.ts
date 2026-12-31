export const MSG_06 = "Payment did not go through. The plan is unpaid. You can try paying again.";
export const MSG_11 = "Still working. Stay on this step.";
export const MSG_12 = "That did not finish. Try again.";

export const SAVE_WAIT_MS = 60_000;
export const PAY_WAIT_MS = 5 * 60_000;
export const SLOW_NOTICE_MS = 400;

export function armSlowNotice(show: () => void, delayMs = SLOW_NOTICE_MS): () => void {
  const timer = setTimeout(show, delayMs);
  return () => clearTimeout(timer);
}

export async function fetchWithin(
  input: RequestInfo,
  init: RequestInit | undefined,
  limitMs: number,
  timeoutDetail: string = MSG_12,
): Promise<Response> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<Response>((resolve) => {
    timer = setTimeout(() => {
      resolve(
        new Response(JSON.stringify({ detail: timeoutDetail }), {
          status: 504,
          headers: { "content-type": "application/json" },
        }),
      );
    }, limitMs);
  });
  try {
    return await Promise.race([fetch(input, init), timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
