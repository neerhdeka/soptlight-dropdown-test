import { useState, useEffect, useRef, useCallback } from "react";

/* ── Design Tokens ── */
const c = {
  darkSlate: "#212c40",
  dimGray: "#4f5867",
  lightSlate: "#8b919b",
  royalBlue: "#126dfe",
  white: "#fff",
  whitesmoke: "#f8f8f9",
  lightGray: "#d5d7da",
  border: "rgba(3, 16, 38, 0.17)",
  bgSubtle: "rgba(3, 16, 38, 0.03)",
  bgMuted: "rgba(3, 16, 38, 0.05)",
  chipBg: "rgba(3, 16, 38, 0.07)",
  ghostWhite: "#f0f1f8",
};

const makePlaceholder = (seed, label) => {
  const palettes = [
    ["#c9b99a", "#8b7355"], ["#a8b8c8", "#5a7a9a"], ["#b8c4a8", "#6a8a5a"],
    ["#c8a8b8", "#8a5a7a"], ["#c4b8a8", "#7a6a5a"], ["#a8c4c8", "#5a8a8a"],
    ["#c8c4a8", "#8a8a5a"], ["#b8a8c8", "#6a5a8a"], ["#c8b8a8", "#8a7a6a"],
    ["#a8c8b8", "#5a8a7a"], ["#c8c8a8", "#8a8a6a"], ["#b8c8c8", "#6a8a8a"],
  ];
  const idx = seed % palettes.length;
  const [bg, fg] = palettes[idx];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='320'><rect width='400' height='320' fill='${bg}'/><rect x='40' y='60' width='320' height='200' rx='4' fill='${fg}' opacity='0.2'/><rect x='80' y='100' width='240' height='12' rx='6' fill='${fg}' opacity='0.4'/><rect x='100' y='124' width='200' height='8' rx='4' fill='${fg}' opacity='0.3'/><rect x='90' y='144' width='220' height='8' rx='4' fill='${fg}' opacity='0.25'/><rect x='110' y='164' width='180' height='8' rx='4' fill='${fg}' opacity='0.3'/><rect x='80' y='184' width='160' height='8' rx='4' fill='${fg}' opacity='0.2'/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const sampleAssets = [
  { img: "https://picsum.photos/id/24/400/320", title: "Reading by the Window", desc: "Soft morning light falls across open pages", badge: "JPG" },
  { img: "https://picsum.photos/id/42/400/320", title: "Typewriter on the Desk", desc: "Vintage keys and blank paper awaiting words", badge: "JPG" },
  { img: "https://picsum.photos/id/48/400/320", title: "Letters on the Table", desc: "Handwritten notes scattered in afternoon light", badge: "PDF" },
  { img: "https://picsum.photos/id/64/400/320", title: "Woman in Quiet Thought", desc: "Contemplative mood against a muted backdrop", badge: "JPG" },
  { img: "https://picsum.photos/id/75/400/320", title: "Books on the Floor", desc: "A stack of well-loved novels, softly lit", badge: "JPG" },
  { img: "https://picsum.photos/id/96/400/320", title: "Late Night Pages", desc: "Warm lamp glow over an open chapter", badge: "MP4" },
  { img: "https://picsum.photos/id/106/400/320", title: "Pen and Manuscript", desc: "The texture of ink on aged paper", badge: "JPG" },
  { img: "https://picsum.photos/id/112/400/320", title: "Morning Tea and a Book", desc: "A quiet ritual before the world wakes up", badge: "JPG" },
  { img: "https://picsum.photos/id/119/400/320", title: "Shadow and Light Study", desc: "Dramatic contrast through a venetian blind", badge: "PNG" },
  { img: "https://picsum.photos/id/137/400/320", title: "Fallen Bookmarks", desc: "Ribbons and dog-ears tell a reader's story", badge: "JPG" },
  { img: "https://picsum.photos/id/145/400/320", title: "Hands Turning a Page", desc: "Close-up of a reader mid-sentence", badge: "MP4" },
  { img: "https://picsum.photos/id/159/400/320", title: "Bookshelf Portrait", desc: "Spines of different sizes, colours and eras", badge: "JPG" },
  { img: "https://picsum.photos/id/163/400/320", title: "The Worn Spine", desc: "A beloved book held together by memory", badge: "JPG" },
  { img: "https://picsum.photos/id/177/400/320", title: "Afternoon in the Rye", desc: "Golden hour filtering through tall grass", badge: "JPG" },
  { img: "https://picsum.photos/id/184/400/320", title: "Notes in the Margin", desc: "Pencilled thoughts beside printed words", badge: "PDF" },
];
const navItems = ["Home", "Assets", "Collections", "Guidelines", "Studio", "Workflow", "Content Workflow", "Custom"];
const filterItems = ["Smart filter", "Smart filter", "Advanced", "Color", "Tags"];
const recentSearches = ["legal", "Pancakes", "de", "standard", "SKU"];
const recentAiSearches = ["woman with umbrella in field", "minimalist office interior", "aerial city landscape at night", "product on white background"];

/* ── Icons ── */
const SearchIcon = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);
const BellIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f5867" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);
const UploadIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);
const ChevronDown = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#4f5867" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const ChevronLeft = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4f5867" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
);
const ChevronRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4f5867" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
);
const SortIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4f5867" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="9" y2="18" />
  </svg>
);
const GridIcon = ({ active }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill={active ? "#fff" : "#4f5867"} stroke="none">
    <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);
const ListIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4f5867" strokeWidth="2">
    <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);
const CopyIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4f5867" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);
const ZoomIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4f5867" strokeWidth="2">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" /><line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);
const FilterIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4f5867" strokeWidth="2">
    <line x1="4" y1="6" x2="16" y2="6" /><line x1="8" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="16" y2="18" />
  </svg>
);
const SmartFilterIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4f5867" strokeWidth="1.5">
    <path d="M3 6h18M6 12h12M9 18h6" />
  </svg>
);
const MoreIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="#4f5867" stroke="none">
    <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
  </svg>
);
const HeartIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4f5867" strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);
const ClockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b919b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 15" />
  </svg>
);
const SparkleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M12 3 L13.5 8.5 L19 10 L13.5 11.5 L12 17 L10.5 11.5 L5 10 L10.5 8.5 Z" fill="#6b7fce" stroke="#6b7fce" strokeWidth="0.5" strokeLinejoin="round" />
    <path d="M19 3 L19.8 5.2 L22 6 L19.8 6.8 L19 9 L18.2 6.8 L16 6 L18.2 5.2 Z" fill="#a0aadd" stroke="#a0aadd" strokeWidth="0.5" strokeLinejoin="round" />
  </svg>
);
const ImageUploadIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#8b919b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);
const TitleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="4 7 4 4 20 4 20 7" /><line x1="9" y1="20" x2="15" y2="20" /><line x1="12" y1="4" x2="12" y2="20" />
  </svg>
);
const DescIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="15" y2="18" />
  </svg>
);
const HelpIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8b919b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);
const ArrowUpIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="18 15 12 9 6 15" /></svg>
);
const ArrowDownIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9" /></svg>
);
const EnterIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 10 4 15 9 20" /><path d="M20 4v7a4 4 0 0 1-4 4H4" /></svg>
);

/* ── Logo ── */
const BynderLogo = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
    <svg width="26" height="26" viewBox="0 0 40 40" fill="none">
      <path d="M20 4C11.163 4 4 11.163 4 20s7.163 16 16 16 16-7.163 16-16S28.837 4 20 4zm-2 22.5l-6-6 2.121-2.121L18 22.258l7.879-7.879L28 16.5l-10 10z" fill={c.royalBlue} />
    </svg>
  </div>
);

/* ── Toggle ── */
const Toggle = ({ on, onChange }) => (
  <div
    onClick={() => onChange(!on)}
    style={{
      width: 36, height: 22, borderRadius: 11,
      backgroundColor: on ? c.royalBlue : "#c8cdd6",
      position: "relative", cursor: "pointer",
      transition: "background 0.2s", flexShrink: 0,
    }}
  >
    <div style={{
      position: "absolute", width: 18, height: 18, borderRadius: "50%",
      backgroundColor: c.white, top: 2,
      left: on ? 16 : 2, transition: "left 0.2s",
      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
    }} />
  </div>
);

/* ── Kbd badge ── */
const KbdBadge = ({ children }) => (
  <div style={{
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    padding: "1px 5px", border: `1px solid ${c.border}`,
    borderRadius: 4, backgroundColor: c.bgSubtle,
    fontSize: 11, color: c.dimGray, fontWeight: 500, lineHeight: "16px",
  }}>{children}</div>
);

const IconBadge = ({ children }) => (
  <div style={{
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    width: 20, height: 20, border: `1px solid ${c.border}`,
    borderRadius: 4, backgroundColor: c.bgSubtle, color: c.dimGray,
  }}>{children}</div>
);

/* ── Search result data ── */
const collectionResults = [
  { id: 1, title: "In the Rye", sub: "15 files", img: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=80&h=80&fit=crop&auto=format" },
  { id: 2, title: "Morning Light", sub: "12 files", img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=80&h=80&fit=crop&auto=format" },
  { id: 3, title: "Written Words", sub: "48 files", img: "https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?w=80&h=80&fit=crop&auto=format" },
  { id: 4, title: "Quiet Hours", sub: "6 files", img: "https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=80&h=80&fit=crop&auto=format" },
];
const guidelineResults = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  title: ["Random name of the Page ", "highlighted", " with search term and the corresponding result for the search"],
}));
const metaResults = Array.from({ length: 3 }, (_, i) => ({
  id: i + 1, label: `Metaproperty ${i + 1}`,
}));
const tagResults = [
  { id: 1, label: "reading", count: 12 }, { id: 2, label: "books", count: 8 },
  { id: 3, label: "typewriter", count: 3 }, { id: 4, label: "morning", count: 6 },
  { id: 5, label: "light", count: 14 }, { id: 6, label: "manuscript", count: 4 },
  { id: 7, label: "vintage", count: 9 }, { id: 8, label: "shadow", count: 5 },
  { id: 9, label: "pages", count: 11 }, { id: 10, label: "letters", count: 7 },
];

