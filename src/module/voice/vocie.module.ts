import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { VoiceService } from "./voice.service";
import { VoiceController } from "./voice.controller";

@Module({
  imports: [ConfigModule.forRoot()],
  controllers : [VoiceController],
  exports : [VoiceService],
  providers: [VoiceService],
  
})
export class VoiceModule {}