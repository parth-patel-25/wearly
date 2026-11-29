import { Injectable } from "@nestjs/common";
import { NOTIFICATION_PRIORITIES } from "@wearly/shared/enums";
import {
  Expo,
  type ExpoPushMessage,
  type ExpoPushTicket,
} from "expo-server-sdk";
import { NotificationConfig } from "../notification-config.js";
import type {
  PushMessage,
  PushProvider,
  PushReceipt,
  PushTicket,
} from "./push-provider.js";

/**
 * Expo Push Service.
 *
 * One message per token: tickets are matched back to a device by index, which
 * is only reliable when every message has exactly one recipient. Invalid
 * token shapes are dropped before the network call instead of failing a batch.
 */
@Injectable()
export class ExpoPushProvider implements PushProvider {
  readonly enabled = true;
  private readonly client: Expo;

  constructor(config: NotificationConfig) {
    this.client = new Expo({ accessToken: config.expoAccessToken });
  }

  async send(messages: PushMessage[]): Promise<PushTicket[]> {
    const usable = messages.filter((message) =>
      Expo.isExpoPushToken(message.token)
    );
    if (usable.length === 0) {
      return [];
    }

    const tickets: PushTicket[] = [];
    let offset = 0;
    for (const chunk of this.client.chunkPushNotifications(
      usable.map((message) => this.toExpoMessage(message))
    )) {
      // biome-ignore lint/performance/noAwaitInLoops: Expo caps chunk size and tickets map back by chunk offset, so chunks must send sequentially.
      const results = await this.client.sendPushNotificationsAsync(chunk);
      results.forEach((result, index) => {
        const token = usable[offset + index]?.token;
        const ticketId = ticketOf(result);
        if (token && ticketId) {
          tickets.push({ ticket: ticketId, token });
        }
      });
      offset += chunk.length;
    }

    return tickets;
  }

  async getReceipts(tickets: string[]): Promise<PushReceipt[]> {
    const receipts: PushReceipt[] = [];
    for (const chunk of this.client.chunkPushNotificationReceiptIds(tickets)) {
      // biome-ignore lint/performance/noAwaitInLoops: receipt chunks are rate-limited by Expo; firing them together would trip the API limit.
      const result = await this.client.getPushNotificationReceiptsAsync(chunk);
      for (const [ticket, receipt] of Object.entries(result)) {
        receipts.push({
          error:
            receipt.status === "error" ? receipt.details?.error : undefined,
          status: receipt.status,
          ticket,
        });
      }
    }
    return receipts;
  }

  private toExpoMessage(message: PushMessage): ExpoPushMessage {
    return {
      body: message.body,
      channelId: "wearly-updates",
      data: message.data,
      priority:
        message.priority === NOTIFICATION_PRIORITIES.HIGH ? "high" : "default",
      sound: "default",
      title: message.title,
      to: message.token,
    };
  }
}

function ticketOf(ticket: ExpoPushTicket): string | null {
  if (ticket.status === "ok") {
    return ticket.id;
  }
  return null;
}