/* ── Icon placeholders ── */
const FilePageIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={c.lightSlate} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
  </svg>
);
const MetaIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={c.lightSlate} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
  </svg>
);
const TagIcon2 = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>
  </svg>
);

/* ── Highlighted text helper ── */
const HighlightedText = ({ parts, baseStyle = {} }) => (
  <span style={{ fontSize: 13, color: c.lightSlate, lineHeight: "18px", ...baseStyle }}>
    {parts.map((part, i) =>
      i === 1
        ? <strong key={i} style={{ color: c.dimGray, fontWeight: 600 }}>{part}</strong>
        : <span key={i}>{part}</span>
    )}
  </span>
);

/* ── Scrollable result section ── */
const ITEM_H = 56;
const ResultSection = ({ title, count, items, renderItem }) => {
  const visibleHeight = items.length <= 2 ? Math.max(items.length * ITEM_H, 96) : 3 * ITEM_H;
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "8px 4px",
      }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: c.darkSlate }}>{title}</span>
        <button style={{
          fontSize: 14, color: c.dimGray, background: "none", border: "none",
          cursor: "pointer", padding: "0 4px",
        }}>View all ({count})</button>
      </div>
      <div style={{ overflowY: "auto", height: visibleHeight, paddingLeft: 16, paddingRight: 16 }}>
        {items.map((item, i) => renderItem(item, i))}
      </div>
    </div>
  );
};

/* ── Tag chip ── */
const TagChip = ({ label, count }) => (
  <div style={{
    display: "inline-flex", alignItems: "center", gap: 4,
    padding: "0 8px", height: 32, borderRadius: 9999,
    backgroundColor: c.chipBg, cursor: "pointer", fontSize: 13, color: c.darkSlate,
  }}>
    <span style={{ color: c.dimGray, display: "flex" }}><TagIcon2 /></span>
    <span>{label}</span>
    <span style={{
      fontSize: 11, color: c.white, backgroundColor: c.lightSlate,
      borderRadius: 9999, padding: "0 5px", lineHeight: "18px", fontWeight: 600,
    }}>{count}</span>
  </div>
);

/* ── Hover row helper ── */
const HoverRow = ({ children, style = {} }) => {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "8px", borderRadius: 8, cursor: "pointer",
        backgroundColor: hov ? c.bgSubtle : "transparent",
        transition: "background 0.1s", height: ITEM_H, boxSizing: "border-box",
        ...style,
      }}
    >{children}</div>
  );
};

const scopeExtensionGroups = [
  { cat: "Images",    icon: "🖼️",  exts: ["JPG","PNG","SVG","JPEG","WEBP","GIF","TIFF","RAW","AVIF"] },
  { cat: "Video",     icon: "🎬",  exts: ["MP4","MOV","AVI","WEBM","MKV"] },
  { cat: "Documents", icon: "📄",  exts: ["PDF","DOCX","XLSX","PPTX","TXT"] },
  { cat: "Design",    icon: "✏️",  exts: ["PSD","AI","EPS","INDD","SKETCH"] },
];

