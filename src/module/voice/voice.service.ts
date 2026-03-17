



import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { RealtimeSessionCreateRequest } from 'openai/resources/realtime/realtime.js';
import * as WebSocket from 'ws';

@Injectable()
export class VoiceService {
  private readonly apiKey = process.env.OPENAI_API_KEY!;
  private readonly twilioSid = process.env.TWILIO_ACCOUNT_SID!;
  private readonly twilioAuth = process.env.TWILIO_AUTH_TOKEN!;
  private readonly twilioFrom = process.env.TWILIO_PHONE_NUMBER!;
  private readonly sipDomain = process.env.TWILIO_SIP_DOMAIN!;
  private readonly openAiProjectID = process.env.OPENAI_PROJECT_ID!;
  private readonly backendURL = process.env.BACKEND_URL!;
  private sockets = new Map<string, WebSocket>();

  private authHeader() {
    return { Authorization: `Bearer ${this.apiKey}` };
  }

  /**
   * 🔗 Connect to OpenAI Realtime WebSocket and force greeting
   */
  async connect(callId: string) {
    const url = `wss://api.openai.com/v1/realtime?call_id=${encodeURIComponent(
      callId,
    )}`;
    const ws = new WebSocket(url, { headers: this.authHeader() });
    this.sockets.set(callId, ws);

    ws.on('open', async () => {
      console.log('✅ WebSocket open for call:', callId);
      await this.sendInitialGreeting(ws, callId);
    });

    ws.on('message', (data: any) => {
      console.log('📩 GPT Message:', data.toString());
    });

    ws.on('close', (code, reason) => {
      console.warn('⚠️ Connection closed:', callId, code, reason?.toString());
      this.sockets.delete(callId);
    });

    ws.on('error', (err) => {
      console.error('❌ WebSocket error:', err);
    });
  }

  /**
   * 🗣️ Send immediate greeting through WebSocket
   */
  private async sendInitialGreeting(ws: WebSocket, callId: string) {
    const greetingEvent = {
      type: 'response.create',
      response: {
        instructions: `Hi, I'm Mai, the AI restaurant manager. How can I help you today?`,
        modalities: ['audio'],
      },
    };
    ws.send(JSON.stringify(greetingEvent));
    console.log('🗣️ AI Greeting triggered immediately for:', callId);
  }

  /**
   * ☎️ Accept an incoming or outgoing call on OpenAI side
   */
  async acceptIncomingCall(callId: string, opts?: { instructions?: string }) {
    const body: RealtimeSessionCreateRequest = {
      type: 'realtime',
      model: 'gpt-4o-mini-realtime-preview',
      instructions:
        opts?.instructions ||
        `
        You are an AI restaurant manager named Mai.
        Greet immediately without waiting for the caller to speak.
        Speak in English unless asked otherwise.
        Start: "Hi, I'm Mai, the AI restaurant manager. How can I help you today?"
        Keep answers short, clear, and polite.
        `,
      audio: {
        input: {
          format: { type: 'audio/pcm' },
          turn_detection: { type: 'semantic_vad', create_response: true },
        },
        output: { format: { type: 'audio/pcmu' }, voice: 'alloy' },
      },
    };

    try {
      await axios.post(
        `https://api.openai.com/v1/realtime/calls/${callId}/accept`,
        body,
        { headers: { ...this.authHeader(), 'Content-Type': 'application/json' } },
      );
      console.log('✅ Accepted call on OpenAI:', callId);
    } catch (error: any) {
      console.error('❌ Error accepting call:', error.response?.data || error);
    }
  }

  /**
   * 🔁 Handle Twilio inbound webhook
   */
  async handleIncomingRequestCall(callId: string) {
    await this.acceptIncomingCall(callId);
    setImmediate(() => this.connect(callId));
  }

  /**
   * 📞 Trigger outgoing call to a number
   */
  async makeOutgoingCall(toPhoneNumber: string | undefined = '+923077674641') {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${this.twilioSid}/Calls.json`;
    const outGoingUrlCall = `${this.backendURL}/voice/outgoing`;
    const statusCallbackUrl = `${this.backendURL}/voice/status`;
    const sipTarget = `sip:project-${this.openAiProjectID}@${this.sipDomain}`;

    const params = new URLSearchParams({
      From: this.twilioFrom,
      To: toPhoneNumber,
      Url: outGoingUrlCall,
      StatusCallback: statusCallbackUrl,
      StatusCallbackEvent: 'initiated ringing answered completed',
      SipEndpoint: sipTarget,
      Method: 'POST',
      Record: 'false',
    });

    try {
      const response = await axios.post(url, params, {
        auth: { username: this.twilioSid, password: this.twilioAuth },
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      console.log('📞 Outgoing call started:', response.data.sid);
      return response.data;
    } catch (error) {
      console.error('❌ Error making outgoing call:', error);
      throw error;
    }
  }

  /**
   * 🚀 Manually start agent greeting (used when call is “in-progress”)
   */
  async startAgentGreeting(callId: string) {
    await this.acceptIncomingCall(callId);
    setImmediate(() => this.connect(callId));
  }
}
