import { NextRequest, NextResponse } from "next/server";
import { findBusById } from "@/data/busData";

// TextBee API Configuration
const TEXTBEE_API_URL = "https://api.textbee.dev/api/v1/gateway/devices";
const TEXTBEE_DEVICE_ID = process.env.TEXTBEE_DEVICE_ID || "";
const TEXTBEE_API_KEY = process.env.TEXTBEE_API_KEY || "";

// Helper function to send SMS reply via TextBee
async function sendReplySMS(phoneNumber: string, message: string): Promise<boolean> {
    try {
        if (!TEXTBEE_DEVICE_ID || !TEXTBEE_API_KEY) {
            console.log("⚠️ TextBee not configured. Reply NOT sent (Simulated).");
            console.log(`📤 [SIMULATED REPLY] To ${phoneNumber}: "${message}"`);
            return false;
        }

        const response = await fetch(
            `${TEXTBEE_API_URL}/${TEXTBEE_DEVICE_ID}/send-sms`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-api-key": TEXTBEE_API_KEY,
                },
                body: JSON.stringify({
                    recipients: [phoneNumber],
                    message: message,
                }),
            }
        );

        if (response.ok) {
            console.log(`✅ SMS Sent to ${phoneNumber}: "${message}"`);
            return true;
        } else {
            const errorText = await response.text();
            console.error(`❌ Failed to send SMS: ${errorText}`);
            return false;
        }
    } catch (error) {
        console.error("❌ Error sending SMS:", error);
        return false;
    }
}

// Main Webhook Handler (Receives incoming SMS from TextBee)
export async function POST(request: NextRequest) {
    try {
        const contentType = request.headers.get("content-type") || "";
        let from = "";
        let messageBody = "";

        console.log(`📨 Incoming Request (Content-Type: ${contentType})`);

        // TextBee sends JSON: { "from": "+919876543210", "message": "501" }
        // Also handle other generic formats
        if (contentType.includes("json")) {
            const json = await request.json();
            console.log("📨 Received JSON:", JSON.stringify(json));

            // TextBee format
            from = json.from || json.sender || json.number || json.phone || "";
            messageBody = json.message || json.text || json.content || json.Body || "";
        }
        // Fallback for Form Data (Twilio-style)
        else if (contentType.includes("form")) {
            const formData = await request.formData();
            from = (formData.get("From") || formData.get("sender") || "") as string;
            messageBody = (formData.get("Body") || formData.get("message") || "") as string;
        }
        // Query params fallback
        else {
            const { searchParams } = new URL(request.url);
            from = searchParams.get("from") || searchParams.get("sender") || "";
            messageBody = searchParams.get("message") || searchParams.get("text") || "";
        }

        if (!messageBody) {
            console.log("⚠️ Empty message body received.");
            return NextResponse.json({ error: "No message body" }, { status: 400 });
        }

        console.log(`✅ PARSED: From: ${from}, Message: ${messageBody}`);

        // --- BUSINESS LOGIC: Find the Bus ---
        const busNumberMatch = messageBody.match(/\b(\d{3})\b/);
        let replyText = "";

        if (!busNumberMatch) {
            replyText = "Please send a valid 3-digit bus number (e.g., 501 or 202).";
        } else {
            const busId = busNumberMatch[1];
            const bus = findBusById(busId);

            if (bus) {
                replyText = `Bus ${bus.id} is at ${bus.currentLocation}. Next Stop: ${bus.nextStop}.`;
            } else {
                replyText = `Bus ${busId} not found in our system.`;
            }
        }

        console.log(`💬 Reply: "${replyText}"`);

        // --- SEND THE REPLY SMS ---
        if (from) {
            await sendReplySMS(from, replyText);
        }

        // Return success to TextBee
        return NextResponse.json({
            success: true,
            message: "Processed successfully",
            reply_sent: replyText,
        });

    } catch (error) {
        console.error("❌ Error in SMS Webhook:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

// Also support GET for testing
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from") || "TestUser";
    const message = searchParams.get("message") || "";

    if (!message) {
        return NextResponse.json({
            status: "API is running",
            usage: "?from=+919999999999&message=501"
        });
    }

    // Simulate the same logic
    const busNumberMatch = message.match(/\b(\d{3})\b/);
    let replyText = "";

    if (!busNumberMatch) {
        replyText = "Please send a valid bus number.";
    } else {
        const bus = findBusById(busNumberMatch[1]);
        replyText = bus
            ? `Bus ${bus.id} is at ${bus.currentLocation}. Next Stop: ${bus.nextStop}.`
            : `Bus ${busNumberMatch[1]} not found.`;
    }

    return NextResponse.json({ from, message, reply: replyText });
}
