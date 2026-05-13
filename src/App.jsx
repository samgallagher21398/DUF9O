import { useState, useEffect, useRef } from "react";

// ─── ACCESS CONFIG ────────────────────────────────────────────────────────────
const MASTER_PIN = "2103";
const GROUP_NAME = "Childcare & Learning Group";

const NURSERIES = [
  { id: "cranbrook",     label: "Cranbrook",      pin: "1234", color: "#2563eb" },
  { id: "anglo_spanish", label: "Anglo Spanish",  pin: "2345", color: "#7c3aed" },
  { id: "millies_house", label: "Millie's House", pin: "3456", color: "#0891b2" },
  { id: "working_mums",  label: "Working Mums",   pin: "4567", color: "#059669" },
  { id: "castle_daycare",label: "Castle Daycare", pin: "5678", color: "#dc2626" },
];

// Sites: each belongs to a nursery. Pin format: nursery initials + 4 digits
const SITES = [
  // Cranbrook
  { id: "cb_buttercup",  nurseryId: "cranbrook",     label: "Buttercup Barn",      pin: "1101" },
  { id: "cb_acorn",      nurseryId: "cranbrook",     label: "Acorn Cottage",       pin: "1102" },
  { id: "cb_ivy",        nurseryId: "cranbrook",     label: "Ivy Cottage",         pin: "1103" },
  { id: "cb_clover",     nurseryId: "cranbrook",     label: "Clover Court",        pin: "1104" },
  // Anglo Spanish (single site)
  { id: "as_main",       nurseryId: "anglo_spanish", label: "Anglo Spanish",       pin: "2345" },
  // Millie's House
  { id: "mh_fulham_pal", nurseryId: "millies_house", label: "Fulham Palace",       pin: "3101" },
  { id: "mh_fulham_rch", nurseryId: "millies_house", label: "Fulham Reach",        pin: "3102" },
  { id: "mh_parsons",    nurseryId: "millies_house", label: "Parsons Green",       pin: "3103" },
  { id: "mh_chelsea",    nurseryId: "millies_house", label: "Chelsea Waterfront",  pin: "3104" },
  { id: "mh_boatmans",   nurseryId: "millies_house", label: "Boatman's Court",     pin: "3105" },
  { id: "mh_westminster",nurseryId: "millies_house", label: "Westminster",         pin: "3106" },
  { id: "mh_cambridge",  nurseryId: "millies_house", label: "Cambridge Avenue",    pin: "3107" },
  { id: "mh_woodlands",  nurseryId: "millies_house", label: "Woodlands Avenue",    pin: "3108" },
  // Working Mums
  { id: "wm_battersea",  nurseryId: "working_mums",  label: "Battersea",           pin: "4101" },
  { id: "wm_eastsheen",  nurseryId: "working_mums",  label: "East Sheen",          pin: "4102" },
  { id: "wm_mortlake",   nurseryId: "working_mums",  label: "Mortlake",            pin: "4103" },
  // Castle Daycare
  { id: "cd_shamley",    nurseryId: "castle_daycare", label: "Shamley Green",      pin: "5101" },
  { id: "cd_markenfield",nurseryId: "castle_daycare", label: "Markenfield",        pin: "5102" },
  { id: "cd_godalming",  nurseryId: "castle_daycare", label: "Godalming",          pin: "5103" },
  { id: "cd_southhill",  nurseryId: "castle_daycare", label: "South Hill",         pin: "5104" },
];

const getNursery    = (id) => NURSERIES.find(n => n.id === id) || NURSERIES[0];
const getSite       = (id) => SITES.find(s => s.id === id);
const getSitesFor   = (nurseryId) => SITES.filter(s => s.nurseryId === nurseryId);

// Resolve access level from any PIN entered
// Returns: { level: "master"|"nursery"|"site", nurseryId, siteId } or null
function resolvePin(pin) {
  if (pin === MASTER_PIN) return { level: "master" };
  const nursery = NURSERIES.find(n => n.pin === pin);
  if (nursery) return { level: "nursery", nurseryId: nursery.id };
  const site = SITES.find(s => s.pin === pin);
  if (site) return { level: "site", nurseryId: site.nurseryId, siteId: site.id };
  return null;
}

// ─── ROLE CONFIG ──────────────────────────────────────────────────────────────
const ROLES = [
  { id: "nursery_practitioner", label: "Nursery Practitioner",  showQualifications: true },
  { id: "room_leader",          label: "Room Leader",           showQualifications: true },
  { id: "deputy_manager",       label: "Deputy Manager",        showQualifications: true },
  { id: "nursery_manager",      label: "Nursery Manager",       showQualifications: true },
  { id: "apprentice",           label: "Nursery Apprentice",    showQualifications: false },
  { id: "unqualified",          label: "Unqualified",           showQualifications: false },
  { id: "cook",                 label: "Cook",                  showQualifications: true },
  { id: "bank",                 label: "Bank",                  showQualifications: true },
];
const getRoleConfig = (id) => ROLES.find(r => r.id === id) || ROLES[0];

const STAGES = [
  { id: "invited",      label: "Form Sent",            icon: "📨" },
  { id: "application",  label: "Application",          icon: "📋" },
  { id: "shortlisting", label: "Shortlisting",         icon: "🔍" },
  { id: "interview",    label: "Interview",            icon: "🗣️" },
  { id: "checks",       label: "Pre-employment Checks",icon: "✅" },
  { id: "decision",     label: "Decision",             icon: "🏁" },
];

const RISK_COLORS = {
  low:    { bg: "#d1fae5", text: "#065f46", border: "#6ee7b7", label: "Low Risk" },
  medium: { bg: "#fef3c7", text: "#92400e", border: "#fcd34d", label: "Medium Risk" },
  high:   { bg: "#fee2e2", text: "#991b1b", border: "#fca5a5", label: "High Risk" },
};

