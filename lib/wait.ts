export const MSG_11 = "Still working. Stay on this step.";
export const MSG_12 = "That did not finish. Try again.";

export const SAVE_WAIT_MS = 60_000;
export const PAY_WAIT_MS = 5 * 60_000;

export async function fetchWithin(
  input: RequestInfo,
  init: RequestInit | undefined,
  limitMs: number,
): Promise<Response> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<Response>((resolve) => {
    timer = setTimeout(() => {
      resolve(
        new Response(JSON.stringify({ detail: MSG_12 }), {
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
