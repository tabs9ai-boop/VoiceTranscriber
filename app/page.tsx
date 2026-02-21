"use client";

import { useState, useRef } from "react";
import { Mic, Square, Loader2 } from "lucide-react";

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Start Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = []; // Reset chunks

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        await handleUpload(audioBlob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setTranscription(""); // Clear previous text
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please allow permissions.");
    }
  };

  // Stop Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      // Stop all audio tracks to release the mic
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }
  };

  // Upload to Backend
  const handleUpload = async (audioBlob: Blob) => {
    setIsProcessing(true);
    
    // Create a File object from the Blob
    const audioFile = new File([audioBlob], "recording.webm", { type: "audio/webm" });
    
    const formData = new FormData();
    formData.append("file", audioFile);

    try {
      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setTranscription(data.text);
      } else {
        setTranscription("Error: " + data.error);
      }
    } catch (error) {
      setTranscription("Network error occurred.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-50 text-gray-900 font-sans">
      <div className="w-full max-w-2xl bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        
        {/* Header */}
        <h1 className="text-3xl font-bold mb-2 text-center text-gray-800">
          Live Transcription Demo
        </h1>
        <p className="text-center text-gray-500 mb-8">
          Click the microphone to start recording.
        </p>

        {/* Controls */}
        <div className="flex justify-center mb-8">
          {!isRecording ? (
            <button
              onClick={startRecording}
              disabled={isProcessing}
              className={`flex items-center gap-2 px-8 py-4 rounded-full text-lg font-semibold transition-all ${
                isProcessing
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl hover:scale-105"
              }`}
            >
              <Mic className="w-6 h-6" />
              {isProcessing ? "Processing..." : "Start Recording"}
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="flex items-center gap-2 px-8 py-4 rounded-full text-lg font-semibold bg-red-500 hover:bg-red-600 text-white animate-pulse shadow-lg"
            >
              <Square className="w-5 h-5 fill-current" />
              Stop Recording
            </button>
          )}
        </div>

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="flex flex-col items-center justify-center py-4 space-y-2">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <span className="text-sm text-gray-500">Transcribing audio...</span>
          </div>
        )}

        {/* Result Area */}
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Transcription Result
          </h2>
          <div className="w-full min-h-[200px] p-6 bg-gray-50 rounded-lg border border-gray-200 text-lg leading-relaxed text-gray-700 shadow-inner">
            {transcription || (
              <span className="text-gray-400 italic">
                Your text will appear here...
              </span>
            )}
          </div>
        </div>

      </div>
    </main>
  );
}
