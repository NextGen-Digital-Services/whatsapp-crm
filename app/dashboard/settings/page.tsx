"use client";

import React, { useState, useEffect } from "react";
import { Settings, Save, Key, Globe, HelpCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const [phoneId, setPhoneId] = useState("");
  const [businessId, setBusinessId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [verifyToken, setVerifyToken] = useState("");

  useEffect(() => {
    // Load config from localStorage if present
    if (typeof window !== "undefined") {
      setPhoneId(localStorage.getItem("meta_phone_id") || "");
      setBusinessId(localStorage.getItem("meta_business_id") || "");
      setAccessToken(localStorage.getItem("meta_access_token") || "");
      setVerifyToken(localStorage.getItem("meta_verify_token") || "meta_crm_verify_token_2026");
    }
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem("meta_phone_id", phoneId);
        localStorage.setItem("meta_business_id", businessId);
        localStorage.setItem("meta_access_token", accessToken);
        localStorage.setItem("meta_verify_token", verifyToken);
      }
      toast.success("Settings saved successfully.");
    } catch (err) {
      toast.error("Failed to save configuration settings.");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Settings</h1>
        <p className="text-sm text-zinc-400">Configure Meta Cloud API credentials, access tokens, and webhook secrets.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form panel */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white/[0.01] border border-white/5 space-y-6">
          <h3 className="font-bold text-white text-sm flex items-center gap-2 pb-3 border-b border-white/5">
            <Key className="w-4.5 h-4.5 text-emerald-400" /> Meta Cloud API Integration Keys
          </h3>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Phone Number ID
                </label>
                <input
                  type="text"
                  value={phoneId}
                  onChange={(e) => setPhoneId(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300 font-mono"
                  placeholder="e.g. 1098457630248"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  WhatsApp Business Account ID
                </label>
                <input
                  type="text"
                  value={businessId}
                  onChange={(e) => setBusinessId(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300 font-mono"
                  placeholder="e.g. 29384750293847"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                API Permanent Access Token (Bearer)
              </label>
              <input
                type="password"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300 font-mono"
                placeholder="EAAGb3W5p12c..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                Webhook Verification Token
              </label>
              <input
                type="text"
                value={verifyToken}
                onChange={(e) => setVerifyToken(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-sm focus:border-emerald-500 focus:outline-none transition text-zinc-300 font-mono"
                placeholder="meta_crm_verify_token_2026"
              />
              <span className="text-[10px] text-zinc-500 mt-1 block leading-normal">
                Set this value when configuring your callback inside the Meta Developer App to verify requests.
              </span>
            </div>

            <div className="pt-4 border-t border-white/5 flex justify-end">
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-semibold text-sm transition hover:brightness-110 shadow-md flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                Save API Config
              </button>
            </div>
          </form>
        </div>

        {/* Documentation Helper panel */}
        <div className="p-6 rounded-3xl bg-white/[0.01] border border-white/5 space-y-6">
          <h3 className="font-bold text-white text-sm flex items-center gap-2 pb-3 border-b border-white/5">
            <Globe className="w-4.5 h-4.5 text-teal-400" /> Webhook Setup Guide
          </h3>

          <div className="space-y-4 text-xs leading-relaxed text-zinc-400">
            <p>
              To receive incoming messages and delivery reports, link your CRM server to Meta:
            </p>
            <ol className="list-decimal pl-4 space-y-2 text-zinc-300">
              <li>
                Log into the <a href="https://developers.facebook.com/" target="_blank" className="text-emerald-400 font-bold hover:underline">Meta Developer Dashboard</a>.
              </li>
              <li>
                Navigate to <strong>WhatsApp &gt; Configuration</strong>.
              </li>
              <li>
                Set your Callback URL to:
                <code className="block p-2 rounded-lg bg-zinc-950/60 border border-white/5 font-mono text-[10px] mt-1 text-emerald-400 select-all truncate">
                  https://yourdomain.com/api/webhooks/whatsapp
                </code>
              </li>
              <li>
                Use your Verification Token matching:
                <code className="block p-2 rounded-lg bg-zinc-950/60 border border-white/5 font-mono text-[10px] mt-1 text-emerald-400 select-all truncate">
                  {verifyToken || "meta_crm_verify_token_2026"}
                </code>
              </li>
              <li>
                Subscribe to webhook fields: <strong>messages</strong>, and <strong>message_deliveries</strong>.
              </li>
            </ol>

            <div className="flex gap-2 p-3.5 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-emerald-400 text-[10px] leading-normal mt-6">
              <ShieldCheck className="w-4 h-4 flex-shrink-0" />
              <span>
                <strong>SSL is Required:</strong> Meta requires HTTPS/SSL callback URLs for verification hooks.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
