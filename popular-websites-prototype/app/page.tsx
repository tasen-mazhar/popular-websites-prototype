"use client";

import React, { useMemo, useState } from "react";

type ChatMessage = { role: "assistant" | "user"; content: string };
type Doctor = { name: string; department: string; branch: string; degree: string; availability: string; slots: string[] };
type AIResponse = { reply: string; recommendedDepartment: string; emergency: boolean; nextAction: "ask_more" | "show_doctors" | "emergency" | "book_test" | "report_help" };
type Toast = { type: "success" | "info" | "error"; text: string } | null;

const branches = ["Dhanmondi", "English Road", "Shantinagar", "Shyamoli", "Mirpur", "Uttara", "Badda", "Jatrabari", "Chattogram", "Bogura", "Rangpur", "Khulna"];
const departments = ["Medicine", "Cardiology", "Neurology", "Gynecology", "Pediatrics", "Urology", "Oncology", "ENT"];

const doctors: Doctor[] = [
  { name: "Prof. Dr. Enamul Karim", department: "Medicine", branch: "Dhanmondi", degree: "MBBS, FCPS, FACP", availability: "Available today", slots: ["10:30 AM", "11:00 AM", "12:30 PM"] },
  { name: "Dr. Ruhul Quddus", department: "Neurology", branch: "Dhanmondi", degree: "MBBS, FCPS, MD Neurology", availability: "Available today", slots: ["5:00 PM", "5:30 PM", "6:00 PM"] },
  { name: "Dr. Mahmud Hasan", department: "Cardiology", branch: "Mirpur", degree: "MBBS, MD Cardiology", availability: "Available today", slots: ["3:00 PM", "3:30 PM", "4:00 PM"] },
  { name: "Dr. Farhana Rahman", department: "Gynecology", branch: "Shantinagar", degree: "MBBS, FCPS Gynecology", availability: "Available today", slots: ["6:30 PM", "7:00 PM", "7:30 PM"] },
  { name: "Prof. Dr. Bithi Debnath", department: "Pediatrics", branch: "Dhanmondi", degree: "Child Neurology Specialist", availability: "Available tomorrow", slots: ["4:00 PM", "4:30 PM"] },
  { name: "Dr. Nurul Huda Lanin", department: "Urology", branch: "English Road", degree: "MBBS, FCPS Surgery, MS Urology", availability: "Available this week", slots: ["7:00 PM", "7:30 PM"] },
];

const services = [
  { name: "CBC", type: "Lab Test", price: "৳450", prep: "No fasting required", branch: "All branches" },
  { name: "Lipid Profile", type: "Lab Test", price: "৳1,200", prep: "8–12 hours fasting", branch: "All branches" },
  { name: "X-Ray Chest P/A", type: "Imaging", price: "৳700", prep: "Bring previous films if any", branch: "Major branches" },
  { name: "MRI Brain", type: "Imaging", price: "৳8,000+", prep: "Appointment required; remove metal items", branch: "Dhanmondi, Shantinagar, Chattogram" },
  { name: "Executive Health Package", type: "Health Package", price: "৳5,500+", prep: "Morning sample preferred", branch: "Selected branches" },
];

const reports = [
  { id: "PDC-24051", name: "CBC Report", status: "Verified", date: "05 May 2026" },
  { id: "PDC-24052", name: "Lipid Profile", status: "Processing", date: "05 May 2026" },
  { id: "PDC-24019", name: "MRI Brain", status: "Delivered", date: "28 Apr 2026" },
];

function cx(...classes: Array<string | false | null | undefined>) { return classes.filter(Boolean).join(" "); }

function LogoMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cx("flex items-center gap-3", compact && "gap-2")}>
      <div className={cx("relative flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#00843D] ring-1 ring-emerald-900/10", compact ? "h-10 w-10" : "h-12 w-12")}>
        <div className="absolute inset-x-0 bottom-0 h-[18%] bg-white" />
        <div className="relative mb-1 flex items-end gap-[3px] text-white">
          <span className={cx("block bg-white", compact ? "h-6 w-[3px]" : "h-7 w-1")} />
          <span className={cx("block bg-white", compact ? "h-6 w-[3px]" : "h-7 w-1")} />
          <span className={cx("block bg-white", compact ? "h-6 w-[3px]" : "h-7 w-1")} />
          <span className={cx("ml-[2px] block rounded-r-full border-r-[4px] border-t-[4px] border-white", compact ? "h-6 w-5" : "h-7 w-6")} />
        </div>
      </div>
      {!compact && <div><p className="text-lg font-black tracking-tight text-slate-950">Popular Diagnostic Centre</p><p className="text-xs font-semibold text-emerald-700">Bangladesh first AI powered patient helpline</p></div>}
    </div>
  );
}

function detectLocalIntent(message: string): AIResponse {
  const text = message.toLowerCase();
  if (["chest pain", "breathing", "can't breathe", "unconscious", "stroke", "severe bleeding", "heart attack"].some((word) => text.includes(word))) return { reply: "This may be an emergency. Please go to the nearest emergency department immediately or call 10636. I cannot handle emergency care online.", recommendedDepartment: "Emergency", emergency: true, nextAction: "emergency" };
  if (text.includes("report") || text.includes("download") || text.includes("result")) return { reply: "You can check reports from the Patient Report Center. I can explain reports only after they are marked Verified. This is a simplified explanation. Please consult your doctor for medical advice.", recommendedDepartment: "", emergency: false, nextAction: "report_help" };
  if (text.includes("test") || text.includes("cbc") || text.includes("mri") || text.includes("xray") || text.includes("x-ray") || text.includes("ct scan") || text.includes("package")) return { reply: "I can help with diagnostic services. Choose a service to check price, preparation, and availability.", recommendedDepartment: "", emergency: false, nextAction: "book_test" };
  let department = "Medicine";
  if (["headache", "seizure", "numb", "weakness", "brain", "migraine"].some((w) => text.includes(w))) department = "Neurology";
  if (["heart", "palpitation", "pressure", "cardio"].some((w) => text.includes(w))) department = "Cardiology";
  if (["pregnancy", "period", "women", "gyne", "uterus"].some((w) => text.includes(w))) department = "Gynecology";
  if (["child", "baby", "kid", "pediatric"].some((w) => text.includes(w))) department = "Pediatrics";
  if (["urine", "kidney", "urology", "prostate"].some((w) => text.includes(w))) department = "Urology";
  return { reply: `Based on what you shared, the most suitable department appears to be ${department}. This is not a diagnosis. I can show available doctors and appointment slots now.`, recommendedDepartment: department, emergency: false, nextAction: "show_doctors" };
}

async function askAI(message: string, branch: string): Promise<AIResponse> {
  try {
    const res = await fetch("/api/ai/receptionist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, branch, doctors, services }) });
    if (!res.ok) throw new Error("API route failed");
    const data = await res.json();
    if (!data || typeof data.reply !== "string") throw new Error("Invalid AI response");
    return { reply: data.reply, recommendedDepartment: data.recommendedDepartment || "Medicine", emergency: Boolean(data.emergency), nextAction: data.nextAction || "show_doctors" };
  } catch (error) {
    console.warn("OpenAI API unavailable. Using local receptionist fallback.", error);
    return detectLocalIntent(message);
  }
}

function ToastBox({ toast, clearToast }: { toast: Toast; clearToast: () => void }) {
  if (!toast) return null;
  return <div className={cx("fixed bottom-5 right-5 z-[100] max-w-sm rounded-xl px-5 py-4 text-sm font-semibold shadow-2xl", toast.type === "success" && "bg-emerald-700 text-white", toast.type === "info" && "bg-slate-950 text-white", toast.type === "error" && "bg-red-700 text-white")}><button onClick={clearToast} className="float-right ml-4 opacity-80">×</button>{toast.text}</div>;
}

function Header({ active, setActive }: { active: string; setActive: React.Dispatch<React.SetStateAction<string>> }) {
  const nav = ["AI Reception", "Doctors", "Departments", "Services", "Reports", "Branches", "Admin"];
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <button onClick={() => setActive("AI Reception")} className="text-left"><LogoMark /></button>
        <nav className="hidden items-center gap-1 lg:flex">{nav.map((item) => <button key={item} onClick={() => setActive(item)} className={cx("rounded-md px-3.5 py-2 text-sm font-semibold transition", active === item ? "bg-emerald-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950")}>{item}</button>)}</nav>
        <a href="tel:10636" className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm font-black text-red-700">Emergency 10636</a>
      </div>
    </header>
  );
}