/* ── File Type Dropdown ── */
const FileTypeDropdown = ({ activeExts, onToggle, onClear }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const label = activeExts.size === 0
    ? "File type"
    : activeExts.size === 1
      ? [...activeExts][0]
      : `${[...activeExts][0]} +${activeExts.size - 1}`;

  const hasSelection = activeExts.size > 0;

  return (
    <div ref={ref} style={{ position: "relative", flexShrink: 0 }}>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: "flex", alignItems: "center", gap: 5,
          padding: "0 10px", height: 30, borderRadius: 6,
          border: hasSelection ? `1px solid rgba(18,109,254,0.35)` : `1px solid ${c.border}`,
          backgroundColor: hasSelection ? "rgba(18,109,254,0.07)" : c.bgSubtle,
          cursor: "pointer", fontSize: 13, fontWeight: hasSelection ? 600 : 500,
          color: hasSelection ? c.royalBlue : c.darkSlate,
          fontFamily: "inherit", maxWidth: 180, transition: "all 0.12s",
        }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 120 }}>{label}</span>
        {hasSelection
          ? <button onClick={e => { e.stopPropagation(); onClear(); }} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(18,109,254,0.5)", fontSize: 14, padding: 0, display: "flex", alignItems: "center", marginLeft: 2 }}>×</button>
          : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ transition: "transform 0.15s", transform: open ? "rotate(180deg)" : "rotate(0deg)", flexShrink: 0 }}><polyline points="6 9 12 15 18 9"/></svg>
        }
      </button>

      {/* Dropdown panel */}
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", right: 0,
          background: c.white, borderRadius: 10,
          border: `1px solid ${c.border}`,
          boxShadow: "0 8px 32px rgba(3,16,38,0.16), 0 2px 8px rgba(3,16,38,0.08)",
          zIndex: 400, width: 260, overflow: "hidden",
          animation: "ftPanelIn 0.12s ease",
        }}>
          <style>{`@keyframes ftPanelIn { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }`}</style>

          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px 8px", borderBottom: `1px solid ${c.border}` }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: c.darkSlate }}>File type</span>
            {activeExts.size > 0 && (
              <button onClick={onClear} style={{ fontSize: 12, color: c.lightSlate, background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>Clear all</button>
            )}
          </div>

          {/* Groups */}
          <div style={{ maxHeight: 280, overflowY: "auto" }}>
            {scopeExtensionGroups.map(group => (
              <div key={group.cat}>
                {/* Category label */}
                <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px 4px", fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: c.lightSlate }}>
                  <span>{group.icon}</span> {group.cat}
                </div>
                {/* Extension rows */}
                <div style={{ padding: "0 8px 6px" }}>
                  {group.exts.map(ext => {
                    const active = activeExts.has(ext);
                    return (
                      <div
                        key={ext}
                        onClick={() => onToggle(ext)}
                        style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          padding: "6px 8px", borderRadius: 6, cursor: "pointer",
                          backgroundColor: active ? "rgba(18,109,254,0.06)" : "transparent",
                          transition: "background 0.1s",
                        }}
                        onMouseEnter={e => { if (!active) e.currentTarget.style.backgroundColor = c.bgSubtle; }}
                        onMouseLeave={e => { if (!active) e.currentTarget.style.backgroundColor = "transparent"; }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          {/* Checkbox */}
                          <div style={{
                            width: 16, height: 16, borderRadius: 4,
                            border: active ? "none" : `1.5px solid rgba(3,16,38,0.2)`,
                            backgroundColor: active ? c.royalBlue : "transparent",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            flexShrink: 0, transition: "all 0.12s",
                          }}>
                            {active && <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5"><polyline points="20 6 9 17 4 12"/></svg>}
                          </div>
                          <span style={{ fontSize: 13, fontWeight: active ? 600 : 400, color: active ? c.royalBlue : c.darkSlate }}>{ext}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div style={{ padding: "10px 14px", borderTop: `1px solid ${c.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 12, color: c.lightSlate }}>
              {activeExts.size > 0 ? <><strong style={{ color: c.darkSlate }}>{activeExts.size}</strong> selected</> : "None selected"}
            </span>
            <button
              onClick={() => setOpen(false)}
              style={{ padding: "5px 14px", borderRadius: 6, border: "none", background: c.royalBlue, color: "#fff", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}
            >Apply</button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Search Dropdown ── */
const SearchDropdown = ({ onClose }) => {
  const [aiSearch, setAiSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [activeExts, setActiveExts] = useState(new Set());
  const inputRef = useRef(null);
  const q = query.trim().toLowerCase();
  const hasQuery = q.length > 0;
  const hasFilters = activeExts.size > 0;
  const showResults = hasQuery || hasFilters;

  const toggleExt = (ext) => {
    setActiveExts(prev => {
      const next = new Set(prev);
      next.has(ext) ? next.delete(ext) : next.add(ext);
      return next;
    });
  };
  const clearExts = () => setActiveExts(new Set());

  // Filter assets
  const filteredAssets = showResults
    ? sampleAssets.filter(a => {
        const matchQ = !hasQuery || a.title.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q);
        const matchExt = activeExts.size === 0 || activeExts.has(a.badge);
        return matchQ && matchExt;
      })
    : [];

  const highlight = (text) => {
    const idx = text.toLowerCase().indexOf(q);
    if (idx === -1 || !hasQuery) return [text, "", ""];
    return [text.slice(0, idx), text.slice(idx, idx + q.length), text.slice(idx + q.length)];
  };

  const filteredCollections = showResults
    ? collectionResults.filter(col => !hasQuery || col.title.toLowerCase().includes(q))
    : [];

  const filteredTags = showResults
    ? tagResults.filter(t => !hasQuery || t.label.toLowerCase().includes(q))
    : [];

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  return (
    <div style={{
      width: "min(866px, calc(100vw - 96px))",
      backgroundColor: c.white,
      borderRadius: 10,
      boxShadow: "0 8px 32px rgba(3,16,38,0.14), 0 2px 8px rgba(3,16,38,0.08)",
      border: `1px solid ${c.border}`,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      maxHeight: 672,
    }}>

      {/* ── Search input row ── */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "12px 16px",
        borderBottom: `1px solid ${c.border}`,
        flexShrink: 0,
      }}>
        <span style={{ color: c.lightSlate, display: "flex", flexShrink: 0 }}>
          <SearchIcon size={18} />
        </span>

        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === "Escape" && onClose()}
          placeholder="Search something..."
          style={{
            flex: 1, border: "none", outline: "none",
            fontSize: 15, color: c.darkSlate,
            backgroundColor: "transparent", fontFamily: "inherit",
            lineHeight: "20px", minWidth: 60,
          }}
        />

        {(query || hasFilters) && (
          <button onClick={() => { setQuery(""); clearExts(); }} style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            width: 24, height: 24, borderRadius: "50%", border: "none",
            backgroundColor: c.bgMuted, cursor: "pointer", color: c.lightSlate,
            fontSize: 13, flexShrink: 0,
          }}>✕</button>
        )}

        {/* File type dropdown — lives in input row, opens grouped multi-select panel */}
        <FileTypeDropdown activeExts={activeExts} onToggle={toggleExt} onClear={clearExts} />

        <button style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          width: 32, height: 32, borderRadius: 6,
          border: `1px solid ${c.border}`, backgroundColor: c.bgSubtle,
          cursor: "pointer", flexShrink: 0,
        }}>
          <ImageUploadIcon />
        </button>
      </div>

      {/* ── Body ── */}
      <div style={{ overflowY: "auto", overflowX: "hidden", padding: "16px 16px 8px 16px", ...(showResults && !aiSearch ? { flex: 1 } : {}) }}>

          {/* AI Search banner */}
          <div style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 16px", borderRadius: 8,
            backgroundColor: c.ghostWhite, marginBottom: 16,
          }}>
            <SparkleIcon />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, color: c.darkSlate, lineHeight: "20px" }}>Search images using AI</div>
              <div style={{ fontSize: 13, color: c.lightSlate, lineHeight: "18px", marginTop: 1 }}>Describe the image to search with AI</div>
            </div>
            <Toggle on={aiSearch} onChange={setAiSearch} />
          </div>

          {/* ── Search in — Title & Description only, no ext chips ── */}
          <div style={{ marginBottom: 4 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: c.darkSlate, lineHeight: "20px", padding: "8px 0" }}>
              Search in
            </div>
            <div style={{ display: "flex", gap: 6, padding: "8px 0 12px" }}>
              {[{ label: "Title", icon: <TitleIcon /> }, { label: "Description", icon: <DescIcon /> }].map(chip => (
                <div key={chip.label} style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "0 10px", height: 32, borderRadius: 9999,
                  backgroundColor: c.chipBg, cursor: "pointer",
                  fontSize: 13, color: c.darkSlate, fontWeight: 500,
                }}>
                  <span style={{ color: c.dimGray, display: "flex" }}>{chip.icon}</span>
                  {chip.label}
                </div>
              ))}
            </div>
          </div>

          {/* ── Empty state: Recents ── */}
          {!showResults && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: c.darkSlate, lineHeight: "20px", padding: "8px 0" }}>
                Recents
              </div>
              {(aiSearch ? recentAiSearches : recentSearches).map((item, i) => (
                <div
                  key={i}
                  style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 8px", cursor: "pointer", borderRadius: 6, transition: "background 0.1s" }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = c.bgSubtle}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}
                >
                  <ClockIcon />
                  <span style={{ fontSize: 15, color: c.darkSlate }}>{item}</span>
                </div>
              ))}
            </div>
          )}

          {/* ── Results ── */}
          {showResults && !aiSearch && (
            <>
              {/* Assets */}
              {filteredAssets.length > 0 && (
                <ResultSection title="Assets" count={filteredAssets.length} items={filteredAssets} renderItem={(item, i) => (
                  <HoverRow key={i}>
                    <img src={item.img} alt="" style={{ width: 40, height: 40, borderRadius: 6, objectFit: "cover", flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 15, color: c.darkSlate, lineHeight: "20px" }}>
                        {highlight(item.title).map((part, pi) =>
                          pi === 1 ? <strong key={pi} style={{ color: c.darkSlate, fontWeight: 700 }}>{part}</strong> : <span key={pi}>{part}</span>
                        )}
                      </div>
                      <span style={{ fontSize: 13, color: c.lightSlate, lineHeight: "18px" }}>
                        {highlight(item.desc).map((part, pi) =>
                          pi === 1 ? <strong key={pi} style={{ color: c.dimGray, fontWeight: 600 }}>{part}</strong> : <span key={pi}>{part}</span>
                        )}
                      </span>
                    </div>
                    <div style={{
                      fontSize: 11, fontWeight: 600, color: c.darkSlate,
                      border: `1px solid ${c.border}`, borderRadius: 4,
                      padding: "2px 6px", flexShrink: 0, lineHeight: "16px",
                    }}>{item.badge}</div>
                  </HoverRow>
                )} />
              )}

              {/* Collections */}
              {filteredCollections.length > 0 && (
                <ResultSection title="Collections" count={filteredCollections.length} items={filteredCollections} renderItem={item => (
                  <HoverRow key={item.id}>
                    <img src={item.img} alt="" style={{ width: 40, height: 40, borderRadius: 6, objectFit: "cover", flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, color: c.darkSlate, lineHeight: "20px" }}>{item.title}</div>
                      <div style={{ fontSize: 13, color: c.dimGray, lineHeight: "18px" }}>{item.sub}</div>
                    </div>
                  </HoverRow>
                )} />
              )}

              {/* Guidelines and landing pages */}
              <ResultSection title="Guidelines and landing pages" count={12} items={guidelineResults} renderItem={item => (
                <HoverRow key={item.id}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 6, flexShrink: 0,
                    backgroundColor: c.bgMuted, display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <FilePageIcon />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <HighlightedText parts={item.title} baseStyle={{ fontSize: 15, color: c.darkSlate }} />
                  </div>
                </HoverRow>
              )} />

              {/* Metaproperties */}
              <ResultSection title="Metaproperties" count={3} items={metaResults} renderItem={item => (
                <HoverRow key={item.id}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 6, flexShrink: 0,
                    backgroundColor: c.bgMuted, display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <MetaIcon />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, color: c.darkSlate, lineHeight: "20px" }}>{item.label}</div>
                  </div>
                </HoverRow>
              )} />

              {/* Tags */}
              {filteredTags.length > 0 && (
                <div style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0" }}>
                    <span style={{ fontSize: 15, fontWeight: 600, color: c.darkSlate }}>Tags</span>
                    <button style={{ fontSize: 14, color: c.dimGray, background: "none", border: "none", cursor: "pointer" }}>
                      View all ({filteredTags.length})
                    </button>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "8px 0" }}>
                    {filteredTags.map(tag => <TagChip key={tag.id} label={tag.label} count={tag.count} />)}
                  </div>
                </div>
              )}

              {/* No results */}
              {filteredAssets.length === 0 && filteredCollections.length === 0 && filteredTags.length === 0 && (
                <div style={{ padding: "32px 0", textAlign: "center", color: c.lightSlate, fontSize: 14 }}>
                  No results found{hasQuery ? ` for "${query}"` : ""}{activeExts.size > 0 ? ` with selected file types` : ""}
                </div>
              )}
            </>
          )}
      </div>

      {/* ── Footer ── */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 24px", borderTop: `1px solid ${c.border}`, flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
          <HelpIcon />
          <span style={{ fontSize: 13, color: c.lightSlate }}>Help</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <IconBadge><ArrowUpIcon /></IconBadge>
            <IconBadge><ArrowDownIcon /></IconBadge>
            <span style={{ fontSize: 12, color: c.lightSlate }}>Navigate</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <IconBadge><EnterIcon /></IconBadge>
            <span style={{ fontSize: 12, color: c.lightSlate }}>Select</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <KbdBadge>esc</KbdBadge>
            <span style={{ fontSize: 12, color: c.lightSlate }}>Close</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Asset Card ── */
const AssetCard = ({ image, title, desc, badge }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 6, border: `1px solid ${c.border}`,
        overflow: "hidden", backgroundColor: c.white,
        boxShadow: hovered ? "0 4px 16px rgba(3,16,38,0.12)" : "0px 0px 1px rgba(3,16,38,0.1)",
        cursor: "pointer", transition: "box-shadow 0.15s ease",
      }}
    >
      <div style={{ height: 160, position: "relative", overflow: "hidden" }}>
        {image
          ? <img src={image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          : <div style={{ width: "100%", height: "100%", backgroundColor: c.lightGray }} />
        }
        {hovered && (
          <div style={{ position: "absolute", inset: 0, padding: 10, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button style={{
                width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center",
                borderRadius: 5, border: "none", backgroundColor: "rgba(255,255,255,0.9)",
                cursor: "pointer", color: c.dimGray,
              }}><HeartIcon /></button>
              <div style={{ width: 28, height: 28, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.8)" }} />
            </div>
            {image && (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <div style={{
                  backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)",
                  borderRadius: 4, padding: "2px 6px", fontSize: 11,
                  fontWeight: 600, color: c.white, letterSpacing: "0.5px",
                }}>{badge}</div>
              </div>
            )}
          </div>
        )}
        {image && !hovered && (
          <div style={{
            position: "absolute", bottom: 10, right: 10,
            backgroundColor: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)",
            borderRadius: 4, padding: "2px 6px", fontSize: 11,
            fontWeight: 600, color: c.white, letterSpacing: "0.5px",
          }}>{badge}</div>
        )}
      </div>
      <div style={{ padding: "10px 14px 12px", borderTop: `1px solid ${c.border}` }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: c.darkSlate, marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</div>
        <div style={{ fontSize: 13, color: c.dimGray, lineHeight: "18px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{desc}</div>
      </div>
    </div>
  );
};

/* ── Main ── */
export default function AssetBank() {
  const [activeNav, setActiveNav] = useState("Assets");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchWrapRef = useRef(null);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        e.preventDefault();
        openSearch();
      }
      if (e.key === "Escape") closeSearch();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openSearch, closeSearch]);

  useEffect(() => {
    if (!searchOpen) return;
    const onDown = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) closeSearch();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [searchOpen, closeSearch]);

  return (
    <div style={{ fontFamily: "'Inter','Helvetica Neue',sans-serif", backgroundColor: c.white, minHeight: "100vh", width: "100%", overflowX: "hidden", color: c.darkSlate, fontSize: 14 }}>

      {/* Font injection + global reset */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { width: 100%; height: 100%; overflow-x: hidden; }
        body { margin: 0; }
      `}</style>

      {/* Backdrop + Dropdown rendered at root so fixed positioning works correctly */}
      {searchOpen && (
        <>
          <div onClick={closeSearch} style={{ position: "fixed", inset: 0, zIndex: 400, background: "rgba(3,16,38,0.4)", backdropFilter: "blur(2px)" }} />
          <div ref={searchWrapRef} style={{ position: "fixed", inset: 0, zIndex: 500, pointerEvents: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ pointerEvents: "auto" }}>
              <SearchDropdown onClose={closeSearch} />
            </div>
          </div>
        </>
      )}

      {/* ── HEADER ── */}
      <div style={{ borderBottom: `1px solid ${c.border}`, backgroundColor: c.white, position: "sticky", top: 0, zIndex: 100 }}>

        {/* Top bar */}
        <div style={{ display: "flex", alignItems: "center", padding: "0 48px", height: 64, gap: 16, width: "100%" }}>
          <div style={{ flex: 1 }}><BynderLogo /></div>

          {/* Search trigger */}
          <div ref={searchWrapRef} style={{ flex: 2, minWidth: 0 }}>
            <div
              onClick={openSearch}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                backgroundColor: searchOpen ? c.white : c.whitesmoke,
                border: `1px solid ${searchOpen ? c.royalBlue : c.border}`,
                borderRadius: 6,
                padding: "0 12px", height: 40, cursor: "text",
                transition: "border-color 0.15s",
                boxShadow: searchOpen ? `0 0 0 3px rgba(18,109,254,0.1)` : "none",
              }}
            >
              <span style={{ color: searchOpen ? c.royalBlue : c.lightSlate, display: "flex", transition: "color 0.15s" }}>
                <SearchIcon />
              </span>
              <span style={{ flex: 1, color: c.lightSlate, fontSize: 15 }}>Search</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: c.lightSlate, display: "flex" }}><ImageUploadIcon /></span>
                <div style={{
                  border: `1px solid ${c.border}`, borderRadius: 4,
                  padding: "1px 6px", fontSize: 12,
                  color: c.dimGray, backgroundColor: c.white, fontWeight: 500,
                }}>/</div>
              </div>
            </div>
          </div>

          {/* Right icons */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
            <button style={{
              width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center",
              background: "none", border: "none", cursor: "pointer", borderRadius: 6,
              color: c.dimGray, position: "relative",
            }}>
              <BellIcon />
              <span style={{
                position: "absolute", top: 8, right: 8, width: 8, height: 8,
                borderRadius: "50%", backgroundColor: c.royalBlue, border: `2px solid ${c.white}`,
              }} />
            </button>
            <div style={{
              width: 40, height: 40, borderRadius: "50%", backgroundColor: c.bgMuted,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 600, fontSize: 15, color: c.darkSlate, cursor: "pointer",
            }}>M</div>
          </div>
        </div>

        {/* Nav bar */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 48px", height: 48, borderTop: `1px solid ${c.border}`,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            {navItems.map(item => (
              <button
                key={item}
                onClick={() => setActiveNav(item)}
                style={{
                  padding: "0 12px", height: 36, borderRadius: 6, border: "none", cursor: "pointer",
                  fontSize: 14, fontWeight: activeNav === item ? 500 : 400,
                  color: activeNav === item ? c.darkSlate : c.dimGray,
                  backgroundColor: activeNav === item ? c.bgMuted : "transparent",
                  whiteSpace: "nowrap",
                }}
              >{item}</button>
            ))}
            <button style={{
              padding: "0 10px", height: 36, borderRadius: 6, border: "none", cursor: "pointer",
              fontSize: 14, color: c.dimGray, backgroundColor: "transparent",
              display: "flex", alignItems: "center", gap: 5,
            }}>
              <MoreIcon /><span>More</span><ChevronDown />
            </button>
          </div>
          <button style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "0 14px", height: 36, backgroundColor: c.royalBlue,
            color: c.white, border: "none", borderRadius: 6,
            fontSize: 14, fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap",
          }}>
            <UploadIcon /> Upload media
          </button>
        </div>

        {/* Filter bar */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 48px", height: 46, borderTop: `1px solid ${c.border}`,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            {filterItems.map((f, i) => (
              <button key={i} style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "0 10px", height: 30, borderRadius: 6,
                border: `1px solid ${c.border}`,
                backgroundColor: c.bgSubtle, cursor: "pointer",
                fontSize: 13, color: c.dimGray, whiteSpace: "nowrap",
              }}>
                <SmartFilterIcon /><span>{f}</span><ChevronDown size={10} />
              </button>
            ))}
            <div style={{ width: 1, height: 18, background: c.border, margin: "0 4px" }} />
            <button style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: 28, height: 28, borderRadius: 6, border: `1px solid ${c.border}`,
              backgroundColor: c.bgSubtle, cursor: "pointer", color: c.dimGray,
            }}><ChevronLeft /></button>
            <button style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: 28, height: 28, borderRadius: 6, border: `1px solid ${c.border}`,
              backgroundColor: c.bgSubtle, cursor: "pointer", color: c.dimGray,
            }}><ChevronRight /></button>
          </div>
          <button style={{
            display: "flex", alignItems: "center", gap: 5, padding: "0 10px", height: 30,
            borderRadius: 6, border: `1px solid ${c.border}`, backgroundColor: c.bgSubtle,
            cursor: "pointer", fontSize: 13, color: c.dimGray,
          }}>
            <FilterIcon /><span>Saved filters</span><ChevronDown size={10} />
          </button>
        </div>
      </div>

      {/* ── VIEW OPTIONS ── */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 48px", height: 56, borderBottom: `1px solid ${c.border}`,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex" }}>
            <div style={{
              backgroundColor: c.royalBlue, color: c.white,
              padding: "0 10px", height: 30, display: "flex", alignItems: "center",
              borderRadius: "6px 0 0 6px", fontSize: 13, fontWeight: 600,
            }}>98</div>
            <button style={{
              display: "flex", alignItems: "center", gap: 4, padding: "0 8px", height: 30,
              border: `1px solid ${c.border}`, borderLeft: "none", backgroundColor: c.bgSubtle,
              cursor: "pointer", fontSize: 13, borderRadius: "0 6px 6px 0", color: c.dimGray,
            }}>
              <span style={{ fontWeight: 500, color: c.darkSlate }}>87208</span>
              <span> results</span>
              <ChevronDown />
            </button>
          </div>
          <button style={{
            display: "flex", alignItems: "center", gap: 4, padding: "0 10px", height: 30,
            border: `1px solid ${c.border}`, borderRadius: 6, backgroundColor: c.bgSubtle,
            cursor: "pointer", fontSize: 13, color: c.dimGray,
          }}>
            <span>Order by date added</span><ChevronDown />
          </button>
          <button style={{
            width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center",
            border: `1px solid ${c.border}`, borderRadius: 6, color: c.dimGray,
            backgroundColor: c.bgSubtle, cursor: "pointer",
          }}><SortIcon /></button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button style={{
            width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center",
            border: `1px solid ${c.border}`, borderRadius: 6, backgroundColor: c.bgSubtle,
            cursor: "pointer", color: c.dimGray,
          }}><CopyIcon /></button>
          <button style={{
            width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center",
            border: `1px solid ${c.border}`, borderRadius: 6, backgroundColor: c.bgSubtle,
            cursor: "pointer", color: c.dimGray,
          }}><ZoomIcon /></button>
          <div style={{ display: "flex", border: `1px solid ${c.border}`, borderRadius: 6, overflow: "hidden" }}>
            <button style={{
              width: 32, height: 30, display: "flex", alignItems: "center", justifyContent: "center",
              backgroundColor: c.royalBlue, border: "none", cursor: "pointer", color: c.white,
            }}><GridIcon active /></button>
            <button style={{
              width: 32, height: 30, display: "flex", alignItems: "center", justifyContent: "center",
              backgroundColor: c.bgSubtle, border: "none", cursor: "pointer", color: c.dimGray,
            }}><ListIcon /></button>
          </div>
        </div>
      </div>

      {/* ── GRID ── */}
      <div style={{
        padding: "24px 48px",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
        gap: 16,
      }}>
        {sampleAssets.map((asset, i) => <AssetCard key={i} image={asset.img} title={asset.title} desc={asset.desc} badge={asset.badge} />)}
      </div>
    </div>
  );
}