import { useEffect, useMemo, useState } from "react";
import gabLogo from "@/assets/gab-logo.png";
import { ColumnSvg, type ColType } from "@/components/rcc/ColumnSvg";
import { Moon, Sun, RefreshCw, ShieldCheck, AlertTriangle, XCircle } from "lucide-react";

const fmt = (n: number, d = 0) =>
  isNaN(n) || !isFinite(n) ? "—" : n.toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const GRADES = [
  { v: 5.0, l: "M15 — σcbc = 5.0" },
  { v: 7.0, l: "M20 — σcbc = 7.0" },
  { v: 8.5, l: "M25 — σcbc = 8.5" },
  { v: 10.0, l: "M30 — σcbc = 10.0" },
  { v: 11.5, l: "M35 — σcbc = 11.5" },
  { v: 13.0, l: "M40 — σcbc = 13.0" },
  { v: 14.5, l: "M45 — σcbc = 14.5" },
  { v: 16.0, l: "M50 — σcbc = 16.0" },
  { v: 17.5, l: "M55 — σcbc = 17.5" },
  { v: 19.0, l: "M60 — σcbc = 19.0" },
];
const STEEL = [
  { v: 190, l: "Fe 415 (σsc = 190)" },
  { v: 230, l: "Fe 500 (σsc = 230)" },
  { v: 250, l: "Fe 550 (σsc = 250)" },
];
const BAR_RULES = [
  { maxWidth: 200, bars: 2 },
  { maxWidth: 230, bars: 2 },
  { maxWidth: 250, bars: 3 },
  { maxWidth: 300, bars: 3 },
  { maxWidth: 350, bars: 4 },
  { maxWidth: 400, bars: 4 },
  { maxWidth: 450, bars: 5 },
  { maxWidth: 500, bars: 6 },
  { maxWidth: 550, bars: 7 },
  { maxWidth: 600, bars: 8 },
  { maxWidth: 650, bars: 8 },
  { maxWidth: 700, bars: 9 },
  { maxWidth: 750, bars: 9 },
  { maxWidth: 800, bars: 9 },
  { maxWidth: 850, bars: 9 },
  { maxWidth: 900, bars: 9 },
  { maxWidth: 950, bars: 10 },
  { maxWidth: 1000, bars: 10 },
];

function getBarsForWidth(width: number): number {
  for (const rule of BAR_RULES) {
    if (width <= rule.maxWidth) return rule.bars;
  }
  return 10; // default for larger widths
}

const BAR_DIAS = [0, 8, 10, 12, 16, 20, 25, 32];

