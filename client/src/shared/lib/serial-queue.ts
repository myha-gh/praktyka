export function createSerialQueue() {
  let queue: Promise<unknown> = Promise.resolve()
  return function enqueue<T>(run: () => Promise<T>): Promise<T> {
    const next = queue.then(run, run)
    queue = next
    return next
  }
}
