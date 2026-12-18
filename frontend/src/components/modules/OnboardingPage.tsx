import { useState } from "react";
import { motion } from "framer-motion";
import { APP_VERSION, haptic } from "../../lib/store";

export function OnboardingPage({ onComplete }: { onComplete: (name: string, currency: "INR"|"USD", focus: string) => void }) {
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState<"INR"|"USD">("INR");
  const [focus, setFocus] = useState("");

  return (
    <div className="onboard-wrap">
      <motion.div className="onboard-card glass-panel" initial={{opacity:0, y:20, scale:.98}} animate={{opacity:1,y:0,scale:1}} transition={{duration:.45, ease:[0.22,1,0.36,1]}}>
        <div className="brand-mark" style={{margin:"0 0 16px 0"}}>AK</div>
        <p className="eyebrow">Welcome to AkiToolkit</p>
        <h1 className="page-title" style={{fontSize:36, marginTop:8}}>Set up your space</h1>
        <p className="page-sub" style={{marginBottom:24}}>A calm place for your tasks, time, notes, and money. Your details stay on this device.</p>

        <label className="field">
          <span>Your name</span>
          <input className="input-glass" placeholder="e.g. Aki" value={name} onChange={e=>setName(e.target.value)} />
        </label>
        <label className="field">
          <span>Main focus</span>
          <input className="input-glass" placeholder="e.g. Study, work, personal finance" value={focus} onChange={e=>setFocus(e.target.value)} />
        </label>
        <label className="field">
          <span>Currency</span>
          <div className="chip-wrap">
            {(["INR","USD"] as const).map(c => (
              <button key={c} type="button" className={`chip chip-btn ${currency===c?"active":""}`} onClick={()=>{haptic(6); setCurrency(c);}}>
                {c === "INR" ? "₹ INR (Rupees)" : "$ USD (Dollars)"}
              </button>
            ))}
          </div>
        </label>

        <button className="pill primary" style={{marginTop:10, width:"100%", padding:"14px 18px", fontSize:15}} onClick={() => {haptic(12); onComplete(name, currency, focus);}}>
          Enter my workspace
        </button>
        <p className="muted" style={{fontSize:12, marginTop:14, textAlign:"center"}}>No fake demo records — you’ll start fresh. • v1.3.0</p>
      </motion.div>
    </div>
  );
}
