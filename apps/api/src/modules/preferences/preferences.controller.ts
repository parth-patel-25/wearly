import { Body, Controller, Get, Patch, Post } from "@nestjs/common";
import type { UserSession } from "@thallesp/nestjs-better-auth";
import { Session } from "@thallesp/nestjs-better-auth";
import { updateStylePreferencesSchema } from "@wearly/shared/api/schemas";
import type {
  StylePreferences,
  UpdateStylePreferencesInput,
} from "@wearly/shared/api/types";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { PreferencesService } from "./preferences.service.js";

/**
 * Session-scoped style answers. Every read and write is keyed by the signed-in
 * user id, so one account can never read or change another's preferences.
 */
@Controller("preferences")
export class PreferencesController {
  constructor(private readonly service: PreferencesService) {}

  @Get("style")
  getStyle(@Session() session: UserSession): Promise<StylePreferences> {
    return this.service.getStyle(session.user.id);
  }

  @Patch("style")
  updateStyle(
    @Session() session: UserSession,
    @Body(new ZodValidationPipe(updateStylePreferencesSchema))
    body: UpdateStylePreferencesInput
  ): Promise<StylePreferences> {
    return this.service.updateStyle(session.user.id, body);
  }

  @Post("style/merge")
  mergeStyle(
    @Session() session: UserSession,
    @Body(new ZodValidationPipe(updateStylePreferencesSchema))
    body: UpdateStylePreferencesInput
  ): Promise<StylePreferences> {
    return this.service.mergeStyle(session.user.id, body);
  }
}
