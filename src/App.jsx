import React, { useEffect, useState, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
  LineChart, Line, ResponsiveContainer, CartesianGrid, Area, AreaChart
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";

const NEON_BLUE = "#00d4ff";
const NEON_GREEN = "#00ff88";
const NEON_PURPLE = "#7c3aed";
const COLORS = [NEON_GREEN, NEON_BLUE, "#ff6b6b", "#ffd93d", "#c77dff", "#06ffa5", "#ff9500"];

const glowStyle = (color) => ({
  textShadow: `0 0 8px ${color}55`,
});

const cardStyle = {
  background: "rgba(255,255,255,0.02)",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: "16px",
  boxShadow: "0 2px 12px rgba(0,0,0,0.4)",
  backdropFilter: "blur(8px)",
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: "rgba(0,0,0,0.9)",
        border: `1px solid ${NEON_BLUE}`,
        borderRadius: "8px",
        padding: "8px 14px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
        fontSize: "12px",
        color: NEON_BLUE,
        fontFamily: "monospace",
      }}>
        <p>{label}: <span style={{ color: NEON_GREEN, fontWeight: "bold" }}>{payload[0].value}</span></p>
      </div>
    );
  }
  return null;
};

const ScanlineOverlay = () => (
  <div style={{
    position: "fixed", inset: 0, pointerEvents: "none", zIndex: 100,
    background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)",
  }} />
);

const GridBackground = () => (
  <div style={{
    position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
    backgroundImage: `
      linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
    `,
    backgroundSize: "40px 40px",
  }} />
);

