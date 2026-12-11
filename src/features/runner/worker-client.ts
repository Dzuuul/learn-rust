export type WorkerFailure = { ok: false; error: string };

type Options = {
  timeoutMs: number;
  loadError: string;
  timeoutError: string;
};

/**
 * Satu web worker yang dipakai ulang, dengan batas waktu: kode yang macet tidak membekukan
 * halaman, workernya dimatikan lalu dibuat baru pada pemanggilan berikutnya.
 */
export function createWorkerClient<Request extends object, Response extends object>(
  spawn: () => Worker,
  { timeoutMs, loadError, timeoutError }: Options,
) {
  let worker: Worker | null = null;
  let nextId = 0;

  return (request: Request): Promise<Response | WorkerFailure> => {
    worker ??= spawn();
    const current = worker;
    const id = ++nextId;

    return new Promise((resolve) => {
      const finish = (response: Response | WorkerFailure) => {
        clearTimeout(timer);
        current.removeEventListener("message", onMessage);
        current.removeEventListener("error", onError);
        resolve(response);
      };
      const fail = (error: string) => {
        current.terminate();
        if (worker === current) worker = null;
        finish({ ok: false, error });
      };
      const onMessage = (event: MessageEvent<Response & { id: number }>) => {
        if (event.data.id === id) finish(event.data);
      };
      const onError = () => fail(loadError);
      const timer = setTimeout(() => fail(timeoutError), timeoutMs);
      current.addEventListener("message", onMessage);
      current.addEventListener("error", onError);
      current.postMessage({ ...request, id });
    });
  };
}
