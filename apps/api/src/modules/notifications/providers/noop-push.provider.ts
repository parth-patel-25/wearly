import { Injectable } from "@nestjs/common";
import type {
  PushMessage,
  PushProvider,
  PushReceipt,
  PushTicket,
} from "./push-provider.js";

/**
 * The provider used until Android/iOS credentials exist.
 *
 * It accepts messages and delivers nothing, so the pipeline stays exercised and
 * the inbox remains the source of truth. `enabled` is what tells dispatch to
 * record the delivery as inbox-only instead of pretending a push happened.
 */
@Injectable()
export class NoopPushProvider implements PushProvider {
  readonly enabled = false;

  send(_messages: PushMessage[]): Promise<PushTicket[]> {
    return Promise.resolve([]);
  }

  getReceipts(_tickets: string[]): Promise<PushReceipt[]> {
    return Promise.resolve([]);
  }
}