const StatCard = ({ title, value, unit, color, icon, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    style={{ ...cardStyle, padding: "20px", position: "relative", overflow: "hidden" }}
  >
    <div style={{
      position: "absolute", top: 0, left: 0, right: 0, height: "1px",
      background: `${color}44`,
    }} />
    <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", fontFamily: "monospace", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "8px" }}>
      {icon} {title}
    </div>
    <div style={{ fontSize: "36px", fontWeight: "900", fontFamily: "monospace", color, ...glowStyle(color) }}>
      {value}
      {unit && <span style={{ fontSize: "14px", marginLeft: "4px", opacity: 0.6 }}>{unit}</span>}
    </div>
  </motion.div>
);

const StatusBadge = ({ status }) => {
  const config = {
    Low: { color: NEON_BLUE, label: "● LOW DENSITY" },
    Normal: { color: NEON_GREEN, label: "● NORMAL FLOW" },
    High: { color: "#ff4444", label: "● HIGH ALERT" },
  }[status] || { color: NEON_GREEN, label: "● MONITORING" };

  return (
    <motion.div
      key={status}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      style={{
        display: "inline-block",
        padding: "6px 16px",
        borderRadius: "20px",
        border: `1px solid ${config.color}`,
        color: config.color,
        fontSize: "11px",
        fontFamily: "monospace",
        letterSpacing: "2px",
        boxShadow: "none",
        background: `${config.color}10`,
      }}
    >
      {config.label}
    </motion.div>
  );
};

export default function Dashboard() {
  const [crowd, setCrowd] = useState(120);
  const [status, setStatus] = useState("Normal");
  const [liveData, setLiveData] = useState([]);
  const [time, setTime] = useState(new Date());
  const [alerts, setAlerts] = useState([]);
  const alertId = useRef(0);

  useEffect(() => {
    const clock = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  useEffect(() => {
    const delay = 3000 + Math.random() * 2000;
    const timeout = setTimeout(() => {
      const newValue = Math.floor(Math.random() * 300);
      setCrowd(newValue);

      const newStatus = newValue < 100 ? "Low" : newValue < 200 ? "Normal" : "High";
      setStatus(newStatus);

      if (newStatus === "High") {
        const id = alertId.current++;
        setAlerts(prev => [{ id, msg: `High density detected: ${newValue} persons`, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 3)]);
      }

      setLiveData(prev => {
        const updated = [...prev, { time: new Date().toLocaleTimeString(), value: newValue }];
        return updated.slice(-12);
      });
    }, delay);
    return () => clearTimeout(timeout);
  }, [crowd]);

  const barData = [
    { day: "Mon", value: 120 }, { day: "Tue", value: 200 },
    { day: "Wed", value: 150 }, { day: "Thu", value: 278 },
    { day: "Fri", value: 189 }, { day: "Sat", value: 239 }, { day: "Sun", value: 349 },
  ];

  const pieData = barData.map((d, i) => ({ ...d, fill: COLORS[i % COLORS.length] }));

  const zones = [
    { name: "North Gate", load: 78, color: NEON_GREEN },
    { name: "South Gate", load: 45, color: NEON_BLUE },
    { name: "Main Hall", load: 92, color: "#ff4444" },
    { name: "East Wing", load: 61, color: "#ffd93d" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#030610", color: "white", fontFamily: "monospace", position: "relative" }}>
      <ScanlineOverlay />
      <GridBackground />



      <div style={{ position: "relative", zIndex: 1, padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>
        
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: "28px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: "10px", letterSpacing: "4px", color: NEON_BLUE, marginBottom: "6px", opacity: 0.7 }}>
              ◈ NEURAL CROWD INTELLIGENCE SYSTEM v2.1
            </div>
            <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "900", letterSpacing: "1px", background: `linear-gradient(90deg, ${NEON_BLUE}, ${NEON_GREEN})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              AI CROWD MANAGEMENT
            </h1>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "22px", fontWeight: "bold", color: NEON_BLUE, letterSpacing: "2px" }}>
              {time.toLocaleTimeString()}
            </div>
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)", letterSpacing: "2px" }}>
              {time.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </div>
          </div>
        </motion.div>

        {/* Top stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "20px" }}>
          <StatCard title="Live Crowd" value={crowd} unit="ppl" color={NEON_GREEN} icon="◉" delay={0.1} />
          <StatCard title="Zones Active" value="4" unit="/ 6" color={NEON_BLUE} icon="◈" delay={0.2} />
          <StatCard title="Avg Density" value="61" unit="%" color="#ffd93d" icon="◆" delay={0.3} />
          <StatCard title="Incidents" value={alerts.length} unit="" color="#ff4444" icon="⚠" delay={0.4} />
        </div>

        {/* Main grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 320px", gap: "16px", marginBottom: "16px" }}>

          {/* Live crowd + status */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} style={{ ...cardStyle, padding: "24px" }}>
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", letterSpacing: "3px", marginBottom: "16px" }}>◉ REAL-TIME MONITORING</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <div>
                <motion.div
                  key={crowd}
                  initial={{ scale: 1.3, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  style={{ fontSize: "72px", fontWeight: "900", color: NEON_GREEN, lineHeight: 1, ...glowStyle(NEON_GREEN) }}
                >
                  {crowd}
                </motion.div>
                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "4px" }}>PERSONS DETECTED</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <StatusBadge status={status} />
                <div style={{ marginTop: "12px", fontSize: "10px", color: "rgba(255,255,255,0.3)" }}>
                  UPDATING EVERY<br />
                  <span style={{ color: NEON_BLUE }}>3–5 SECONDS</span>
                </div>
              </div>
            </div>
            {/* Capacity bar */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "rgba(255,255,255,0.4)", marginBottom: "6px" }}>
                <span>CAPACITY UTILIZATION</span>
                <span style={{ color: NEON_GREEN }}>{Math.round((crowd / 300) * 100)}%</span>
              </div>
              <div style={{ height: "6px", background: "rgba(255,255,255,0.06)", borderRadius: "3px", overflow: "hidden" }}>
                <motion.div
                  animate={{ width: `${Math.min((crowd / 300) * 100, 100)}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  style={{
                    height: "100%",
                    borderRadius: "3px",
                    background: crowd > 200 ? "linear-gradient(90deg, #cc3333, #dd5555)" : `linear-gradient(90deg, ${NEON_BLUE}, ${NEON_GREEN})`,
                  }}
                />
              </div>
            </div>
          </motion.div>

          {/* Live area chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} style={{ ...cardStyle, padding: "24px" }}>
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", letterSpacing: "3px", marginBottom: "16px" }}>◈ LIVE ACTIVITY STREAM</div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={liveData}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={NEON_GREEN} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={NEON_GREEN} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="time" hide />
                <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="value" stroke={NEON_GREEN} strokeWidth={2} fill="url(#areaGrad)" dot={{ fill: NEON_GREEN, r: 3, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Zone status panel */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} style={{ ...cardStyle, padding: "24px" }}>
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", letterSpacing: "3px", marginBottom: "16px" }}>◆ ZONE STATUS</div>
            {zones.map((zone, i) => (
              <div key={zone.name} style={{ marginBottom: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "6px" }}>
                  <span style={{ color: "rgba(255,255,255,0.7)" }}>{zone.name}</span>
                  <span style={{ color: zone.color, fontWeight: "bold" }}>{zone.load}%</span>
                </div>
                <div style={{ height: "4px", background: "rgba(255,255,255,0.06)", borderRadius: "2px", overflow: "hidden" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${zone.load}%` }}
                    transition={{ delay: 0.6 + i * 0.1, duration: 0.8 }}
                    style={{ height: "100%", borderRadius: "2px", background: zone.color }}
                  />
                </div>
              </div>
            ))}

            {/* Alerts */}
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", letterSpacing: "3px", margin: "20px 0 10px" }}>⚠ ALERTS</div>
            <AnimatePresence>
              {alerts.length === 0 ? (
                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", fontStyle: "italic" }}>No active alerts</div>
              ) : alerts.map(alert => (
                <motion.div key={alert.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                  style={{ fontSize: "10px", color: "#ff4444", borderLeft: "2px solid #ff4444", paddingLeft: "8px", marginBottom: "6px", lineHeight: "1.4" }}>
                  {alert.msg}<br /><span style={{ color: "rgba(255,255,255,0.3)" }}>{alert.time}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Bottom row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>

          {/* Bar chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} style={{ ...cardStyle, padding: "24px" }}>
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", letterSpacing: "3px", marginBottom: "16px" }}>◉ WEEKLY CROWD ANALYSIS</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,212,255,0.05)" }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {barData.map((_, i) => (
                    <Cell key={i} fill={`url(#barGrad${i})`} />
                  ))}
                </Bar>
                <defs>
                  {barData.map((_, i) => (
                    <linearGradient key={i} id={`barGrad${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={NEON_BLUE} stopOpacity={1} />
                      <stop offset="100%" stopColor={NEON_GREEN} stopOpacity={0.6} />
                    </linearGradient>
                  ))}
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Pie chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} style={{ ...cardStyle, padding: "24px" }}>
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", letterSpacing: "3px", marginBottom: "16px" }}>◈ DISTRIBUTION BY DAY</div>
            <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
              <PieChart width={200} height={200}>
                <Pie data={pieData} dataKey="value" nameKey="day" cx="50%" cy="50%" outerRadius={85} innerRadius={40} strokeWidth={0}>
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
              <div style={{ flex: 1 }}>
                {pieData.map((d, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", fontSize: "11px" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "2px", background: d.fill }} />
                    <span style={{ color: "rgba(255,255,255,0.6)", flex: 1 }}>{d.day}</span>
                    <span style={{ color: d.fill, fontWeight: "bold" }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <div style={{ marginTop: "16px", textAlign: "center", fontSize: "10px", color: "rgba(255,255,255,0.15)", letterSpacing: "3px" }}>
          NEURAL CROWD INTELLIGENCE SYSTEM · REAL-TIME MONITORING ACTIVE · ALL SYSTEMS NOMINAL
        </div>
      </div>
    </div>
  );
}