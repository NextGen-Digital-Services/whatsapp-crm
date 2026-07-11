"use client";

import React from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Mock data for charts
const leadsGrowthData = [
  { name: "Mon", Leads: 24 },
  { name: "Tue", Leads: 35 },
  { name: "Wed", Leads: 48 },
  { name: "Thu", Leads: 51 },
  { name: "Fri", Leads: 67 },
  { name: "Sat", Leads: 72 },
  { name: "Sun", Leads: 85 },
];

const messagesTrendData = [
  { name: "Mon", Sent: 120, Received: 190 },
  { name: "Tue", Sent: 210, Received: 280 },
  { name: "Wed", Sent: 290, Received: 340 },
  { name: "Thu", Sent: 320, Received: 410 },
  { name: "Fri", Sent: 440, Received: 530 },
  { name: "Sat", Sent: 180, Received: 220 },
  { name: "Sun", Sent: 200, Received: 250 },
];

const agentPerformanceData = [
  { name: "Sarah", Responses: 340, AvgTime: 1.2 },
  { name: "John", Responses: 280, AvgTime: 2.1 },
  { name: "Jane", Responses: 450, AvgTime: 0.8 },
];

const campaignPerformanceData = [
  { name: "Sent", value: 150 },
  { name: "Delivered", value: 148 },
  { name: "Read", value: 132 },
  { name: "Failed", value: 2 },
];

const CAMPAIGN_COLORS = ["#3b82f6", "#10b981", "#14b8a6", "#ef4444"];

export function LeadsGrowthChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={leadsGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="leadsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
          <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} />
          <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
          <Tooltip
            contentStyle={{ backgroundColor: "#09090b", borderColor: "rgba(255, 255, 255, 0.1)", borderRadius: "12px", fontSize: "12px", color: "#fff" }}
          />
          <Area type="monotone" dataKey="Leads" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#leadsGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MessagesTrendChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={messagesTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
          <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} />
          <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
          <Tooltip
            contentStyle={{ backgroundColor: "#09090b", borderColor: "rgba(255, 255, 255, 0.1)", borderRadius: "12px", fontSize: "12px", color: "#fff" }}
          />
          <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
          <Bar dataKey="Sent" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Received" fill="#14b8a6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AgentPerformanceChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={agentPerformanceData} layout="vertical" margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
          <XAxis type="number" stroke="#71717a" fontSize={11} tickLine={false} />
          <YAxis dataKey="name" type="category" stroke="#71717a" fontSize={11} tickLine={false} />
          <Tooltip
            contentStyle={{ backgroundColor: "#09090b", borderColor: "rgba(255, 255, 255, 0.1)", borderRadius: "12px", fontSize: "12px", color: "#fff" }}
          />
          <Bar dataKey="Responses" fill="#a855f7" radius={[0, 4, 4, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CampaignPerformanceChart() {
  return (
    <div className="h-72 w-full flex flex-col items-center justify-center">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={campaignPerformanceData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {campaignPerformanceData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={CAMPAIGN_COLORS[index % CAMPAIGN_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: "#09090b", borderColor: "rgba(255, 255, 255, 0.1)", borderRadius: "12px", fontSize: "12px", color: "#fff" }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-2 text-[10px] text-zinc-400">
        {campaignPerformanceData.map((d, i) => (
          <div key={d.name} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CAMPAIGN_COLORS[i] }} />
            <span>
              {d.name}: {d.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
