import { Controller, Get, HttpCode, Post, RawBodyRequest, Req } from '@nestjs/common';
import { AppService } from './app.service';
import OpenAI from 'openai';
import { VoiceService } from './module/voice/voice.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly voiceService : VoiceService,

  ) {}
  private readonly client = new OpenAI();

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('webhook')
  @HttpCode(200)
  async webHookVerification(@Req() req : RawBodyRequest<Request>){
    try{
      if(req.rawBody){
        const event = await this.client.webhooks.unwrap(req.rawBody!.toString(), req.headers);
        if(event.type === 'realtime.call.incoming' && event?.data?.call_id){
          console.log("Testing SuccessFully", req.rawBody);
         return  this.voiceService.handleIncomingRequestCall(event.data.call_id);
        }
      }else{
        throw Error("Raw Body of Request is undefined")
      }
    }
    catch(e){
      throw Error(e)
    }
  }
}
