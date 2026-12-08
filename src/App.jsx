import React, { useMemo, useRef, useState } from "react";
import {
  LayoutDashboard, ClipboardList, PlusCircle, ShieldCheck, Search,
  Bell, MapPin, Clock3, CheckCircle2, AlertCircle, Wrench, Send,
  GraduationCap, LogOut, Menu, X, Filter, Trash2, Building2
} from "lucide-react";

const seed = [
  { id: "CC-1042", title: "Projector not working", category: "Classroom", location: "Block B · Room 204", description: "The projector switches on but no display appears during lectures.", priority: "High", status: "In Progress", date: "2026-12-06", student: "Aarav Sharma" },
  { id: "CC-1041", title: "Water cooler needs repair", category: "Facilities", location: "Library, Ground Floor", description: "The water cooler is leaking and needs maintenance.", priority: "Medium", status: "Submitted", date: "2026-12-05", student: "Priya Patel" },
  { id: "CC-1040", title: "Wi-Fi connectivity issue", category: "IT & Wi-Fi", location: "Hostel A · Room 18", description: "Campus Wi-Fi disconnects frequently.", priority: "Low", status: "Resolved", date: "2026-12-03", student: "Rohan Mehta" }
];

const readComplaints = () => {
  try {
    const saved = localStorage.getItem("campuscare-complaints");
    if (!saved) return seed;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : seed;
  } catch {
    return seed;
  }
};

const statusClass = (status) => (status || "submitted").toLowerCase().replaceAll(" ", "-");

