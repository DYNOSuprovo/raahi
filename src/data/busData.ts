export interface Bus {
    id: string;
    route: string;
    currentLocation: string;
    nextStop: string;
    lat: number;
    lng: number;
}

// Mutable array of bus data - acts as our in-memory database
export const busData: Bus[] = [
    {
        id: "501",
        route: "Downtown Express",
        currentLocation: "Central Station",
        nextStop: "Market Square",
        lat: 28.6139,
        lng: 77.2090,
    },
    {
        id: "202",
        route: "Airport Shuttle",
        currentLocation: "Terminal 3",
        nextStop: "City Center",
        lat: 28.5562,
        lng: 77.1000,
    },
];

// Helper function to find a bus by ID
export function findBusById(busId: string): Bus | undefined {
    return busData.find((bus) => bus.id === busId);
}

// Helper function to update bus location
export function updateBusLocation(busId: string, newLocation: string): boolean {
    const bus = findBusById(busId);
    if (bus) {
        bus.currentLocation = newLocation;
        return true;
    }
    return false;
}