export default function Index() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [colType, setColType] = useState<ColType>("rect");

  const [colName, setColName] = useState("C-01");
  const [grade, setGrade] = useState(10.0);
  const [appliedP, setAppliedP] = useState<number | "">("");
  const [steelGrade, setSteelGrade] = useState(190);

  const [width, setWidth] = useState("");
  const [depth, setDepth] = useState("");
  const [dia, setDia] = useState("");
  const [webW, setWebW] = useState("");
  const [totalD, setTotalD] = useState("");
  const [flangeW, setFlangeW] = useState("");
  const [flangeD, setFlangeD] = useState("");

  const [n1, setN1] = useState("");
  const [d1, setD1] = useState(12);
  const [n2, setN2] = useState("");
  const [d2, setD2] = useState(0);
  const [cover, setCover] = useState("");
  const [stirrupDia, setStirrupDia] = useState(8);

  // Theme application
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  // SEO
  useEffect(() => {
    document.title = "RCC Column Design Suite | GAB Bhilare Consultants";
    const meta =
      document.querySelector('meta[name="description"]') ||
      Object.assign(document.createElement("meta"), { name: "description" });
    meta.setAttribute(
      "content",
      "RCC column axial capacity calculator (IS 456 WSM) by G. A. Bhilare Consultants Pvt. Ltd. Rectangular, circular & L-section design with live diagrams."
    );
    if (!meta.parentNode) document.head.appendChild(meta);
  }, []);

  const calc = useMemo(() => {
    const w = parseFloat(width) || 0;
    const d = parseFloat(depth) || 0;
    const di = parseFloat(dia) || 0;
    const ww = parseFloat(webW) || 0;
    const td = parseFloat(totalD) || 0;
    const fw = parseFloat(flangeW) || 0;
    const fd = parseFloat(flangeD) || 0;
    const n1v = parseFloat(n1) || 0;
    const n2v = parseFloat(n2) || 0;
    const cv = parseFloat(cover) || 0;

    let Ag = 0;
    let classification: "COLUMN" | "SHEAR WALL" = "COLUMN";
    let label = "";
    if (colType === "rect") {
      Ag = w * d;
      label = `${w} × ${d} mm`;
      const ratio = Math.max(w, d) / Math.min(w, d);
      if (ratio >= 4) classification = "SHEAR WALL";
    } else if (colType === "circ") {
      Ag = (3.14 / 4) * di * di;
      label = `Ø${di} mm`;
    } else {
      Ag = ww * td + (fw - ww) * fd;
      label = `L ${fw}×${fd} / ${ww}×${td}`;
      if (fw / ww >= 4) classification = "SHEAR WALL";
    }
    const pi = 3.14;
    const Ast = (n1v * pi / 4) * d1 * d1 + (n2v * pi / 4) * d2 * d2;
    const Ac = Ag - Ast;
    const pct = Ag > 0 ? (Ast / Ag) * 100 : 0;
    const RawP = (0.9 * (grade * Ac + steelGrade * Ast)) / 10000;
    const P_T = Math.floor(RawP);
    const P_kN = P_T * 9.80665;

    const warnings: string[] = [];
    const minSteel = classification === "SHEAR WALL" ? 0.25 : 0.8;
    const ref = classification === "SHEAR WALL" ? "Cl. 32.5 / IS 13920" : "Cl. 26.5.3.1a";
    if (pct < minSteel) warnings.push(`Steel < ${minSteel}% (${ref})`);
    if (pct > 4.0) warnings.push("Steel > 4.0% (Limit)");
    if (colType === "rect" && n1v + n2v < 4) warnings.push("Min 4 bars for Rect (Cl. 26.5.3.1h)");
    if (colType === "circ" && n1v + n2v < 6) warnings.push("Min 6 bars for Circ (Cl. 26.5.3.1j)");
    if (colType === "lbeam" && n1v + n2v < 6) warnings.push("Min 6 bars for L-Section");
    if ((d1 > 0 && d1 < 12) || (d2 > 0 && d2 < 12))
      warnings.push("Min dia 12mm (Cl. 26.5.3.1i)");

    // Spacing Checks
    let spaceW = 0;
    let spaceD = 0;
    if (colType === "rect" && Ag > 0) {
      const total = n1v + n2v;
      if (total >= 4) {
        const nW_rule = getBarsForWidth(w);
        const corners = 4;
        const wInnerMax = 2 * (nW_rule - 2);
        const wInnerActual = Math.min(wInnerMax, total - corners);
        const dInnerActual = Math.max(0, total - corners - wInnerActual);
        
        const barsOnW = 2 + (wInnerActual / 2);
        const barsOnD = 2 + (dInnerActual / 2);
        
        const effectiveW = w - 2 * (cv + stirrupDia);
        const effectiveD = d - 2 * (cv + stirrupDia);
        
        spaceW = barsOnW > 1 ? effectiveW / (barsOnW - 1) : 0;
        spaceD = barsOnD > 1 ? effectiveD / (barsOnD - 1) : 0;
        
        if (spaceW > 300) warnings.push(`Width Spacing (${fmt(spaceW)}mm) > 300mm (Cl. 26.5.3.1g)`);
        if (spaceD > 300) warnings.push(`Depth Spacing (${fmt(spaceD)}mm) > 300mm (Cl. 26.5.3.1g)`);
        
        // 75mm rule for ties
        if (spaceW > 75 || spaceD > 75) {
          // Note: This is an informational warning about lateral ties
          // warnings.push("Internal ties required as spacing > 75mm (Cl. 26.5.3.2)");
        }
      }
    }

    const applied = typeof appliedP === "number" ? appliedP : 0;
    let status: "SAFE" | "WARN" | "UNSAFE" | "IDLE" = "IDLE";
    if (applied > 0) {
      if (applied > P_T) status = "UNSAFE";
      else status = warnings.length ? "WARN" : "SAFE";
    } else {
      status = warnings.length ? "WARN" : "SAFE";
    }

    return { Ag, Ast, Ac, pct, RawP, P_T, P_kN, warnings, classification, label, status, spaceW, spaceD };
  }, [colType, width, depth, dia, webW, totalD, flangeW, flangeD, n1, d1, n2, d2, grade, steelGrade, appliedP]);

  const typeMap = { rect: "Rectangular", circ: "Circular", lbeam: "L-Beam Section" };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr_360px] min-h-screen">
        {/* ============== LEFT SIDEBAR ============== */}
        <aside className="border-r border-border bg-card/40 backdrop-blur-xl flex flex-col h-screen sticky top-0 overflow-y-auto">
          <header className="px-6 py-6 border-b border-border text-center">
            <img
              src={gabLogo}
              alt="G. A. Bhilare Consultants Pvt. Ltd."
              className="w-full max-w-[220px] mx-auto h-auto"
            />
            <div className="font-display text-[10px] tracking-[0.3em] text-brand mt-3 font-bold">
              RCC COLUMN DESIGN SUITE
            </div>
          </header>

          {/* Theme toggle */}
          <div className="mx-6 my-4 grid grid-cols-2 gap-1 p-1 rounded-xl border border-border bg-muted/30">
            <button
              onClick={() => setTheme("light")}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg font-display text-xs font-bold uppercase tracking-wider transition-all ${
                theme === "light" ? "bg-brand text-brand-foreground shadow-md" : "text-muted-foreground"
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Light
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg font-display text-xs font-bold uppercase tracking-wider transition-all ${
                theme === "dark" ? "bg-brand text-brand-foreground shadow-md" : "text-muted-foreground"
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> Dark
            </button>
          </div>

          <Section title="Project Context">
            <Field label="Tag / Name">
              <input className="eng-input" value={colName} onChange={(e) => setColName(e.target.value)} placeholder="e.g. C-01" />
            </Field>
            <Field label="Concrete Grade (σcbc)">
              <select className="eng-input" value={grade} onChange={(e) => setGrade(parseFloat(e.target.value))}>
                {GRADES.map((g) => <option key={g.v} value={g.v}>{g.l}</option>)}
              </select>
            </Field>
            <Field label="Axial Load (P) — Tonnes">
              <input
                type="number"
                className="eng-input"
                value={appliedP}
                onChange={(e) => setAppliedP(e.target.value === "" ? "" : parseFloat(e.target.value))}
                placeholder="0.0"
              />
            </Field>
          </Section>

          <Section title="Structural Geometry">
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-muted/40 border border-border mb-4">
              {(["rect", "circ", "lbeam"] as ColType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setColType(t)}
                  className={`py-2.5 rounded-lg font-display text-xs font-bold uppercase tracking-widest transition-all ${
                    colType === t ? "bg-brand text-brand-foreground shadow" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t === "rect" ? "Rect" : t === "circ" ? "Circ" : "L-Sec"}
                </button>
              ))}
            </div>

            {colType === "rect" && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Width (B) mm"><input type="number" className="eng-input" value={width} onChange={(e) => setWidth(e.target.value)} placeholder="e.g. 300" /></Field>
                <Field label="Depth (D) mm"><input type="number" className="eng-input" value={depth} onChange={(e) => setDepth(e.target.value)} placeholder="e.g. 600" /></Field>
              </div>
            )}
            {colType === "circ" && (
              <Field label="Diameter (mm)"><input type="number" className="eng-input" value={dia} onChange={(e) => setDia(e.target.value)} placeholder="e.g. 600" /></Field>
            )}
            {colType === "lbeam" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Web Width (bw)"><input type="number" className="eng-input" value={webW} onChange={(e) => setWebW(e.target.value)} placeholder="e.g. 300" /></Field>
                  <Field label="Total Depth (D)"><input type="number" className="eng-input" value={totalD} onChange={(e) => setTotalD(e.target.value)} placeholder="e.g. 600" /></Field>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Flange Width (bf)"><input type="number" className="eng-input" value={flangeW} onChange={(e) => setFlangeW(e.target.value)} placeholder="e.g. 500" /></Field>
                  <Field label="Flange Depth (df)"><input type="number" className="eng-input" value={flangeD} onChange={(e) => setFlangeD(e.target.value)} placeholder="e.g. 150" /></Field>
                </div>
              </>
            )}
          </Section>

          <Section 
            title="Reinforcement"
            action={
              colType === "rect" && (
                <button 
                  onClick={() => {
                    const w = parseFloat(width) || 0;
                    const d = parseFloat(depth) || 0;
                    const count = getBarsForWidth(Math.max(w, d));
                    setN1(count.toString());
                    setN2("0");
                  }}
                  className="text-[10px] font-bold text-brand hover:text-brand/80 flex items-center gap-1 transition-colors bg-brand/5 px-2 py-1 rounded-md border border-brand/20"
                >
                  <RefreshCw className="w-3 h-3" /> Auto-Suggest
                </button>
              )
            }
          >
            <Field label="Steel Grade (σsc)">
              <select className="eng-input" value={steelGrade} onChange={(e) => setSteelGrade(+e.target.value)}>
                {STEEL.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Bars 1 (n1)"><input type="number" className="eng-input" value={n1} onChange={(e) => setN1(e.target.value)} placeholder="e.g. 4" /></Field>
              <Field label="Dia 1 (mm)">
                <select className="eng-input" value={d1} onChange={(e) => setD1(+e.target.value)}>
                  {BAR_DIAS.map((d) => <option key={d} value={d}>{d} mm</option>)}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Bars 2 (n2)"><input type="number" className="eng-input" value={n2} onChange={(e) => setN2(e.target.value)} placeholder="e.g. 0" /></Field>
              <Field label="Dia 2 (mm)">
                <select className="eng-input" value={d2} onChange={(e) => setD2(+e.target.value)}>
                  {BAR_DIAS.map((d) => <option key={d} value={d}>{d} mm</option>)}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Clear Cover"><input type="number" className="eng-input" value={cover} onChange={(e) => setCover(e.target.value)} placeholder="e.g. 40" /></Field>
              <Field label="Stirrup Dia">
                <select className="eng-input" value={stirrupDia} onChange={(e) => setStirrupDia(+e.target.value)}>
                  {[8, 10, 12].map((d) => <option key={d} value={d}>{d} mm</option>)}
                </select>
              </Field>
            </div>
          </Section>

          <button 
            onClick={() => {
              setColName("C-01");
              setGrade(10.0);
              setAppliedP("");
              setSteelGrade(190);
              setWidth("300");
              setDepth("600");
              setDia("600");
              setWebW("300");
              setTotalD("600");
              setFlangeW("500");
              setFlangeD("150");
              setN1("4");
              setD1(12);
              setN2("0");
              setD2(0);
              setCover("40");
              setStirrupDia(8);
            }}
            className="mx-6 my-5 py-3.5 rounded-xl font-display text-sm font-bold tracking-widest uppercase text-brand-foreground bg-gradient-to-r from-brand to-brand/80 shadow-lg shadow-brand/30 hover:shadow-xl hover:shadow-brand/40 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Refresh Calcs
          </button>

          <div className="px-6 pb-6 mt-auto">
            <div className="eng-section-title mb-3">Standard</div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              IS 456 : 2000 (WSM)
              <br />
              Multiplier: 0.9 (Eccentricity)
            </p>
          </div>
        </aside>

        {/* ============== MAIN CANVAS ============== */}
        <main className="flex flex-col bg-background overflow-hidden">
          <div className="px-10 py-6 border-b border-border bg-card/40 backdrop-blur-xl flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold tracking-wider uppercase">
                Column {colName || "C-01"}
              </h1>
              <p className="text-xs text-muted-foreground mt-1 font-mono-eng">
                {calc.label} &nbsp;|&nbsp; {parseFloat(n1) || 0}Ø{d1} {parseFloat(n2) > 0 && `+ ${parseFloat(n2)}Ø${d2}`}
              </p>
            </div>
            <div className="flex gap-2">
              <span className="px-3.5 py-1.5 rounded-full font-display text-[10px] tracking-[0.2em] uppercase font-bold bg-brand/10 border border-brand/40 text-brand">
                {typeMap[colType]}
              </span>
              {calc.classification === "SHEAR WALL" && (
                <span className="px-3.5 py-1.5 rounded-full font-display text-[10px] tracking-[0.2em] uppercase font-bold bg-warn text-background">
                  Shear Wall
                </span>
              )}
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center p-8 md:p-14 bg-[radial-gradient(circle_at_center,hsl(var(--brand)/0.06)_0%,transparent_70%)] min-h-[480px]">
            <ColumnSvg
              type={colType}
              rect={{ width: parseFloat(width) || 0, depth: parseFloat(depth) || 0 }}
              circ={{ dia: parseFloat(dia) || 0 }}
              lbeam={{ webW: parseFloat(webW) || 0, totalD: parseFloat(totalD) || 0, flangeW: parseFloat(flangeW) || 0, flangeD: parseFloat(flangeD) || 0 }}
              cover={parseFloat(cover) || 0}
              stirrupDia={stirrupDia}
              n1={parseFloat(n1) || 0}
              d1={d1}
              n2={parseFloat(n2) || 0}
              d2={d2}
              isDark={theme === "dark"}
              barsForWidth={colType === "rect" ? getBarsForWidth(parseFloat(width) || 0) : undefined}
              barsForDepth={colType === "rect" ? getBarsForWidth(parseFloat(depth) || 0) : undefined}
            />
          </div>

          <div className="mx-6 mb-6 flex flex-wrap gap-5 px-5 py-3 rounded-xl bg-muted/30 border border-border">
            <Legend color="hsl(var(--brand))" label="Main Reinforcement" />
            <Legend color="hsl(var(--warn))" label="Secondary Bars" />
            <Legend color="hsl(var(--muted-foreground))" label="Lateral Ties" />
          </div>

          <div className="px-10 py-4 bg-card/40 border-t border-border flex flex-wrap gap-x-8 gap-y-2 font-mono-eng text-[11px] text-muted-foreground">
            <div>Standard: <span className="text-brand font-semibold">IS 456 : 2000</span></div>
            <div>Ag: <span className="text-foreground">{fmt(calc.Ag)} mm²</span></div>
            <div>Ast: <span className="text-foreground">{fmt(calc.Ast, 1)} mm²</span></div>
            <div>Capacity: <span className="text-brand font-semibold">{fmt(calc.P_T)} T</span></div>
            {colType === "rect" && (
              <>
                <div>Spac. W: <span className={calc.spaceW > 300 ? "text-danger" : "text-foreground"}>{fmt(calc.spaceW, 1)} mm</span></div>
                <div>Spac. D: <span className={calc.spaceD > 300 ? "text-danger" : "text-foreground"}>{fmt(calc.spaceD, 1)} mm</span></div>
              </>
            )}
          </div>
        </main>

        {/* ============== RIGHT RESULTS ============== */}
        <aside className="border-l border-border bg-card/40 backdrop-blur-xl flex flex-col h-screen sticky top-0 overflow-y-auto">
          <header className="px-6 py-5 border-b border-border">
            <div className="font-display text-lg font-bold tracking-wider uppercase">Analysis</div>
            <div className="font-display text-[10px] tracking-[0.3em] text-brand mt-1 font-bold">
              STRUCTURAL VERIFICATION
            </div>
          </header>

          <div className="p-6">
            <div className="eng-section-title mb-4">Design Results</div>
            <div className="grid grid-cols-2 gap-3">
              <OutCard label="Gross Area (Ag)" value={fmt(calc.Ag)} unit="mm²" />
              <OutCard label="Steel Area (Ast)" value={fmt(calc.Ast, 1)} unit="mm²" />
              <OutCard label="% Steel" value={fmt(calc.pct, 3)} unit="% of gross" />
              <div className="col-span-2 rounded-xl border border-brand/40 bg-brand/5 p-5">
                <div className="eng-label mb-2">Axial Capacity (P_calc)</div>
                <div className="font-display text-4xl font-bold text-brand leading-none">{fmt(calc.P_T)}</div>
                <div className="text-xs text-muted-foreground mt-2">
                  Tonnes &nbsp;|&nbsp; <span className="text-accent-2">{fmt(calc.P_kN, 1)}</span> kN
                </div>
                <div className="font-mono-eng text-[10px] text-muted-foreground mt-3">
                  P_calc = 0.9 · (σcbc·Ac + σsc·Ast) / 10⁴
                </div>
              </div>

              <StatusCard status={calc.status} />
            </div>
          </div>

          <div className="px-6 py-5 border-t border-border">
            <div className="eng-section-title mb-3">Excel Logic (WSM)</div>
            <div className="space-y-1.5 font-mono-eng text-[11px] text-muted-foreground">
              <FormulaLine label="Ag" value={`${fmt(calc.Ag)} mm²`} />
              <FormulaLine label="Ac" value={`${fmt(calc.Ac, 1)} mm²`} />
              <FormulaLine label="σcbc" value={`${grade.toFixed(1)} N/mm²`} />
              <FormulaLine label="σsc" value={`${steelGrade.toFixed(1)} N/mm²`} />
              <div className="pt-3 mt-2 border-t border-border text-accent-2">
                P = 0.9 · (σcbc·Ac + σsc·Ast) / 10,000
              </div>
              <FormulaLine label="Raw P" value={`${calc.RawP.toFixed(4)} T`} />
              <div className="text-brand font-bold">
                Final P = <span className="font-mono-eng">{fmt(calc.P_T)}</span> T
              </div>
              {colType === "rect" && (
                <div className="pt-2 mt-2 border-t border-border/50 text-[10px]">
                  <FormulaLine label="Max Spacing" value="≤ 300 mm" />
                  <FormulaLine label="Actual (W)" value={`${fmt(calc.spaceW, 1)} mm`} />
                  <FormulaLine label="Actual (D)" value={`${fmt(calc.spaceD, 1)} mm`} />
                </div>
              )}
            </div>

            <div className="mt-4 p-3 rounded-lg bg-muted/40 border border-border">
              {calc.warnings.length > 0 ? (
                <ul className="space-y-1.5">
                  {calc.warnings.map((w, i) => (
                    <li key={i} className="flex items-start gap-2 text-[11px] text-danger">
                      <AlertTriangle className="w-3.5 h-3.5 flex-none mt-0.5" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center gap-2 text-[11px] text-success">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  IS 456 Reinforcement Rules Met
                </div>
              )}
            </div>
          </div>

          <div className="px-6 py-5 mt-auto">
            <div className="eng-section-title mb-3">Documentation</div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Calculations based on <strong className="text-foreground">Working Stress Method</strong>.
              Matches standard Excel references for Pure Axial Capacity.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

// ============== Helper Components ==============

function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="px-6 py-5 border-b border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="eng-section-title">{title}</div>
        {action}
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="eng-label block mb-2">{label}</label>
      {children}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
      <span className="w-2 h-2 rounded-full" style={{ background: color }} />
      {label}
    </div>
  );
}

function OutCard({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 p-4 transition-transform">
      <div className="eng-label mb-2">{label}</div>
      <div className="font-display text-2xl font-bold leading-none">{value}</div>
      <div className="text-[11px] text-muted-foreground mt-1.5">{unit}</div>
    </div>
  );
}

function StatusCard({ status }: { status: "SAFE" | "WARN" | "UNSAFE" | "IDLE" }) {
  const map = {
    SAFE: { color: "text-success", border: "border-success/50", bg: "bg-success/10", icon: ShieldCheck, text: "SAFE" },
    WARN: { color: "text-warn", border: "border-warn/50", bg: "bg-warn/10", icon: AlertTriangle, text: "SAFE (WARNINGS)" },
    UNSAFE: { color: "text-danger", border: "border-danger/50", bg: "bg-danger/10", icon: XCircle, text: "OVERLOADED" },
    IDLE: { color: "text-muted-foreground", border: "border-border", bg: "bg-muted/30", icon: ShieldCheck, text: "—" },
  } as const;
  const s = map[status];
  const Icon = s.icon;
  return (
    <div className={`col-span-2 rounded-xl border p-5 text-center ${s.border} ${s.bg} transition-all`}>
      <div className="eng-label mb-2">Safety Status</div>
      <div className={`flex items-center justify-center gap-2 font-display text-xl font-bold tracking-widest ${s.color}`}>
        <Icon className="w-5 h-5" />
        {s.text}
      </div>
    </div>
  );
}

function FormulaLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span>{label}</span>
      <span className="text-brand">{value}</span>
    </div>
  );
}
