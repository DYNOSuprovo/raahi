import { NextResponse } from "next/server";
import { busData } from "@/data/busData";

// Simple endpoint to get current state of all buses
export async function GET() {
    // Add cache control to ensure we get fresh data
    return NextResponse.json(busData, {
        headers: {
            "Cache-Control": "no-store, max-age=0",
        },
    });
}
