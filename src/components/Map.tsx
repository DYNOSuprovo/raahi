"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Icon } from "leaflet";
import { useEffect, useState } from "react";
import { Bus, busData } from "@/data/busData";

// Fix Leaflet Core Icon Issue
const busIcon = new Icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/3448/3448339.png",
    iconSize: [38, 38],
});

export default function Map() {
    const [buses, setBuses] = useState<Bus[]>(busData);

    // Poll for updates from API every 3 seconds
    useEffect(() => {
        const fetchBuses = async () => {
            try {
                const res = await fetch("/api/buses");
                const data = await res.json();
                setBuses(data);
            } catch (error) {
                console.error("Failed to fetch bus data", error);
            }
        };

        fetchBuses(); // Initial fetch
        const interval = setInterval(fetchBuses, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <MapContainer
            center={[28.6139, 77.2090]} // New Delhi Center
            zoom={11}
            className="h-[500px] w-full rounded-xl shadow-2xl border-4 border-white"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {buses.map((bus) => (
                <Marker key={bus.id} position={[bus.lat, bus.lng]} icon={busIcon}>
                    <Popup>
                        <div className="p-2 min-w-[150px]">
                            <h3 className="font-bold text-lg text-blue-600 mb-1">Bus {bus.id}</h3>
                            <p className="text-sm font-semibold">{bus.route}</p>
                            <div className="mt-2 bg-gray-100 p-2 rounded">
                                <p className="text-xs text-gray-500">Current Location:</p>
                                <p className="text-sm font-medium">{bus.currentLocation}</p>
                            </div>
                            <div className="mt-1 bg-green-50 p-2 rounded">
                                <p className="text-xs text-gray-500">Next Stop:</p>
                                <p className="text-sm font-medium text-green-700">{bus.nextStop}</p>
                            </div>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}
