import { NextRequest, NextResponse } from "next/server";
import { updateBusLocation, findBusById } from "@/data/busData";

interface UpdateBusRequest {
    bus_id: string;
    location: string;
}

export async function POST(request: NextRequest) {
    try {
        const body: UpdateBusRequest = await request.json();
        const { bus_id, location } = body;

        // Validate input
        if (!bus_id || !location) {
            return NextResponse.json(
                { success: false, error: "Missing bus_id or location" },
                { status: 400 }
            );
        }

        // Check if bus exists
        const bus = findBusById(bus_id);
        if (!bus) {
            return NextResponse.json(
                { success: false, error: `Bus ${bus_id} not found` },
                { status: 404 }
            );
        }

        // Update the bus location
        const updated = updateBusLocation(bus_id, location);

        if (updated) {
            return NextResponse.json({
                success: true,
                message: `Bus ${bus_id} location updated to "${location}"`,
                bus: findBusById(bus_id),
            });
        } else {
            return NextResponse.json(
                { success: false, error: "Failed to update bus location" },
                { status: 500 }
            );
        }
    } catch (error) {
        console.error("Error updating bus:", error);
        return NextResponse.json(
            { success: false, error: "Invalid request body" },
            { status: 400 }
        );
    }
}
