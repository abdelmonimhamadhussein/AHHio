import { Worker } from "bullmq";
import { redis } from "../queues/redis.js";

const whatsappToken = process.env.WHATSAPP_TOKEN?.trim();
const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
const apiVersion = process.env.WHATSAPP_API_VERSION?.trim() || "v24.0";

if (!whatsappToken || !phoneNumberId) {
  throw new Error(
    "Missing required environment variables: WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID"
  );
}
if (!/^\d+$/.test(phoneNumberId)) {
  throw new Error("WHATSAPP_PHONE_NUMBER_ID must contain only digits");
}
if (!/^v\d+\.\d+$/.test(apiVersion)) {
  throw new Error("WHATSAPP_API_VERSION must use the format vX.Y");
}

function normalizePhone(phone) {
  const raw = String(phone ?? "").trim();
  const digits = raw.replace(/\D/g, "");
  let recipient = digits;

  if (raw.startsWith("+")) {
    recipient = digits;
  } else if (digits.startsWith("00")) {
    recipient = digits.slice(2);
  } else if (digits.startsWith("249")) {
    recipient = digits;
  } else if (digits.length === 10 && digits.startsWith("0")) {
    recipient = `249${digits.slice(1)}`;
  } else if (digits.length === 9 && digits.startsWith("9")) {
    recipient = `249${digits}`;
  }

  if (!/^\d{8,15}$/.test(recipient)) {
    throw new Error("Customer phone must be a valid international number");
  }
  return recipient;
}

async function sendWhatsApp(phone, message) {
  if (typeof message !== "string" || !message.trim()) {
    throw new Error("WhatsApp message must not be empty");
  }

  const response = await fetch(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${whatsappToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: normalizePhone(phone),
        type: "text",
        text: { body: message },
      }),
    }
  );
  const result = await response.json();

  if (!response.ok) {
    const message = result?.error?.message || `HTTP ${response.status}`;
    throw new Error(`WhatsApp Cloud API rejected the message: ${message}`);
  }

  const messageId = result?.messages?.[0]?.id;
  if (typeof messageId !== "string" || !messageId) {
    throw new Error("WhatsApp Cloud API response did not include a message ID");
  }
  return { sent: true, messageId };
}

export const whatsappWorker = new Worker(
  "whatsapp",
  async (job) => {
    const { phone, message } = job.data ?? {};
    return sendWhatsApp(phone, message);
  },
  { connection: redis }
);

whatsappWorker.on("error", (error) => console.error("WhatsApp worker error:", error));
whatsappWorker.on("failed", (job, error) =>
  console.error(`WhatsApp job ${job?.id} failed:`, error.message)
);