import React, { useState, useEffect } from "react";
import { Lock, Delete, ShieldCheck } from "lucide-react";

const STAFF_PIN = "1161";

interface PinLockProps {
  onUnlock: () => void;
}

export default function PinLock({ onUnlock }: PinLockProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const handleDigit = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    setError(false);

    if (next.length === 4) {
      if (next === STAFF_PIN) {
        sessionStorage.setItem("sw_pi_auth", "1");
        onUnlock();
      } else {
        setError(true);
        setTimeout(() => {
          setPin("");
          setError(false);
        }, 650);
      }
    }
  };

  const handleBackspace = () => {
    setPin((p) => p.slice(0, -1));
    setError(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) handleDigit(e.key);
      else if (e.key === "Backspace") handleBackspace();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] p-7 text-center border-b-4 border-[#C0392B]">
          <div className="bg-white rounded-2xl px-4 py-2.5 inline-block mb-4 shadow-lg">
            <img src="/suraj-logo.png" alt="SurajWood" className="h-9 object-contain" />
          </div>
          <h1 className="text-white font-bold text-lg tracking-tight">
            Proforma Invoice Studio
          </h1>
          <p className="text-slate-400 text-xs mt-1 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C0392B]" />
            SurajWood Internal Staff Access
          </p>
        </div>

        <div className="p-7">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
            <Lock className="w-3.5 h-3.5 text-[#C0392B]" />
            Enter 4-Digit Staff PIN
          </div>

          <div className="flex justify-center gap-3 mb-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-xl font-bold transition-all ${
                  error
                    ? "border-red-500 bg-red-50 text-red-600 animate-pulse"
                    : pin.length > idx
                    ? "border-[#0F172A] bg-[#0F172A] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                {pin.length > idx ? "•" : ""}
              </div>
            ))}
          </div>

          <p className="text-center text-xs h-5 text-red-600 font-semibold mb-4">
            {error ? "Incorrect PIN. Please try again." : ""}
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigit(d)}
                className="h-12 rounded-xl bg-slate-100 hover:bg-[#0F172A] hover:text-white font-bold text-lg text-slate-800 transition-colors active:scale-95"
              >
                {d}
              </button>
            ))}
            <div />
            <button
              type="button"
              onClick={() => handleDigit("0")}
              className="h-12 rounded-xl bg-slate-100 hover:bg-[#0F172A] hover:text-white font-bold text-lg text-slate-800 transition-colors active:scale-95"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Backspace"
              className="h-12 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 flex items-center justify-center text-slate-600 transition-colors active:scale-95"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
