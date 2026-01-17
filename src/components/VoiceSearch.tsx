"use client";

import "regenerator-runtime/runtime";
import React, { useEffect, useState } from "react";
import SpeechRecognition, {
    useSpeechRecognition,
} from "react-speech-recognition";
import { Mic, MicOff, Search, Volume2 } from "lucide-react";

interface VoiceSearchProps {
    onSearch: (query: string) => void;
}

export default function VoiceSearch({ onSearch }: VoiceSearchProps) {
    const [isClient, setIsClient] = useState(false);
    const {
        transcript,
        listening,
        resetTranscript,
        browserSupportsSpeechRecognition,
    } = useSpeechRecognition();

    useEffect(() => {
        setIsClient(true);
    }, []);

    const handleStart = () => {
        resetTranscript();
        SpeechRecognition.startListening({ continuous: false, language: "en-IN" });
    };

    const handleStop = () => {
        SpeechRecognition.stopListening();
        if (transcript) {
            onSearch(transcript);
        }
    };

    // Auto-search when user stops manual listening or silence detected
    useEffect(() => {
        if (!listening && transcript) {
            onSearch(transcript);
        }
    }, [listening, transcript, onSearch]);

    if (!isClient) return null;

    if (!browserSupportsSpeechRecognition) {
        return (
            <div className="bg-red-100 text-red-700 p-2 rounded text-sm mb-4">
                Browser doesn't support speech recognition.
            </div>
        );
    }

    return (
        <div className="w-full max-w-lg mb-8">
            <div className="relative flex items-center">
                <div className="absolute left-4 text-gray-400">
                    <Search size={20} />
                </div>

                <input
                    type="text"
                    value={transcript}
                    onChange={(e) => { }}
                    placeholder="Tap mic and say 'Where is Bus 501?'..."
                    className="w-full py-4 pl-12 pr-14 bg-white rounded-full shadow-lg border-2 border-transparent focus:border-blue-500 focus:outline-none text-lg transition-all"
                    readOnly
                />

                <button
                    onClick={listening ? handleStop : handleStart}
                    className={`absolute right-2 p-2 rounded-full transition-all duration-300 ${listening
                            ? "bg-red-500 text-white animate-pulse shadow-red-500/50 shadow-lg"
                            : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/30 shadow-md"
                        }`}
                >
                    {listening ? <MicOff size={24} /> : <Mic size={24} />}
                </button>
            </div>

            {listening && (
                <div className="text-center mt-2 text-sm text-gray-500 flex items-center justify-center gap-2">
                    <Volume2 className="animate-bounce w-4 h-4 text-blue-500" />
                    Listening... Speak now
                </div>
            )}
        </div>
    );
}
