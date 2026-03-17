
// import { Body, Controller, Post, Res } from "@nestjs/common";
// import { VoiceService } from "./voice.service";
// import { Response } from "express";

// @Controller("voice")
// export class VoiceController {
//   constructor(private readonly voiceService: VoiceService) {}

//   // Step 1: Outgoing call -> wait for key press
//   @Post("outgoing")
//   handleOutgoing(@Res() res: Response) {
//     const twiml = `
//       <Response>
//         <Gather numDigits="1" action="/voice/after-keypress" method="POST">
//           <Say voice="alice">Hi, this is your AI voice assistant. Please press any key to continue.</Say>
//         </Gather>
//         <Say voice="alice">No input received. Goodbye.</Say>
//         <Hangup/>
//       </Response>
//     `;

//     res.type("text/xml");
//     res.send(twiml.trim());
//   }

//   // Step 2: After pressing any key
//   @Post("after-keypress")
//   async handleAfterKeypress(@Body("Digits") digits: string, @Res() res: Response) {
//     console.log("✅ User pressed:", digits);

//     const twiml = `
//       <Response>
//         <Say voice="alice">Connecting you to our restaurant assistant now...</Say>
//         <Dial>
//           <Sip>${process.env.OPENAI_SIP_TARGET}</Sip>
//         </Dial>
//       </Response>
//     `;

//     res.type("text/xml");
//     res.send(twiml.trim());
//   }

//   // Step 3: Track call status
//   @Post("status")
//   async handleCallStatus(@Body() body: any) {
//     const callSid = body.CallSid;
//     const callStatus = body.CallStatus;
//     console.log("📞 Call Status:", callSid, callStatus);

//     if (callStatus === "in-progress") {
//       await this.voiceService.startAgentGreeting(callSid);
//     }
//     return "OK";
//   }

//   // Step 4: Start outgoing call manually (for testing)
//   @Post("call")
//   async makeCall(@Body("to") to: string | undefined) {
//     return this.voiceService.makeOutgoingCall(to);
//   }
// }


import { Body, Controller, Post, Res } from '@nestjs/common';
import { Response } from 'express';
import { VoiceService } from './voice.service';

@Controller('voice')
export class VoiceController {
  constructor(private readonly voiceService: VoiceService) {}

  @Post('outgoing')
  handleOutgoing(@Res() res: Response) {
    const twiml = `
      <Response>
        <Gather numDigits="1" action="/voice/after-keypress" method="POST">
          <Say voice="alice">Hi, this is your AI voice assistant. Please press any key to continue.</Say>
        </Gather>
        <Say voice="alice">No input received. Goodbye.</Say>
        <Hangup/>
      </Response>
    `;
    res.type('text/xml');
    res.send(twiml.trim());
  }

  @Post('after-keypress')
  async handleAfterKeypress(@Body('Digits') digits: string, @Res() res: Response) {
    console.log('✅ User pressed:', digits);

    const twiml = `
      <Response>
        <Say voice="alice">Connecting you to our restaurant assistant now...</Say>
        <Dial>
          <Sip>${process.env.OPENAI_SIP_TARGET}</Sip>
        </Dial>
      </Response>
    `;
    res.type('text/xml');
    res.send(twiml.trim());
  }

  @Post('status')
  async handleCallStatus(@Body() body: any) {
    const callSid = body.CallSid;
    const callStatus = body.CallStatus;
    console.log('📞 Call Status:', callSid, callStatus);

    if (callStatus === 'in-progress') {
      await this.voiceService.startAgentGreeting(callSid);
    }
    return 'OK';
  }

  @Post('call')
  async makeCall(@Body('to') to: string | undefined) {
    return this.voiceService.makeOutgoingCall(to);
  }
}
