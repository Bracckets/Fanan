import twilio from "twilio";

function getClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  if (!accountSid || !authToken) {
    throw new Error("Twilio credentials not configured. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN.");
  }
  return twilio(accountSid, authToken);
}

export async function sendOtp(phoneNumber: string): Promise<void> {
  const verifySid = process.env.TWILIO_VERIFY_SERVICE_SID?.trim();
  if (!verifySid) {
    throw new Error("TWILIO_VERIFY_SERVICE_SID is not configured.");
  }
  const client = getClient();
  await client.verify.v2.services(verifySid).verifications.create({
    to: phoneNumber,
    channel: "whatsapp",
  });
}

export async function checkOtp(phoneNumber: string, code: string): Promise<"approved" | "pending" | "failed"> {
  const verifySid = process.env.TWILIO_VERIFY_SERVICE_SID?.trim();
  if (!verifySid) {
    throw new Error("TWILIO_VERIFY_SERVICE_SID is not configured.");
  }
  const client = getClient();
  const check = await client.verify.v2.services(verifySid).verificationChecks.create({
    to: phoneNumber,
    code,
  });
  return check.status as "approved" | "pending" | "failed";
}