function App() {
  const [complaints, setComplaints] = useState(readComplaints);
  const [page, setPage] = useState("dashboard");
  const [role, setRole] = useState("student");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);

  const todayLabel = useMemo(() => new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }), []);

  const persist = (next) => {
    setComplaints(next);
    try {
      localStorage.setItem("campuscare-complaints", JSON.stringify(next));
    } catch {
      // Ignore storage quota or restricted context errors
    }
  };

  const notify = (message) => {
    setToast(message);
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => setToast(""), 2800);
  };

  const stats = {
    total: complaints.length,
    submitted: complaints.filter(c => c.status === "Submitted").length,
    progress: complaints.filter(c => c.status === "In Progress").length,
    resolved: complaints.filter(c => c.status === "Resolved").length
  };

  const filtered = useMemo(() => complaints.filter(c => {
    const q = search.toLowerCase();
    const matchesSearch = [c.id, c.title, c.location, c.student, c.category].some(v => String(v || "").toLowerCase().includes(q));
    return matchesSearch && (statusFilter === "All" || c.status === statusFilter)
      && (categoryFilter === "All" || c.category === categoryFilter);
  }), [complaints, search, statusFilter, categoryFilter]);

  const submitComplaint = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") || "").trim();
    const description = String(data.get("description") || "").trim();
    const location = String(data.get("location") || "").trim();
    if (!title || !description || !location) return;
    const item = {
      id: `CC-${Math.floor(1000 + Math.random() * 9000)}`,
      title, category: data.get("category"), location,
      description, priority: data.get("priority"), status: "Submitted",
      date: new Date().toISOString().slice(0, 10),
      student: String(data.get("student") || "").trim() || "Student"
    };
    persist([item, ...complaints]);
    event.currentTarget.reset();
    setPage("complaints");
    notify("Your complaint has been submitted successfully.");
  };

  const updateStatus = (id, status) => {
    persist(complaints.map(c => c.id === id ? { ...c, status } : c));
    notify(`${id} updated to ${status}.`);
  };

  const deleteComplaint = (id) => {
    if (!window.confirm(`Delete complaint ${id}?`)) return;
    persist(complaints.filter(c => c.id !== id));
    notify("Complaint deleted.");
  };

  const nav = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "complaints", label: "All complaints", icon: ClipboardList },
    ...(role === "student" ? [{ id: "new", label: "Raise a complaint", icon: PlusCircle }] : [])
  ];

  const changeRole = () => {
    setRole(role === "student" ? "admin" : "student");
    setPage("dashboard");
    setMobileOpen(false);
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Building2 size={21} /></div>
          <div><strong>CampusCare</strong><span>SMART CAMPUS PORTAL</span></div>
          <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {nav.map(item => {
            const Icon = item.icon;
            return <button key={item.id} className={`nav-link ${page === item.id ? "active" : ""}`} onClick={() => { setPage(item.id); setMobileOpen(false); }}>
              <Icon size={18} /><span>{item.label}</span>
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><ShieldCheck size={18}/></div><strong>Campus support</strong><p>Report an issue and help us improve your campus.</p></div>
          <button className="role-switch" onClick={changeRole}>
            <div className="avatar">{role === "student" ? "ST" : "AD"}</div>
            <div className="role-text"><strong>{role === "student" ? "Student view" : "Admin view"}</strong><span>Switch to {role === "student" ? "admin" : "student"}</span></div>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu /></button>
          <div className="breadcrumb">Campus / <strong>{page === "new" ? "New complaint" : page === "complaints" ? "Complaints" : "Overview"}</strong></div>
          <div className="top-actions"><span className="today-label">{todayLabel}</span><button className="notification icon-button" aria-label="Notifications" onClick={() => notify(`${stats.submitted} complaint(s) awaiting action.`)}><Bell size={18}/>{stats.submitted > 0 && <i />}</button><div className="top-avatar">{role === "student" ? "ST" : "AD"}</div></div>
        </header>

        <div className="content">
          {page === "dashboard" && <Dashboard role={role} stats={stats} complaints={complaints} setPage={setPage} />}
          {page === "complaints" && <Complaints complaints={filtered} role={role} search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter} updateStatus={updateStatus} deleteComplaint={deleteComplaint} />}
          {page === "new" && role === "student" && <NewComplaint onSubmit={submitComplaint} />}
          <footer>© {new Date().getFullYear()} CampusCare · Making campus life better, one solution at a time.</footer>
        </div>
      </main>
      {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
    </div>
  );
}

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function Dashboard({ role, stats, complaints, setPage }) {
  const recent = complaints.slice(0, 4);
  return <>
    <div className="welcome-row">
      <div><div className="eyebrow">CAMPUS OPERATIONS</div><h1>{getTimeGreeting()}{role === "admin" ? ", Admin" : ", Student"} <span>✦</span></h1><p>Here’s what’s happening across your campus today.</p></div>
      {role === "student" && <button className="primary-button" onClick={() => setPage("new")}><PlusCircle size={17}/> Raise a complaint</button>}
    </div>
    <section className="stat-grid">
      <Stat label="Total complaints" value={stats.total} note="All reports received" icon={ClipboardList} tone="purple"/>
      <Stat label="Awaiting action" value={stats.submitted} note="Newly submitted" icon={AlertCircle} tone="orange"/>
      <Stat label="In progress" value={stats.progress} note="Currently being handled" icon={Wrench} tone="blue"/>
      <Stat label="Resolved" value={stats.resolved} note="Successfully completed" icon={CheckCircle2} tone="green"/>
    </section>
    <section className="dashboard-grid">
      <div className="panel recent-panel">
        <div className="panel-heading"><div><h2>Recent complaints</h2><p>Latest reports from your campus</p></div><button className="text-button" onClick={() => setPage("complaints")}>View all <span>→</span></button></div>
        {recent.length ? <div className="recent-list">{recent.map(c => <ComplaintRow key={c.id} complaint={c}/>)}</div> : <EmptyState/>}
      </div>
      <div className="panel insight-panel">
        <div className="panel-heading"><div><h2>Resolution overview</h2><p>Current complaint status</p></div></div>
        <div className="donut-wrap"><div className="donut" style={{"--resolved": `${stats.total ? stats.resolved / stats.total * 100 : 0}%`}}><div><strong>{stats.total ? Math.round(stats.resolved / stats.total * 100) : 0}%</strong><span>Resolved</span></div></div></div>
        <div className="legend">
          <Legend color="green" label="Resolved" value={stats.resolved}/>
          <Legend color="blue" label="In progress" value={stats.progress}/>
          <Legend color="orange" label="Submitted" value={stats.submitted}/>
        </div>
        <div className="insight-note"><ShieldCheck size={17}/><span>Every report helps make the campus safer and more comfortable.</span></div>
      </div>
    </section>
    <section className="info-strip"><div className="info-icon"><GraduationCap size={23}/></div><div><strong>A better campus starts with your feedback.</strong><p>Notice something that needs attention? Submit a report and track it right here.</p></div><button onClick={() => setPage(role === "student" ? "new" : "complaints")}>{role === "student" ? "Report an issue" : "Manage reports"} →</button></section>
  </>;
}

function Stat({ label, value, note, icon: Icon, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}
function Legend({ color, label, value }) {
  return <div className="legend-row"><span className={`legend-dot ${color}`}/><span>{label}</span><strong>{value}</strong></div>;
}
function ComplaintRow({ complaint: c }) {
  return <div className="recent-row"><div className="category-icon"><ClipboardList size={17}/></div><div className="recent-main"><strong>{c.title}</strong><span>{c.id} · {c.location}</span></div><Status status={c.status}/></div>;
}
function Status({ status }) { return <span className={`status-badge ${statusClass(status)}`}><i/>{status}</span>; }
function EmptyState() { return <div className="empty-state"><ClipboardList size={28}/><strong>No complaints found</strong><span>Try changing your filters or submit a new complaint.</span></div>; }

function Complaints({ complaints, role, search, setSearch, statusFilter, setStatusFilter, categoryFilter, setCategoryFilter, updateStatus, deleteComplaint }) {
  return <>
    <div className="page-heading"><div><div className="eyebrow">CAMPUS SUPPORT</div><h1>All complaints</h1><p>Review reports, follow progress and keep issues moving toward resolution.</p></div><div className="count-pill">{complaints.length} results</div></div>
    <section className="panel table-panel">
      <div className="filters">
        <div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search complaints, ID, location..."/></div>
        <div className="select-wrap"><Filter size={15}/><select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option>All</option><option>Submitted</option><option>In Progress</option><option>Resolved</option></select></div>
        <div className="select-wrap"><select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}><option>All</option><option>Classroom</option><option>Facilities</option><option>IT & Wi-Fi</option><option>Hostel</option><option>Cleanliness</option><option>Other</option></select></div>
      </div>
      {complaints.length ? <div className="table-scroll"><table><thead><tr><th>COMPLAINT</th><th>CATEGORY</th><th>LOCATION</th><th>DATE</th><th>PRIORITY</th><th>STATUS</th>{role === "admin" && <th>ACTION</th>}</tr></thead>
        <tbody>{complaints.map(c => <tr key={c.id}><td><strong>{c.title}</strong><span className="sub-cell">{c.id} · {c.student}</span></td><td>{c.category}</td><td><span className="location-cell"><MapPin size={13}/>{c.location}</span></td><td>{c.date}</td><td><span className={`priority ${(c.priority || "Medium").toLowerCase()}`}>{c.priority}</span></td><td>{role === "admin" ? <select className="status-select" value={c.status} onChange={e => updateStatus(c.id, e.target.value)}><option>Submitted</option><option>In Progress</option><option>Resolved</option></select> : <Status status={c.status}/>}</td>{role === "admin" && <td><button className="delete-button" title="Delete complaint" onClick={() => deleteComplaint(c.id)}><Trash2 size={15}/></button></td>}</tr>)}</tbody></table></div> : <EmptyState/>}
    </section>
    <div className="tip-line"><Clock3 size={15}/> <span>Tip: Admins can update the status of each complaint using the status dropdown.</span></div>
  </>;
}

function NewComplaint({ onSubmit }) {
  return <>
    <div className="page-heading"><div><div className="eyebrow">CAMPUS SUPPORT</div><h1>Raise a complaint</h1><p>Tell us what needs attention. The campus team will review your report.</p></div></div>
    <div className="form-layout">
      <form className="panel complaint-form" onSubmit={onSubmit}>
        <div className="form-title"><div className="form-icon"><PlusCircle size={20}/></div><div><h2>Complaint details</h2><p>Fields marked with * are required.</p></div></div>
        <label>Your name<input name="student" placeholder="Enter your full name" required/></label>
        <label>Complaint title *<input name="title" placeholder="Briefly describe the issue" required maxLength="80"/></label>
        <div className="form-two">
          <label>Category *<select name="category" defaultValue="Classroom" required><option value="Classroom">Classroom</option><option value="Facilities">Facilities</option><option value="IT & Wi-Fi">IT & Wi-Fi</option><option value="Hostel">Hostel</option><option value="Cleanliness">Cleanliness</option><option value="Other">Other</option></select></label>
          <label>Priority *<select name="priority" defaultValue="Medium" required><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option></select></label>
        </div>
        <label>Location *<input name="location" placeholder="e.g. Block A, Room 101" required/></label>
        <label>Description *<textarea name="description" rows="5" placeholder="Explain the issue and any useful details..." required maxLength="1000"/></label>
        <div className="form-actions"><span>Your report will be saved in this browser.</span><button className="primary-button" type="submit"><Send size={16}/> Submit complaint</button></div>
      </form>
      <aside className="form-aside"><div className="aside-art"><div className="art-circle"><ShieldCheck size={36}/></div><div className="art-spark spark-one">✦</div><div className="art-spark spark-two">✧</div></div><h3>Your voice matters.</h3><p>Clear and detailed reports help the campus team understand the issue and take action faster.</p><div className="aside-step"><span>01</span><div><strong>Submit your report</strong><small>Share the issue and its location.</small></div></div><div className="aside-step"><span>02</span><div><strong>Track progress</strong><small>Check the latest complaint status.</small></div></div><div className="aside-step"><span>03</span><div><strong>Issue resolved</strong><small>Help make campus life better.</small></div></div></aside>
    </div>
  </>;
}

export default App;
