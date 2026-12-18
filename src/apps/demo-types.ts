/**
 * DEV ONLY: an app's side of the `?wpdemo` feed. `answer` gets every outbound message the panel sends; when it is
 * this app's, it calls `reply(pkg, data)` (later, as the game would) and returns true.
 * `status` may patch the synthetic Wristpad.Status (add the app, a badge) before it is sent.
 */
export interface AppDemo {
  answer(pkg: string, data: any, reply: (pkg: string, data: unknown, delayMs?: number) => void): boolean;
  status?(st: Record<string, any>): void;
}