function AIReception({ setActive, showToast }: { setActive: React.Dispatch<React.SetStateAction<string>>; showToast: (text: string, type?: Toast["type"]) => void }) {
  const [message, setMessage] = useState("");
  const [branch, setBranch] = useState("Dhanmondi");
  const [mode, setMode] = useState("start");
  const [isLoading, setIsLoading] = useState(false);
  const [booking, setBooking] = useState<{ doctor: string; slot: string } | null>(null);
  const [aiResult, setAiResult] = useState<AIResponse | null>(null);
  const [chat, setChat] = useState<ChatMessage[]>([
    { role: "assistant", content: "Welcome to Popular Diagnostic Centre. How can I assist you today?" },
    { role: "assistant", content: "Do you already know which doctor or department you want to visit?" },
  ]);

  const visibleDoctors = useMemo(() => {
    if (mode === "doctor") return doctors.filter((d) => d.name.toLowerCase().includes(message.toLowerCase()) || d.department.toLowerCase().includes(message.toLowerCase()));
    if (mode === "department") return doctors.filter((d) => d.department.toLowerCase().includes(message.toLowerCase()));
    if (aiResult?.recommendedDepartment && aiResult.recommendedDepartment !== "Emergency") return doctors.filter((d) => d.department === aiResult.recommendedDepartment);
    return [];
  }, [mode, message, aiResult]);

  async function sendMessage(customMessage?: string) {
    const text = (customMessage || message).trim();
    if (!text || isLoading) return;
    setIsLoading(true);
    setChat((prev) => [...prev, { role: "user", content: text }]);
    const result = await askAI(text, branch);
    setAiResult(result);
    setChat((prev) => [...prev, { role: "assistant", content: result.reply }]);
    if (result.nextAction === "show_doctors") setMode("help");
    if (result.nextAction === "emergency") setMode("help");
    if (result.nextAction === "book_test") setMode("services");
    if (result.nextAction === "report_help") setMode("reports");
    setMessage("");
    setIsLoading(false);
  }

  function quickAction(action: "doctor" | "department" | "help") {
    setMode(action === "help" ? "help" : action);
    const prompt = action === "doctor" ? "Please type the doctor name or specialty." : action === "department" ? "Please type a department, for example Cardiology, Neurology, Medicine, Gynecology, Pediatrics, or Urology." : "Tell me your main problem, duration, urgency, age if relevant, and preferred branch.";
    setChat((prev) => [...prev, { role: "assistant", content: prompt }]);
    showToast("Reception mode changed.");
  }

  return (
    <section className="bg-[radial-gradient(circle_at_top_left,#e8f7ef,transparent_35%),linear-gradient(180deg,#ffffff,#f8fafc)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 lg:grid-cols-[1.05fr_.95fr] lg:py-16">
        <div>
          <div className="mb-6 inline-flex items-center rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-bold text-emerald-800 shadow-sm">Bangladesh first AI powered patient helpline</div>
          <h1 className="max-w-4xl text-5xl font-black tracking-[-0.04em] text-slate-950 md:text-7xl">Healthcare access, guided by an intelligent patient receptionist.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">Search doctors, choose departments, ask symptom-based routing questions safely, check tests, access verified reports, and reach emergency support from one professional front desk.</p>
          <div className="mt-8 flex flex-wrap gap-3"><button onClick={() => quickAction("help")} className="rounded-md bg-emerald-700 px-5 py-3 text-sm font-black text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-800">Start AI helpline</button><button onClick={() => setActive("Doctors")} className="rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-black text-slate-800 transition hover:bg-slate-50">Find a doctor</button><a href="tel:10636" className="rounded-md border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700">Emergency call</a></div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3"><Metric value="24+" label="Branches" /><Metric value="42" label="Medical units" /><Metric value="10636" label="Emergency hotline" /></div>
          <div className="mt-8 grid gap-4 md:grid-cols-4"><Feature title="Appointments" detail="Doctor slots" onClick={() => quickAction("doctor")} /><Feature title="Reports" detail="Verified delivery" onClick={() => setActive("Reports")} /><Feature title="Lab tests" detail="Prep & prices" onClick={() => setActive("Services")} /><Feature title="Branches" detail="Nationwide care" onClick={() => setActive("Branches")} /></div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-200/80">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-200 pb-4"><div><p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-700">AI Reception Desk</p><p className="mt-1 text-sm text-slate-500">Safe routing, not diagnosis. OpenAI-ready API route.</p></div><LogoMark compact /></div>
          <div className="mb-4 h-72 space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4">{chat.map((item, index) => <div key={`${item.role}-${index}`} className={cx("max-w-[86%] rounded-xl px-4 py-3 text-sm leading-relaxed", item.role === "user" ? "ml-auto bg-emerald-700 text-white" : "bg-white text-slate-700 shadow-sm")}>{item.content}</div>)}{isLoading && <div className="max-w-[85%] rounded-xl bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">Typing...</div>}</div>
          <div className="mb-4 grid gap-3 sm:grid-cols-3"><button onClick={() => quickAction("doctor")} className="rounded-md bg-emerald-700 p-3 text-left text-sm font-bold text-white">I know the doctor</button><button onClick={() => quickAction("department")} className="rounded-md bg-slate-100 p-3 text-left text-sm font-bold text-slate-800">I know department</button><button onClick={() => quickAction("help")} className="rounded-md bg-emerald-50 p-3 text-left text-sm font-bold text-emerald-800">I need help</button></div>
          <div className="grid gap-3 sm:grid-cols-[1fr_150px]"><input value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }} placeholder="Type: headache for 3 days, find cardiologist, MRI price..." className="rounded-md border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600" /><select value={branch} onChange={(e) => { setBranch(e.target.value); showToast(`Branch changed to ${e.target.value}.`); }} className="rounded-md border border-slate-300 px-3 py-3 outline-none">{branches.map((b) => <option key={b}>{b}</option>)}</select></div>
          <button onClick={() => sendMessage()} disabled={!message.trim() || isLoading} className="mt-3 w-full rounded-md bg-emerald-700 py-3 font-black text-white disabled:cursor-not-allowed disabled:opacity-40">{isLoading ? "Sending..." : "Send message"}</button>
          {aiResult?.emergency && <div className="mt-4 rounded-md bg-red-50 p-4 text-sm font-bold text-red-800">Emergency detected. Go to emergency immediately or call 10636.</div>}
          {aiResult && !aiResult.emergency && aiResult.recommendedDepartment && <div className="mt-4 rounded-md bg-amber-50 p-4 text-sm text-amber-900"><b>Recommended department:</b> {aiResult.recommendedDepartment}. This is not a diagnosis.</div>}
          {visibleDoctors.length > 0 && <div className="mt-4 space-y-3">{visibleDoctors.map((doctor) => <DoctorCard key={doctor.name} doctor={doctor} onBook={(slot) => { setBooking({ doctor: doctor.name, slot }); showToast(`Selected ${slot} with ${doctor.name}.`, "success"); }} />)}</div>}
          {mode === "services" && <MiniServices showToast={showToast} />}{mode === "reports" && <MiniReports showToast={showToast} />}
          {booking && <div className="mt-4 rounded-xl bg-emerald-700 p-5 text-white"><p className="font-black">Appointment selected</p><p className="mt-1 text-sm text-emerald-50">{booking.doctor} • {booking.slot} • {branch}</p><button onClick={() => showToast(`Appointment confirmed with ${booking.doctor} at ${booking.slot}.`, "success")} className="mt-4 rounded-md bg-white px-5 py-3 font-black text-emerald-800">Confirm booking</button></div>}
          <button onClick={() => { setMessage(""); setMode("start"); setBooking(null); setAiResult(null); setChat([{ role: "assistant", content: "Welcome to Popular Diagnostic Centre. How can I assist you today?" }, { role: "assistant", content: "Do you already know which doctor or department you want to visit?" }]); showToast("Reception reset."); }} className="mt-4 w-full rounded-md bg-slate-100 py-3 font-bold text-slate-700">Reset chat</button>
        </div>
      </div>
    </section>
  );
}

