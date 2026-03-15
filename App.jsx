import { useState } from "react";
import NumberSenseApp from "./NumberSense";
import APPrepApp from "./APPrep";

export default function App() {
  const [app, setApp] = useState(null);

  if (app === "ns") return (
    <div>
      <div style={{ position:"fixed", top:10, left:10, zIndex:9999 }}>
        <button onClick={()=>setApp(null)}
          style={{ background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.15)", color:"#94a3b8", borderRadius:20, padding:"6px 14px", fontSize:12, cursor:"pointer", fontFamily:"monospace" }}>
          ← Home
        </button>
      </div>
      <NumberSenseApp />
    </div>
  );

  if (app === "ap") return (
    <div>
      <div style={{ position:"fixed", top:10, left:10, zIndex:9999 }}>
        <button onClick={()=>setApp(null)}
          style={{ background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.15)", color:"#94a3b8", borderRadius:20, padding:"6px 14px", fontSize:12, cursor:"pointer", fontFamily:"'Palatino Linotype',serif" }}>
          ← Home
        </button>
      </div>
      <APPrepApp />
    </div>
  );

  // Landing page
  return (
    <div style={{ minHeight:"100vh", background:"#050810", color:"white", fontFamily:"'Courier New',monospace", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24 }}>
      <div style={{ textAlign:"center", marginBottom:48 }}>
        <div style={{ fontSize:11, letterSpacing:8, color:"#4a5568", marginBottom:12, textTransform:"uppercase" }}>Your Study Apps</div>
        <h1 style={{ fontSize:42, fontWeight:900, margin:0, background:"linear-gradient(110deg,#f59e0b,#7b61ff,#00d4ff)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
          Study Hub
        </h1>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, maxWidth:560, width:"100%" }}>
        <button onClick={()=>setApp("ns")}
          style={{ background:"rgba(245,158,11,0.07)", border:"2px solid rgba(245,158,11,0.3)", borderRadius:20, padding:"32px 24px", cursor:"pointer", textAlign:"left", transition:"all 0.2s" }}
          onMouseOver={e=>e.currentTarget.style.borderColor="rgba(245,158,11,0.7)"}
          onMouseOut={e=>e.currentTarget.style.borderColor="rgba(245,158,11,0.3)"}>
          <div style={{ fontSize:40, marginBottom:12 }}>🧮</div>
          <div style={{ fontSize:18, fontWeight:800, color:"#f59e0b", marginBottom:6 }}>Number Sense</div>
          <div style={{ fontSize:12, color:"#64748b", lineHeight:1.5 }}>UIL 6A D16 trainer<br/>Districts: March 28</div>
        </button>

        <button onClick={()=>setApp("ap")}
          style={{ background:"rgba(0,212,255,0.06)", border:"2px solid rgba(0,212,255,0.25)", borderRadius:20, padding:"32px 24px", cursor:"pointer", textAlign:"left", transition:"all 0.2s", fontFamily:"'Palatino Linotype',serif" }}
          onMouseOver={e=>e.currentTarget.style.borderColor="rgba(0,212,255,0.6)"}
          onMouseOut={e=>e.currentTarget.style.borderColor="rgba(0,212,255,0.25)"}>
          <div style={{ fontSize:40, marginBottom:12 }}>📚</div>
          <div style={{ fontSize:18, fontWeight:800, color:"#00d4ff", marginBottom:6 }}>AP Prep Pro</div>
          <div style={{ fontSize:12, color:"#64748b", lineHeight:1.5, fontFamily:"'Courier New',monospace" }}>Physics 1 & Statistics<br/>MCQ · FRQ · AI graded</div>
        </button>
      </div>
    </div>
  );
}
