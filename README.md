# AI Voice Agent (NestJS + OpenAI + Twilio)

This is a Node.js server-side application built with the [NestJS](https://nestjs.com/) framework. It integrates **Twilio** and the **OpenAI Realtime API** via Webhooks to handle incoming voice calls using SIP.

## 🚀 Project Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables Configuration**
   Copy `.env.example` to `.env` (or create a `.env` file) in the root directory. Review the instructions below to learn how to create and populate each variable.

3. **Run the Project**
   ```bash
   # development
   npm run start
   
   # watch mode
   npm run start:dev
   ```

---

## 🔑 Environment Variables Guide

This section explains how to generate the necessary keys for your `.env` file.

### 🤖 OpenAI Variables

**1. `OPENAI_API_KEY`**
- Go to the [OpenAI Platform Dashboard](https://platform.openai.com/).
- Navigate to **API keys** in the sidebar.
- Click **"Create new secret key"**. Give it an optional name, create it, and copy the `sk-proj-...` value.

**2. `OPENAI_WEBHOOK_SECRET`**
- Go to the [OpenAI Webhooks Dashboard](https://platform.openai.com/webhooks).
- Click **"Add Endpoint"** and provide your `BACKEND_URL` + `/webhook` route (e.g., `https://your-ngrok-url.app/webhook`).
- Select the `realtime.call.incoming` event.
- Once created, scroll down to find the **Webhook Secret** (starts with `whsec_...`). Copy this value to verify webhook payloads on your NestJS backend.

**3. `OPENAI_PROJECT_ID`**
- In the OpenAI Dashboard, click on the settings gear or navigate to **Settings > General**.
- Copy the **Project ID** from the list of your active projects. It typically starts with `proj_...`.

**4. `OPENAI_SIP_TARGET`**
- This variable determines where Twilio should point inquiries for your OpenAI project. 
- Format this by combining `sip:`, your `OPENAI_PROJECT_ID`, and the OpenAI SIP domain.
- **Value Details:** `"sip:{YOUR_PROJECT_ID}@sip.api.openai.com;transport=tls"`

---

### 📞 Twilio Variables

**1. `TWILIO_ACCOUNT_SID` & `TWILIO_AUTH_TOKEN`**
- Log in to your [Twilio Console](https://console.twilio.com/).
- On the main dashboard screen, look for the **Account Info** panel.
- Copy your **Account SID** and **Auth Token** respectively.

**2. `TWILIO_PHONE_NUMBER`**
- In the Twilio Console, go to **Phone Numbers** > **Manage** > **Active numbers**.
- If you don't have one, click **Buy a number** and ensure it has Voice capabilities.
- Copy the phone number in E.164 format (e.g., `+17158149049`).

**3. `TWILIO_SIP_DOMAIN`**
- In the Twilio Console, navigate to **Voice** > **Manage** > **SIP Domains**.
- Click **Create SIP Domain**.
- Choose a unique domain name (e.g., `openai-voice-demo.pstn.twilio.com`). 
- **Important:** Under *Call Control Configuration*, set the webhook URL or point it to your OpenAI SIP target as required by your architecture.
- Save the domain and copy its exact host sequence into your `.env` file.

---

### 🌐 Backend Routing

**`BACKEND_URL`**
- This is the publicly accessible URL of your local NestJS server.
- During local development, you will typically use an application like **ngrok** to expose your localhost to the internet.
- Run `ngrok http 3000` (assuming your app runs on port 3000), and copy the resulting `https://` HTTPS forwarding URL.

---

## 🛠 Project Development Scripts

- **`npm run build`** - Build the NestJS app (dist folder)
- **`npm run format`** - Format code using Prettier
- **`npm run lint`** - Lint the application via ESLint
- **`npm run test`** - Run unit tests 

## License
Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