function Metric({ value, label }: { value: string; label: string }) { return <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-3xl font-black text-slate-950">{value}</p><p className="text-sm font-semibold text-slate-500">{label}</p></div>; }
function Feature({ title, detail, onClick }: { title: string; detail: string; onClick: () => void }) { return <button onClick={onClick} className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"><p className="font-black text-slate-900">{title}</p><p className="mt-1 text-sm text-slate-500">{detail}</p></button>; }

function DoctorCard({ doctor, onBook }: { doctor: Doctor; onBook: (slot: string) => void }) {
  return <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-black text-slate-900">{doctor.name}</p><p className="text-sm font-medium text-slate-600">{doctor.department} • {doctor.branch}</p><p className="mt-1 text-xs text-slate-500">{doctor.degree}</p></div><span className="rounded-md bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{doctor.availability}</span></div><div className="mt-4 flex flex-wrap gap-2">{doctor.slots.map((slot) => <button key={slot} onClick={() => onBook(slot)} className="rounded-md bg-slate-100 px-4 py-2 text-sm font-bold hover:bg-emerald-700 hover:text-white">{slot}</button>)}</div></div>;
}

function MiniServices({ showToast }: { showToast: (text: string, type?: Toast["type"]) => void }) { return <div className="mt-4 grid gap-3">{services.slice(0, 3).map((service) => <div key={service.name} className="rounded-xl border border-slate-200 p-4 text-sm"><b>{service.name}</b> — {service.type} — {service.price}<p className="mt-1 text-slate-500">Preparation: {service.prep}</p><button onClick={() => showToast(`${service.name} availability checked: ${service.branch}.`, "success")} className="mt-3 rounded-md bg-emerald-700 px-4 py-2 text-xs font-bold text-white">Check availability</button></div>)}</div>; }
function MiniReports({ showToast }: { showToast: (text: string, type?: Toast["type"]) => void }) { return <div className="mt-4 grid gap-3">{reports.map((report) => <div key={report.id} className="rounded-xl border border-slate-200 p-4 text-sm"><b>{report.name}</b> — {report.status}<p className="mt-1 text-slate-500">{report.id} • {report.date}</p><div className="mt-3 flex gap-2"><button onClick={() => report.status === "Processing" ? showToast("Report is still processing.", "error") : showToast(`${report.name} download started.`, "success")} className="rounded-md bg-slate-100 px-3 py-2 text-xs font-bold">Download</button><button onClick={() => report.status === "Processing" ? showToast("AI can explain only verified reports.", "error") : showToast("This is a simplified explanation. Please consult your doctor for medical advice.", "info")} className="rounded-md bg-emerald-700 px-3 py-2 text-xs font-bold text-white">Explain</button></div></div>)}</div>; }

function Section({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) { return <section className="mx-auto max-w-7xl px-4 py-12"><div className="mb-8"><p className="mb-3 text-sm font-black uppercase tracking-[0.22em] text-emerald-700">Popular AI Helpline</p><h2 className="text-3xl font-black tracking-tight text-slate-950 md:text-5xl">{title}</h2><p className="mt-3 max-w-3xl text-slate-500">{subtitle}</p></div>{children}</section>; }

function DoctorsPage({ showToast }: { showToast: (text: string, type?: Toast["type"]) => void }) { const [selected, setSelected] = useState<{ doctor: string; slot: string } | null>(null); return <Section title="Doctor directory" subtitle="Professional browsing for patients who already know who they want to visit."><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{doctors.map((doctor) => <DoctorCard key={doctor.name} doctor={doctor} onBook={(slot) => { setSelected({ doctor: doctor.name, slot }); showToast(`Selected ${doctor.name} at ${slot}.`, "success"); }} />)}</div>{selected && <div className="mt-6 rounded-xl bg-emerald-700 p-5 text-white"><b>Ready to confirm:</b> {selected.doctor} at {selected.slot}<br /><button onClick={() => showToast("Appointment confirmed.", "success")} className="mt-3 rounded-md bg-white px-5 py-3 font-black text-emerald-800">Confirm appointment</button></div>}</Section>; }
function DepartmentsPage({ setActive, showToast }: { setActive: React.Dispatch<React.SetStateAction<string>>; showToast: (text: string, type?: Toast["type"]) => void }) { return <Section title="Departments" subtitle="Choose a department and then select an available doctor."><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{departments.map((department) => <button key={department} onClick={() => { setActive("Doctors"); showToast(`Showing doctors for ${department}.`); }} className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"><h3 className="font-black text-slate-900">{department}</h3><p className="mt-2 text-sm text-slate-500">View specialists, branch availability, and slots.</p></button>)}</div></Section>; }
function ServicesPage({ showToast }: { showToast: (text: string, type?: Toast["type"]) => void }) { return <Section title="Diagnostic services" subtitle="Lab tests, imaging, health packages, and consultation service information."><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{services.map((service) => <div key={service.name} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="font-black text-slate-900">{service.name}</h3><p className="text-sm text-slate-500">{service.type}</p><p className="mt-3 font-bold text-emerald-700">{service.price}</p><p className="mt-2 text-sm text-slate-600">Preparation: {service.prep}</p><button onClick={() => showToast(`${service.name} is available at: ${service.branch}.`, "success")} className="mt-5 rounded-md bg-emerald-700 px-4 py-2 text-sm font-black text-white">Check availability</button></div>)}</div></Section>; }
function ReportsPage({ showToast }: { showToast: (text: string, type?: Toast["type"]) => void }) { const [loggedIn, setLoggedIn] = useState(false); return <Section title="Patient reports" subtitle="Reports can be downloaded after processing. AI explanations are allowed only after verification."><div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]"><div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-black">Secure patient login</h3><input placeholder="Phone or email" className="mt-5 w-full rounded-md border border-slate-300 px-4 py-3" /><input placeholder="Password" type="password" className="mt-3 w-full rounded-md border border-slate-300 px-4 py-3" /><button onClick={() => { setLoggedIn(true); showToast("Logged in to patient report center.", "success"); }} className="mt-4 w-full rounded-md bg-emerald-700 py-3 font-black text-white">Login</button></div><div className="space-y-3">{reports.map((report) => <div key={report.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p className="font-black text-slate-900">{report.name}</p><p className="text-sm text-slate-500">{report.id} • {report.date}</p><p className="mt-2 text-sm font-bold text-emerald-700">{report.status}</p><div className="mt-4 flex gap-2"><button onClick={() => !loggedIn ? showToast("Please login first.", "error") : report.status === "Processing" ? showToast("Report is still processing.", "error") : showToast(`${report.name} download started.`, "success")} className="rounded-md bg-slate-100 px-4 py-2 text-sm font-bold">Download</button><button onClick={() => !loggedIn ? showToast("Please login first.", "error") : report.status === "Processing" ? showToast("AI can explain only verified reports.", "error") : showToast("This is a simplified explanation. Please consult your doctor for medical advice.", "info")} className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-bold text-white">Explain</button></div></div>)}</div></div></Section>; }
function BranchesPage({ showToast }: { showToast: (text: string, type?: Toast["type"]) => void }) { return <Section title="Branch network" subtitle="Branch-specific hotlines and service locations across Bangladesh."><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{branches.map((branch) => <div key={branch} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="font-black text-slate-900">{branch}</h3><p className="mt-2 text-sm text-slate-500">Popular Diagnostic Centre branch</p><p className="mt-4 font-bold text-slate-700">Hotline: 09666 787801</p><div className="mt-4 flex gap-2"><button onClick={() => showToast(`${branch} branch selected.`, "success")} className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-bold text-white">Select branch</button><button onClick={() => showToast(`Calling ${branch} hotline: 09666 787801.`, "info")} className="rounded-md bg-slate-100 px-4 py-2 text-sm font-bold">Call</button></div></div>)}</div></Section>; }
function AdminPage({ showToast }: { showToast: (text: string, type?: Toast["type"]) => void }) { const modules = ["Doctors", "Schedules", "Appointments", "Reports", "Branches", "Services", "AI Conversations", "Audit Logs"]; const [selected, setSelected] = useState("Doctors"); return <Section title="Admin dashboard" subtitle="Hospital staff panel for real operational workflows."><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{modules.map((module) => <button key={module} onClick={() => { setSelected(module); showToast(`Opened admin module: ${module}.`); }} className={cx("rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md", selected === module && "ring-2 ring-emerald-600")}><h3 className="font-black text-slate-900">Manage {module}</h3><p className="mt-2 text-sm text-slate-500">Role-based access with audit tracking.</p></button>)}</div><div className="mt-6 rounded-xl bg-slate-950 p-6 text-white"><h3 className="text-xl font-black">{selected} module</h3><p className="mt-2 text-slate-300">This panel would connect to backend CRUD APIs for {selected.toLowerCase()} management. Current prototype confirms navigation and action behavior.</p><button onClick={() => showToast(`${selected} changes saved.`, "success")} className="mt-4 rounded-md bg-white px-5 py-3 font-black text-slate-900">Save changes</button></div></Section>; }

function Footer() { return <footer className="mt-10 border-t border-slate-200 bg-white"><div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:grid-cols-3"><div><LogoMark /><p className="mt-3 text-sm text-slate-500">Head Office: House #16, Road #2, Dhanmondi R/A, Dhaka-1205, Bangladesh.</p></div><div><p className="font-bold">Contact</p><p className="mt-2 text-sm text-slate-500">Phone: 09666 787801, 10636</p><p className="text-sm text-slate-500">Email: info@populardiagnostic.com</p></div><div><p className="font-bold">Safety notice</p><p className="mt-2 text-sm text-slate-500">AI gives routing support only. It does not diagnose, prescribe, or replace doctors.</p></div></div></footer>; }

export default function App() {
  const [active, setActive] = useState("AI Reception");
  const [toast, setToast] = useState<Toast>(null);
  function showToast(text: string, type: Toast["type"] = "info") { setToast({ text, type }); window.setTimeout(() => setToast(null), 3200); }
  return <main className="min-h-screen bg-slate-50 text-slate-900"><Header active={active} setActive={setActive} />{active === "AI Reception" && <AIReception setActive={setActive} showToast={showToast} />}{active === "Doctors" && <DoctorsPage showToast={showToast} />}{active === "Departments" && <DepartmentsPage setActive={setActive} showToast={showToast} />}{active === "Services" && <ServicesPage showToast={showToast} />}{active === "Reports" && <ReportsPage showToast={showToast} />}{active === "Branches" && <BranchesPage showToast={showToast} />}{active === "Admin" && <AdminPage showToast={showToast} />}<Footer /><ToastBox toast={toast} clearToast={() => setToast(null)} /></main>;
}
