import { Module } from "@nestjs/common";
import { StorageController } from "./storage.controller.js";
import { StorageService } from "./storage.service.js";

@Module({
  controllers: [StorageController],
  exports: [StorageService],
  providers: [StorageService],
})
export class StorageModule {}
