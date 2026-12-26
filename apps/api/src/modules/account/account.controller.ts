import { Controller, Delete, HttpCode, HttpStatus } from "@nestjs/common";
import type { UserSession } from "@thallesp/nestjs-better-auth";
import { Session } from "@thallesp/nestjs-better-auth";
import { AccountService } from "./account.service.js";

/** The signed-in person's own account. There is no id parameter on purpose. */
@Controller("account")
export class AccountController {
  constructor(private readonly service: AccountService) {}

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Session() session: UserSession): Promise<void> {
    return this.service.deleteOwn(session.user.id);
  }
}