const getRequiredDocs = (roleId) => {
  const role = getRoleConfig(roleId);
  return [
    { id: "photo_id",       label: "Photo ID",                   description: "Passport, driving licence or other photo ID", icon: "🪪", required: true,  hint: "Must show your name and photo clearly" },
    { id: "address_id",     label: "Proof of Address",           description: "Utility bill, bank statement or council tax — less than 3 months old", icon: "🏠", required: true,  hint: "Must be dated within the last 3 months" },
    { id: "cv",             label: "CV",                         description: "Full CV with all gaps over 3 months explained", icon: "📄", required: true,  hint: "Please include explanations for any gaps longer than 3 months" },
    ...(role.showQualifications ? [
      { id: "qualifications", label: "Qualification Certificates", description: "Copies of all relevant qualifications listed in your application", icon: "🎓", required: true,  hint: "Upload each certificate separately or combined in one PDF" },
    ] : []),
    { id: "training",       label: "Training Certificates",      description: "Paediatric First Aid, safeguarding or other relevant training", icon: "🩺", required: false, hint: "Include PFA, safeguarding, food hygiene or any other relevant training" },
  ];
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@500&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'DM Sans',sans-serif;}
  .card{background:#fff;border-radius:14px;box-shadow:0 2px 12px rgba(0,0,0,0.07);}
  .btn{border:none;border-radius:8px;padding:9px 18px;font-family:'DM Sans',sans-serif;font-weight:600;cursor:pointer;font-size:13px;transition:all 0.15s;}
  .btn-primary{background:#1a5f7a;color:#fff;} .btn-primary:hover{background:#134a60;} .btn-primary:disabled{opacity:0.5;cursor:not-allowed;}
  .btn-teal{background:#2a9d8f;color:#fff;} .btn-teal:hover{background:#218f82;}
  .btn-ghost{background:transparent;border:1.5px solid #d1d9e0;color:#4a6072;} .btn-ghost:hover{border-color:#1a5f7a;color:#1a5f7a;}
  .btn-danger{background:transparent;border:1.5px solid #fca5a5;color:#e05252;font-size:12px;} .btn-danger:hover{background:#fee2e2;}
  .chip{display:inline-block;padding:2px 10px;border-radius:99px;font-size:11px;font-weight:600;letter-spacing:0.3px;}
  .form-label{display:block;font-weight:600;font-size:13px;margin-bottom:5px;color:#4a6072;}
  .form-input{width:100%;padding:9px 12px;border:1.5px solid #d1d9e0;border-radius:8px;font-family:'DM Sans',sans-serif;font-size:14px;outline:none;color:#1a2e3b;transition:border-color 0.15s;}
  .form-input:focus{border-color:#1a5f7a;}
  .form-select{width:100%;padding:9px 12px;border:1.5px solid #d1d9e0;border-radius:8px;font-family:'DM Sans',sans-serif;font-size:14px;background:#fff;outline:none;color:#1a2e3b;}
  .form-textarea{width:100%;padding:9px 12px;border:1.5px solid #d1d9e0;border-radius:8px;font-family:'DM Sans',sans-serif;font-size:14px;resize:vertical;outline:none;color:#1a2e3b;}
  .form-textarea:focus{border-color:#1a5f7a;}
  .section-hdr{font-weight:700;font-size:13px;color:#1a5f7a;margin:20px 0 12px;padding-bottom:7px;border-bottom:2px solid #e8eef3;display:flex;align-items:center;gap:7px;text-transform:uppercase;letter-spacing:0.5px;}
  .sub-card{background:#f8fafc;border:1.5px solid #e8eef3;border-radius:10px;padding:16px;margin-bottom:12px;}
  .tab-btn{padding:8px 16px;border-radius:8px;cursor:pointer;font-weight:600;font-size:13px;border:none;background:transparent;font-family:'DM Sans',sans-serif;transition:all 0.15s;}
  .tab-btn.active{background:#1a5f7a;color:#fff;} .tab-btn:not(.active){color:#6b8292;} .tab-btn:not(.active):hover{background:#e8eef3;}
  .inner-tab{padding:6px 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:none;background:transparent;font-family:'DM Sans',sans-serif;color:#7a95a8;transition:all 0.15s;}
  .inner-tab.active{background:#e8eef3;color:#1a2e3b;}
  .modal-overlay{position:fixed;inset:0;background:rgba(10,20,30,0.55);display:flex;align-items:flex-start;justify-content:center;z-index:1000;padding:20px;overflow-y:auto;}
  .modal-box{background:#fff;border-radius:16px;width:100%;max-width:580px;padding:28px 32px;margin:auto;}
  .c-card{background:#fff;border-radius:10px;padding:12px 14px;margin-bottom:8px;border:1.5px solid #e8eef3;cursor:pointer;transition:border-color 0.15s,box-shadow 0.15s;}
  .c-card:hover{border-color:#1a5f7a;box-shadow:0 2px 10px rgba(26,95,122,0.10);}
  .check-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f0f4f8;font-size:14px;}
  .check-row:last-child{border-bottom:none;}
  .yn-btn{display:flex;align-items:center;gap:6px;padding:6px 14px;border-radius:8px;border:1.5px solid #d1d9e0;cursor:pointer;font-size:14px;font-weight:500;transition:all 0.15s;background:transparent;font-family:'DM Sans',sans-serif;}
  .yn-yes.sel{border-color:#ef4444;background:#fee2e2;color:#991b1b;}
  .yn-no.sel{border-color:#22c55e;background:#dcfce7;color:#15803d;}
  .analysis-text{font-size:14px;line-height:1.8;color:#2d4050;white-space:pre-wrap;}
  .link-box{background:#f0f9ff;border:1.5px solid #7ec8e3;border-radius:10px;padding:12px 16px;display:flex;align-items:center;gap:10px;margin-top:10px;}
  .link-text{font-family:'DM Mono',monospace;font-size:12px;color:#1a5f7a;word-break:break-all;flex:1;}
  .portal-header{padding:26px 30px;color:#fff;}
  .role-badge{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.28);border-radius:99px;padding:4px 12px;font-size:12px;font-weight:600;color:#fff;margin-top:8px;}
  .warn-banner{background:#fff8e1;border:1.5px solid #fcd34d;border-radius:8px;padding:10px 14px;font-size:13px;color:#78350f;margin-bottom:14px;}
  .info-banner{background:#e0f2fe;border:1.5px solid #7ec8e3;border-radius:8px;padding:10px 14px;font-size:13px;color:#0c4a6e;margin-bottom:14px;}
  .step-dot{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;}
  .step-active{background:#2a9d8f;color:#fff;}
  .step-done{background:#fff;color:#2a9d8f;border:2px solid #2a9d8f;}
  .step-todo{background:rgba(255,255,255,0.15);color:rgba(255,255,255,0.5);}
  .doc-zone{border:2px dashed #c8d8e4;border-radius:12px;padding:20px;text-align:center;cursor:pointer;transition:all 0.2s;background:#f8fafc;}
  .doc-zone:hover,.doc-zone.drag-over{border-color:#1a5f7a;background:#f0f9ff;}
  .doc-zone.has-file{border-color:#2a9d8f;background:#f0fdf4;border-style:solid;}
  .doc-card{border:1.5px solid #e8eef3;border-radius:12px;padding:18px;margin-bottom:14px;background:#fff;}
  .doc-card.complete{border-color:#6ee7b7;}
  .doc-card.to-follow-card{border-color:#fcd34d;}
  .doc-card.missing{border-color:#fca5a5;}
  .multi-file-pill{display:inline-flex;align-items:center;gap:6px;background:#e0f2fe;border:1px solid #7ec8e3;border-radius:8px;padding:4px 10px;font-size:12px;color:#0c4a6e;font-weight:600;margin:3px;}
  .doc-status-badge{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:99px;font-size:11px;font-weight:700;}
  .status-uploaded{background:#d1fae5;color:#065f46;border:1px solid #6ee7b7;}
  .status-follow{background:#fef3c7;color:#92400e;border:1px solid #fcd34d;}
  .status-missing{background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;}
  .status-optional{background:#f0f4f8;color:#6b8292;border:1px solid #d1d9e0;}
  .nursery-tile{border:2px solid #e8eef3;border-radius:14px;padding:20px 24px;cursor:pointer;transition:all 0.18s;background:#fff;text-align:left;}
  .nursery-tile:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,0.10);}
  .pin-input{width:56px;height:64px;border:2px solid #d1d9e0;border-radius:12px;font-size:28px;font-weight:700;text-align:center;font-family:'DM Mono',monospace;outline:none;color:#1a2e3b;transition:border-color 0.15s;}
  .pin-input:focus{border-color:#1a5f7a;}
  @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
  .shake{animation:shake 0.4s ease;}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
  @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
  .fade-in{animation:fadeIn 0.25s ease;}
`;

// ─── PDF GENERATOR ───────────────────────────────────────────────────────────
function pdfYN(val) {
  if (val === true)  return "Yes";
  if (val === false) return "No";
  return "Not answered";
}
function pdfVal(v, fallback = "—") { return (v && String(v).trim()) ? String(v).trim() : fallback; }
function pdfField(label, content) {
  return `<tr><td style="width:38%;padding:5px 8px 5px 0;font-size:8.5pt;color:#6b7280;font-weight:600;border-bottom:0.5px solid #f3f4f6;vertical-align:top;">${label}</td><td style="padding:5px 0 5px 8px;font-size:9pt;color:#1a2e3b;border-bottom:0.5px solid #f3f4f6;vertical-align:top;">${content}</td></tr>`;
}
function pdfSH(title, color) {
  return `<div style="font-size:8pt;font-weight:700;color:${color};text-transform:uppercase;letter-spacing:0.1em;background:#f0f9ff;border-left:3px solid ${color};padding:5px 10px;margin:14px 0 8px;">${title}</div>`;
}
function pdfFlag(msg) { return `<div style="background:#fee2e2;border:1px solid #fca5a5;border-radius:4px;padding:4px 8px;font-size:8pt;color:#991b1b;font-weight:700;margin:4px 0;display:inline-block;">⚠ ${msg}</div>`; }
function pdfTextBlock(text) { return `<div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:4px;padding:8px;font-size:8.5pt;line-height:1.5;color:#374151;white-space:pre-wrap;word-break:break-word;">${pdfVal(text)}</div>`; }

const PDF_BASE_CSS = (color) => `
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:Arial,Helvetica,sans-serif;font-size:10pt;color:#1a2e3b;background:#fff;}
  .page{max-width:190mm;margin:0 auto;padding:12mm 14mm;}
  table.ft{width:100%;border-collapse:collapse;margin-bottom:8px;}
  .sub-block{border:1px solid #e5e7eb;border-radius:6px;padding:10px 12px;margin-bottom:8px;background:#fafafa;}
  .sub-block-title{font-size:8.5pt;font-weight:700;color:#374151;margin-bottom:6px;}
  .declaration-box{border:2px solid ${color};border-radius:6px;padding:12px 14px;margin-top:12px;}
  .sig-row{display:flex;gap:24px;margin-top:6px;}
  .sig-item{flex:1;}
  .sig-label{font-size:7.5pt;color:#6b7280;margin-bottom:2px;}
  .sig-value{font-size:9.5pt;font-weight:700;border-bottom:1px solid #374151;padding-bottom:2px;display:inline-block;min-width:120px;}
  .footer{border-top:1px solid #e5e7eb;margin-top:20px;padding-top:8px;font-size:7.5pt;color:#9ca3af;display:flex;justify-content:space-between;}
  @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}.page{padding:8mm 10mm;}}
`;

function openPdfWindow(html, title) {
  const w = window.open("", "_blank", "width=900,height=700");
  if (!w) { alert("Please allow pop-ups for this site to download PDFs."); return; }
  w.document.write(html); w.document.close(); w.focus();
  setTimeout(() => w.print(), 700);
}

function generateApplicationPDF(submission, nursery, roleConfig) {
  const app = submission.app;
  const color = nursery.color || "#0891b2";
  const now = new Date().toLocaleDateString("en-GB", { day:"2-digit", month:"long", year:"numeric" });
  const showQuals = roleConfig.showQualifications;

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Application — ${submission.candidateName}</title>
<style>${PDF_BASE_CSS(color)}</style></head><body><div class="page">
<div style="border-bottom:3px solid ${color};padding-bottom:10px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:flex-end;">
  <div><div style="font-size:8pt;color:#6b7280;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:3px;">${GROUP_NAME}</div>
    <div style="font-size:14pt;font-weight:700;color:${color};">${nursery.label}</div>
    <div style="font-size:10pt;color:#374151;margin-top:2px;">Employment Application Form</div></div>
  <div style="text-align:right;font-size:8pt;color:#9ca3af;line-height:1.5;"><div>CONFIDENTIAL</div><div>Generated: ${now}</div></div>
</div>
<div style="background:#fff8e1;border:1px solid #fcd34d;border-radius:4px;padding:6px 10px;font-size:8pt;color:#92400e;margin-bottom:14px;">
  ⚠ This document contains personal data processed for recruitment purposes under UK GDPR. Handle securely and store in the candidate's personnel file.
</div>
<div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:6px;padding:10px 14px;margin-bottom:16px;display:flex;gap:32px;flex-wrap:wrap;">
  <div><div style="font-size:7.5pt;color:#6b7280;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:2px;">Candidate</div><div style="font-size:10pt;font-weight:700;">${pdfVal(submission.candidateName)}</div></div>
  <div><div style="font-size:7.5pt;color:#6b7280;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:2px;">Role</div><div style="font-size:10pt;font-weight:700;">${pdfVal(submission.roleLabel)}</div></div>
  <div><div style="font-size:7.5pt;color:#6b7280;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:2px;">Nursery</div><div style="font-size:10pt;font-weight:700;">${nursery.label}</div></div>
  <div><div style="font-size:7.5pt;color:#6b7280;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:2px;">Submitted</div><div style="font-size:10pt;font-weight:700;">${submission.submittedAt ? new Date(submission.submittedAt).toLocaleDateString("en-GB") : "—"}</div></div>
</div>

${pdfSH("Role Details", color)}
<table class="ft">${pdfField("Position applied for", pdfVal(app.position))}${pdfField("Preferred location", pdfVal(app.preferredLocation))}${pdfField("Employment type", pdfVal(app.employmentType))}${pdfField("Available start date", pdfVal(app.startDate))}${pdfField("How did you hear about this role?", pdfVal(app.howHeard))}</table>

${pdfSH("Personal Details", color)}
<table class="ft">${pdfField("Surname", pdfVal(app.surname))}${pdfField("First name(s)", pdfVal(app.firstName))}${pdfField("Preferred name", pdfVal(app.preferredName))}${pdfField("Home address", pdfVal(app.address))}${pdfField("Post code", pdfVal(app.postCode))}${pdfField("Contact number", pdfVal(app.phone))}${pdfField("Contact email", pdfVal(app.email))}${pdfField("Right to work in the UK?", pdfYN(app.rightToWork))}${pdfField("Requires sponsorship?", pdfYN(app.requiresSponsorship))}${app.requiresSponsorship ? pdfField("Sponsorship details", pdfTextBlock(app.sponsorshipDetails)) : ""}${pdfField("Lived or worked outside the UK?", pdfYN(app.livedAbroad))}${app.livedAbroad ? pdfField("Countries and dates", pdfTextBlock(app.abroadDetails)) : ""}${pdfField("Interview adjustments needed?", pdfYN(app.interviewAdjustments))}${app.interviewAdjustments ? pdfField("Adjustment details", pdfTextBlock(app.adjustmentDetails)) : ""}${pdfField("Knows anyone at ${nursery.label}?", pdfYN(app.knowsStaff))}${app.knowsStaff ? pdfField("Details", pdfTextBlock(app.staffDetails)) : ""}${pdfField("Can travel to location reliably?", pdfYN(app.canTravel))}${pdfField("Full UK driving licence?", pdfYN(app.hasLicence))}</table>

${showQuals ? `
${pdfSH("Qualifications & Training", color)}
${(app.qualifications||[]).filter(q=>q.title).length === 0 ? '<p style="font-size:8pt;color:#9ca3af;font-style:italic;margin-bottom:8px;">No qualifications recorded.</p>' :
  (app.qualifications||[]).filter(q=>q.title).map((q,i)=>`<div class="sub-block"><div class="sub-block-title">Qualification ${i+1}</div><table class="ft">${pdfField("Title",pdfVal(q.title))}${pdfField("Level",pdfVal(q.level))}${pdfField("Awarding body",pdfVal(q.body))}${pdfField("Date achieved",pdfVal(q.date))}</table></div>`).join("")}
<table class="ft">${pdfField("Paediatric First Aid certificate?", pdfYN(app.paediatricFirstAid))}${app.paediatricFirstAid?pdfField("PFA expiry date",pdfVal(app.paediatricExpiry)):""}${pdfField("Safeguarding training?",pdfYN(app.safeguardingTraining))}${app.safeguardingTraining?pdfField("Training details",pdfTextBlock(app.safeguardingDetails)):""}</table>
` : `
${pdfSH("Training & Certifications", color)}
<p style="font-size:8pt;color:#9ca3af;font-style:italic;margin-bottom:8px;">Qualifications section not applicable for this role (${submission.roleLabel}).</p>
<table class="ft">${pdfField("Paediatric First Aid certificate?",pdfYN(app.paediatricFirstAid))}${app.paediatricFirstAid?pdfField("PFA expiry date",pdfVal(app.paediatricExpiry)):""}${pdfField("Safeguarding training?",pdfYN(app.safeguardingTraining))}${app.safeguardingTraining?pdfField("Training details",pdfTextBlock(app.safeguardingDetails)):""}</table>
`}

${pdfSH("Employment History", color)}
<p style="font-size:8pt;color:#6b7280;margin-bottom:8px;">Full chronological history since leaving secondary education. All gaps over 3 months must be explained.</p>
${(app.employment||[]).length===0 ? '<p style="font-size:8pt;color:#9ca3af;font-style:italic;">No employment history recorded.</p>' :
  (app.employment||[]).map((e,i)=>`<div class="sub-block"><div class="sub-block-title">Position ${i+1}${e.current?" — Current role":""}</div><table class="ft">${pdfField("Employer",pdfVal(e.employer))}${pdfField("Job title",pdfVal(e.jobTitle))}${pdfField("Duties",e.duties?pdfTextBlock(e.duties):"—")}${pdfField("From",pdfVal(e.from))}${pdfField("To",e.current?"Present":pdfVal(e.to))}${pdfField("Reason for leaving / gap explanation",e.gapReason?pdfTextBlock(e.gapReason):"—")}</table></div>`).join("")}

${pdfSH("References", color)}
<p style="font-size:8pt;color:#6b7280;margin-bottom:8px;">Referees must be in a senior/supervisory position. References accepted only from verifiable professional email addresses.</p>
${[["ref1","Referee 1 — Current / Most Recent Employer"],["ref2","Referee 2"],["ref3","Referee 3 (Optional)"]].map(([k,label])=>{
  const r=app[k]; if(!r?.name) return `<div class="sub-block"><div class="sub-block-title">${label}</div><p style="font-size:8pt;color:#9ca3af;font-style:italic;">Not provided.</p></div>`;
  return `<div class="sub-block"><div class="sub-block-title">${label}</div><table class="ft">${pdfField("Full name",pdfVal(r.name))}${pdfField("Job title / Position",pdfVal(r.jobTitle))}${pdfField("Organisation",pdfVal(r.org))}${pdfField("Contact number",pdfVal(r.phone))}${pdfField("Email",pdfVal(r.email))}${pdfField("Relationship to candidate",pdfVal(r.relationship))}${pdfField("How long known",pdfVal(r.yearsKnown))}${pdfField("Reference period",r.periodFrom?`${pdfVal(r.periodFrom)} to ${pdfVal(r.periodTo)}`:"Not specified")}${pdfField("Contact prior to offer?",pdfYN(r.contactPrior))}</table></div>`;
}).join("")}

${pdfSH("DBS & Criminal Convictions", color)}
<p style="font-size:8pt;color:#6b7280;margin-bottom:8px;">This role is exempt from the Rehabilitation of Offenders Act 1974 and subject to safer recruitment checks under EYFS and DBS requirements.</p>
<table class="ft">${pdfField("Convictions, cautions or warnings relevant to Enhanced DBS?",pdfYN(app.hasCriminalRecord))}${app.hasCriminalRecord?pdfField("Details (confidential)",pdfTextBlock(app.criminalDetails)):""}${pdfField("Subject to allegations or investigations re children?",pdfYN(app.subjectToAllegations))}${app.subjectToAllegations?pdfField("Details (confidential)",pdfTextBlock(app.allegationDetails)):""}${pdfField("Currently holds Enhanced DBS for working with children?",pdfYN(app.holdsEnhancedDBS))}${app.holdsEnhancedDBS?pdfField("DBS certificate number",pdfVal(app.dbsCertNo)):""}${app.holdsEnhancedDBS?pdfField("Date of issue",pdfVal(app.dbsIssueDate)):""}${pdfField("Registered with DBS Update Service?",pdfYN(app.dbsUpdateService))}${app.dbsUpdateService?pdfField("Consent to status check?",pdfYN(app.dbsUpdateConsent)):""}${pdfField("Safeguarding responsibility confirmed?",pdfYN(app.safeguardingConfirmed))}</table>

${pdfSH("Childcare Disqualification Declaration", color)}
<p style="font-size:8pt;color:#6b7280;margin-bottom:8px;">Required under the Childcare (Disqualification) Regulations 2018 and Childcare Act 2006.</p>
<table class="ft">${pdfField("Disqualified from working in childcare or refused Ofsted registration?",pdfYN(app.disqFromChildcare))}${app.disqFromChildcare?pdfField("Details",pdfTextBlock(app.disqDetails)):""}${pdfField("Disqualification by association (household member disqualified)?",pdfYN(app.disqByAssociation))}${app.disqByAssociation?pdfField("Details",pdfTextBlock(app.disqAssocDetails)):""}${pdfField("Undisclosed Schedule 1 caution or conviction?",pdfYN(app.disqCaution))}${app.disqCaution?pdfField("Details",pdfTextBlock(app.disqCautionDetails)):""}${pdfField("Disqualification declaration signed?",app.disqDeclarationSigned?`Yes — ${pdfVal(app.disqDeclarationDate)}`:"Not signed")}</table>
${app.disqFromChildcare||app.disqByAssociation||app.disqCaution?pdfFlag("Childcare disqualification matter declared — legal advice required before appointment"):""}
${app.hasCriminalRecord ? pdfFlag("Criminal record / DBS matter disclosed — risk assessment required before appointment") : ""}
${app.subjectToAllegations ? pdfFlag("Allegations / disciplinary history disclosed — further investigation required") : ""}

${pdfSH("Supporting Statement", color)}
${app.supportingStatement ? pdfTextBlock(app.supportingStatement) : '<p style="font-size:8pt;color:#9ca3af;font-style:italic;">No supporting statement provided.</p>'}

${pdfSH("Declaration", color)}
<div class="declaration-box">
  <div style="font-size:8.5pt;color:#374151;line-height:1.6;margin-bottom:10px;">I confirm that the information I have provided in this application is true and complete to the best of my knowledge. I understand that providing false, misleading or incomplete information may result in my application being withdrawn or, if appointed, disciplinary action up to and including dismissal.</div>
  <div class="sig-row">
    <div class="sig-item"><div class="sig-label">Full name</div><div class="sig-value">${pdfVal(app.declarationName)}</div></div>
    <div class="sig-item"><div class="sig-label">Date</div><div class="sig-value">${pdfVal(app.declarationDate)}</div></div>
    <div class="sig-item"><div class="sig-label">Declaration confirmed</div><div class="sig-value">${app.declarationSigned?"✓ Confirmed":"Not confirmed"}</div></div>
  </div>
</div>

<div class="footer"><span>${GROUP_NAME} — ${nursery.label} | Employment Application Form | CONFIDENTIAL</span><span>Generated ${now}</span></div>
</div></body></html>`;
  openPdfWindow(html);
}

function generateHealthPDF(submission, nursery) {
  const health = submission.health;
  const color = nursery.color || "#0891b2";
  const now = new Date().toLocaleDateString("en-GB", { day:"2-digit", month:"long", year:"numeric" });

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Health Declaration — ${submission.candidateName}</title>
<style>${PDF_BASE_CSS(color)}</style></head><body><div class="page">
<div style="border-bottom:3px solid ${color};padding-bottom:10px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:flex-end;">
  <div><div style="font-size:8pt;color:#6b7280;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:3px;">${GROUP_NAME}</div>
    <div style="font-size:14pt;font-weight:700;color:${color};">${nursery.label}</div>
    <div style="font-size:10pt;color:#374151;margin-top:2px;">Health Declaration Form</div></div>
  <div style="text-align:right;font-size:8pt;color:#9ca3af;line-height:1.5;"><div>STRICTLY CONFIDENTIAL</div><div>Generated: ${now}</div></div>
</div>
<div style="background:#e0f2fe;border:1px solid #7ec8e3;border-radius:4px;padding:6px 10px;font-size:8pt;color:#0c4a6e;margin-bottom:14px;">
  🔒 This document contains sensitive health data processed under UK GDPR, the Data Protection Act 2018, and the Equality Act 2010. Access is restricted to authorised recruitment personnel. Store separately from the main personnel file.
</div>
<div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:6px;padding:10px 14px;margin-bottom:16px;display:flex;gap:32px;flex-wrap:wrap;">
  <div><div style="font-size:7.5pt;color:#6b7280;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:2px;">Candidate</div><div style="font-size:10pt;font-weight:700;">${pdfVal(submission.candidateName)}</div></div>
  <div><div style="font-size:7.5pt;color:#6b7280;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:2px;">Role</div><div style="font-size:10pt;font-weight:700;">${pdfVal(submission.roleLabel)}</div></div>
  <div><div style="font-size:7.5pt;color:#6b7280;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:2px;">Nursery</div><div style="font-size:10pt;font-weight:700;">${nursery.label}</div></div>
  <div><div style="font-size:7.5pt;color:#6b7280;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:2px;">Submitted</div><div style="font-size:10pt;font-weight:700;">${submission.submittedAt ? new Date(submission.submittedAt).toLocaleDateString("en-GB") : "—"}</div></div>
</div>

${pdfSH("Section 1 — Personal Details", color)}
<table class="ft">${pdfField("Full name",pdfVal(health.fullName))}${pdfField("Any previous names",pdfVal(health.previousNames))}${pdfField("Date of birth",pdfVal(health.dob))}${pdfField("Home address",pdfVal(health.address))}${pdfField("Nursery / location",pdfVal(health.location))}${pdfField("Position applied for",pdfVal(health.positionApplied))}</table>

${pdfSH("Section 2 — Ability to Undertake Role Duties", color)}
<p style="font-size:8pt;color:#6b7280;margin-bottom:8px;">Early years roles include lifting, bending, floor play, supervising children, responding quickly in emergencies, supporting personal care, and working in a busy environment.</p>
<table class="ft">${pdfField("Able to carry out duties of this role, with or without reasonable adjustments?",pdfYN(health.canCarryOutRole))}${health.canCarryOutRole===false?pdfField("Details",pdfTextBlock(health.roleDetails)):""}${pdfField("Requires workplace adjustments, equipment or support?",pdfYN(health.needsAdjustments))}${health.needsAdjustments?pdfField("Adjustment details",pdfTextBlock(health.adjustmentDetails)):""}</table>
${health.needsAdjustments ? pdfFlag("Reasonable adjustments required — conduct workplace assessment before start date") : ""}

${pdfSH("Section 3 — Health Information Relevant to Work", color)}
<p style="font-size:8pt;color:#6b7280;margin-bottom:8px;">Information is limited to what is relevant to working safely in an early years environment.</p>
<table class="ft">${pdfField("Health condition that may affect ability to carry out this role safely?",pdfYN(health.hasHealthCondition))}${health.hasHealthCondition?pdfField("Details",pdfTextBlock(health.conditionDetails)):""}${pdfField("Condition requiring emergency support at work (e.g. asthma, diabetes, epilepsy)?",pdfYN(health.needsEmergencySupport))}${health.needsEmergencySupport?pdfField("Details",pdfTextBlock(health.emergencyDetails)):""}${pdfField("Currently receiving treatment that may affect attendance or duties?",pdfYN(health.receivingTreatment))}${health.receivingTreatment?pdfField("Details",pdfTextBlock(health.treatmentDetails)):""}</table>
${health.hasHealthCondition||health.needsEmergencySupport ? pdfFlag("Health matter(s) declared — review before appointment; consider Occupational Health referral") : ""}

${pdfSH("Section 4 — Infection Control / Childcare Setting", color)}
<table class="ft">${pdfField("Any health matter to be risk assessed in relation to working with babies or children?",pdfYN(health.infectionRisk))}${health.infectionRisk?pdfField("Details",pdfTextBlock(health.infectionDetails)):""}</table>
${health.infectionRisk ? pdfFlag("Infection control matter declared — risk assessment required before candidate works with children") : ""}

${pdfSH("Section 5 — Support & Wellbeing", color)}
<table class="ft">${pdfField("Wellbeing notes / additional information",health.wellbeingNotes?pdfTextBlock(health.wellbeingNotes):"None provided")}</table>

${pdfSH("Section 6 — Occupational Health Referral Consent", color)}
<table class="ft">${pdfField("Consent to Occupational Health referral if required?",pdfYN(health.ohConsent))}</table>
${health.ohConsent===false ? pdfFlag("Candidate declined OH referral consent — note on file; seek advice if referral becomes necessary") : ""}

${pdfSH("Section 7 — Declaration", color)}
<div class="declaration-box">
  <div style="font-size:8.5pt;color:#374151;line-height:1.6;margin-bottom:10px;">I confirm that the information I have provided in this health declaration is accurate to the best of my knowledge.</div>
  <div class="sig-row">
    <div class="sig-item"><div class="sig-label">Print name</div><div class="sig-value">${pdfVal(health.printName)}</div></div>
    <div class="sig-item"><div class="sig-label">Date signed</div><div class="sig-value">${pdfVal(health.signedDate)}</div></div>
  </div>
</div>

<div style="margin-top:16px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:6px;padding:10px 14px;">
  <div style="font-size:8pt;font-weight:700;color:#374151;margin-bottom:6px;">FOR OFFICE USE ONLY</div>
  <table class="ft">${pdfField("Reviewed by","&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;")}${pdfField("Date reviewed","&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;")}${pdfField("Action taken","&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;")}${pdfField("OH referral made?","Yes / No")}</table>
</div>

<div class="footer"><span>${GROUP_NAME} — ${nursery.label} | Health Declaration Form | STRICTLY CONFIDENTIAL</span><span>Generated ${now}</span></div>
</div></body></html>`;
  openPdfWindow(html);
}

// ─── STORAGE ──────────────────────────────────────────────────────────────────
const storeKey = (nurseryId) => `clg_cands_${nurseryId}_v1`;
async function saveCandidates(nurseryId, list) {
  try { await window.storage.set(storeKey(nurseryId), JSON.stringify(list), false); } catch {}
}
async function loadCandidates(nurseryId) {
  try { const r = await window.storage.get(storeKey(nurseryId), false); return r ? JSON.parse(r.value) : []; } catch { return []; }
}
async function saveSubmission(token, data) {
  try { await window.storage.set(`sub:${token}`, JSON.stringify(data), true); return true; } catch { return false; }
}
async function loadSubmission(token) {
  try { const r = await window.storage.get(`sub:${token}`, true); return r ? JSON.parse(r.value) : null; } catch { return null; }
}
async function saveReview(candidateId, nurseryId, data) {
  try { await window.storage.set(`review:${nurseryId}:${candidateId}`, JSON.stringify(data), false); return true; } catch { return false; }
}
async function loadReview(candidateId, nurseryId) {
  try { const r = await window.storage.get(`review:${nurseryId}:${candidateId}`, false); return r ? JSON.parse(r.value) : null; } catch { return null; }
}
async function saveReview(candidateId, nurseryId, data) {
  try { await window.storage.set(`review:${nurseryId}:${candidateId}`, JSON.stringify(data), false); return true; } catch { return false; }
}
async function loadReview(candidateId, nurseryId) {
  try { const r = await window.storage.get(`review:${nurseryId}:${candidateId}`, false); return r ? JSON.parse(r.value) : null; } catch { return null; }
}
function makeToken() { return Math.random().toString(36).slice(2, 9).toUpperCase(); }

// ─── ATOMS ────────────────────────────────────────────────────────────────────
function YN({ val, onChange }) {
  return (
    <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
      <button className={`yn-btn yn-yes ${val === true ? "sel" : ""}`} onClick={() => onChange(true)}>✓ Yes</button>
      <button className={`yn-btn yn-no ${val === false ? "sel" : ""}`} onClick={() => onChange(false)}>✗ No</button>
    </div>
  );
}
function Inp({ label, value, onChange, placeholder, type = "text", required, readOnly }) {
  return (
    <div style={{ marginBottom: 13 }}>
      {label && <label className="form-label">{label}{required && <span style={{ color: "#e05252" }}> *</span>}</label>}
      <input className="form-input" type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly} style={readOnly ? { background: "#f8fafc", color: "#4a6072" } : {}} />
    </div>
  );
}
function TA({ label, value, onChange, rows = 3, placeholder }) {
  return (
    <div style={{ marginBottom: 13 }}>
      {label && <label className="form-label">{label}</label>}
      <textarea className="form-textarea" rows={rows} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}
function G2({ children, style }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 2, ...style }}>{children}</div>;
}
function fileToBase64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res({ name: file.name, type: file.type, size: file.size, data: r.result });
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}
function fmtSize(b) { return b < 1048576 ? `${Math.round(b / 1024)}KB` : `${(b / 1048576).toFixed(1)}MB`; }

// ─── DOC UPLOAD ───────────────────────────────────────────────────────────────
function DocUpload({ doc, docState, onChange }) {
  const ref = useRef();
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const multi = doc.id === "qualifications" || doc.id === "training";
  const status = docState?.toFollow ? "follow" : docState?.files?.length > 0 ? "uploaded" : "missing";
  const handleFiles = async (list) => {
    const files = Array.from(list).filter(f => ["application/pdf","image/jpeg","image/png","image/jpg"].includes(f.type));
    if (!files.length) return;
    setBusy(true);
    try {
      const enc = await Promise.all(files.map(fileToBase64));
      const existing = multi ? (docState?.files || []) : [];
      onChange({ files: [...existing, ...enc], toFollow: false });
    } catch {}
    setBusy(false);
  };
  const removeFile = (i) => onChange({ ...docState, files: (docState?.files || []).filter((_, j) => j !== i) });
  const cardClass = `doc-card ${status === "uploaded" ? "complete" : status === "follow" ? "to-follow-card" : doc.required ? "missing" : ""}`;
  return (
    <div className={cardClass}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10, gap: 10, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 12 }}>
          <span style={{ fontSize: 26 }}>{doc.icon}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{doc.label}{doc.required ? <span style={{ color: "#e05252", fontSize: 12 }}> *</span> : <span style={{ fontSize: 11, color: "#8a9eb0", fontWeight: 400, marginLeft: 4 }}>optional</span>}</div>
            <div style={{ fontSize: 13, color: "#7a95a8", marginTop: 2 }}>{doc.description}</div>
            <div style={{ fontSize: 11, color: "#b0c4d0", fontStyle: "italic", marginTop: 2 }}>{doc.hint}</div>
          </div>
        </div>
        <div>
          {status === "uploaded" && <span className="doc-status-badge status-uploaded">✅ Uploaded</span>}
          {status === "follow"   && <span className="doc-status-badge status-follow">⏳ To follow</span>}
          {status === "missing"  && doc.required  && <span className="doc-status-badge status-missing">⚠️ Required</span>}
          {status === "missing"  && !doc.required && <span className="doc-status-badge status-optional">— Optional</span>}
        </div>
      </div>
      {docState?.files?.length > 0 && (
        <div style={{ marginBottom: 10, display: "flex", flexWrap: "wrap" }}>
          {docState.files.map((f, i) => (
            <div key={i} className="multi-file-pill">📎 {f.name} <span style={{ color: "#6b8292", fontWeight: 400 }}>({fmtSize(f.size)})</span>
              <button onClick={() => removeFile(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#6b8292", fontSize: 14, padding: "0 2px" }}>✕</button>
            </div>
          ))}
        </div>
      )}
      {!docState?.toFollow && (
        <div className={`doc-zone ${drag ? "drag-over" : ""} ${docState?.files?.length > 0 ? "has-file" : ""}`}
          onClick={() => ref.current?.click()}
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}>
          <input ref={ref} type="file" multiple={multi} accept=".pdf,.jpg,.jpeg,.png" style={{ display: "none" }} onChange={e => handleFiles(e.target.files)} />
          {busy ? <div style={{ fontSize: 13, color: "#1a5f7a", fontWeight: 600 }}>Processing…</div>
            : <div><div style={{ fontSize: 20, marginBottom: 4 }}>📎</div>
                <div style={{ fontSize: 13, color: "#4a6072", fontWeight: 600 }}>{docState?.files?.length ? "Add another file" : "Click to upload or drag & drop"}</div>
                <div style={{ fontSize: 11, color: "#8a9eb0", marginTop: 2 }}>PDF, JPG or PNG</div>
              </div>}
        </div>
      )}
      <div style={{ marginTop: 10 }}>
        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, color: docState?.toFollow ? "#92400e" : "#6b8292", fontWeight: docState?.toFollow ? 600 : 400 }}>
          <input type="checkbox" checked={!!docState?.toFollow} onChange={() => onChange(docState?.toFollow ? { files: docState?.files || [], toFollow: false } : { files: [], toFollow: true })} style={{ accentColor: "#f59e0b", width: 15, height: 15 }} />
          I don't have this right now — I will provide it to follow
        </label>
      </div>
    </div>
  );
}

function DocSummary({ docs, docStates }) {
  return (
    <div>
      {docs.map(doc => {
        const s = docStates?.[doc.id];
        const uploaded = s?.files?.length > 0;
        const follow = s?.toFollow;
        return (
          <div key={doc.id} className="check-row">
            <span style={{ fontSize: 15 }}>{doc.icon}</span>
            <span style={{ flex: 1, fontSize: 13 }}>{doc.label}{!doc.required && <span style={{ color: "#8a9eb0", fontSize: 11, marginLeft: 4 }}>(optional)</span>}</span>
            {uploaded && <span className="doc-status-badge status-uploaded">✅ {s.files.length} file{s.files.length > 1 ? "s" : ""}</span>}
            {follow   && <span className="doc-status-badge status-follow">⏳ To follow</span>}
            {!uploaded && !follow && doc.required  && <span className="doc-status-badge status-missing">⚠️ Missing</span>}
            {!uploaded && !follow && !doc.required && <span className="doc-status-badge status-optional">— Not provided</span>}
          </div>
        );
      })}
    </div>
  );
}

// (PinLogin merged into unified PinLogin above)

// ─── UNIFIED PIN LOGIN ────────────────────────────────────────────────────────
function PinLogin({ onSuccess }) {
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [shake, setShake] = useState(false);
  const [error, setError] = useState(false);
  const refs = [useRef(), useRef(), useRef(), useRef()];

  const handleDigit = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...digits]; next[i] = val; setDigits(next); setError(false);
    if (val && i < 3) refs[i + 1].current?.focus();
    if (next.every(d => d !== "")) {
      const entered = next.join("");
      const access = resolvePin(entered);
      if (access) { onSuccess(access); }
      else { setShake(true); setError(true); setTimeout(() => { setShake(false); setDigits(["","","",""]); refs[0].current?.focus(); }, 500); }
    }
  };
  const handleKey = (i, e) => { if (e.key === "Backspace" && !digits[i] && i > 0) refs[i-1].current?.focus(); };

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <style>{CSS}</style>
      <div className="card fade-in" style={{ width: "100%", maxWidth: 400, padding: "44px 36px", textAlign: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: "#1a2e3b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, margin: "0 auto 20px" }}>🔒</div>
        <div style={{ fontWeight: 700, fontSize: 11, color: "#8a9eb0", letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>Safer Recruitment</div>
        <div style={{ fontWeight: 700, fontSize: 22, color: "#1a2e3b", marginBottom: 4 }}>{GROUP_NAME}</div>
        <div style={{ fontSize: 14, color: "#7a95a8", marginBottom: 28, lineHeight: 1.5 }}>Enter your nursery, site, or master PIN to continue</div>
        <div className={shake ? "shake" : ""} style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 16 }}>
          {digits.map((d, i) => (
            <input key={i} ref={refs[i]} className="pin-input" type="password" maxLength={1} value={d}
              onChange={e => handleDigit(i, e.target.value)} onKeyDown={e => handleKey(i, e)}
              style={{ borderColor: error ? "#fca5a5" : d ? "#1a5f7a" : "#d1d9e0" }} autoFocus={i === 0} />
          ))}
        </div>
        {error && <div style={{ color: "#e05252", fontSize: 13, fontWeight: 600 }}>Incorrect PIN — please try again</div>}
        <div style={{ marginTop: 20, padding: "12px 14px", background: "#f8fafc", borderRadius: 8, fontSize: 11, color: "#8a9eb0", lineHeight: 1.6, textAlign: "left" }}>
          Use your nursery PIN to see all sites, your site PIN for site-only access, or the master PIN for the group overview.
        </div>
      </div>
    </div>
  );
}

// ─── CANDIDATE PORTAL ─────────────────────────────────────────────────────────
function CandidatePortal({ token, candidateName, roleId, nurseryId }) {
  const nursery = getNursery(nurseryId);
  const roleConfig = getRoleConfig(roleId);
  const showQuals = roleConfig.showQualifications;
  const roleLabel = roleConfig.label;
  const requiredDocs = getRequiredDocs(roleId);

  const appTabs = [
    { id: "personal", label: "Personal" },
    ...(showQuals ? [{ id: "qualifications", label: "Qualifications" }] : []),
    { id: "employment", label: "Employment" },
    { id: "references", label: "References" },
    { id: "dbs", label: "DBS & Safeguarding" },
    { id: "statement", label: "Statement" },
  ];

  const [step, setStep] = useState(0);
  const [tabIdx, setTabIdx] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [docStates, setDocStates] = useState({});
  const updDoc = (id, val) => setDocStates(p => ({ ...p, [id]: val }));
  // New additions
  const [gdprAccepted, setGdprAccepted] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [resumeCode, setResumeCode] = useState(null);

  const [app, setApp] = useState({
    position: roleLabel, preferredLocation: "", employmentType: "", startDate: "", howHeard: "",
    surname: "", firstName: "", preferredName: "", address: "", postCode: "", phone: "", email: "",
    rightToWork: null, requiresSponsorship: null, sponsorshipDetails: "",
    qualifications: [{ title: "", level: "", body: "", date: "" }],
    paediatricFirstAid: null, paediatricExpiry: "", safeguardingTraining: null, safeguardingDetails: "",
    livedAbroad: null, abroadDetails: "", interviewAdjustments: null, adjustmentDetails: "",
    knowsStaff: null, staffDetails: "", canTravel: null, hasLicence: null,
    employment: [{ employer: "", jobTitle: "", duties: "", from: "", to: "", current: false, gapReason: "" }],
    ref1: { name: "", jobTitle: "", org: "", phone: "", email: "", contactPrior: null },
    ref2: { name: "", jobTitle: "", org: "", phone: "", email: "", contactPrior: null },
    ref3: { name: "", jobTitle: "", org: "", phone: "", email: "", contactPrior: null },
    hasCriminalRecord: null, criminalDetails: "", holdsEnhancedDBS: null, dbsCertNo: "", dbsIssueDate: "",
    dbsUpdateService: null, dbsUpdateConsent: null, subjectToAllegations: null, allegationDetails: "",
    safeguardingConfirmed: false,
    // Childcare disqualification declaration
    disqFromChildcare: null, disqDetails: "",
    disqByAssociation: null, disqAssocDetails: "",
    disqCaution: null, disqCautionDetails: "",
    disqDeclarationSigned: false, disqDeclarationDate: "",
    supportingStatement: "",
    declarationName: candidateName || "", declarationDate: "", declarationSigned: false,
  });

  const [health, setHealth] = useState({
    fullName: candidateName || "", previousNames: "", dob: "", address: "", positionApplied: roleLabel, location: nursery.label,
    canCarryOutRole: null, roleDetails: "", needsAdjustments: null, adjustmentDetails: "",
    hasHealthCondition: null, conditionDetails: "", needsEmergencySupport: null, emergencyDetails: "",
    receivingTreatment: null, treatmentDetails: "", infectionRisk: null, infectionDetails: "",
    wellbeingNotes: "", ohConsent: null, printName: candidateName || "", signedDate: "",
  });

  const ua = (f, v) => setApp(p => ({ ...p, [f]: v }));
  const uh = (f, v) => setHealth(p => ({ ...p, [f]: v }));
  const upQual = (i, f, v) => setApp(p => { const q = [...p.qualifications]; q[i] = { ...q[i], [f]: v }; return { ...p, qualifications: q }; });
  const upEmp = (i, f, v) => setApp(p => { const e = [...p.employment]; e[i] = { ...e[i], [f]: v }; return { ...p, employment: e }; });
  const upRef = (k, f, v) => setApp(p => ({ ...p, [k]: { ...p[k], [f]: v } }));
  const tab = appTabs[tabIdx]?.id;

  const docsProvided = requiredDocs.filter(d => { const s = docStates[d.id]; return s?.files?.length > 0 || s?.toFollow; }).length;
  const requiredMet = requiredDocs.filter(d => d.required).every(d => { const s = docStates[d.id]; return s?.files?.length > 0 || s?.toFollow; });

  // Auto-save draft every 90 seconds
  useEffect(() => {
    if (step === 0 || step === 4) return;
    const interval = setInterval(async () => {
      setAutoSaving(true);
      try {
        const draft = { app, health, docStatesMeta: Object.fromEntries(Object.entries(docStates).map(([k,v]) => [k, { toFollow: v?.toFollow||false, fileNames: (v?.files||[]).map(f=>f.name) }])), step, tabIdx, savedAt: new Date().toISOString() };
        await window.storage.set(`draft:${token}`, JSON.stringify(draft), false);
        setLastSaved(new Date());
        // Generate resume code from token (last 6 chars)
        if (!resumeCode) setResumeCode(token.slice(-6).toUpperCase());
      } catch(e) {}
      setAutoSaving(false);
    }, 90000);
    return () => clearInterval(interval);
  }, [step, tabIdx, app, health, docStates]);

  // Load draft on mount if one exists
  useEffect(() => {
    const loadDraft = async () => {
      try {
        const r = await window.storage.get(`draft:${token}`, false);
        if (r) {
          const draft = JSON.parse(r.value);
          if (draft.step > 0 && draft.step < 4) {
            // Offer to resume — store draft in state for user to decide
            setLastSaved(new Date(draft.savedAt));
            setResumeCode(token.slice(-6).toUpperCase());
          }
        }
      } catch(e) {}
    };
    loadDraft();
  }, []);

  const handleSubmit = async () => {
    setSaving(true); setError("");
    const docMeta = {};
    for (const [k, v] of Object.entries(docStates)) {
      docMeta[k] = { toFollow: v?.toFollow || false, files: (v?.files || []).map(f => ({ name: f.name, size: f.size, type: f.type })) };
    }
    const ok = await saveSubmission(token, { app, health, roleId, roleLabel, nurseryId, nurseryLabel: nursery.label, docMeta, submittedAt: new Date().toISOString(), candidateName });
    setSaving(false);
    if (ok) setStep(4); else setError("Could not save — please try again.");
  };

  const hdrStyle = { background: nursery.color };

  if (step === 0) return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8" }}>
      <style>{CSS}</style>
      <div className="portal-header" style={hdrStyle}>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", letterSpacing: 2, textTransform: "uppercase", marginBottom: 4 }}>{GROUP_NAME} · {nursery.label}</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>Candidate Application Portal</div>
        <div className="role-badge">{roleLabel}</div>
      </div>
      <div style={{ maxWidth: 620, margin: "32px auto", padding: "0 20px" }}>
        <div className="card fade-in" style={{ padding: "28px 32px" }}>
          <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Welcome{candidateName ? `, ${candidateName}` : ""}</div>
          <p style={{ fontSize: 14, color: "#4a6072", lineHeight: 1.7, marginBottom: 18 }}>
            You've been invited to apply for <strong>{roleLabel}</strong> at <strong>{nursery?.label || "the nursery"}</strong>. Please complete all three sections below.
          </p>
          {[["📋", "Employment Application", `Personal details, employment history, references, DBS & safeguarding${showQuals ? ", qualifications" : ""}.`],
            ["🏥", "Health Declaration", "Confidential health information and fitness for role assessment."],
            ["📁", "Document Upload", `${requiredDocs.filter(d => d.required).length} required docs: photo ID, proof of address, CV${showQuals ? ", qualification certificates" : ""}. Training optional.`]
          ].map(([ic, t, d]) => (
            <div key={t} className="sub-card" style={{ display: "flex", gap: 12, marginBottom: 8 }}>
              <span style={{ fontSize: 22 }}>{ic}</span>
              <div><div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{t}</div><div style={{ fontSize: 13, color: "#7a95a8" }}>{d}</div></div>
            </div>
          ))}

          {/* Session save notice */}
          {lastSaved && (
            <div style={{ background: "#f0fdf4", border: "1.5px solid #6ee7b7", borderRadius: 8, padding: "10px 14px", marginTop: 12, fontSize: 13, color: "#065f46" }}>
              💾 <strong>Draft saved</strong> — your progress was last saved on {lastSaved.toLocaleDateString("en-GB")}. Your save code is <span style={{ fontFamily: "monospace", fontWeight: 700, background: "#dcfce7", padding: "1px 6px", borderRadius: 4 }}>{resumeCode}</span> — keep this to resume later using the same link.
            </div>
          )}

          {/* GDPR Privacy Notice */}
          <div style={{ background: "#e0f2fe", border: "1.5px solid #7ec8e3", borderRadius: 8, padding: "14px 16px", marginTop: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: "#0c4a6e", marginBottom: 8 }}>🔒 Privacy Notice — How we use your data</div>
            <p style={{ fontSize: 12, color: "#0c4a6e", lineHeight: 1.7, marginBottom: 8 }}>
              <strong>{GROUP_NAME}</strong> is the data controller for the personal information you provide in this application. We collect your data for the purpose of recruitment and safer recruitment compliance, including verifying your identity, qualifications, right to work, and suitability to work with children.
            </p>
            <p style={{ fontSize: 12, color: "#0c4a6e", lineHeight: 1.7, marginBottom: 8 }}>
              Your data will be processed under <strong>Article 6(1)(b) UK GDPR</strong> (steps necessary to enter a contract) and <strong>Article 9(2)(b)</strong> for any special category health data (employment law obligations). DBS and safeguarding data is processed under the statutory obligations of the <strong>Childcare Act 2006</strong> and <strong>KCSIE</strong>.
            </p>
            <p style={{ fontSize: 12, color: "#0c4a6e", lineHeight: 1.7, marginBottom: 10 }}>
              Your application data will be retained for <strong>6 months</strong> if unsuccessful, or added to your personnel file if appointed. Health declaration data is stored separately and accessed only by authorised personnel. You have rights of access, rectification, and erasure — contact <strong>hr@childcarelearninggroup.co.uk</strong> to exercise these rights.
            </p>
            <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", fontSize: 13, color: "#0c4a6e", fontWeight: 600 }}>
              <input type="checkbox" checked={gdprAccepted} onChange={e => setGdprAccepted(e.target.checked)} style={{ accentColor: "#0891b2", width: 16, height: 16, marginTop: 2, flexShrink: 0 }} />
              I confirm I have read and understood the privacy notice above and consent to my personal data being processed for recruitment purposes
            </label>
          </div>

          <div className="warn-banner" style={{ marginTop: 12 }}>If you don't have a document ready, tick "I will provide this to follow" — you can still submit and send it later. Your progress is saved automatically every 90 seconds.</div>
          <button className="btn btn-primary" style={{ width: "100%", padding: 13, fontSize: 15, marginTop: 12, background: gdprAccepted ? nursery.color : "#9ca3af", cursor: gdprAccepted ? "pointer" : "not-allowed" }}
            onClick={() => { if (gdprAccepted) setStep(1); }}>
            {gdprAccepted ? "Begin Application →" : "Please accept the privacy notice to continue"}
          </button>
        </div>
      </div>
    </div>
  );

  if (step === 4) {
    const subForPdf = { app, health, roleId, roleLabel, nurseryId, nurseryLabel: nursery.label, submittedAt: new Date().toISOString(), candidateName };
    try { window.storage.delete(`draft:${token}`, false); } catch(e) {}
    return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8" }}>
      <style>{CSS}</style>
      <div className="portal-header" style={hdrStyle}><div style={{ fontSize: 22, fontWeight: 700 }}>{nursery.label} · {GROUP_NAME}</div></div>
      <div style={{ maxWidth: 580, margin: "32px auto", padding: "0 20px 48px" }}>

        <div className="card fade-in" style={{ padding: "32px 32px 28px", textAlign: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 52, marginBottom: 14 }}>✅</div>
          <div style={{ fontWeight: 700, fontSize: 22, marginBottom: 10 }}>Application Submitted</div>
          <p style={{ fontSize: 14, color: "#4a6072", lineHeight: 1.7, marginBottom: 16 }}>
            Thank you{candidateName ? `, ${candidateName}` : ""}. Your application for <strong>{roleLabel}</strong> at <strong>{nursery.label}</strong> has been received by the recruitment team.
          </p>
          {!requiredMet && (
            <div className="warn-banner" style={{ textAlign: "left", marginBottom: 16 }}>
              ⏳ <strong>Documents to follow:</strong> Please send any outstanding documents as soon as possible — your application cannot be fully processed until all required documents are received.
            </div>
          )}
          <div style={{ borderTop: "1px solid #e8eef3", paddingTop: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#4a6072", marginBottom: 10 }}>Download copies of your completed forms</div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="btn btn-ghost" style={{ fontSize: 13 }} onClick={() => generateApplicationPDF(subForPdf, nursery, roleConfig)}>📋 Download Application Form</button>
              <button className="btn btn-ghost" style={{ fontSize: 13 }} onClick={() => generateHealthPDF(subForPdf, nursery)}>🏥 Download Health Declaration</button>
            </div>
            <div style={{ fontSize: 11, color: "#8a9eb0", marginTop: 8 }}>A print dialog will open — choose "Save as PDF"</div>
          </div>
        </div>

        <div className="card fade-in" style={{ padding: "24px 28px" }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ background: nursery.color, color: "#fff", borderRadius: "50%", width: 28, height: 28, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>→</span>
            What happens next
          </div>
          {[
            ["📋", "Application review", "Our recruitment team will review your application, employment history, qualifications, and supporting statement. We aim to contact all applicants within 7–10 working days."],
            ["🔍", "Shortlisting", "Shortlisted candidates will be contacted to arrange an interview. If you have not heard from us within 14 working days, please assume your application has not been successful on this occasion."],
            ["🗣️", "Interview", "Interviews take place in person at the nursery. You will be asked values-based, safeguarding, and role-specific questions. Please bring original ID, right to work documents, and qualification certificates."],
            ["✅", "Pre-employment checks", "All offers are conditional on: Enhanced DBS check, right to work verification, two satisfactory references, qualification verification, and health assessment. You cannot begin work until all checks are complete and cleared."],
            ["📞", "Your reference number", `Please quote reference ${token.slice(-6).toUpperCase()} in any correspondence about your application. If you have questions, please contact the team at ${nursery.label}.`],
          ].map(([icon, title, body]) => (
            <div key={title} style={{ display: "flex", gap: 14, marginBottom: 14, paddingBottom: 14, borderBottom: "1px solid #f0f4f8" }}>
              <span style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>{icon}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3 }}>{title}</div>
                <div style={{ fontSize: 13, color: "#4a6072", lineHeight: 1.6 }}>{body}</div>
              </div>
            </div>
          ))}
          <div style={{ background: "#f8fafc", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#6b8292", marginTop: 4 }}>
            🔒 Your personal data will be retained for 6 months if your application is unsuccessful, in line with our privacy notice. You may request erasure at any time by contacting the nursery.
          </div>
        </div>

      </div>
    </div>
  );}

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8" }}>
      <style>{CSS}</style>
      <div className="portal-header" style={hdrStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", letterSpacing: 2, textTransform: "uppercase", marginBottom: 4 }}>
            {nursery.label} · {step === 1 ? "Application" : step === 2 ? "Health Declaration" : "Documents"}
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)" }}>
            {autoSaving && "💾 Saving…"}
            {!autoSaving && lastSaved && `✓ Saved ${lastSaved.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`}
          </div>
        </div>
        <div style={{ fontSize: 18, fontWeight: 700 }}>{candidateName || "Candidate"} — {roleLabel}</div>
        <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
          {["Application", "Health", "Documents"].map((l, i) => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div className={`step-dot ${step - 1 === i ? "step-active" : step - 1 > i ? "step-done" : "step-todo"}`}>{step - 1 > i ? "✓" : i + 1}</div>
              <span style={{ fontSize: 12, color: step - 1 >= i ? "#fff" : "rgba(255,255,255,0.4)", fontWeight: step - 1 === i ? 700 : 400 }}>{l}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: "22px auto", padding: "0 18px 48px" }}>

        {/* APPLICATION */}
        {step === 1 && (
          <div className="card fade-in" style={{ padding: "22px 26px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginBottom: 20, background: "#f0f4f8", borderRadius: 8, padding: 4 }}>
              {appTabs.map((t, i) => <button key={t.id} className={`inner-tab ${tabIdx === i ? "active" : ""}`} onClick={() => setTabIdx(i)}>{t.label}</button>)}
            </div>

            {tab === "personal" && (<div>
              <div className="section-hdr">📋 Role & Location</div>
              <G2><Inp label="Position" value={app.position} onChange={() => {}} readOnly /><Inp label="Preferred Location" value={app.preferredLocation} onChange={v => ua("preferredLocation", v)} placeholder={nursery.label} /></G2>
              <G2>
                <div style={{ marginBottom: 13 }}><label className="form-label">Employment Type</label>
                  <select className="form-select" value={app.employmentType} onChange={e => ua("employmentType", e.target.value)}>
                    <option value="">Select…</option><option>Full Time</option><option>Part Time</option><option>Bank / Casual</option>
                  </select>
                </div>
                <Inp label="Available Start Date" value={app.startDate} onChange={v => ua("startDate", v)} type="date" />
              </G2>
              <Inp label="How did you hear about this role?" value={app.howHeard} onChange={v => ua("howHeard", v)} placeholder="e.g. Indeed, word of mouth" />
              <div className="section-hdr">👤 Personal Details</div>
              <G2><Inp label="Surname *" value={app.surname} onChange={v => ua("surname", v)} required /><Inp label="First Name(s) *" value={app.firstName} onChange={v => ua("firstName", v)} required /></G2>
              <Inp label="Preferred Name" value={app.preferredName} onChange={v => ua("preferredName", v)} />
              <TA label="Home Address" value={app.address} onChange={v => ua("address", v)} rows={2} />
              <G2><Inp label="Post Code" value={app.postCode} onChange={v => ua("postCode", v)} /><Inp label="Contact Number" value={app.phone} onChange={v => ua("phone", v)} type="tel" /></G2>
              <Inp label="Contact Email *" value={app.email} onChange={v => ua("email", v)} type="email" required />
              <div style={{ marginBottom: 13 }}><label className="form-label">Right to work in the UK? *</label><YN val={app.rightToWork} onChange={v => ua("rightToWork", v)} /></div>
              <div style={{ marginBottom: 13 }}><label className="form-label">Require sponsorship?</label><YN val={app.requiresSponsorship} onChange={v => ua("requiresSponsorship", v)} />{app.requiresSponsorship && <TA value={app.sponsorshipDetails} onChange={v => ua("sponsorshipDetails", v)} placeholder="Details…" />}</div>
              <div style={{ marginBottom: 13 }}><label className="form-label">Lived or worked outside the UK?</label><YN val={app.livedAbroad} onChange={v => ua("livedAbroad", v)} />{app.livedAbroad && <TA value={app.abroadDetails} onChange={v => ua("abroadDetails", v)} placeholder="Country and dates…" />}</div>
              <G2>
                <div style={{ marginBottom: 13 }}><label className="form-label">Interview adjustments needed?</label><YN val={app.interviewAdjustments} onChange={v => ua("interviewAdjustments", v)} />{app.interviewAdjustments && <TA value={app.adjustmentDetails} onChange={v => ua("adjustmentDetails", v)} placeholder="Details…" />}</div>
                <div style={{ marginBottom: 13 }}><label className="form-label">Know anyone at {nursery.label}?</label><YN val={app.knowsStaff} onChange={v => ua("knowsStaff", v)} />{app.knowsStaff && <TA value={app.staffDetails} onChange={v => ua("staffDetails", v)} placeholder="Details…" />}</div>
              </G2>
              <G2>
                <div><label className="form-label">Can travel to location reliably?</label><YN val={app.canTravel} onChange={v => ua("canTravel", v)} /></div>
                <div><label className="form-label">Full UK driving licence? (optional)</label><YN val={app.hasLicence} onChange={v => ua("hasLicence", v)} /></div>
              </G2>
            </div>)}

            {tab === "qualifications" && (<div>
              <div className="section-hdr">🎓 Qualifications</div>
              {app.qualifications.map((q, i) => (
                <div key={i} className="sub-card">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: "#4a6072" }}>Qualification {i + 1}</span>
                    {i > 0 && <button className="btn btn-danger" onClick={() => setApp(p => ({ ...p, qualifications: p.qualifications.filter((_, j) => j !== i) }))}>Remove</button>}
                  </div>
                  <G2>
                    <div><label className="form-label">Qualification Title</label><input className="form-input" value={q.title} onChange={e => upQual(i, "title", e.target.value)} placeholder="e.g. Level 3 Diploma in Childcare" /></div>
                    <div><label className="form-label">Level</label><input className="form-input" value={q.level} onChange={e => upQual(i, "level", e.target.value)} placeholder="e.g. Level 3" /></div>
                    <div><label className="form-label">Awarding Body</label><input className="form-input" value={q.body} onChange={e => upQual(i, "body", e.target.value)} placeholder="e.g. CACHE, NCFE" /></div>
                    <div><label className="form-label">Date Achieved</label><input className="form-input" type="date" value={q.date} onChange={e => upQual(i, "date", e.target.value)} /></div>
                  </G2>
                </div>
              ))}
              <button className="btn btn-ghost" onClick={() => setApp(p => ({ ...p, qualifications: [...p.qualifications, { title: "", level: "", body: "", date: "" }] }))} style={{ width: "100%", padding: 10, borderStyle: "dashed", marginBottom: 20 }}>+ Add Qualification</button>
              <div className="section-hdr">🩺 Certifications</div>
              <G2>
                <div><label className="form-label">Paediatric First Aid certificate?</label><YN val={app.paediatricFirstAid} onChange={v => ua("paediatricFirstAid", v)} />{app.paediatricFirstAid && <div style={{ marginTop: 8 }}><label className="form-label">Expiry Date</label><input className="form-input" type="date" value={app.paediatricExpiry} onChange={e => ua("paediatricExpiry", e.target.value)} /></div>}</div>
                <div><label className="form-label">Safeguarding training?</label><YN val={app.safeguardingTraining} onChange={v => ua("safeguardingTraining", v)} />{app.safeguardingTraining && <TA value={app.safeguardingDetails} onChange={v => ua("safeguardingDetails", v)} placeholder="Title, date, level…" />}</div>
              </G2>
            </div>)}

            {tab === "employment" && (<div>
              <div className="section-hdr">💼 Employment History</div>
              <div className="warn-banner">Full chronological history since leaving school. All gaps over 3 months must be explained.</div>
              {!showQuals && (<G2 style={{ marginBottom: 14 }}>
                <div><label className="form-label">Paediatric First Aid?</label><YN val={app.paediatricFirstAid} onChange={v => ua("paediatricFirstAid", v)} />{app.paediatricFirstAid && <div style={{ marginTop: 8 }}><label className="form-label">Expiry</label><input className="form-input" type="date" value={app.paediatricExpiry} onChange={e => ua("paediatricExpiry", e.target.value)} /></div>}</div>
                <div><label className="form-label">Safeguarding training?</label><YN val={app.safeguardingTraining} onChange={v => ua("safeguardingTraining", v)} />{app.safeguardingTraining && <TA value={app.safeguardingDetails} onChange={v => ua("safeguardingDetails", v)} placeholder="Details…" />}</div>
              </G2>)}
              {app.employment.map((e, i) => (
                <div key={i} className="sub-card">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: "#4a6072" }}>Position {i + 1}</span>
                    {i > 0 && <button className="btn btn-danger" onClick={() => setApp(p => ({ ...p, employment: p.employment.filter((_, j) => j !== i) }))}>Remove</button>}
                  </div>
                  <G2><div><label className="form-label">Employer</label><input className="form-input" value={e.employer} onChange={ev => upEmp(i, "employer", ev.target.value)} /></div><div><label className="form-label">Job Title</label><input className="form-input" value={e.jobTitle} onChange={ev => upEmp(i, "jobTitle", ev.target.value)} /></div></G2>
                  <TA label="Brief Description of Duties" value={e.duties} onChange={v => upEmp(i, "duties", v)} rows={2} />
                  <G2><div><label className="form-label">From</label><input className="form-input" type="date" value={e.from} onChange={ev => upEmp(i, "from", ev.target.value)} /></div><div><label className="form-label">To</label><input className="form-input" type="date" value={e.to} onChange={ev => upEmp(i, "to", ev.target.value)} disabled={e.current} /></div></G2>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14, marginBottom: 10 }}><input type="checkbox" checked={e.current} onChange={ev => upEmp(i, "current", ev.target.checked)} style={{ accentColor: "#1a5f7a" }} /> Current role</label>
                  <Inp label="Reason for leaving / gap explanation" value={e.gapReason} onChange={v => upEmp(i, "gapReason", v)} placeholder="e.g. Career progression — explain any gaps over 3 months" />
                </div>
              ))}
              <button className="btn btn-ghost" onClick={() => setApp(p => ({ ...p, employment: [...p.employment, { employer: "", jobTitle: "", duties: "", from: "", to: "", current: false, gapReason: "" }] }))} style={{ width: "100%", padding: 10, borderStyle: "dashed" }}>+ Add Role / Period</button>
            </div>)}

            {tab === "references" && (<div>
              <div className="section-hdr">📞 References</div>
              <div className="warn-banner">Minimum 2 professional referees. Referee 1 must be current/most recent employer. Must be senior/supervisory — not family or friends.</div>
              {[["ref1", "Referee 1 — Current / Most Recent Employer", true], ["ref2", "Referee 2", true], ["ref3", "Referee 3 (optional)", false]].map(([k, label, req]) => (
                <div key={k} className="sub-card">
                  <div style={{ fontWeight: 700, fontSize: 13, color: "#4a6072", marginBottom: 10 }}>{label}</div>
                  <G2>
                    <Inp label={`Full Name${req ? " *" : ""}`} value={app[k].name} onChange={v => upRef(k, "name", v)} />
                    <Inp label="Job Title / Position" value={app[k].jobTitle} onChange={v => upRef(k, "jobTitle", v)} />
                    <Inp label="Organisation" value={app[k].org} onChange={v => upRef(k, "org", v)} />
                    <Inp label="Phone" value={app[k].phone} onChange={v => upRef(k, "phone", v)} type="tel" />
                  </G2>
                  <Inp label="Email Address" value={app[k].email} onChange={v => upRef(k, "email", v)} type="email" />
                  <G2>
                    <div style={{ marginBottom: 13 }}>
                      <label className="form-label">Relationship to you</label>
                      <select className="form-select" value={app[k].relationship || ""} onChange={e => upRef(k, "relationship", e.target.value)}>
                        <option value="">Select…</option>
                        <option>Line manager</option>
                        <option>Senior colleague</option>
                        <option>Head teacher / Principal</option>
                        <option>Nursery manager</option>
                        <option>Director / Owner</option>
                        <option>Tutor / Training provider</option>
                        <option>Other professional contact</option>
                      </select>
                    </div>
                    <Inp label="How long have they known you?" value={app[k].yearsKnown || ""} onChange={v => upRef(k, "yearsKnown", v)} placeholder="e.g. 3 years" />
                  </G2>
                  <G2>
                    <Inp label="Reference covers from" value={app[k].periodFrom || ""} onChange={v => upRef(k, "periodFrom", v)} type="date" />
                    <Inp label="Reference covers to" value={app[k].periodTo || ""} onChange={v => upRef(k, "periodTo", v)} type="date" />
                  </G2>
                  <div><label className="form-label">Can we contact this referee prior to offer?</label><YN val={app[k].contactPrior} onChange={v => upRef(k, "contactPrior", v)} /></div>
                </div>
              ))}
            </div>)}

            {tab === "dbs" && (<div>
              <div className="section-hdr">🔐 DBS & Criminal Convictions</div>
              <div className="warn-banner">This role is exempt from the Rehabilitation of Offenders Act 1974 and subject to safer recruitment checks under EYFS and DBS requirements.</div>
              {[{ f: "hasCriminalRecord", d: "criminalDetails", q: "Any convictions, cautions, or warnings relevant to an Enhanced DBS check?" }, { f: "subjectToAllegations", d: "allegationDetails", q: "Ever subject to allegations, disciplinary action, or investigations relating to children or vulnerable individuals?" }].map(({ f, d, q }) => (
                <div key={f} className="sub-card"><label className="form-label">{q}</label><YN val={app[f]} onChange={v => ua(f, v)} />{app[f] && <TA label="Please provide details confidentially:" value={app[d]} onChange={v => ua(d, v)} />}</div>
              ))}
              <div className="sub-card"><label className="form-label">Currently hold an Enhanced DBS for working with children?</label><YN val={app.holdsEnhancedDBS} onChange={v => ua("holdsEnhancedDBS", v)} />{app.holdsEnhancedDBS && <G2 style={{ marginTop: 10 }}><div><label className="form-label">Certificate Number</label><input className="form-input" value={app.dbsCertNo} onChange={e => ua("dbsCertNo", e.target.value)} /></div><div><label className="form-label">Date of Issue</label><input className="form-input" type="date" value={app.dbsIssueDate} onChange={e => ua("dbsIssueDate", e.target.value)} /></div></G2>}</div>
              <div className="sub-card"><label className="form-label">Registered with DBS Update Service?</label><YN val={app.dbsUpdateService} onChange={v => ua("dbsUpdateService", v)} />{app.dbsUpdateService && <div style={{ marginTop: 10 }}><label className="form-label">Consent to status check?</label><YN val={app.dbsUpdateConsent} onChange={v => ua("dbsUpdateConsent", v)} /></div>}</div>
              <div className="section-hdr">🛡️ Safeguarding</div>
              <div className="sub-card" style={{ background: "#f0fdf4", borderColor: "#6ee7b7" }}>
                <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", fontSize: 14, color: "#065f46", lineHeight: 1.6 }}>
                  <input type="checkbox" checked={app.safeguardingConfirmed} onChange={e => ua("safeguardingConfirmed", e.target.checked)} style={{ accentColor: "#2a9d8f", marginTop: 3, width: 16, height: 16 }} />
                  I understand that safeguarding and promoting the welfare of children is everyone's responsibility and that this role involves a position of trust with children.
                </label>
              </div>
            </div>)}

            {tab === "statement" && (<div>
              <div className="section-hdr">📝 Supporting Statement</div>
              <div className="info-banner" style={{ marginBottom: 14 }}>
                Please address each of the following points in your statement. There is no minimum length, but we recommend around 300–500 words.
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
                {[
                  "Why do you want to work in early years childcare?",
                  "What experience do you have of working with children?",
                  "What skills and qualities would you bring to this role?",
                  "How do you approach safeguarding and child welfare?",
                  "Give an example of how you have supported a child's learning or development.",
                  "Why do you want to work for us specifically?"
                ].map((q, i) => (
                  <div key={i} style={{ background: "#f8fafc", border: "1px solid #e8eef3", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#4a6072", display: "flex", gap: 8 }}>
                    <span style={{ color: "#1a5f7a", fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>{q}
                  </div>
                ))}
              </div>
              <TA label="Your supporting statement" value={app.supportingStatement} onChange={v => ua("supportingStatement", v)} rows={10} placeholder="Write your supporting statement here, addressing the prompts above…" />
              <div style={{ fontSize: 11, color: "#8a9eb0", marginBottom: 16, textAlign: "right" }}>
                {app.supportingStatement.trim().split(/\s+/).filter(Boolean).length} words
              </div>

              {/* Childcare Disqualification Declaration */}
              <div className="section-hdr" style={{ marginTop: 8 }}>🔐 Childcare Disqualification Declaration</div>
              <div className="warn-banner">
                This declaration is required under the <strong>Childcare (Disqualification) Regulations 2018</strong> and the <strong>Childcare Act 2006</strong>. You must answer all questions honestly. A positive answer does not automatically disqualify you from employment. Failure to disclose may result in dismissal.
              </div>
              <div className="sub-card">
                <label className="form-label">Have you ever been disqualified from working in childcare or been refused registration by Ofsted (or a childminder agency)?</label>
                <YN val={app.disqFromChildcare} onChange={v => ua("disqFromChildcare", v)} />
                {app.disqFromChildcare && <TA label="Please provide full details including dates and outcomes:" value={app.disqDetails} onChange={v => ua("disqDetails", v)} />}
              </div>
              <div className="sub-card">
                <label className="form-label">Do you live in the same household as someone who has been disqualified from working in childcare or refused registration? (Disqualification by association)</label>
                <YN val={app.disqByAssociation} onChange={v => ua("disqByAssociation", v)} />
                {app.disqByAssociation && <TA label="Please provide full details:" value={app.disqAssocDetails} onChange={v => ua("disqAssocDetails", v)} />}
              </div>
              <div className="sub-card">
                <label className="form-label">Have you received a caution or conviction for any offence listed under the Childcare (Disqualification) Regulations 2018 Schedule 1 (offences against children) that was not disclosed in your DBS section?</label>
                <YN val={app.disqCaution} onChange={v => ua("disqCaution", v)} />
                {app.disqCaution && <TA label="Please provide full details:" value={app.disqCautionDetails} onChange={v => ua("disqCautionDetails", v)} />}
              </div>
              <div className="sub-card" style={{ background: "#f0fdf4", borderColor: "#6ee7b7" }}>
                <p style={{ fontSize: 13, color: "#065f46", lineHeight: 1.7, marginBottom: 12 }}>
                  I declare that the answers I have given above are true and complete. I understand that withholding information or providing false answers in this declaration may result in my application being rejected or, if appointed, dismissal and referral to relevant authorities.
                </p>
                <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, color: "#065f46", fontWeight: 600 }}>
                    <input type="checkbox" checked={app.disqDeclarationSigned} onChange={e => ua("disqDeclarationSigned", e.target.checked)} style={{ accentColor: "#2a9d8f", width: 15, height: 15 }} />
                    I confirm this disqualification declaration
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <label className="form-label" style={{ margin: 0, whiteSpace: "nowrap" }}>Date:</label>
                    <input className="form-input" type="date" value={app.disqDeclarationDate} onChange={e => ua("disqDeclarationDate", e.target.value)} style={{ maxWidth: 160 }} />
                  </div>
                </div>
              </div>

              <div className="section-hdr" style={{ marginTop: 8 }}>✍️ Declaration</div>
              <div className="sub-card" style={{ background: "#f8fafc" }}>
                <p style={{ fontSize: 13, color: "#4a6072", lineHeight: 1.7, marginBottom: 14 }}>I confirm the information I have provided in this application is true and complete. I understand that providing false or incomplete information may result in my application being withdrawn or, if appointed, disciplinary action up to and including dismissal.</p>
                <Inp label="Full Name *" value={app.declarationName} onChange={v => ua("declarationName", v)} required />
                <Inp label="Date *" value={app.declarationDate} onChange={v => ua("declarationDate", v)} type="date" required />
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 14, color: "#065f46", fontWeight: 600 }}><input type="checkbox" checked={app.declarationSigned} onChange={e => ua("declarationSigned", e.target.checked)} style={{ accentColor: "#1a5f7a", width: 16, height: 16 }} />I confirm the above declaration</label>
              </div>
            </div>)}

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18, paddingTop: 14, borderTop: "1px solid #e8eef3" }}>
              <button className="btn btn-ghost" disabled={tabIdx === 0} onClick={() => setTabIdx(i => i - 1)}>← Previous</button>
              {tabIdx < appTabs.length - 1
                ? <button className="btn btn-primary" onClick={() => setTabIdx(i => i + 1)} style={{ background: getNursery(selectedCand?._nurseryId || access?.nurseryId)?.color || '#1a5f7a' }}>Next →</button>
                : <button className="btn btn-teal" onClick={() => setStep(2)}>Continue to Health →</button>}
            </div>
          </div>
        )}

        {/* HEALTH */}
        {step === 2 && (
          <div className="card fade-in" style={{ padding: "22px 26px" }}>
            <div className="info-banner">🔒 Sensitive personal data — handled in line with UK GDPR and company data protection policies.</div>
            <div className="section-hdr">👤 Section 1 — Personal Details</div>
            <G2><Inp label="Full Name *" value={health.fullName} onChange={v => uh("fullName", v)} required /><Inp label="Any Previous Names" value={health.previousNames} onChange={v => uh("previousNames", v)} /><Inp label="Date of Birth *" value={health.dob} onChange={v => uh("dob", v)} type="date" required /><Inp label="Nursery Location" value={health.location} onChange={v => uh("location", v)} /></G2>
            <TA label="Home Address" value={health.address} onChange={v => uh("address", v)} rows={2} />
            <Inp label="Position Applied For" value={health.positionApplied} onChange={() => {}} readOnly />
            <div className="section-hdr">🏃 Section 2 — Ability to Undertake Role Duties</div>
            <div className="warn-banner">Early years roles include lifting, bending, floor play, supervising children, responding quickly in emergencies, and working in a busy environment.</div>
            <div className="sub-card"><label className="form-label">Able to carry out duties of this role, with or without reasonable adjustments?</label><YN val={health.canCarryOutRole} onChange={v => uh("canCarryOutRole", v)} />{health.canCarryOutRole === false && <TA label="Please provide details:" value={health.roleDetails} onChange={v => uh("roleDetails", v)} />}</div>
            <div className="sub-card"><label className="form-label">Require workplace adjustments or support?</label><YN val={health.needsAdjustments} onChange={v => uh("needsAdjustments", v)} />{health.needsAdjustments && <TA label="Details:" value={health.adjustmentDetails} onChange={v => uh("adjustmentDetails", v)} />}</div>
            <div className="section-hdr">🏥 Section 3 — Health Information</div>
            {[["hasHealthCondition","conditionDetails","Health condition that may affect your ability to carry out this role?"],["needsEmergencySupport","emergencyDetails","Condition requiring emergency support at work (e.g. asthma, diabetes, epilepsy)?"],["receivingTreatment","treatmentDetails","Currently receiving treatment that may affect attendance or duties?"]].map(([f,df,q])=>(
              <div key={f} className="sub-card"><label className="form-label">{q}</label><YN val={health[f]} onChange={v=>uh(f,v)}/>{health[f]&&<TA label="Details:" value={health[df]} onChange={v=>uh(df,v)}/>}</div>
            ))}
            <div className="section-hdr">🦠 Section 4 — Infection Control</div>
            <div className="sub-card"><label className="form-label">Any health matter to be risk assessed in relation to working with babies or children?</label><YN val={health.infectionRisk} onChange={v=>uh("infectionRisk",v)}/>{health.infectionRisk&&<TA label="Details:" value={health.infectionDetails} onChange={v=>uh("infectionDetails",v)}/>}</div>
            <div className="section-hdr">💚 Section 5 — Wellbeing</div>
            <div className="sub-card"><p style={{fontSize:13,color:"#4a6072",marginBottom:10}}>Is there anything you'd like us to know to help support your wellbeing or success at work?</p><textarea className="form-textarea" rows={3} value={health.wellbeingNotes} onChange={e=>uh("wellbeingNotes",e.target.value)} placeholder="Optional…"/></div>
            <div className="section-hdr">🏥 Section 6 — Occupational Health</div>
            <div className="sub-card"><p style={{fontSize:13,color:"#4a6072",marginBottom:10}}>If further advice is needed we may request an Occupational Health referral.</p><label className="form-label">Consent to OH referral if required?</label><YN val={health.ohConsent} onChange={v=>uh("ohConsent",v)}/></div>
            <div className="section-hdr">✍️ Section 7 — Declaration</div>
            <div className="sub-card" style={{background:"#f0fdf4",borderColor:"#6ee7b7"}}>
              <p style={{fontSize:13,color:"#065f46",lineHeight:1.7,marginBottom:14}}>I confirm the information I have provided is accurate to the best of my knowledge.</p>
              <Inp label="Print Name *" value={health.printName} onChange={v=>uh("printName",v)} required/>
              <Inp label="Date *" value={health.signedDate} onChange={v=>uh("signedDate",v)} type="date" required/>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:18,paddingTop:14,borderTop:"1px solid #e8eef3"}}>
              <button className="btn btn-ghost" onClick={()=>setStep(1)}>← Back</button>
              <button className="btn btn-teal" onClick={()=>setStep(3)}>Continue to Documents →</button>
            </div>
          </div>
        )}

        {/* DOCUMENTS */}
        {step === 3 && (
          <div className="card fade-in" style={{ padding: "22px 26px" }}>
            <div className="section-hdr">📁 Document Upload</div>
            <div className="info-banner">Upload your documents below. Tick "I will provide this to follow" for anything you don't have to hand — you can still submit.</div>
            <div style={{ background: "#f0f4f8", borderRadius: 10, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 600, marginBottom: 5 }}>
                  <span>Documents provided or flagged</span><span style={{ color: "#1a5f7a" }}>{docsProvided} / {requiredDocs.length}</span>
                </div>
                <div style={{ background: "#d1d9e0", borderRadius: 99, height: 6 }}>
                  <div style={{ background: nursery.color, borderRadius: 99, height: 6, width: `${(docsProvided / requiredDocs.length) * 100}%`, transition: "width 0.3s" }} />
                </div>
              </div>
            </div>
            {requiredDocs.map(doc => <DocUpload key={doc.id} doc={doc} docState={docStates[doc.id]} onChange={val => updDoc(doc.id, val)} />)}
            {error && <div style={{ color: "#e05252", fontWeight: 600, fontSize: 13, marginTop: 10 }}>⚠️ {error}</div>}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, paddingTop: 14, borderTop: "1px solid #e8eef3" }}>
              <button className="btn btn-ghost" onClick={() => setStep(2)}>← Back</button>
              <button className="btn btn-teal" onClick={handleSubmit} disabled={saving}>{saving ? "Submitting…" : "Submit Application ✓"}</button>
            </div>
            {!requiredMet && <p style={{ fontSize: 12, color: "#8a9eb0", textAlign: "right", marginTop: 8 }}>You can submit now — outstanding documents can follow separately.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TRACKER ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("login"); // login | tracker | portal
  const [access, setAccess] = useState(null);    // { level:"master"|"nursery"|"site", nurseryId?, siteId? }
  const [portalData, setPortalData] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState("pipeline");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", roleId: "nursery_practitioner", siteId: "" });
  const [selectedCand, setSelectedCand] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [masterFilter, setMasterFilter] = useState("all");
  const [reviewCand, setReviewCand] = useState(null);
  const [reviewData, setReviewData] = useState(null);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewTasks, setReviewTasks] = useState({}); // keyed by candidateId

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#portal-")) {
      const parts = hash.replace("#portal-", "").split("_");
      setPortalData({ token: parts[0], roleId: parts[1] || "nursery_practitioner", nurseryId: parts[2] || "millies_house", name: decodeURIComponent(parts.slice(3).join("_") || "") });
      setScreen("portal");
    }
  }, []);

  useEffect(() => {
    if (!loaded || !access) return;
    if (access.level === "master") {
      const byNursery = {};
      candidates.forEach(c => { const nid = c._nurseryId; if (nid) { if (!byNursery[nid]) byNursery[nid] = []; byNursery[nid].push(c); } });
      Object.entries(byNursery).forEach(([nid, cs]) => saveCandidates(nid, cs));
    } else {
      saveCandidates(access.nurseryId, candidates);
    }
  }, [candidates, loaded, access]);

  useEffect(() => {
    if (screen !== "tracker") return;
    const interval = setInterval(async () => {
      let updated = false;
      const next = await Promise.all(candidates.map(async c => {
        if (!c.token || c.submissionReceived) return c;
        const sub = await loadSubmission(c.token);
        if (sub) { updated = true; return { ...c, submission: sub, submissionReceived: true, stage: "application" }; }
        return c;
      }));
      if (updated) setCandidates(next);
    }, 5000);
    return () => clearInterval(interval);
  }, [candidates, screen]);

  const makePortalUrl = (token, roleId, nurseryId, name) =>
    `${window.location.href.split("#")[0]}#portal-${token}_${roleId}_${nurseryId}_${encodeURIComponent(name)}`;

  const handleAdd = () => {
    if (!form.name.trim()) return;
    const token = makeToken();
    const rc = getRoleConfig(form.roleId);
    const nurseryId = access.nurseryId;
    const siteId = form.siteId || (access.level === "site" ? access.siteId : "");
    const siteName = getSite(siteId)?.label || "";
    const c = { id: Date.now(), name: form.name, roleId: form.roleId, roleLabel: rc.label, stage: "invited", token, siteId, siteName, _nurseryId: nurseryId, portalUrl: makePortalUrl(token, form.roleId, nurseryId, form.name), createdAt: new Date().toISOString(), submission: null, submissionReceived: false, risk: null };
    setCandidates(cs => [...cs, c]);
    setForm({ name: "", roleId: "nursery_practitioner", siteId: access.level === "site" ? access.siteId : "" });
    setShowForm(false);
  };

  const copyLink = async (c) => { await navigator.clipboard.writeText(c.portalUrl); setCopiedId(c.id); setTimeout(() => setCopiedId(null), 2000); };
  const openPortal = (c) => {
    const nurseryId = c._nurseryId || access?.nurseryId;
    setPortalData({ token: c.token, roleId: c.roleId, nurseryId, name: c.name });
    setScreen("portal");
    window.location.hash = `portal-${c.token}_${c.roleId}_${nurseryId}_${encodeURIComponent(c.name)}`;
  };

  const handleLogin = (acc) => {
    setAccess(acc);
    if (acc.level === "master") {
      Promise.all(NURSERIES.map(n => loadCandidates(n.id).then(cs => cs.map(c => ({ ...c, _nurseryId: n.id }))))).then(all => { setCandidates(all.flat()); setLoaded(true); });
    } else if (acc.level === "nursery") {
      loadCandidates(acc.nurseryId).then(cs => { setCandidates(cs.map(c => ({ ...c, _nurseryId: acc.nurseryId }))); setLoaded(true); });
    } else {
      loadCandidates(acc.nurseryId).then(cs => { setCandidates(cs.filter(c => c.siteId === acc.siteId).map(c => ({ ...c, _nurseryId: acc.nurseryId }))); setLoaded(true); });
    }
    setScreen("tracker");
  };

  const openReview = async (c) => {
    setReviewCand(c);
    setActiveTab("review");
    const nurseryId = c._nurseryId || access?.nurseryId;
    const existing = await loadReview(c.id, nurseryId);
    const app = c.submission?.app;
    // Auto-populate DBS task from candidate's answers
    const dbsOnUpdate = app?.dbsUpdateService === true && app?.dbsUpdateConsent === true;
    const needsDBS = !app?.holdsEnhancedDBS && !dbsOnUpdate;
    setReviewData(existing || {
      // Identity checks
      idPhotoVerified: false, idPhotoNotes: "",
      idAddressVerified: false, idAddressNotes: "",
      rightToWorkVerified: false, rightToWorkNotes: "",
      // DBS
      dbsPath: dbsOnUpdate ? "update_service" : needsDBS ? "new_application" : "existing",
      dbsUpdateChecked: false, dbsUpdateResult: "", dbsUpdateDate: "",
      dbsAppSubmitted: false, dbsAppRef: "", dbsAppDate: "", dbsCertReceived: false, dbsCertNo: "", dbsCertDate: "",
      dbsExistingVerified: false, dbsExistingNotes: "",
      // References
      ref1Requested: false, ref1Received: false, ref1Satisfactory: null, ref1Notes: "",
      ref2Requested: false, ref2Received: false, ref2Satisfactory: null, ref2Notes: "",
      ref3Requested: false, ref3Received: false, ref3Satisfactory: null, ref3Notes: "",
      // Qualifications
      qualsVerified: false, qualsNotes: "",
      pfaVerified: false, pfaExpiry: app?.paediatricExpiry || "",
      // Employment history
      empHistoryReviewed: false, empGapsAddressed: false, empNotes: "",
      // Disqualification
      disqDeclarationReviewed: false, disqNoIssues: false, disqNotes: "",
      // Health
      healthFormReviewed: false, ohReferralRequired: false, ohReferralOutcome: "",
      adjustmentsIdentified: false, adjustmentsDetails: "",
      // Overall review notes
      reviewNotes: "",
      reviewedBy: "", reviewedDate: "",
      lastSaved: null,
    });
  };

  const reset = () => { setScreen("login"); setCandidates([]); setLoaded(false); setSelectedCand(null); setAiAnalysis(""); setAccess(null); setMasterFilter("all"); window.location.hash = ""; };

    const getDocStatus = (c) => {
    if (!c.submissionReceived || !c.submission?.docMeta) return null;
    const docs = getRequiredDocs(c.roleId);
    const meta = c.submission.docMeta;
    return {
      uploaded: docs.filter(d => (meta[d.id]?.files?.length || 0) > 0).length,
      toFollow: docs.filter(d => meta[d.id]?.toFollow).length,
      missing:  docs.filter(d => d.required && !meta[d.id]?.files?.length && !meta[d.id]?.toFollow).length,
    };
  };

  const analyseCandidate = async (c) => {
    setAiLoading(true); setAiAnalysis(""); setSelectedCand(c); setActiveTab("analysis");
    const sub = c.submission; const app = sub?.app; const health = sub?.health; const docMeta = sub?.docMeta;
    const rc = getRoleConfig(c.roleId);
    const docs = getRequiredDocs(c.roleId);
    const candNursery = getNursery(c._nurseryId || access?.nurseryId);
    const candSite = getSite(c.siteId);
    const docSummary = docs.map(d => { const m = docMeta?.[d.id]; return m?.files?.length > 0 ? `${d.label}: ✅ ${m.files.length} file(s)` : m?.toFollow ? `${d.label}: ⏳ To follow` : `${d.label}: ❌ Not provided${d.required ? " (REQUIRED)" : ""}`; }).join("\n");
    const prompt = `You are a safer recruitment specialist for ${candNursery?.label}${candSite ? ` — ${candSite.label}` : ''} (part of ${GROUP_NAME}), an early years nursery in England, working under EYFS, KCSIE, and the Childcare (Disqualification) Regulations 2018.

CANDIDATE: ${c.name}
NURSERY: ${candNursery?.label}${candSite ? ` — ${candSite.label}` : ''}
ROLE: ${c.roleLabel}
QUALIFICATIONS REQUIRED: ${rc.showQualifications ? "Yes" : "No (Apprentice/Unqualified role)"}
FORM SUBMITTED: ${c.submissionReceived ? "Yes" : "No"}

═══ DOCUMENT STATUS ═══
${docSummary || "No documents submitted."}

${app ? `═══ APPLICATION ═══
Right to Work: ${app.rightToWork === true ? "Yes" : "No/Not answered"}
Criminal record: ${app.hasCriminalRecord === true ? `YES — ${app.criminalDetails}` : "None declared"}
Allegations: ${app.subjectToAllegations === true ? `YES — ${app.allegationDetails}` : "None"}
DBS: ${app.holdsEnhancedDBS ? `Yes — ${app.dbsCertNo} (${app.dbsIssueDate})` : "No"}
Lived abroad: ${app.livedAbroad ? `Yes — ${app.abroadDetails}` : "No"}
Safeguarding confirmed: ${app.safeguardingConfirmed ? "Yes" : "No"}
${rc.showQualifications ? `Qualifications: ${(app.qualifications||[]).filter(q=>q.title).map(q=>`${q.title} L${q.level} (${q.body})`).join("; ")||"None"}
Paediatric FA: ${app.paediatricFirstAid ? `Yes, exp. ${app.paediatricExpiry}` : "No"}` : "Qualifications: N/A for this role"}
Employment (${(app.employment||[]).length} entries): ${(app.employment||[]).map((e,i)=>`${i+1}. ${e.jobTitle} at ${e.employer} (${e.from}–${e.current?"Present":e.to})${e.gapReason?` — ${e.gapReason}`:""}`).join("; ")||"None"}
Ref 1: ${app.ref1?.name||"Not provided"} | Ref 2: ${app.ref2?.name||"Not provided"}
Declaration: ${app.declarationSigned?`Signed by ${app.declarationName} on ${app.declarationDate}`:"Not signed"}` : "No application submitted."}

${health ? `═══ HEALTH ═══
Can carry out role: ${health.canCarryOutRole===true?"Yes":`No/concerns — ${health.roleDetails}`}
Adjustments: ${health.needsAdjustments?`Yes — ${health.adjustmentDetails}`:"No"}
Health condition: ${health.hasHealthCondition?`Yes — ${health.conditionDetails}`:"No"}
Emergency support: ${health.needsEmergencySupport?`Yes — ${health.emergencyDetails}`:"No"}
Infection risk: ${health.infectionRisk?`Yes — ${health.infectionDetails}`:"No"}
OH consent: ${health.ohConsent===true?"Yes":"No"}` : "No health declaration submitted."}

Provide a structured safer recruitment analysis:
1. OVERALL RISK LEVEL (LOW/MEDIUM/HIGH) with rationale
2. SAFEGUARDING CONCERNS — specific red flags
3. DOCUMENT COMPLIANCE — missing or outstanding required documents
4. STATUTORY GAPS — outstanding requirements before working with children
5. EMPLOYMENT HISTORY — gaps, patterns (CV gaps over 3 months must be explained)
6. HEALTH CONSIDERATIONS — adjustments or risk assessments needed
7. QUALIFICATIONS — ${rc.showQualifications ? "assess whether qualifications are appropriate for this role" : "N/A — note any relevant training"}
8. RECOMMENDED NEXT STEPS — numbered, practical
9. INTERVIEW / REFERENCE QUESTIONS — 3-5 targeted questions

End with: RISK LEVEL: [LOW/MEDIUM/HIGH]`;
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: prompt }] }) });
      const data = await r.json();
      const text = data.content?.map(b => b.text || "").join("\n") || "No response.";
      setAiAnalysis(text);
      const match = text.match(/RISK LEVEL:\s*(LOW|MEDIUM|HIGH)/i);
      if (match) { const risk = match[1].toLowerCase(); setCandidates(cs => cs.map(c2 => c2.id === c.id ? { ...c2, risk } : c2)); setSelectedCand(p => ({ ...p, risk })); }
    } catch { setAiAnalysis("Error contacting AI. Please try again."); }
    setAiLoading(false);
  };

    if (screen === "portal" && portalData) return <CandidatePortal {...portalData} />;
  if (screen === "login") return <PinLogin onSuccess={handleLogin} />;

  // ── RESOLVE DISPLAY CONTEXT ──
  const isMaster   = access?.level === "master";
  const isNursery  = access?.level === "nursery";
  const isSite     = access?.level === "site";
  const nursery    = isMaster ? null : getNursery(access?.nurseryId);
  const currentSite = isSite ? getSite(access?.siteId) : null;
  const accentColor = nursery?.color || "#1a5f7a";

  // Filter candidates based on access level (master sees all, already handled on load)
  const visibleCandidates = candidates;

  const filteredCandidates = isMaster && masterFilter !== "all"
    ? visibleCandidates.filter(c => c._nurseryId === masterFilter)
    : visibleCandidates;
  const stageGroups = STAGES.map(s => ({ ...s, candidates: filteredCandidates.filter(c => c.stage === s.id) }));
  const pending = filteredCandidates.filter(c => c.token && !c.submissionReceived).length;
  const docsOut = filteredCandidates.filter(c => { const ds = getDocStatus(c); return ds && (ds.toFollow > 0 || ds.missing > 0); }).length;

  // Header label
  const headerLabel = isMaster
    ? "Group Overview — All Nurseries"
    : isSite
      ? `${nursery?.label} — ${currentSite?.label}`
      : `${nursery?.label} — All Sites`;

  const reset = () => { setScreen("login"); setCandidates([]); setLoaded(false); setSelectedCand(null); setAiAnalysis(""); setAccess(null); };

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", fontFamily: "'DM Sans',sans-serif", color: "#1a2e3b" }}>
      <style>{CSS}</style>

      {/* Header */}
      <div style={{ background: "#1a2e3b", padding: "16px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <div>
          <div style={{ fontSize: 11, color: "#7ec8e3", fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 2 }}>{GROUP_NAME}</div>
          <div style={{ color: "#fff", fontSize: 19, fontWeight: 700, display: "flex", alignItems: "center", gap: 10 }}>
            {nursery && <span style={{ display: "inline-block", width: 12, height: 12, borderRadius: "50%", background: accentColor }} />}
            {isMaster && <span style={{ fontSize: 16, marginRight: 4 }}>👑</span>}
            {headerLabel}
          </div>
          {isMaster && <div style={{ color: "#7ec8e3", fontSize: 12, marginTop: 3 }}>Master access — {visibleCandidates.length} candidates across {NURSERIES.length} nurseries</div>}
          {isSite && <div style={{ color: "#7ec8e3", fontSize: 12, marginTop: 3 }}>Site access — {currentSite?.label}</div>}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {pending > 0 && <span className="chip" style={{ background: "#fef3c7", color: "#92400e", border: "1px solid #fcd34d", padding: "4px 12px" }}>⏳ {pending} awaiting forms</span>}
          {docsOut > 0 && <span className="chip" style={{ background: "#fee2e2", color: "#991b1b", border: "1px solid #fca5a5", padding: "4px 12px" }}>📁 {docsOut} docs outstanding</span>}
          <button className="btn btn-ghost" style={{ color: "#b0c4d0", borderColor: "#3a4e5e" }} onClick={reset}>Sign out</button>
          {!isMaster && <button className="btn btn-teal" onClick={() => { setForm({ name: "", roleId: "nursery_practitioner", siteId: isSite ? access.siteId : "" }); setShowForm(true); }}>+ Add Candidate</button>}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e8eef3", padding: "0 28px", display: "flex", gap: 4 }}>
        {[{ id: "pipeline", label: "📋 Pipeline" }, { id: "analysis", label: "🤖 AI Analysis" }, { id: "review", label: "📝 Review" }, { id: "submissions", label: "📥 Submissions" }].map(t => (
          <button key={t.id} className={`tab-btn ${activeTab === t.id ? "active" : ""}`} style={{ margin: "8px 0" }} onClick={() => setActiveTab(t.id)}>{t.label}</button>
        ))}
      </div>

      <div style={{ padding: "22px 28px" }}>

        {activeTab === "pipeline" && (
          <div>
            {/* Master filter bar */}
            {isMaster && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
                <button className={`btn ${masterFilter === "all" ? "btn-primary" : "btn-ghost"}`} style={{ fontSize: 12, padding: "5px 12px" }} onClick={() => setMasterFilter("all")}>All nurseries</button>
                {NURSERIES.map(n => <button key={n.id} className={`btn ${masterFilter === n.id ? "btn-primary" : "btn-ghost"}`} style={{ fontSize: 12, padding: "5px 12px", ...(masterFilter === n.id ? { background: n.color } : {}) }} onClick={() => setMasterFilter(n.id)}><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: n.color, marginRight: 5 }} />{n.label}</button>)}
              </div>
            )}
            {(masterFilter === "all" ? visibleCandidates : visibleCandidates.filter(c => c._nurseryId === masterFilter)).length === 0 && <div style={{ textAlign: "center", padding: "60px 0", color: "#8a9eb0" }}><div style={{ fontSize: 48, marginBottom: 12 }}>👶</div><div style={{ fontWeight: 700, fontSize: 16 }}>No candidates yet</div><div style={{ fontSize: 14, marginTop: 4 }}>{isMaster ? "Add candidates from a nursery login" : "Add a candidate to generate their personalised form link"}</div></div>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
              {stageGroups.map(stage => (
                <div key={stage.id}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                    <span>{stage.icon}</span>
                    <span style={{ fontWeight: 700, fontSize: 11, color: "#4a6072", textTransform: "uppercase", letterSpacing: 0.5 }}>{stage.label}</span>
                    <span style={{ marginLeft: "auto", background: "#e8eef3", borderRadius: 99, padding: "1px 7px", fontSize: 11, fontWeight: 700, color: "#6b8292" }}>{stage.candidates.length}</span>
                  </div>
                  {stage.candidates.map(c => {
                    const rc2 = c.risk ? RISK_COLORS[c.risk] : null;
                    const ds = getDocStatus(c);
                    return (
                      <div key={c.id} className="c-card" onClick={() => { setSelectedCand(c); setActiveTab("analysis"); }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                          <div style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</div>
                          {rc2 && <span className="chip" style={{ background: rc2.bg, color: rc2.text, border: `1px solid ${rc2.border}` }}>{rc2.label}</span>}
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
                          <span className="chip" style={{ background: "#e8eef3", color: "#4a6072", border: "1px solid #d1d9e0" }}>{c.roleLabel}</span>
                          {isMaster && (() => { const n = getNursery(c._nurseryId); return n ? <span className="chip" style={{ background: n.color + "22", color: n.color, border: `1px solid ${n.color}55` }}>{n.label}</span> : null; })()}
                          {c.siteName && <span className="chip" style={{ background: "#f0f4f8", color: "#6b8292", border: "1px solid #d1d9e0" }}>{c.siteName}</span>}
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 8 }}>
                          {c.submissionReceived ? <span className="chip" style={{ background: "#d1fae5", color: "#065f46", border: "1px solid #6ee7b7" }}>✅ Forms in</span> : <span className="chip" style={{ background: "#fef3c7", color: "#92400e", border: "1px solid #fcd34d" }}>⏳ Awaiting</span>}
                          {c.submissionReceived && reviewTasks[c.id] && <span className="chip" style={{ background: "#dbeafe", color: "#1d4ed8", border: "1px solid #93c5fd" }}>📝 In review</span>}
                          {ds?.toFollow > 0 && <span className="chip" style={{ background: "#fef3c7", color: "#92400e", border: "1px solid #fcd34d" }}>📁 {ds.toFollow} to follow</span>}
                          {ds?.missing > 0 && <span className="chip" style={{ background: "#fee2e2", color: "#991b1b", border: "1px solid #fca5a5" }}>⚠️ {ds.missing} missing</span>}
                          {ds && ds.toFollow === 0 && ds.missing === 0 && <span className="chip" style={{ background: "#d1fae5", color: "#065f46", border: "1px solid #6ee7b7" }}>📁 Docs complete</span>}
                        </div>
                        <div style={{ display: "flex", gap: 5 }}>
                          <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 8px" }} onClick={e => { e.stopPropagation(); copyLink(c); }}>{copiedId === c.id ? "✓ Copied" : "🔗 Link"}</button>
                          <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 8px" }} onClick={e => { e.stopPropagation(); openPortal(c); }}>Preview</button>
                          {c.submissionReceived && <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 8px", borderColor: "#1a5f7a", color: "#1a5f7a" }} onClick={e => { e.stopPropagation(); openReview(c); }}>📝 Review</button>}
                          <button className="btn btn-primary" style={{ fontSize: 11, padding: "4px 8px", marginLeft: "auto", background: getNursery(c._nurseryId || access?.nurseryId)?.color || '#1a5f7a' }} onClick={e => { e.stopPropagation(); analyseCandidate(c); }}>Analyse →</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "analysis" && (
          <div style={{ maxWidth: 800 }}>
            {!selectedCand && <div style={{ textAlign: "center", padding: "60px 0", color: "#8a9eb0" }}><div style={{ fontSize: 48, marginBottom: 12 }}>🤖</div><div style={{ fontWeight: 700, fontSize: 16 }}>No candidate selected</div><div style={{ fontSize: 14, marginTop: 4 }}>Go to Pipeline and click "Analyse →"</div></div>}
            {selectedCand && (() => {
              const rc = getRoleConfig(selectedCand.roleId);
              const app = selectedCand.submission?.app;
              const docs = getRequiredDocs(selectedCand.roleId);
              const docMeta = selectedCand.submission?.docMeta;
              const ds = getDocStatus(selectedCand);
              return (
                <div>
                  <div className="card" style={{ padding: "20px 24px", marginBottom: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 20 }}>{selectedCand.name}</div>
                        <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap", alignItems: "center" }}>
                          <span className="chip" style={{ background: "#e8eef3", color: "#4a6072", border: "1px solid #d1d9e0" }}>{selectedCand.roleLabel}</span>
                          {(() => { const n = getNursery(selectedCand._nurseryId); return n && isMaster ? <span className="chip" style={{ background: n.color + "22", color: n.color, border: `1px solid ${n.color}55` }}>{n.label}</span> : null; })()}
                          {selectedCand.siteName && <span className="chip" style={{ background: "#f0f4f8", color: "#6b8292", border: "1px solid #d1d9e0" }}>{selectedCand.siteName}</span>}
                          <span style={{ fontSize: 13, color: "#7a95a8" }}>{STAGES.find(s => s.id === selectedCand.stage)?.label}</span>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        {selectedCand.risk && <span className="chip" style={{ fontSize: 13, padding: "5px 14px", background: RISK_COLORS[selectedCand.risk].bg, color: RISK_COLORS[selectedCand.risk].text, border: `1.5px solid ${RISK_COLORS[selectedCand.risk].border}` }}>{RISK_COLORS[selectedCand.risk].label}</span>}
                        <button className="btn btn-primary" onClick={() => analyseCandidate(selectedCand)} disabled={aiLoading} style={{ background: accentColor }}>{aiLoading ? "Analysing…" : "Re-analyse"}</button>
                      </div>
                    </div>
                    {selectedCand.submissionReceived
                      ? (<div>
                          <div style={{ background: "#d1fae5", border: "1.5px solid #6ee7b7", borderRadius: 8, padding: "8px 14px", fontSize: 13, color: "#065f46", fontWeight: 600, marginBottom: 10 }}>✅ Forms received — {new Date(selectedCand.submission?.submittedAt).toLocaleDateString("en-GB")}</div>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => generateApplicationPDF(selectedCand.submission, getNursery(selectedCand._nurseryId || access?.nurseryId), getRoleConfig(selectedCand.roleId))}>📋 Download Application PDF</button>
                            <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => generateHealthPDF(selectedCand.submission, getNursery(selectedCand._nurseryId || access?.nurseryId))}>🏥 Download Health Declaration PDF</button>
                          </div>
                        </div>)
                      : <div><div style={{ background: "#fef3c7", border: "1.5px solid #fcd34d", borderRadius: 8, padding: "8px 14px", fontSize: 13, color: "#92400e", fontWeight: 600, marginBottom: 8 }}>⏳ Awaiting candidate forms</div><div className="link-box"><span className="link-text">{selectedCand.portalUrl}</span><button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => copyLink(selectedCand)}>{copiedId === selectedCand.id ? "✓ Copied" : "Copy"}</button></div></div>}
                  </div>
                  {selectedCand.submissionReceived && docMeta && (
                    <div className="card" style={{ padding: "20px 24px", marginBottom: 16 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>📁 Document Status</div>
                        {ds && <div style={{ display: "flex", gap: 6 }}>
                          {ds.uploaded > 0 && <span className="doc-status-badge status-uploaded">{ds.uploaded} uploaded</span>}
                          {ds.toFollow > 0 && <span className="doc-status-badge status-follow">{ds.toFollow} to follow</span>}
                          {ds.missing > 0 && <span className="doc-status-badge status-missing">{ds.missing} missing</span>}
                        </div>}
                      </div>
                      <DocSummary docs={docs} docStates={docMeta} />
                    </div>
                  )}
                  {selectedCand.submissionReceived && app && (
                    <div className="card" style={{ padding: "20px 24px", marginBottom: 16 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>📋 Application Summary</div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
                        {[["Right to Work", app.rightToWork === true ? "✅ Yes" : "❌ No"], ["Criminal Record", app.hasCriminalRecord === true ? "⚠️ Disclosed" : "✅ None"], ["Existing DBS", app.holdsEnhancedDBS ? `✅ ${app.dbsCertNo}` : "No"], ["Declaration", app.declarationSigned ? "✅ Signed" : "❌ Not signed"], ["Ref 1", app.ref1?.name || "–"], ["Ref 2", app.ref2?.name || "–"]].map(([l, v]) => (
                          <div key={l} className="check-row"><span style={{ color: "#4a6072", minWidth: 130, fontSize: 13 }}>{l}</span><span style={{ fontWeight: 600, fontSize: 13 }}>{v}</span></div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="card" style={{ padding: "20px 24px" }}>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>🤖 AI Safeguarding Analysis</div>
                    {aiLoading && <div style={{ color: "#7a95a8", fontSize: 14, animation: "pulse 1.2s infinite" }}>Reviewing against KCSIE, EYFS & Disqualification Regulations…</div>}
                    {!aiLoading && aiAnalysis && <div className="analysis-text">{aiAnalysis.replace(/RISK LEVEL:\s*(LOW|MEDIUM|HIGH)/i, "").trim()}</div>}
                    {!aiLoading && !aiAnalysis && <div style={{ color: "#8a9eb0", fontSize: 14 }}>Click "Re-analyse" to generate a safeguarding assessment.</div>}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

                {activeTab === "review" && (() => {
          const c = reviewCand;
          const rd = reviewData;
          if (!c || !rd) return (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#8a9eb0" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📝</div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>No candidate selected for review</div>
              <div style={{ fontSize: 14, marginTop: 4 }}>Go to Pipeline and click "📝 Review" on a submitted candidate</div>
            </div>
          );

          const app = c.submission?.app;
          const health = c.submission?.health;
          const docMeta = c.submission?.docMeta;
          const nurseryId = c._nurseryId || access?.nurseryId;
          const upRD = (f, v) => setReviewData(p => ({ ...p, [f]: v }));
          const saveRD = async () => {
            setReviewSaving(true);
            const updated = { ...rd, lastSaved: new Date().toISOString() };
            await saveReview(c.id, nurseryId, updated);
            setReviewData(updated);
            setReviewSaving(false);
          };

          // ── Auto-flags from health declaration ──
          const healthFlags = [];
          if (health?.canCarryOutRole === false) healthFlags.push({ level: "high", msg: "Candidate indicated they CANNOT carry out the role duties without support", detail: health.roleDetails });
          if (health?.needsAdjustments === true) healthFlags.push({ level: "amber", msg: "Reasonable adjustments required", detail: health.adjustmentDetails });
          if (health?.hasHealthCondition === true) healthFlags.push({ level: "amber", msg: "Health condition declared that may affect work", detail: health.conditionDetails });
          if (health?.needsEmergencySupport === true) healthFlags.push({ level: "high", msg: "Emergency support required at work (e.g. medication, epi-pen, seizure plan)", detail: health.emergencyDetails });
          if (health?.receivingTreatment === true) healthFlags.push({ level: "amber", msg: "Currently receiving treatment that may affect attendance or duties", detail: health.treatmentDetails });
          if (health?.infectionRisk === true) healthFlags.push({ level: "high", msg: "Infection control / childcare risk declared — risk assessment required", detail: health.infectionDetails });
          if (health?.ohConsent === false) healthFlags.push({ level: "amber", msg: "Candidate declined Occupational Health referral consent — note on file" });
          if (!health) healthFlags.push({ level: "high", msg: "No health declaration submitted — must be completed before appointment" });

          // ── Helper components ──
          const [expandedHint, setExpandedHint] = useState({});
          const toggleHint = (key) => setExpandedHint(p => ({ ...p, [key]: !p[key] }));

          const HintBlock = ({ hintKey, brief, detail }) => (
            <div style={{ marginTop: 5, marginBottom: 6 }}>
              <div style={{ fontSize: 11, color: "#6b8292", fontStyle: "italic", lineHeight: 1.5 }}>{brief}</div>
              <button onClick={() => toggleHint(hintKey)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: "#1a5f7a", padding: 0, marginTop: 2, fontFamily: "inherit" }}>
                {expandedHint[hintKey] ? "▲ Less" : "▼ More guidance"}
              </button>
              {expandedHint[hintKey] && (
                <div style={{ background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 7, padding: "9px 12px", marginTop: 6, fontSize: 12, color: "#0c4a6e", lineHeight: 1.65 }}>
                  {detail}
                  <div style={{ fontSize: 10, color: "#7ab8d4", marginTop: 6, fontStyle: "italic" }}>Click "▲ Less" to close</div>
                </div>
              )}
            </div>
          );

          const CheckItem = ({ field, label, notesField, notesPH, brief, detail, hintKey, warn, children }) => (
            <div style={{ marginBottom: 14, paddingBottom: 14, borderBottom: "1px solid #f0f4f8" }}>
              <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer" }}>
                <input type="checkbox" checked={!!rd[field]} onChange={e => upRD(field, e.target.checked)}
                  style={{ width: 17, height: 17, accentColor: rd[field] ? "#2a9d8f" : "#1a5f7a", flexShrink: 0, marginTop: 2 }} />
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: rd[field] ? "#065f46" : "#1a2e3b" }}>
                    {rd[field] ? "✅" : "⬜"} {label}
                  </span>
                  {brief && <HintBlock hintKey={hintKey || field} brief={brief} detail={detail || brief} />}
                  {warn && !rd[field] && <div style={{ fontSize: 11, color: "#991b1b", fontWeight: 600, marginTop: 3 }}>⚠️ {warn}</div>}
                </div>
              </label>
              {notesField && (
                <input className="form-input" style={{ fontSize: 12, marginTop: 8 }} value={rd[notesField] || ""}
                  onChange={e => upRD(notesField, e.target.value)} placeholder={notesPH || "Notes…"} />
              )}
              {children}
            </div>
          );

          const FlagBanner = ({ level, msg, detail }) => (
            <div style={{
              background: level === "high" ? "#fee2e2" : "#fff8e1",
              border: `1.5px solid ${level === "high" ? "#fca5a5" : "#fcd34d"}`,
              borderRadius: 8, padding: "9px 13px", marginBottom: 8,
              fontSize: 13, color: level === "high" ? "#991b1b" : "#92400e", fontWeight: 600
            }}>
              {level === "high" ? "🔴" : "🟡"} {msg}
              {detail && <div style={{ fontWeight: 400, fontSize: 12, marginTop: 3, color: level === "high" ? "#b91c1c" : "#a16207" }}>{detail}</div>}
            </div>
          );

          const Section = ({ title, children, flagCount }) => (
            <div className="card" style={{ padding: "20px 24px", marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14, paddingBottom: 8, borderBottom: "2px solid #e8eef3", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>{title}</span>
                {flagCount > 0 && <span className="chip" style={{ background: "#fee2e2", color: "#991b1b", border: "1px solid #fca5a5" }}>⚠️ {flagCount} flag{flagCount > 1 ? "s" : ""}</span>}
              </div>
              {children}
            </div>
          );

          // ── Progress calculation ──
          const allCheckFields = ["idPhotoVerified","idAddressVerified","rightToWorkVerified","empHistoryReviewed","empGapsAddressed","disqDeclarationReviewed","disqNoIssues","healthFormReviewed","ref1Received","ref2Received"];
          if (getRoleConfig(c.roleId).showQualifications) allCheckFields.push("qualsVerified","pfaVerified");
          const doneCount = allCheckFields.filter(k => rd[k]).length;

          return (
            <div style={{ maxWidth: 840 }}>

              {/* ── Header ── */}
              <div className="card" style={{ padding: "18px 24px", marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 20 }}>{c.name}</div>
                    <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
                      <span className="chip" style={{ background: "#e8eef3", color: "#4a6072", border: "1px solid #d1d9e0" }}>{c.roleLabel}</span>
                      {c.siteName && <span className="chip" style={{ background: "#f0f4f8", color: "#6b8292", border: "1px solid #d1d9e0" }}>{c.siteName}</span>}
                      <span style={{ fontSize: 13, color: "#7a95a8" }}>Safer Recruitment Review</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {rd.lastSaved && <span style={{ fontSize: 11, color: "#8a9eb0" }}>Last saved {new Date(rd.lastSaved).toLocaleDateString("en-GB")} {new Date(rd.lastSaved).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>}
                    <button className="btn btn-teal" onClick={saveRD} disabled={reviewSaving} style={{ fontSize: 13 }}>{reviewSaving ? "Saving…" : "💾 Save Review"}</button>
                  </div>
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b8292", marginBottom: 4 }}>
                    <span>Review progress</span>
                    <span style={{ fontWeight: 700, color: doneCount === allCheckFields.length ? "#065f46" : "#1a5f7a" }}>{doneCount} / {allCheckFields.length} checks complete{doneCount === allCheckFields.length ? " ✅" : ""}</span>
                  </div>
                  <div style={{ background: "#e8eef3", borderRadius: 99, height: 8 }}>
                    <div style={{ background: doneCount === allCheckFields.length ? "#2a9d8f" : "#1a5f7a", borderRadius: 99, height: 8, width: `${(doneCount/allCheckFields.length)*100}%`, transition: "width 0.4s" }} />
                  </div>
                </div>
              </div>

              {/* ── Section 1: Identity & Right to Work ── */}
              <Section title="🪪 Section 1 — Identity & Right to Work">
                <CheckItem
                  field="idPhotoVerified" label="Photo ID — original sighted and verified"
                  notesField="idPhotoNotes" notesPH="Document type, expiry date, verified by, date seen…"
                  brief="Passport: valid, photo matches, not expired. Driving licence: photo matches, not expired."
                  detail={<span>Accept: current signed passport, current UK/EEA driving licence (photo card), national identity card (EEA nationals). <br/><br/>Check: photo is a clear likeness, document is not expired, name matches application form, no signs of tampering.<br/><br/>If abroad history declared: overseas police certificates may also be required.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: KCSIE 2024 para 221 — identity must be verified before appointment</em></span>}
                  warn="Cannot appoint until photo ID is verified"
                >
                  {docMeta?.photo_id?.files?.length > 0
                    ? <div style={{ fontSize: 12, color: "#065f46", marginTop: 4 }}>✅ Uploaded: {docMeta.photo_id.files.map(f => f.name).join(", ")}</div>
                    : docMeta?.photo_id?.toFollow
                      ? <div style={{ fontSize: 12, color: "#92400e", marginTop: 4 }}>⏳ Marked "to follow" — request original before appointment</div>
                      : <div style={{ fontSize: 12, color: "#991b1b", marginTop: 4 }}>⚠️ Not provided — request from candidate urgently</div>}
                </CheckItem>

                <CheckItem
                  field="idAddressVerified" label="Proof of address — verified and within 3 months"
                  notesField="idAddressNotes" notesPH="Document type, date of document, verified by…"
                  brief="Must be dated within the last 3 months. Name and address must match the application form."
                  detail={<span>Accept: utility bill (gas, electric, water, broadband), bank or building society statement, council tax bill (current year), HMRC correspondence, mortgage statement.<br/><br/>Do NOT accept: mobile phone bills, insurance documents, documents more than 3 months old, documents in a different name.<br/><br/>If name differs (e.g. recently married): request a further linking document such as a marriage certificate.<br/><br/><em style={{color:"#7ab8d4"}}>Two forms of ID combined satisfy the right-to-work and identity requirements under Home Office guidance</em></span>}
                  warn="Must be less than 3 months old"
                >
                  {docMeta?.address_id?.files?.length > 0
                    ? <div style={{ fontSize: 12, color: "#065f46", marginTop: 4 }}>✅ Uploaded: {docMeta.address_id.files.map(f => f.name).join(", ")}</div>
                    : docMeta?.address_id?.toFollow
                      ? <div style={{ fontSize: 12, color: "#92400e", marginTop: 4 }}>⏳ Marked "to follow" — required before appointment</div>
                      : <div style={{ fontSize: 12, color: "#991b1b", marginTop: 4 }}>⚠️ Not provided — request from candidate</div>}
                </CheckItem>

                <CheckItem
                  field="rightToWorkVerified" label="Right to work in the UK — evidence sighted"
                  notesField="rightToWorkNotes" notesPH="Document type, share code reference, or BRP details, verified by, date…"
                  brief="Original documents must be seen before employment starts. Copies are not sufficient."
                  detail={<span>List A (no time limit): British/Irish passport, birth certificate + NI number, indefinite leave to remain.<br/><br/>List B (time-limited): biometric residence permit, visa with work permission — follow-up check required when permission expires.<br/><br/>Online check: if the candidate has a share code, verify at <a href="https://www.gov.uk/view-right-to-work" target="_blank" rel="noreferrer" style={{color:"#0891b2"}}>gov.uk/view-right-to-work</a>.<br/><br/>Keep a clear copy of each document on the personnel file, dated and signed by the person who verified it.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: Immigration, Asylum and Nationality Act 2006; Home Office Right to Work Guidance 2024</em></span>}
                  warn="Illegal to employ anyone without verified right to work"
                >
                  {app?.rightToWork === true
                    ? <div style={{ fontSize: 12, color: "#065f46", marginTop: 4 }}>✅ Candidate confirmed right to work on application</div>
                    : <div style={{ fontSize: 12, color: "#991b1b", marginTop: 4 }}>⚠️ Candidate did not confirm right to work — must be resolved</div>}
                  {app?.livedAbroad === true && <div style={{ fontSize: 12, color: "#92400e", marginTop: 4, fontWeight: 600 }}>⚠️ Candidate lived/worked abroad: {app.abroadDetails} — overseas criminal record check(s) may be required</div>}
                </CheckItem>
              </Section>

              {/* ── Section 2: DBS ── */}
              <Section title="🔐 Section 2 — DBS Check">
                {rd.dbsPath === "update_service" && (
                  <div>
                    <div style={{ background: "#f0fdf4", border: "1.5px solid #6ee7b7", borderRadius: 10, padding: "14px 16px", marginBottom: 14 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#065f46", marginBottom: 6 }}>Candidate is registered with DBS Update Service — status check required</div>
                      <div style={{ fontSize: 13, color: "#4a6072", lineHeight: 1.6, marginBottom: 8 }}>
                        Certificate number: <strong>{app?.dbsCertNo || "not provided"}</strong> {" "}|{" "} Issue date: <strong>{app?.dbsIssueDate || "not provided"}</strong>
                      </div>
                      <HintBlock hintKey="dbs_update" brief="Log in to the DBS Update Service to check this certificate is still valid and has no changes."
                        detail={<span>Go to <a href="https://secure.crbonline.gov.uk/crsc/applicant?execution=e1s1" target="_blank" rel="noreferrer" style={{color:"#0891b2"}}>DBS Update Service</a> and enter the candidate's surname, date of birth, and certificate number.<br/><br/>You must have the candidate's consent — confirmed on their application.<br/><br/>The check will show either: "No changes — this certificate is still accurate" OR "Changes found — a new DBS check must be applied for."<br/><br/>Record the result, the date checked, and the name of the person who conducted the check.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: DBS Update Service employer guidance; KCSIE 2024 para 221</em></span>}
                      />
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 10 }}>
                        <div><label className="form-label">Status check result</label>
                          <select className="form-select" style={{ fontSize: 13 }} value={rd.dbsUpdateResult || ""} onChange={e => upRD("dbsUpdateResult", e.target.value)}>
                            <option value="">Not yet checked</option>
                            <option value="clear">✅ No changes — certificate still valid</option>
                            <option value="changes">⚠️ Changes found — new DBS required</option>
                            <option value="no_consent">Candidate withdrew consent</option>
                          </select>
                        </div>
                        <div><label className="form-label">Date checked</label><input className="form-input" type="date" value={rd.dbsUpdateDate || ""} onChange={e => upRD("dbsUpdateDate", e.target.value)} /></div>
                      </div>
                      <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#065f46" }}>
                        <input type="checkbox" checked={!!rd.dbsUpdateChecked} onChange={e => upRD("dbsUpdateChecked", e.target.checked)} style={{ accentColor: "#2a9d8f", width: 16, height: 16 }} />
                        ✅ Update Service check completed, result recorded, checked by [name]
                      </label>
                      {rd.dbsUpdateResult === "changes" && <div style={{ background: "#fee2e2", border: "1px solid #fca5a5", borderRadius: 8, padding: "10px 12px", marginTop: 10, fontSize: 13, color: "#991b1b", fontWeight: 600 }}>⚠️ Changes found — proceed to new DBS application below</div>}
                    </div>
                    {(rd.dbsUpdateResult === "changes" || rd.dbsUpdateResult === "no_consent") && (
                      <div style={{ background: "#fff8e1", border: "1.5px solid #fcd34d", borderRadius: 10, padding: "14px 16px" }}>
                        <div style={{ fontWeight: 700, fontSize: 14, color: "#92400e", marginBottom: 8 }}>New Enhanced DBS Application Required</div>
                        <HintBlock hintKey="dbs_new_from_update" brief="Apply via your organisation's registered umbrella body or directly through the DBS."
                          detail={<span>You will need: full legal name (including any previous names), date of birth, full address history for 5 years, national insurance number, and passport or driving licence.<br/><br/>Apply at: <a href="https://www.gov.uk/request-copy-criminal-record" target="_blank" rel="noreferrer" style={{color:"#0891b2"}}>gov.uk/request-copy-criminal-record</a><br/><br/>The candidate should not start work until the certificate is received and checked.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: KCSIE 2024 para 221; Children Act 1989 s.87</em></span>}
                        />
                        <div style={{ background: "#fef3c7", borderRadius: 8, padding: "10px 12px", margin: "10px 0", fontSize: 13, color: "#78350f" }}>
                          <strong>Candidate details for application:</strong><br />
                          Name: {app?.firstName} {app?.surname} · DOB: {health?.dob || "see health form"}<br />
                          Address: {app?.address}, {app?.postCode}<br />
                          Lived abroad: {app?.livedAbroad ? `Yes — ${app?.abroadDetails}` : "No"}
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                          <div><label className="form-label">Application reference</label><input className="form-input" style={{ fontSize: 13 }} value={rd.dbsAppRef || ""} onChange={e => upRD("dbsAppRef", e.target.value)} placeholder="DBS application ref" /></div>
                          <div><label className="form-label">Submitted date</label><input className="form-input" type="date" value={rd.dbsAppDate || ""} onChange={e => upRD("dbsAppDate", e.target.value)} /></div>
                        </div>
                        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#92400e", marginBottom: rd.dbsCertReceived ? 10 : 0 }}>
                          <input type="checkbox" checked={!!rd.dbsAppSubmitted} onChange={e => upRD("dbsAppSubmitted", e.target.checked)} style={{ accentColor: "#f59e0b", width: 15, height: 15 }} />
                          DBS application submitted
                        </label>
                        {rd.dbsAppSubmitted && (
                          <div style={{ marginTop: 10 }}>
                            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#065f46", marginBottom: 10 }}>
                              <input type="checkbox" checked={!!rd.dbsCertReceived} onChange={e => upRD("dbsCertReceived", e.target.checked)} style={{ accentColor: "#2a9d8f", width: 15, height: 15 }} />
                              DBS certificate received and reviewed
                            </label>
                            {rd.dbsCertReceived && <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                              <div><label className="form-label">Certificate number</label><input className="form-input" style={{ fontSize: 13 }} value={rd.dbsCertNo || ""} onChange={e => upRD("dbsCertNo", e.target.value)} /></div>
                              <div><label className="form-label">Issue date</label><input className="form-input" type="date" value={rd.dbsCertDate || ""} onChange={e => upRD("dbsCertDate", e.target.value)} /></div>
                            </div>}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {rd.dbsPath === "new_application" && (
                  <div>
                    <div style={{ background: "#fff8e1", border: "1.5px solid #fcd34d", borderRadius: 10, padding: "14px 16px", marginBottom: 14 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#92400e", marginBottom: 6 }}>New Enhanced DBS Application Required</div>
                      <div style={{ fontSize: 13, color: "#78350f", marginBottom: 4 }}>This candidate does not have a current Enhanced DBS and is not registered with the Update Service.</div>
                      <HintBlock hintKey="dbs_new_full" brief="The candidate must not start work until a satisfactory Enhanced DBS certificate has been received."
                        detail={<span>Apply via your registered umbrella body or at: <a href="https://www.gov.uk/request-copy-criminal-record" target="_blank" rel="noreferrer" style={{color:"#0891b2"}}>gov.uk/request-copy-criminal-record</a><br/><br/>The certificate must be Enhanced level, with Children's Barred List check. Standard or Basic DBS are not acceptable for childcare roles.<br/><br/>If the candidate has lived or worked abroad, request overseas criminal record checks for each country — contact the relevant embassy or use a specialist tracing service.<br/><br/>In exceptional circumstances you may carry out a risk assessment to allow the candidate to start in a supervised role while awaiting the certificate — this must be documented and countersigned by the headteacher or registered person.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: KCSIE 2024 para 221; Childcare Act 2006; EYFS 3.20</em></span>}
                      />
                      <div style={{ background: "#fef3c7", borderRadius: 8, padding: "10px 12px", margin: "10px 0", fontSize: 13, color: "#78350f" }}>
                        <strong>Candidate details for application:</strong><br />
                        Name: {app?.firstName} {app?.surname} · DOB: {health?.dob || "see health form"}<br />
                        Address: {app?.address}, {app?.postCode}<br />
                        Lived abroad: {app?.livedAbroad ? `Yes — ${app?.abroadDetails}` : "No"}
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                        <div><label className="form-label">Application reference</label><input className="form-input" style={{ fontSize: 13 }} value={rd.dbsAppRef || ""} onChange={e => upRD("dbsAppRef", e.target.value)} placeholder="DBS ref" /></div>
                        <div><label className="form-label">Submitted date</label><input className="form-input" type="date" value={rd.dbsAppDate || ""} onChange={e => upRD("dbsAppDate", e.target.value)} /></div>
                      </div>
                      <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#92400e" }}>
                        <input type="checkbox" checked={!!rd.dbsAppSubmitted} onChange={e => upRD("dbsAppSubmitted", e.target.checked)} style={{ accentColor: "#f59e0b", width: 15, height: 15 }} />
                        DBS application submitted
                      </label>
                    </div>
                    {rd.dbsAppSubmitted && (
                      <div style={{ background: "#f8fafc", border: "1px solid #e8eef3", borderRadius: 10, padding: "14px 16px" }}>
                        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#065f46", marginBottom: 10 }}>
                          <input type="checkbox" checked={!!rd.dbsCertReceived} onChange={e => upRD("dbsCertReceived", e.target.checked)} style={{ accentColor: "#2a9d8f", width: 15, height: 15 }} />
                          DBS certificate received and reviewed
                        </label>
                        {rd.dbsCertReceived && <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                          <div><label className="form-label">Certificate number</label><input className="form-input" style={{ fontSize: 13 }} value={rd.dbsCertNo || ""} onChange={e => upRD("dbsCertNo", e.target.value)} /></div>
                          <div><label className="form-label">Issue date</label><input className="form-input" type="date" value={rd.dbsCertDate || ""} onChange={e => upRD("dbsCertDate", e.target.value)} /></div>
                        </div>}
                      </div>
                    )}
                  </div>
                )}

                {rd.dbsPath === "existing" && (
                  <div style={{ background: "#f0f9ff", border: "1.5px solid #7ec8e3", borderRadius: 10, padding: "14px 16px" }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: "#0c4a6e", marginBottom: 6 }}>Candidate holds existing Enhanced DBS — verification required</div>
                    <div style={{ fontSize: 13, color: "#4a6072", marginBottom: 4 }}>
                      Cert number: <strong>{app?.dbsCertNo || "not stated"}</strong> {" "}|{" "} Issue date: <strong>{app?.dbsIssueDate || "not stated"}</strong>
                    </div>
                    <HintBlock hintKey="dbs_existing" brief="Existing certificates can only be accepted in limited circumstances — check the rules carefully."
                      detail={<span>An existing DBS certificate is only acceptable if the candidate is registered with the DBS Update Service and you complete a status check, OR if it was issued within 3 months, is Enhanced level with Children's Barred List, and relates to the same workforce type (children's).<br/><br/>If neither condition is met, a new Enhanced DBS must be applied for before appointment.<br/><br/>Note: there is no legal requirement for employers to accept an existing DBS — you are entitled to require a new one.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: DBS Employer Guidance; KCSIE 2024 para 221</em></span>}
                    />
                    <CheckItem field="dbsExistingVerified" label="Existing DBS accepted as valid for this role" notesField="dbsExistingNotes" notesPH="Rationale for accepting existing cert, issue date, cert number, verified by…" />
                  </div>
                )}
              </Section>

              {/* ── Section 3: References ── */}
              <Section title="📞 Section 3 — References">
                <HintBlock hintKey="refs_general" brief="Minimum 2 references required. At least one must be from the most recent employer. References must come from a professional email address — personal emails are not acceptable."
                  detail={<span>References must be provided before appointment (KCSIE 2024 para 221). They should confirm: dates of employment, role held, reason for leaving, suitability to work with children, and whether any child protection concerns were raised.<br/><br/>If the candidate has not worked with children before, Ref 1 should still be their most recent employer. Request the second reference from someone who can speak to their character and suitability.<br/><br/>Do not accept references from: relatives, friends, or anyone who knew the candidate personally rather than professionally.<br/><br/>If a reference raises concerns: pause the process and seek further information before proceeding.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: KCSIE 2024 para 221; Safer Recruitment in Education guidance</em></span>}
                />
                {[["ref1","Reference 1 — Most Recent Employer", app?.ref1, true],
                  ["ref2","Reference 2", app?.ref2, true],
                  ["ref3","Reference 3 (optional)", app?.ref3, false]].map(([key, label, ref, req]) => ref?.name ? (
                  <div key={key} style={{ background: "#f8fafc", border: "1px solid #e8eef3", borderRadius: 10, padding: "14px 16px", marginBottom: 12 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>{label}</div>
                    <div style={{ fontSize: 13, color: "#4a6072", lineHeight: 1.8, marginBottom: 10 }}>
                      <strong>{ref.name}</strong> — {ref.jobTitle}, {ref.org}<br />
                      📧 {ref.email}  📞 {ref.phone}<br />
                      {ref.relationship && <span>Relationship: {ref.relationship} · Known {ref.yearsKnown || "—"}<br /></span>}
                      {ref.periodFrom && <span>Period covered: {ref.periodFrom} to {ref.periodTo || "present"}<br /></span>}
                      {ref.contactPrior === false && <span style={{ color: "#e05252", fontWeight: 600 }}>⚠️ Do NOT contact prior to offer</span>}
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 7, cursor: "pointer", fontSize: 13 }}>
                        <input type="checkbox" checked={!!rd[`${key}Requested`]} onChange={e => upRD(`${key}Requested`, e.target.checked)} style={{ accentColor: "#1a5f7a", width: 15, height: 15 }} />
                        Reference requested
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: 7, cursor: "pointer", fontSize: 13, color: rd[`${key}Received`] ? "#065f46" : "#1a2e3b", fontWeight: rd[`${key}Received`] ? 600 : 400 }}>
                        <input type="checkbox" checked={!!rd[`${key}Received`]} onChange={e => upRD(`${key}Received`, e.target.checked)} style={{ accentColor: "#2a9d8f", width: 15, height: 15 }} />
                        {rd[`${key}Received`] ? "✅ " : ""}Reference received
                      </label>
                    </div>
                    {rd[`${key}Received`] && (
                      <div>
                        <HintBlock hintKey={`ref_${key}_check`} brief="Check: reference came from a professional/verifiable email, covers the full employment period, and addresses suitability to work with children."
                          detail={<span>A satisfactory reference should confirm: job title, dates of employment, reason for leaving, whether they would re-employ, and that there are no child protection or disciplinary concerns.<br/><br/>If the reference is from a personal email or does not address safeguarding suitability, contact the referee directly to verify.<br/><br/>If the reference period does not cover the employment dates on the application form, query the gap.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: KCSIE 2024 para 221; Ofsted EYFS Handbook 2024</em></span>}
                        />
                        <div style={{ display: "flex", gap: 8, margin: "8px 0" }}>
                          <button className={`btn ${rd[`${key}Satisfactory`] === true ? "btn-teal" : "btn-ghost"}`} style={{ fontSize: 12, padding: "5px 12px" }} onClick={() => upRD(`${key}Satisfactory`, true)}>✓ Satisfactory</button>
                          <button className={`btn ${rd[`${key}Satisfactory`] === false ? "btn-danger" : "btn-ghost"}`} style={{ fontSize: 12, padding: "5px 12px" }} onClick={() => upRD(`${key}Satisfactory`, false)}>⚠ Concerns raised</button>
                        </div>
                        {rd[`${key}Satisfactory`] === false && <div style={{ background: "#fee2e2", border: "1px solid #fca5a5", borderRadius: 7, padding: "8px 12px", fontSize: 12, color: "#991b1b", fontWeight: 600, marginBottom: 8 }}>⚠️ Reference has concerns — seek further information before proceeding. Do not appoint until resolved.</div>}
                        <input className="form-input" style={{ fontSize: 12 }} value={rd[`${key}Notes`] || ""} onChange={e => upRD(`${key}Notes`, e.target.value)} placeholder="Notes on reference content, date received, any concerns or follow-up…" />
                      </div>
                    )}
                    {req && !rd[`${key}Received`] && <div style={{ fontSize: 11, color: "#991b1b", fontWeight: 600, marginTop: 6 }}>⚠️ Required — cannot appoint until this reference is received</div>}
                  </div>
                ) : (
                  <div key={key} style={{ fontSize: 13, color: "#8a9eb0", padding: "8px 0", borderBottom: "1px solid #f0f4f8" }}>
                    {label}: Not provided by candidate{req ? <span style={{ color: "#991b1b", fontWeight: 600 }}> — must be obtained before appointment</span> : ""}
                  </div>
                ))}
              </Section>

              {/* ── Section 4: Qualifications ── */}
              {getRoleConfig(c.roleId).showQualifications && (
                <Section title="🎓 Section 4 — Qualifications & Training">
                  <HintBlock hintKey="quals_general" brief="For qualified roles, at least one full and relevant childcare qualification at Level 3 or above is required to count in the EYFS staff:child ratio."
                    detail={<span>A 'full and relevant' qualification means it is on the DfE's approved list of qualifications and covers the required learning outcomes for the EYFS.<br/><br/>Check: <a href="https://www.gov.uk/guidance/early-years-qualifications-finder" target="_blank" rel="noreferrer" style={{color:"#0891b2"}}>Early Years Qualifications Finder (gov.uk)</a><br/><br/>Common examples: CACHE Level 3 Diploma, BTEC National in Children's Play/Learning, NVQ Level 3 in Early Years Care and Education, Early Years Teacher Status (EYTS), QTS with EYFS specialism.<br/><br/>If the certificate does not include the full award title and awarding body, request the original certificate or a replacement from the awarding body.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: EYFS Statutory Framework 2024 section 3; DfE Qualifications List</em></span>}
                  />
                  {(app?.qualifications || []).filter(q => q.title).length > 0 && (
                    <div style={{ background: "#f8fafc", border: "1px solid #e8eef3", borderRadius: 8, padding: "12px 14px", marginBottom: 12 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>Declared qualifications:</div>
                      {(app.qualifications || []).filter(q => q.title).map((q, i) => (
                        <div key={i} style={{ fontSize: 13, color: "#4a6072", padding: "4px 0", borderBottom: "1px solid #f0f4f8", display: "flex", justifyContent: "space-between" }}>
                          <span>• {q.title} — Level {q.level} ({q.body})</span>
                          <span style={{ color: "#8a9eb0" }}>{q.date}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ fontSize: 12, color: "#7a95a8", marginBottom: 10 }}>
                    {docMeta?.qualifications?.files?.length > 0
                      ? `✅ Uploaded: ${docMeta.qualifications.files.map(f => f.name).join(", ")}`
                      : docMeta?.qualifications?.toFollow ? "⏳ Documents marked 'to follow' — request originals before appointment"
                      : "⚠️ No qualification documents uploaded — request original certificates from candidate"}
                  </div>
                  <CheckItem field="qualsVerified" label="Original qualification certificates sighted and verified as full and relevant"
                    notesField="qualsNotes" notesPH="Which qualifications verified, confirmed on DfE qualifications list, verified by, date seen…"
                    brief="Check the certificate is original (or certified copy), matches the name on the application, and is on the DfE approved qualifications list."
                    detail={<span>Verify: award title matches DfE list exactly, awarding body is correct, candidate's name matches, certificate is not expired where applicable.<br/><br/>If the qualification is not on the list it does not count towards the Level 3 ratio requirement — this does not prevent appointment but affects staffing ratios.<br/><br/>For overseas qualifications: request a UK NARIC / ENIC statement of comparability.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: EYFS 2024 s.3; DfE Qualifications Guidance for EYFS settings</em></span>}
                    hintKey="quals_verify" warn="Required before appointment for qualified roles"
                  />
                  <CheckItem field="pfaVerified" label="Paediatric First Aid certificate verified and not expired"
                    notesField="pfaExpiry" notesPH={`Expiry date (candidate stated: ${app?.paediatricExpiry || "not provided"})`}
                    brief="PFA certificates are valid for 3 years. After 30 June 2016, a full paediatric first aid certificate must be held by at least one person present at all times when children are present."
                    detail={<span>Check: certificate is from an Ofsted-approved training provider, covers paediatric first aid (not adult-only), is within the 3-year validity period.<br/><br/>At least one person with a full PFA certificate must be present at all times where children are on site (EYFS 3.26).<br/><br/>If the certificate has expired or is expiring soon: book refresher training before or shortly after start date.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: EYFS Statutory Framework 2024 para 3.26</em></span>}
                    hintKey="pfa_verify"
                  />
                  <CheckItem field="cvUploaded" label="CV received and reviewed for gaps and relevant experience"
                    notesField="cvNotes" notesPH="Date CV received, any gaps identified, relevant experience noted…"
                    brief="CV should cover full history since leaving education. Any gap of more than 3 months must be explained."
                    detail={<span>Check the CV against the employment history tab: dates should align, gaps should be accounted for, and reasons for leaving each role should be consistent.<br/><br/>If the CV shows a significant unexplained gap — especially involving work with children — this must be explored at interview or in writing before appointment.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: Safer Recruitment in Education (DfE/NSPCC); KCSIE 2024 Part Three</em></span>}
                    hintKey="cv_check"
                  >
                    <div style={{ fontSize: 12, color: "#7a95a8", marginTop: 4 }}>
                      {docMeta?.cv?.files?.length > 0 ? `✅ CV uploaded: ${docMeta.cv.files.map(f => f.name).join(", ")}`
                        : docMeta?.cv?.toFollow ? "⏳ CV marked 'to follow'"
                        : "⚠️ No CV uploaded — request from candidate"}
                    </div>
                  </CheckItem>
                </Section>
              )}

              {/* ── Section 5: Employment History ── */}
              <Section title="💼 Section 5 — Employment History">
                <HintBlock hintKey="emp_general" brief="Employment history must cover the full period since leaving secondary education. Any gap over 3 months must be satisfactorily explained before appointment."
                  detail={<span>Review for: unexplained gaps, frequent short-term roles, abrupt departures from childcare settings, failure to mention childcare roles that appear elsewhere (e.g. on the CV or in references).<br/><br/>If a candidate has not worked with children before, consider how their previous experience demonstrates values and behaviours consistent with safeguarding.<br/><br/>Gaps due to: career break, travel, childcare, illness — all acceptable with explanation. Gaps that cannot be accounted for must be explored before appointment.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: KCSIE 2024 Part Three; Safer Recruitment in Education DfE guidance</em></span>}
                />
                {(app?.employment || []).length > 0 && (
                  <div style={{ background: "#f8fafc", border: "1px solid #e8eef3", borderRadius: 8, padding: "12px 14px", marginBottom: 12 }}>
                    {(app.employment || []).map((e, i) => (
                      <div key={i} style={{ fontSize: 13, color: "#4a6072", padding: "5px 0", borderBottom: "1px solid #f0f4f8" }}>
                        <strong>{e.jobTitle}</strong> at {e.employer}  ·  {e.from} – {e.current ? "Present" : e.to}
                        {e.gapReason && <div style={{ fontSize: 12, color: "#7a95a8", marginTop: 2 }}>Gap/reason: {e.gapReason}</div>}
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ fontSize: 12, color: "#7a95a8", marginBottom: 10 }}>
                  {docMeta?.cv?.files?.length > 0 ? `✅ CV uploaded: ${docMeta.cv.files.map(f => f.name).join(", ")}`
                    : docMeta?.cv?.toFollow ? "⏳ CV marked 'to follow'" : "⚠️ CV not uploaded"}
                </div>
                <CheckItem field="empHistoryReviewed" label="Employment history reviewed — all roles and dates verified against CV"
                  brief="Cross-reference the application employment tab with the CV. Dates, employers, and job titles should be consistent."
                  detail={<span>Look for: discrepancies between application and CV dates, roles mentioned in references but not on the application, childcare roles that are not accounted for.<br/><br/>If there is a discrepancy, ask the candidate to explain in writing before making an offer.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: KCSIE 2024 Part Three</em></span>}
                  hintKey="emp_review"
                />
                <CheckItem field="empGapsAddressed" label="All employment gaps over 3 months satisfactorily explained"
                  notesField="empNotes" notesPH="Notes on any gaps identified, explanations given, any outstanding concerns…"
                  brief="Each gap must have a plausible, documented explanation. If a gap was spent overseas, overseas criminal records may be needed."
                  detail={<span>Acceptable gap explanations: parental leave, caring responsibilities, travel, education, health-related break, redundancy with job search period.<br/><br/>Not acceptable without further investigation: unexplained gap, vague explanation, gap in a period the candidate worked in a childcare setting that isn't accounted for.<br/><br/>If the candidate lived or worked abroad during any gap — request overseas police certificate(s) for that country before appointment.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: KCSIE 2024 para 221; Safer Recruitment in Education</em></span>}
                  hintKey="emp_gaps" warn="Must be resolved before appointment"
                />
              </Section>

              {/* ── Section 6: Disqualification ── */}
              <Section title="🔐 Section 6 — Childcare Disqualification Declaration"
                flagCount={[app?.disqFromChildcare, app?.disqByAssociation, app?.disqCaution].filter(Boolean).length}>
                <HintBlock hintKey="disq_general" brief="Under the Childcare (Disqualification) Regulations 2018, certain people are automatically disqualified from working in childcare. This must be checked for all staff."
                  detail={<span>Disqualification applies to people who: have been convicted of certain offences against children (Schedule 1 offences), are on the Children's Barred List, or have been refused Ofsted registration.<br/><br/>Disqualification by association applies if a household member of the employee is disqualified — this mainly applies to childminders and home-based childcare but should be checked.<br/><br/>If a candidate is disqualified: they cannot work in childcare unless they apply to Ofsted for a waiver. You must not employ them, even in a supervised role, until a waiver is granted.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: Childcare (Disqualification) Regulations 2018; Childcare Act 2006 s.76; Ofsted guidance on disqualification</em></span>}
                />
                <div style={{ marginBottom: 12 }}>
                  {[
                    ["Disqualified from childcare or refused Ofsted registration?", app?.disqFromChildcare, app?.disqDetails, "high"],
                    ["Disqualification by association (household member)?", app?.disqByAssociation, app?.disqAssocDetails, "high"],
                    ["Undisclosed Schedule 1 offence (DBS section)?", app?.disqCaution, app?.disqCautionDetails, "high"],
                  ].map(([label, val, details, level]) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "8px 0", borderBottom: "1px solid #f0f4f8", fontSize: 13 }}>
                      <span style={{ color: "#4a6072", flex: 1, paddingRight: 12 }}>{label}</span>
                      <div style={{ textAlign: "right" }}>
                        {val === true && <div><span className="chip" style={{ background: "#fee2e2", color: "#991b1b", border: "1px solid #fca5a5" }}>⚠️ Yes — declared</span>{details && <div style={{ fontSize: 12, color: "#991b1b", marginTop: 3, maxWidth: 240 }}>{details}</div>}</div>}
                        {val === false && <span className="chip" style={{ background: "#d1fae5", color: "#065f46", border: "1px solid #6ee7b7" }}>✅ No</span>}
                        {(val === null || val === undefined) && <span style={{ color: "#8a9eb0" }}>Not answered</span>}
                      </div>
                    </div>
                  ))}
                </div>
                {(app?.disqFromChildcare || app?.disqByAssociation || app?.disqCaution) && (
                  <div style={{ background: "#fee2e2", border: "1.5px solid #fca5a5", borderRadius: 8, padding: "10px 14px", marginBottom: 12, fontSize: 13, color: "#991b1b", fontWeight: 600 }}>
                    🔴 Disqualification matter disclosed — seek legal and HR advice immediately. Do not appoint or allow work to commence until fully resolved.
                  </div>
                )}
                <CheckItem field="disqDeclarationReviewed" label="Declaration reviewed and signed by candidate" brief="Check the declaration is dated and signed (or digitally confirmed). Keep a copy on the personnel file." detail={<span>The signed declaration must be retained on the personnel file for the duration of employment and for the period specified in your data retention policy.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: Childcare (Disqualification) Regulations 2018; EYFS 3.20</em></span>} hintKey="disq_dec" />
                <CheckItem field="disqNoIssues" label="No disqualifying matters — cleared to proceed" notesField="disqNotes" notesPH="Notes on declaration review, any follow-up, date cleared by…" brief="Only tick this if all three questions are answered No and the declaration is signed." hintKey="disq_clear" />
              </Section>

              {/* ── Section 7: Health Declaration ── */}
              <Section title="🏥 Section 7 — Health Declaration Review"
                flagCount={healthFlags.filter(f => f.level === "high").length + (rd.manualHealthFlags?.length || 0)}>
                <div style={{ background: "#e0f2fe", border: "1px solid #7ec8e3", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#0c4a6e", marginBottom: 12 }}>
                  🔒 Health information is sensitive personal data (special category under UK GDPR Article 9). Access is restricted to authorised personnel only. Do not share health declaration details beyond those directly involved in the recruitment decision.
                </div>
                <HintBlock hintKey="health_general" brief="The health declaration must be reviewed before appointment to identify any fitness for role concerns or reasonable adjustments needed."
                  detail={<span>The Equality Act 2010 prohibits asking health questions before a job offer in most cases — but for roles with genuine occupational requirements (such as physical duties in early years), pre-employment health assessment is permitted.<br/><br/>If the candidate has declared a health condition: you must consider whether a reasonable adjustment would remove any disadvantage before deciding it affects their suitability. Seeking Occupational Health advice is strongly recommended.<br/><br/>Conditions that must be disclosed to Ofsted: certain health conditions affecting the registered person or manager of a childcare setting may need to be notified to Ofsted under the Childcare Register.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: Equality Act 2010 s.60; EYFS 3.18; Ofsted Childcare Register requirements</em></span>}
                />

                {/* Auto-flags */}
                {healthFlags.length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8, color: "#4a6072" }}>Auto-flagged from health declaration:</div>
                    {healthFlags.map((f, i) => <FlagBanner key={i} level={f.level} msg={f.msg} detail={f.detail} />)}
                  </div>
                )}
                {healthFlags.length === 0 && <div style={{ background: "#f0fdf4", border: "1px solid #6ee7b7", borderRadius: 8, padding: "8px 12px", fontSize: 13, color: "#065f46", fontWeight: 600, marginBottom: 12 }}>✅ No automatic health flags — no concerns declared by candidate</div>}

                {/* Manual flags */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6, color: "#4a6072" }}>Manager flags (add your own):</div>
                  {(rd.manualHealthFlags || []).map((flag, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, alignItems: "center" }}>
                      <input className="form-input" style={{ fontSize: 12, flex: 1 }} value={flag} onChange={e => { const flags = [...(rd.manualHealthFlags||[])]; flags[i] = e.target.value; upRD("manualHealthFlags", flags); }} />
                      <button className="btn btn-danger" style={{ fontSize: 11, padding: "4px 8px" }} onClick={() => { const flags = (rd.manualHealthFlags||[]).filter((_,j) => j !== i); upRD("manualHealthFlags", flags); }}>Remove</button>
                    </div>
                  ))}
                  <button className="btn btn-ghost" style={{ fontSize: 12, padding: "5px 12px", borderStyle: "dashed", width: "100%" }} onClick={() => upRD("manualHealthFlags", [...(rd.manualHealthFlags||[]), ""])}>+ Add manual flag</button>
                </div>

                <CheckItem field="healthFormReviewed" label="Health declaration reviewed in full"
                  brief="Confirm the form is complete, signed, and dated. Review all answers — even 'No' answers should be consistent with the role."
                  detail={<span>Check: all sections completed, declaration signed and dated, no unexplained blank sections.<br/><br/>For any 'Yes' answer: a decision must be made about fitness for role, reasonable adjustments, or Occupational Health referral before appointment.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: Equality Act 2010; EYFS 3.18</em></span>}
                  hintKey="health_review"
                />
                <CheckItem field="ohReferralRequired" label="Occupational Health referral required"
                  brief="Required where a health condition may affect duties, reasonable adjustments are needed, or the manager is unsure about fitness for role."
                  detail={<span>An OH referral is recommended when: a health condition has been declared, the candidate cannot carry out some duties, adjustments are needed, or you need professional guidance on whether a condition affects suitability.<br/><br/>OH advice must be sought before denying employment on health grounds — making assumptions about fitness without OH advice may constitute disability discrimination under the Equality Act 2010.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: Equality Act 2010 s.39; ACAS guidance on disability and health at work</em></span>}
                  hintKey="oh_referral"
                >
                  {rd.ohReferralRequired && <input className="form-input" style={{ fontSize: 12, marginTop: 8 }} value={rd.ohReferralOutcome || ""} onChange={e => upRD("ohReferralOutcome", e.target.value)} placeholder="OH referral outcome, date, any actions required…" />}
                </CheckItem>
                <CheckItem field="adjustmentsIdentified" label="Reasonable adjustments identified and documented"
                  brief="Any adjustment must be documented and shared with the line manager before the candidate starts."
                  detail={<span>Reasonable adjustments may include: adapted equipment, change to duties, flexible start/finish times, additional breaks, modifications to the physical environment.<br/><br/>Adjustments must be reasonable — factors include cost, practicality, and operational impact. If an adjustment removes the disadvantage, employment should proceed.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: Equality Act 2010 s.20-21</em></span>}
                  hintKey="adjustments"
                >
                  {rd.adjustmentsIdentified && <input className="form-input" style={{ fontSize: 12, marginTop: 8 }} value={rd.adjustmentsDetails || ""} onChange={e => upRD("adjustmentsDetails", e.target.value)} placeholder="Details of adjustments to be put in place before start date…" />}
                </CheckItem>
              </Section>

              {/* ── Review sign-off ── */}
              <div className="card" style={{ padding: "20px 24px", marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14, paddingBottom: 8, borderBottom: "2px solid #e8eef3" }}>📋 Review Sign-Off</div>
                <HintBlock hintKey="signoff" brief="All sections should be completed before signing off. Keep this review record on the candidate's personnel file." detail={<span>The safer recruitment review record forms part of the single central record (SCR) requirements. It should demonstrate that all pre-employment checks were completed, by whom, and on what date.<br/><br/>The SCR must be available for inspection by Ofsted at all times. Incomplete records may result in an inadequate judgement for safeguarding effectiveness.<br/><br/><em style={{color:"#7ab8d4"}}>Ref: KCSIE 2024 Annex C; Ofsted EYFS Handbook 2024 para 44</em></span>} />
                <div style={{ marginBottom: 13 }}>
                  <label className="form-label">Overall review notes and outstanding actions</label>
                  <textarea className="form-textarea" rows={4} value={rd.reviewNotes || ""} onChange={e => upRD("reviewNotes", e.target.value)} placeholder="Any additional notes, outstanding items before appointment can be confirmed, or actions for the induction period…" />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                  <div><label className="form-label">Reviewed by (name and job title)</label><input className="form-input" value={rd.reviewedBy || ""} onChange={e => upRD("reviewedBy", e.target.value)} placeholder="e.g. Jane Smith, Nursery Manager" /></div>
                  <div><label className="form-label">Review date</label><input className="form-input" type="date" value={rd.reviewedDate || ""} onChange={e => upRD("reviewedDate", e.target.value)} /></div>
                </div>
                <button className="btn btn-teal" style={{ width: "100%", padding: 13, fontSize: 14 }} onClick={saveRD} disabled={reviewSaving}>
                  {reviewSaving ? "Saving…" : "💾 Save Review Record"}
                </button>
              </div>

            </div>
          );
        })()}

        {activeTab === "submissions" && (
          <div style={{ maxWidth: 700 }}>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>📥 Submissions{nursery ? ` — ${nursery.label}` : ''}</div>
            {candidates.length === 0 && <div style={{ color: "#8a9eb0", fontSize: 14 }}>No candidates added yet.</div>}
            {candidates.map(c => {
              const ds = getDocStatus(c);
              const docs = getRequiredDocs(c.roleId);
              return (
                <div key={c.id} className="card" style={{ padding: "16px 20px", marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{c.name}</div>
                      <span className="chip" style={{ background: "#e8eef3", color: "#4a6072", border: "1px solid #d1d9e0", marginTop: 4, display: "inline-block" }}>{c.roleLabel}</span>
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {c.submissionReceived ? <span className="doc-status-badge status-uploaded" style={{ padding: "4px 12px" }}>✅ {new Date(c.submission?.submittedAt).toLocaleDateString("en-GB")}</span> : <span className="doc-status-badge status-follow" style={{ padding: "4px 12px" }}>⏳ Pending</span>}
                      {ds?.toFollow > 0 && <span className="doc-status-badge status-follow" style={{ padding: "4px 12px" }}>📁 {ds.toFollow} to follow</span>}
                      {ds?.missing > 0 && <span className="doc-status-badge status-missing" style={{ padding: "4px 12px" }}>⚠️ {ds.missing} missing</span>}
                    </div>
                  </div>
                  {c.submissionReceived && c.submission?.docMeta && <div style={{ background: "#f8fafc", borderRadius: 8, padding: "10px 14px", marginBottom: 10 }}><DocSummary docs={docs} docStates={c.submission.docMeta} /></div>}
                  {!c.submissionReceived && c.portalUrl && <div className="link-box"><span className="link-text">{c.portalUrl}</span><button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => copyLink(c)}>{copiedId === c.id ? "✓ Copied" : "Copy"}</button><button className="btn btn-primary" style={{ fontSize: 12, background: accentColor }} onClick={() => openPortal(c)}>Preview</button></div>}
                  {c.submissionReceived && (<div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    <button className="btn btn-primary" style={{ fontSize: 12, background: getNursery(c._nurseryId || access?.nurseryId)?.color || '#1a5f7a' }} onClick={() => { setSelectedCand(c); setActiveTab("analysis"); analyseCandidate(c); }}>View & Analyse →</button>
                    <button className="btn btn-ghost" style={{ fontSize: 12, borderColor: "#1a5f7a", color: "#1a5f7a" }} onClick={() => openReview(c)}>📝 Review</button>
                    <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => generateApplicationPDF(c.submission, getNursery(c._nurseryId || access?.nurseryId), getRoleConfig(c.roleId))}>📋 Application PDF</button>
                    <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => generateHealthPDF(c.submission, getNursery(c._nurseryId || access?.nurseryId))}>🏥 Health PDF</button>
                  </div>)}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 460 }}>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>Add Candidate</div>
            <div style={{ fontSize: 13, color: "#7a95a8", marginBottom: 20, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: accentColor }} />{nursery?.label || ''}
            </div>
            <div style={{ marginBottom: 14 }}><label className="form-label">Candidate Full Name *</label><input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Full name" /></div>
            <div style={{ marginBottom: 14 }}>
              <label className="form-label">Role Applied For *</label>
              <select className="form-select" value={form.roleId} onChange={e => setForm(p => ({ ...p, roleId: e.target.value }))}>
                {ROLES.map(r => <option key={r.id} value={r.id}>{r.label}{!r.showQualifications ? " (no quals)" : ""}</option>)}
              </select>
            </div>
            {(isNursery || isSite) && (
            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Site *</label>
              <select className="form-select" value={form.siteId} onChange={e => setForm(p => ({ ...p, siteId: e.target.value }))} disabled={isSite}>
                <option value="">Select site…</option>
                {getSitesFor(access.nurseryId).map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>)}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#4a6072", marginBottom: 5 }}>Docs this candidate will be asked for:</div>
              <div style={{ background: "#f0f4f8", borderRadius: 8, padding: "8px 12px" }}>
              <div style={{ marginTop: 8, background: "#f0f4f8", borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#4a6072", marginBottom: 5 }}>Documents this candidate will be asked for:</div>
                {getRequiredDocs(form.roleId).map(d => (
                  <div key={d.id} style={{ fontSize: 12, color: d.required ? "#2d4050" : "#8a9eb0", marginBottom: 2 }}>{d.icon} {d.label}{d.required ? <span style={{ color: "#e05252" }}> *</span> : <span style={{ color: "#8a9eb0" }}> (optional)</span>}</div>
                ))}
              </div>
            </div>
            <div className="warn-banner" style={{ marginBottom: 20 }}>🔗 A unique link for <strong>{access?.level === 'nursery' || access?.level === 'site' ? (getNursery(access.nurseryId)?.label || 'the nursery') : 'the nursery'}</strong> will be generated and shared with the candidate.</div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAdd} disabled={!form.name.trim()} style={{ background: accentColor }}>Generate Link & Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
