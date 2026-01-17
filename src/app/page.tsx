"use client";

import MapWrapper from "@/components/MapWrapper";
import { Bus, BusIcon, Mic, Volume2 } from "lucide-react";
import { useEffect, useState, useCallback } from "react";

// Types
interface BusData {
  id: string;
  route: string;
  currentLocation: string;
  nextStop: string;
  lat: number;
  lng: number;
}

export default function Home() {
  const [buses, setBuses] = useState<BusData[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [alertMessage, setAlertMessage] = useState("");

  // Fetch buses for voice features
  useEffect(() => {
    const fetchBuses = async () => {
      try {
        const res = await fetch("/api/buses");
        const data = await res.json();
        setBuses(data);
      } catch (error) {
        console.error("Failed to fetch buses", error);
      }
    };
    fetchBuses();
    const interval = setInterval(fetchBuses, 5000);
    return () => clearInterval(interval);
  }, []);

  // 🔊 HEAR STATUS - Speak the first bus location
  const handleHearStatus = () => {
    if (!("speechSynthesis" in window)) {
      alert("Speech synthesis not supported in this browser.");
      return;
    }

    if (buses.length === 0) {
      const msg = new SpeechSynthesisUtterance("No buses are currently being tracked.");
      window.speechSynthesis.speak(msg);
      return;
    }

    const firstBus = buses[0];
    const message = `Bus ${firstBus.id} on route ${firstBus.route} is currently at ${firstBus.currentLocation}. Next stop is ${firstBus.nextStop}.`;
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "en-IN";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  // 🎤 ASK BUS - Voice recognition to find bus
  const handleAskBus = useCallback(() => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      alert("Speech recognition not supported. Try Chrome.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    setTranscript("");
    setAlertMessage("");

    recognition.onresult = (event: any) => {
      const speechResult = event.results[0][0].transcript;
      setTranscript(speechResult);
      console.log("You said:", speechResult);

      // Parse "Where is 501" or "Bus 501" etc.
      const busNumberMatch = speechResult.match(/(\d{3})/);

      if (busNumberMatch) {
        const busId = busNumberMatch[1];
        const foundBus = buses.find((b) => b.id === busId);

        if (foundBus) {
          const response = `Bus ${foundBus.id} is at ${foundBus.currentLocation}. Next Stop: ${foundBus.nextStop}.`;
          setAlertMessage(response);

          // Also speak the response
          if ("speechSynthesis" in window) {
            const utterance = new SpeechSynthesisUtterance(response);
            utterance.lang = "en-IN";
            window.speechSynthesis.speak(utterance);
          }
        } else {
          setAlertMessage(`Bus ${busId} not found in our system.`);
        }
      } else {
        setAlertMessage("Please say a bus number like 'Where is 501'");
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech error:", event.error);
      setIsListening(false);
      setAlertMessage("Error: " + event.error);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }, [buses]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-50 flex flex-col items-center py-10 px-4">
      {/* Header */}
      <div className="text-center mb-8 space-y-2">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-4 rounded-2xl shadow-lg shadow-blue-500/40">
            <BusIcon className="text-white w-10 h-10" />
          </div>
          <h1 className="text-5xl font-black bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent tracking-tight">
            Raahi
          </h1>
        </div>
        <p className="text-slate-500 font-medium text-lg">
          🇮🇳 Voice-First Public Transport Tracking for India
        </p>
      </div>

      {/* Voice Controls */}
      <div className="flex gap-4 mb-8 flex-wrap justify-center">
        {/* 🔊 Hear Status Button */}
        <button
          onClick={handleHearStatus}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-full shadow-lg shadow-green-500/30 hover:shadow-green-500/50 hover:scale-105 transition-all duration-200"
        >
          <Volume2 className="w-5 h-5" />
          🔊 Hear Status
        </button>

        {/* 🎤 Ask Bus Button */}
        <button
          onClick={handleAskBus}
          disabled={isListening}
          className={`flex items-center gap-2 px-6 py-3 font-bold rounded-full shadow-lg transition-all duration-200 ${isListening
              ? "bg-red-500 text-white animate-pulse shadow-red-500/50"
              : "bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105"
            }`}
        >
          <Mic className="w-5 h-5" />
          {isListening ? "🎤 Listening..." : "🎤 Ask Bus"}
        </button>
      </div>

      {/* Transcript Display */}
      {transcript && (
        <div className="mb-4 px-4 py-2 bg-slate-100 rounded-lg text-slate-600 text-sm">
          You said: <span className="font-bold text-slate-800">"{transcript}"</span>
        </div>
      )}

      {/* Alert Message Display */}
      {alertMessage && (
        <div className="mb-6 px-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl shadow-lg max-w-md text-center animate-bounce">
          <p className="font-bold text-lg">{alertMessage}</p>
        </div>
      )}

      {/* Map Area */}
      <div className="w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl border-8 border-white bg-slate-100 relative">
        <MapWrapper />
      </div>

      {/* Bus List */}
      <div className="mt-8 w-full max-w-5xl">
        <h2 className="text-xl font-bold text-slate-700 mb-4 text-center">📍 Active Buses</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {buses.map((bus) => (
            <div
              key={bus.id}
              className="bg-white p-4 rounded-xl shadow-md border border-slate-100 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-blue-100 text-blue-700 font-bold px-3 py-1 rounded-full text-sm">
                  Bus {bus.id}
                </div>
                <span className="text-slate-500 text-sm">{bus.route}</span>
              </div>
              <p className="text-slate-700 font-medium">📍 {bus.currentLocation}</p>
              <p className="text-green-600 text-sm">Next: {bus.nextStop}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full">
        <InstructionCard
          step="1"
          title="🎤 Ask for a Bus"
          desc="Click 'Ask Bus' and say 'Where is 501'"
        />
        <InstructionCard
          step="2"
          title="🔊 Hear Status"
          desc="Click to hear the current bus locations"
        />
        <InstructionCard
          step="3"
          title="📱 SMS Updates"
          desc="Conductors SMS '501' to update location"
        />
      </div>
    </main>
  );
}

function InstructionCard({ step, title, desc }: { step: string; title: string; desc: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 hover:shadow-xl transition-shadow text-center">
      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold rounded-full flex items-center justify-center mx-auto mb-4 text-xl shadow-md">
        {step}
      </div>
      <h3 className="font-bold text-slate-800 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
    </div>
  );
}
