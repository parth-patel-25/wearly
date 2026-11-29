import { timingSafeEqual } from "node:crypto";
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { NotificationConfig } from "./notification-config.js";

/**
 * Guards the two internal endpoints.
 *
 * With no secret configured the endpoints do not exist (404), which is the safe
 * default for a deployment that has not wired the scheduler yet. A wrong secret
 * is also a 404, so the route cannot be probed.
 */
@Injectable()
export class NotificationCronGuard implements CanActivate {
  constructor(private readonly config: NotificationConfig) {}

  canActivate(context: ExecutionContext): boolean {
    const secret = this.config.cronSecret;
    if (!secret) {
      throw new NotFoundException();
    }

    const request = context
      .switchToHttp()
      .getRequest<{ headers: Record<string, string | string[] | undefined> }>();
    const provided = request.headers["x-wearly-cron"];
    if (typeof provided !== "string" || !matches(provided, secret)) {
      throw new NotFoundException();
    }

    return true;
  }
}

function matches(provided: string, secret: string): boolean {
  const left = Buffer.from(provided);
  const right = Buffer.from(secret);
  return left.length === right.length && timingSafeEqual(left, right);
}
