import type { NotificationPriority } from "@wearly/shared/enums";

/** One push per device token. The provider never decides who to notify. */
export interface PushMessage {
  body: string;
  data: Record<string, unknown>;
  priority: NotificationPriority;
  title: string;
  token: string;
}

export interface PushTicket {
  ticket: string;
  token: string;
}

export interface PushReceipt {
  /** Expo's error code, e.g. `DeviceNotRegistered`. */
  error?: string;
  status: "ok" | "error";
  ticket: string;
}

/**
 * Delivery boundary.
 *
 * Expo is the implementation today. Swapping to direct FCM/APNs means one new
 * class and one module binding — the scheduler and the templates stay put.
 * Implementations return one ticket per successfully accepted message and must
 * never throw for a single bad token.
 */
export interface PushProvider {
  readonly enabled: boolean;
  getReceipts: (tickets: string[]) => Promise<PushReceipt[]>;
  send: (messages: PushMessage[]) => Promise<PushTicket[]>;
}

/** DI token so the module can swap the implementation without editing callers. */
export const PUSH_PROVIDER = Symbol("PUSH_PROVIDER");
