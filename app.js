/* ===== Доска объявлений: логика сайта ===== */
(() => {
  "use strict";

  const C = window.APP_CONFIG;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const view = $("#view");

  /* ---------- Иконки (свои SVG, без внешних библиотек) ---------- */
  const ICONS = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    filter: '<path d="M3 5h18M6 12h12M10 19h4"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    flag: '<path d="M4 22V4m0 0h13l-2 4 2 4H4"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 20l1.1-4.6A8.4 8.4 0 1 1 21 11.5z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>',
    c_phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    c_scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    c_cake: '<path d="M4 21h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 16.5c1.3 0 2-.9 4-.9s2.7.9 4 .9 2-.9 4-.9 2.7.9 4 .9"/><path d="M12 12V8"/><path d="M12 8a1.5 1.5 0 0 1-1.5-1.5C10.5 5.5 12 4 12 4s1.5 1.5 1.5 2.5A1.5 1.5 0 0 1 12 8z"/>',
    c_cube: '<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    c_spool: '<path d="M6 3h12M6 21h12"/><rect x="8" y="5" width="8" height="14" rx="1"/><path d="M8 9h8M8 13h8"/>',
    c_shirt: '<path d="M20.4 6.6 16 4a4 4 0 0 1-8 0L3.6 6.6a1 1 0 0 0-.5 1.2l1.2 3.3a1 1 0 0 0 1.2.6L7 11v9a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-9l1.5.7a1 1 0 0 0 1.2-.6l1.2-3.3a1 1 0 0 0-.5-1.2z"/>',
    c_sofa: '<path d="M20 9V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v2"/><path d="M2 11a2 2 0 0 1 4 0v3h12v-3a2 2 0 0 1 4 0v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/><path d="M6 18v2M18 18v2"/>',
    c_blocks: '<rect x="3" y="12" width="8" height="8" rx="1"/><rect x="13" y="12" width="8" height="8" rx="1"/><rect x="8" y="3" width="8" height="8" rx="1"/>',
    c_palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16a6 6 0 0 0 6-6c0-4.9-4.5-8.6-10-8.6z"/>',
    c_spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
    c_box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    bag: '<path d="M5 8h14l-1.2 12.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    fire: '<path d="M12 22c4.4 0 7-2.9 7-6.6 0-3.4-2.3-5.6-4-7.4-.4 2-1.4 3.2-2.6 3.8.3-3.5-1.4-6.6-4.4-8.8.2 3.4-2.1 5.6-3.4 7.6A7.7 7.7 0 0 0 5 15.4C5 19.1 7.6 22 12 22z"/>',
    shop: '<path d="M3 9 4.5 4h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 6h.01M15 6h.01M9 10h.01M15 10h.01M9 14h.01M15 14h.01M10 22v-4h4v4"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    devices: '<rect x="2" y="4" width="14" height="10" rx="2"/><path d="M6 18h6M9 14v4"/><rect x="17" y="8" width="5" height="12" rx="1.5"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.8 10.5a1 1 0 0 1-1 .8H5.8a1 1 0 0 1-1-.8z"/><path d="M7 22h10"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
    truck: '<path d="M1 4h14v12H1zM15 9h4l4 4v3h-8z"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="18.5" r="2"/>',
    wallet: '<rect x="2" y="5" width="20" height="15" rx="2.5"/><path d="M2 10h20M16 15h2"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M1.5 21a7.5 7.5 0 0 1 15 0"/><path d="M16 3.2a4 4 0 0 1 0 7.6M22.5 21a7.5 7.5 0 0 0-4.5-6.9"/>',
    cart: '<circle cx="9.5" cy="20" r="1.6"/><circle cx="17.5" cy="20" r="1.6"/><path d="M2.5 3.5h2.6l2.4 11.6a1.8 1.8 0 0 0 1.8 1.4h8.4a1.8 1.8 0 0 0 1.8-1.4L21 7.5H6"/>',
    catalog: '<rect x="3" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2"/><circle cx="17.25" cy="17.25" r="3.9"/>',
    sell: '<rect x="3" y="3" width="18" height="18" rx="6"/><path d="M12 8v8M8 12h8"/>'
  };
  function svg(name) {
    const fill = name === "heartFill" ? "currentColor" : "none";
    const body = ICONS[name === "heartFill" ? "heart" : name] || "";
    return '<svg viewBox="0 0 24 24" fill="' + fill + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }
  function icon(name, cls) {
    const s = document.createElement("span");
    s.className = "ic" + (cls ? " " + cls : "");
    s.innerHTML = svg(name); // только наши константы, не данные пользователей
    return s;
  }

  /* ---------- Иллюстрации (свой векторный набор, одинаково выглядят на всех устройствах) ---------- */
  const ART_SH = '<radialGradient id="sh"><stop offset="0" stop-color="#0b1530" stop-opacity=".3"/><stop offset="1" stop-color="#0b1530" stop-opacity="0"/></radialGradient>';
  const lg = (id, a, b, x2, y2) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 === undefined ? 1 : x2) + '" y2="' + (y2 === undefined ? 1 : y2) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
  const ART = {
    phone: ['<clipPath id="cl"><rect x="52" y="16" width="56" height="120" rx="11"/></clipPath>' + lg("f", "#4b5160", "#14161c") + '<linearGradient id="sc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fa6ff"/><stop offset=".55" stop-color="#4b5cff"/><stop offset="1" stop-color="#b14dff"/></linearGradient>' + lg("gl", "#fff", "#fff", 1, 0),
      '<rect x="48" y="12" width="64" height="128" rx="14" fill="url(#f)"/><rect x="112" y="40" width="2.5" height="18" rx="1" fill="#2a2e38"/>' +
      '<rect x="52" y="16" width="56" height="120" rx="11" fill="url(#sc)"/><g clip-path="url(#cl)"><circle cx="62" cy="112" r="28" fill="#fff" opacity=".13"/><circle cx="102" cy="46" r="22" fill="#fff" opacity=".1"/><path d="M52 30 Q52 16 64 16 H78 L52 72 Z" fill="#fff" opacity=".16"/></g>' +
      '<rect x="70" y="21" width="20" height="6" rx="3" fill="#0d0f14"/><rect x="60" y="36" width="26" height="6" rx="3" fill="#fff" opacity=".9"/><rect x="60" y="46" width="16" height="3" rx="1.5" fill="#fff" opacity=".6"/>' +
      '<rect x="58" y="120" width="9" height="9" rx="3" fill="#fff" opacity=".9"/><rect x="70" y="120" width="9" height="9" rx="3" fill="#ffd166"/><rect x="82" y="120" width="9" height="9" rx="3" fill="#4ade80"/><rect x="94" y="120" width="9" height="9" rx="3" fill="#ff6b8a"/>' +
      ''],
    headphones: [lg("b", "#454b59", "#15171d", 0, 1) + lg("c", "#4a5060", "#101216") + lg("cu", "#666d7e", "#2b2f39"),
      '<path d="M38 94 V80 C38 46 58 28 80 28 C102 28 122 46 122 80 V94" fill="none" stroke="url(#b)" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M45 80 C45 52 61 37 80 37 C99 37 115 52 115 80" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="2"/>' +
      '<rect x="34" y="78" width="10" height="10" rx="3" fill="#2a2e38"/><rect x="116" y="78" width="10" height="10" rx="3" fill="#2a2e38"/>' +
      '<rect x="24" y="84" width="32" height="52" rx="15" fill="url(#c)"/><rect x="48" y="90" width="13" height="40" rx="6.5" fill="url(#cu)"/><rect x="30" y="92" width="6" height="30" rx="3" fill="#fff" opacity=".16"/><circle cx="40" cy="126" r="2.6" fill="#5b8cff"/>' +
      '<rect x="104" y="84" width="32" height="52" rx="15" fill="url(#c)"/><rect x="99" y="90" width="13" height="40" rx="6.5" fill="url(#cu)"/><rect x="110" y="92" width="6" height="30" rx="3" fill="#fff" opacity=".16"/><circle cx="120" cy="126" r="2.6" fill="#5b8cff"/>'],
    watch: [lg("bd", "#ffa46b", "#e2582a", 0, 1) + lg("cs", "#f1f4f9", "#9aa3b5"),
      '<path d="M63 12 H97 L94 44 H66 Z" fill="url(#bd)"/><path d="M66 112 H94 L97 140 H63 Z" fill="url(#bd)"/>' +
      '<circle cx="80" cy="124" r="2" fill="#b3441c"/><circle cx="80" cy="132" r="2" fill="#b3441c"/>' +
      '<rect x="109" y="62" width="6" height="14" rx="2.5" fill="#c3cad6"/><rect x="48" y="38" width="62" height="80" rx="21" fill="url(#cs)"/>' +
      '<rect x="54" y="44" width="50" height="68" rx="16" fill="#0b0d12"/>' +
      '<circle cx="79" cy="78" r="18" fill="none" stroke="#ff3b5c" stroke-opacity=".25" stroke-width="5"/><circle cx="79" cy="78" r="18" fill="none" stroke="#ff3b5c" stroke-width="5" stroke-linecap="round" stroke-dasharray="86 200" transform="rotate(-90 79 78)"/>' +
      '<circle cx="79" cy="78" r="11.5" fill="none" stroke="#a3ff3b" stroke-opacity=".25" stroke-width="5"/><circle cx="79" cy="78" r="11.5" fill="none" stroke="#a3ff3b" stroke-width="5" stroke-linecap="round" stroke-dasharray="52 200" transform="rotate(-90 79 78)"/>' +
      '<circle cx="79" cy="78" r="5" fill="none" stroke="#38d5ff" stroke-width="4"/>' +
      '<path d="M54 60 Q54 44 70 44 H84 L54 90 Z" fill="#fff" opacity=".08"/>'],
    laptop: [lg("ld", "#30343e", "#111318") + '<linearGradient id="sc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ec4899"/></linearGradient>' + lg("bs", "#eef1f7", "#a9b2c3", 0, 1),
      '<rect x="24" y="32" width="112" height="76" rx="8" fill="url(#ld)"/><rect x="30" y="38" width="100" height="64" rx="3" fill="url(#sc)"/>' +
      '<path d="M30 84 C56 66 82 100 130 72 V102 H30 Z" fill="#fff" opacity=".16"/><path d="M30 96 C60 82 90 106 130 88 V102 H30 Z" fill="#fff" opacity=".12"/>' +
      '<path d="M30 38 H74 L30 82 Z" fill="#fff" opacity=".1"/><circle cx="80" cy="35" r="1.2" fill="#5a5f6b"/>' +
      '<path d="M10 108 H150 L143 119 Q142 121 138 121 H22 Q18 121 17 119 Z" fill="url(#bs)"/><rect x="66" y="108" width="28" height="3.5" rx="1.75" fill="#8d96a8"/>'],
    gamepad: [lg("g", "#f6f8fc", "#b6bfd0", 0, 1),
      '<path d="M44 58 H116 C134 58 145 74 147 96 C149 117 140 130 127 130 C117 130 111 120 105 111 H55 C49 120 43 130 33 130 C20 130 11 117 13 96 C15 74 26 58 44 58 Z" fill="url(#g)" stroke="#97a1b6" stroke-width="1.5"/>' +
      '<rect x="70" y="64" width="20" height="4" rx="2" fill="#5b8cff"/>' +
      '<path d="M46 76 h8 v7 h7 v8 h-7 v7 h-8 v-7 h-7 v-8 h7 z" fill="#2b3040"/>' +
      '<circle cx="112" cy="76" r="5" fill="#4ade80"/><circle cx="122" cy="87" r="5" fill="#f87171"/><circle cx="112" cy="98" r="5" fill="#60a5fa"/><circle cx="102" cy="87" r="5" fill="#f472b6"/>' +
      '<circle cx="66" cy="106" r="9" fill="#2b3040"/><circle cx="66" cy="106" r="5.5" fill="#434a5e"/><circle cx="94" cy="106" r="9" fill="#2b3040"/><circle cx="94" cy="106" r="5.5" fill="#434a5e"/>' +
      '<path d="M30 70 C36 63 44 62 52 62" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>'],
    bag: [lg("bg", "#323848", "#0e1016") + lg("hd", "#f3dbb3", "#c49a66", 0, 1),
      '<path d="M60 66 V48 C60 32 92 32 92 48 V66" fill="none" stroke="url(#hd)" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M112 58 L126 66 L130 134 L118 140 Z" fill="#07080b"/><path d="M38 58 H112 L118 140 H32 Z" fill="url(#bg)" stroke="#5a6275" stroke-opacity=".6" stroke-width="1.2"/>' +
      '<path d="M38 58 H112" stroke="#fff" stroke-opacity=".18" stroke-width="1.5"/><circle cx="60" cy="68" r="3.2" fill="#05060a" stroke="#c49a66" stroke-width="1.5"/><circle cx="92" cy="68" r="3.2" fill="#05060a" stroke="#c49a66" stroke-width="1.5"/>' +
      '<path d="M67 96 H85 L83.5 116 H68.5 Z" fill="none" stroke="#e6c69c" stroke-opacity=".75" stroke-width="2" stroke-linejoin="round"/><path d="M71.5 96 V92 a4.5 4.5 0 0 1 9 0 V96" fill="none" stroke="#e6c69c" stroke-opacity=".75" stroke-width="2"/>' +
      '<path d="M38 58 H58 L44 140 H32 Z" fill="#fff" opacity=".05"/>'],
    cake: [lg("sp", "#ffdcae", "#efae64", 0, 1) + lg("cr", "#ffffff", "#ffe3ec", 0, 1) + lg("pl", "#f2f5fa", "#c3cad8", 0, 1) + lg("fl", "#fff6c2", "#ff7a00", 0, 1),
      '<ellipse cx="80" cy="134" rx="60" ry="9" fill="url(#pl)"/>' +
      '<rect x="28" y="94" width="104" height="38" rx="10" fill="url(#sp)"/><rect x="28" y="114" width="104" height="5" fill="#ff8fa3" opacity=".85"/>' +
      '<path d="M28 102 Q28 92 38 92 H122 Q132 92 132 102 V105 Q126 112 120 105 Q114 115 106 105 Q98 113 90 105 Q82 115 74 105 Q66 113 58 105 Q50 115 42 105 Q35 112 28 105 Z" fill="url(#cr)"/>' +
      '<rect x="46" y="64" width="68" height="32" rx="9" fill="url(#sp)"/><rect x="46" y="80" width="68" height="4" fill="#ff8fa3" opacity=".85"/>' +
      '<path d="M46 72 Q46 62 56 62 H104 Q114 62 114 72 V74 Q109 80 104 74 Q99 82 92 74 Q86 80 80 74 Q74 82 68 74 Q62 80 56 74 Q51 80 46 74 Z" fill="url(#cr)"/>' +
      '<circle cx="60" cy="58" r="6.5" fill="#ff4d6d"/><circle cx="100" cy="58" r="6.5" fill="#ff4d6d"/><path d="M57 52 l3 3 3-3 M97 52 l3 3 3-3" stroke="#22c55e" stroke-width="2" fill="none"/>' +
      '<rect x="77" y="38" width="6" height="22" rx="2" fill="#60a5fa"/><rect x="77" y="44" width="6" height="3" fill="#fff" opacity=".8"/><rect x="77" y="52" width="6" height="3" fill="#fff" opacity=".8"/>' +
      '<circle cx="80" cy="28" r="12" fill="#ffd166" opacity=".3"/><path d="M80 18 C86 25 86 31 80 35 C74 31 74 25 80 18 Z" fill="url(#fl)"/>'],
    ring: [lg("g", "#fff0c4", "#cf9a35") + lg("g2", "#d39d38", "#fff1c8", 1, 0),
      '<ellipse cx="80" cy="102" rx="38" ry="33" fill="none" stroke="url(#g)" stroke-width="11"/><ellipse cx="80" cy="102" rx="31.5" ry="27" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>' +
      '<path d="M64 70 L71 58 H89 L96 70 Z" fill="url(#g2)"/>' +
      '<path d="M58 54 L69 38 H91 L102 54 Z" fill="#c4e9ff"/><path d="M69 38 H91 L86 47 H74 Z" fill="#fff"/><path d="M58 54 H102 L80 78 Z" fill="#69bdf5"/><path d="M69 54 L80 78 L91 54 Z" fill="#9fd6fb"/>' +
      '<path d="M58 54 L74 47 M102 54 L86 47 M74 47 L69 54 M86 47 L91 54" stroke="#fff" stroke-opacity=".75" stroke-width="1.2"/>' +
      '<path d="M114 30 C115 36 116 37 122 38 C116 39 115 40 114 46 C113 40 112 39 106 38 C112 37 113 36 114 30 Z" fill="#fff" stroke="#9fd6fb" stroke-width="1"/>'],
    candle: ['<linearGradient id="jr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".5" stop-color="#e7ecf6" stop-opacity=".9"/><stop offset="1" stop-color="#c9d2e3" stop-opacity=".95"/></linearGradient>' + lg("wx", "#efe5ff", "#b195ee", 0, 1) + lg("fl", "#fff6c2", "#ff7a00", 0, 1) + '<radialGradient id="gw"><stop offset="0" stop-color="#ffd166" stop-opacity=".6"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>',
      '<circle cx="80" cy="54" r="30" fill="url(#gw)"/><rect x="44" y="66" width="72" height="72" rx="13" fill="url(#jr)" stroke="#b9c3d6" stroke-width="1.2"/>' +
      '<rect x="49" y="78" width="62" height="55" rx="9" fill="url(#wx)"/><rect x="58" y="98" width="44" height="22" rx="5" fill="#fff" opacity=".92"/><rect x="64" y="104" width="32" height="3" rx="1.5" fill="#b195ee"/><rect x="69" y="111" width="22" height="3" rx="1.5" fill="#d9c9fb"/>' +
      '<path d="M80 79 V67" stroke="#3b2f2f" stroke-width="2.2" stroke-linecap="round"/><path d="M80 40 C89 51 89 60 80 67 C71 60 71 51 80 40 Z" fill="url(#fl)"/><path d="M80 52 C83 56 83 60 80 63 C77 60 77 56 80 52 Z" fill="#fff" opacity=".8"/>' +
      '<rect x="50" y="72" width="6" height="60" rx="3" fill="#fff" opacity=".55"/>'],
    yarn: ['<radialGradient id="y" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffa8c8"/><stop offset="1" stop-color="#d93d74"/></radialGradient>',
      '<path d="M34 32 L118 122" stroke="#d9b27a" stroke-width="4.5" stroke-linecap="round"/><circle cx="32" cy="30" r="6" fill="#8b5cf6"/><path d="M126 32 L44 120" stroke="#d9b27a" stroke-width="4.5" stroke-linecap="round"/><circle cx="128" cy="30" r="6" fill="#8b5cf6"/>' +
      '<circle cx="78" cy="92" r="42" fill="url(#y)"/>' +
      '<g fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.6" stroke-linecap="round"><path d="M40 82 C60 62 98 62 116 80"/><path d="M37 98 C60 76 102 76 119 98"/><path d="M44 114 C66 94 100 94 112 116"/><path d="M62 53 C50 80 54 112 70 133"/><path d="M88 51 C102 78 102 110 90 134"/></g>' +
      '<path d="M112 116 C124 124 128 136 146 134" fill="none" stroke="#d93d74" stroke-width="3" stroke-linecap="round"/>'],
    cube: [lg("t", "#a7f7e7", "#5fe3c8") + lg("l", "#36c9ad", "#1f9e88", 0, 1) + lg("r", "#1d9a85", "#11705f", 0, 1),
      '<rect x="68" y="12" width="24" height="16" rx="4" fill="#2b3040"/><rect x="72" y="16" width="16" height="3" rx="1.5" fill="#ff8a3d"/><path d="M75 28 H85 L80 38 Z" fill="#4a5163"/><circle cx="80" cy="40" r="2.6" fill="#ff8a3d"/>' +
      '<path d="M80 48 L120 70 L80 92 L40 70 Z" fill="url(#t)"/><path d="M40 70 L80 92 V138 L40 116 Z" fill="url(#l)"/><path d="M80 92 L120 70 V116 L80 138 Z" fill="url(#r)"/>' +
      '<g fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.4"><path d="M40 78 L80 100 L120 78"/><path d="M40 86 L80 108 L120 86"/><path d="M40 94 L80 116 L120 94"/><path d="M40 102 L80 124 L120 102"/><path d="M40 110 L80 132 L120 110"/></g>' +
      '<path d="M80 48 L120 70 L80 92 L40 70 Z" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>'],
    tshirt: [lg("t", "#ff9a8a", "#ec3f68", 0, 1),
      '<path d="M56 28 L38 35 L16 56 L31 78 L44 70 V138 H116 V70 L129 78 L144 56 L122 35 L104 28 C100 39 91 45 80 45 C69 45 60 39 56 28 Z" fill="url(#t)"/>' +
      '<path d="M56 28 C60 39 69 45 80 45 C91 45 100 39 104 28" fill="none" stroke="#c42a52" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M16 56 L31 78 L44 70 V60 Z M144 56 L129 78 L116 70 V60 Z" fill="#000" opacity=".1"/>' +
      '<path d="M80 74 C83 82 84 83 92 86 C84 89 83 90 80 98 C77 90 76 89 68 86 C76 83 77 82 80 74 Z" fill="#fff" opacity=".9"/>' +
      '<path d="M48 40 L58 32 C60 36 62 38 64 40 L50 130 H48 Z" fill="#fff" opacity=".1"/>'],
    plant: [lg("p", "#f8ad79", "#d5683a", 0, 1) + lg("rm", "#ffc39a", "#e47c48", 0, 1) + lg("lf", "#7ee8a8", "#1f9f5a", 0, 1) + lg("lf2", "#5fd692", "#178a4c", 1, 0),
      '<path d="M80 92 C58 72 52 44 70 24 C86 44 90 70 80 92 Z" fill="url(#lf)"/><path d="M78 92 C50 90 32 70 34 50 C58 54 74 70 78 92 Z" fill="url(#lf2)"/><path d="M82 92 C110 90 128 70 126 50 C102 54 86 70 82 92 Z" fill="url(#lf)"/>' +
      '<g stroke="#fff" stroke-opacity=".45" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M80 88 C76 70 74 50 70 30"/><path d="M76 90 C64 80 50 68 40 54"/><path d="M84 90 C96 80 110 68 120 54"/></g>' +
      '<path d="M50 98 H110 L102 140 H58 Z" fill="url(#p)"/><rect x="44" y="88" width="72" height="14" rx="5" fill="url(#rm)"/><path d="M54 104 L60 136" stroke="#fff" stroke-opacity=".25" stroke-width="4" stroke-linecap="round"/>'],
    blocks: [lg("a", "#ff7b7b", "#e23d3d", 0, 1) + lg("b", "#6aa8ff", "#2f6fe8", 0, 1) + lg("c", "#ffd86b", "#f5b316", 0, 1),
      '<path d="M26 98 L36 88 H84 L74 98 Z" fill="#ffa3a3"/><path d="M74 98 L84 88 V128 L74 138 Z" fill="#b82f2f"/><rect x="26" y="98" width="48" height="40" rx="3" fill="url(#a)"/><ellipse cx="44" cy="93" rx="6" ry="2.6" fill="#ffc2c2"/><ellipse cx="64" cy="93" rx="6" ry="2.6" fill="#ffc2c2"/>' +
      '<path d="M80 98 L90 88 H138 L128 98 Z" fill="#9cc5ff"/><path d="M128 98 L138 88 V128 L128 138 Z" fill="#2457c0"/><rect x="80" y="98" width="48" height="40" rx="3" fill="url(#b)"/><ellipse cx="98" cy="93" rx="6" ry="2.6" fill="#c3dcff"/><ellipse cx="118" cy="93" rx="6" ry="2.6" fill="#c3dcff"/>' +
      '<path d="M52 56 L62 46 H110 L100 56 Z" fill="#ffe7a3"/><path d="M100 56 L110 46 V84 L100 94 Z" fill="#d49a0c"/><rect x="52" y="56" width="48" height="38" rx="3" fill="url(#c)"/><ellipse cx="70" cy="51" rx="6" ry="2.6" fill="#fff0c2"/><ellipse cx="90" cy="51" rx="6" ry="2.6" fill="#fff0c2"/>' +
      '<path d="M50 112 l5 10 h-10 z" fill="#fff" opacity=".9"/><circle cx="104" cy="118" r="6" fill="#fff" opacity=".9"/><path d="M76 68 C78 74 79 75 85 77 C79 79 78 80 76 86 C74 80 73 79 67 77 C73 75 74 74 76 68 Z" fill="#fff" opacity=".9"/>'],
    palette: [lg("w", "#f6dfba", "#d9a86a"),
      '<path d="M80 32 C44 32 20 56 20 86 C20 112 42 132 70 132 C81 132 85 125 83 117 C81 109 87 103 95 105 C114 109 140 103 140 80 C140 54 115 32 80 32 Z" fill="url(#w)"/>' +
      '<circle cx="62" cy="110" r="9" fill="#b9823f" opacity=".55"/>' +
      '<circle cx="50" cy="72" r="9.5" fill="#ff4d6d"/><circle cx="72" cy="56" r="9.5" fill="#ffbe0b"/><circle cx="99" cy="54" r="9.5" fill="#3a86ff"/><circle cx="120" cy="72" r="9" fill="#2ec27e"/><circle cx="108" cy="93" r="8.5" fill="#8338ec"/>' +
      '<g fill="#fff" opacity=".55"><circle cx="47" cy="69" r="2.6"/><circle cx="69" cy="53" r="2.6"/><circle cx="96" cy="51" r="2.6"/><circle cx="117" cy="69" r="2.4"/></g>' +
      '<g transform="rotate(32 120 80)"><rect x="116" y="44" width="9" height="78" rx="4.5" fill="#6d3df0"/><rect x="115" y="32" width="11" height="14" rx="2" fill="#cbd5e1"/><path d="M115 32 C115 22 120.5 12 120.5 12 C120.5 12 126 22 126 32 Z" fill="#ff4d6d"/></g>'],
    bottle: [lg("b", "#ffd9cc", "#f2927d", 1, 1) + lg("m", "#f1f4f9", "#aab3c4", 1, 0) + lg("j", "#ffffff", "#dfe5ef", 0, 1),
      '<rect x="78" y="26" width="6" height="12" rx="2" fill="#c3cad6"/><path d="M66 36 H96 Q98 36 98 38 V48 H64 V38 Q64 36 66 36 Z" fill="url(#m)"/><rect x="96" y="38" width="17" height="5" rx="2.5" fill="url(#m)"/>' +
      '<rect x="70" y="48" width="22" height="12" rx="2" fill="url(#m)"/><rect x="56" y="58" width="50" height="80" rx="15" fill="url(#b)"/>' +
      '<rect x="64" y="88" width="34" height="30" rx="6" fill="#fff" opacity=".92"/><rect x="70" y="96" width="22" height="3" rx="1.5" fill="#f2927d"/><rect x="73" y="103" width="16" height="3" rx="1.5" fill="#ffc6b8"/>' +
      '<rect x="62" y="64" width="6" height="64" rx="3" fill="#fff" opacity=".4"/>' +
      '<rect x="22" y="112" width="36" height="26" rx="9" fill="url(#j)" stroke="#c9d2e3" stroke-width="1"/><rect x="20" y="104" width="40" height="11" rx="5" fill="#f2927d"/>'],
    gift: [lg("bx", "#ff7393", "#e0315a", 0, 1) + lg("ld", "#ff94ab", "#f0466e", 0, 1) + lg("rb", "#ffe08a", "#f2a516", 1, 0),
      '<rect x="34" y="76" width="92" height="62" rx="8" fill="url(#bx)"/><rect x="28" y="60" width="104" height="22" rx="7" fill="url(#ld)"/>' +
      '<rect x="74" y="60" width="12" height="78" fill="url(#rb)"/><rect x="34" y="82" width="92" height="5" fill="#000" opacity=".08"/>' +
      '<path d="M80 60 C64 38 46 42 52 56 C56 64 70 62 80 60 Z" fill="url(#rb)"/><path d="M80 60 C96 38 114 42 108 56 C104 64 90 62 80 60 Z" fill="url(#rb)"/><circle cx="80" cy="60" r="6" fill="#f2a516"/>' +
      '<rect x="38" y="64" width="5" height="70" rx="2.5" fill="#fff" opacity=".18"/>'],
    tag: [lg("t", "#ff6b81", "#e11d48"),
      '<g transform="rotate(-14 80 84)"><path d="M52 30 H114 Q122 30 122 38 V128 Q122 136 114 136 H52 L26 83 Z" fill="url(#t)"/><circle cx="44" cy="83" r="7" fill="#fff" opacity=".95"/>' +
      '<circle cx="74" cy="64" r="8" fill="none" stroke="#fff" stroke-width="5"/><circle cx="102" cy="104" r="8" fill="none" stroke="#fff" stroke-width="5"/><path d="M106 58 L70 110" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M52 30 H114 Q122 30 122 38 V44 H50 Z" fill="#fff" opacity=".12"/></g>' +
      '<path d="M30 70 C18 58 20 40 34 34" fill="none" stroke="#9aa3b5" stroke-width="2.5" stroke-linecap="round"/>'],
    store: [lg("w", "#ffffff", "#dde3ee", 0, 1) + lg("r", "#4f7dff", "#2453e6", 0, 1),
      '<rect x="32" y="64" width="96" height="74" rx="6" fill="url(#w)" stroke="#b8c2d6" stroke-width="1.2"/>' +
      '<path d="M26 40 H134 L140 64 H20 Z" fill="url(#r)"/><g fill="#fff" opacity=".9"><path d="M38 40 H52 L49 64 H35 Z"/><path d="M66 40 H80 V64 H64 Z"/><path d="M94 40 H108 L111 64 H96 Z"/><path d="M122 40 H134 L138 64 H125 Z"/></g>' +
      '<path d="M20 64 Q20 76 32 76 Q44 76 44 64 Q44 76 56 76 Q68 76 68 64 Q68 76 80 76 Q92 76 92 64 Q92 76 104 76 Q116 76 116 64 Q116 76 128 76 Q140 76 140 64 Z" fill="#2453e6" opacity=".85"/>' +
      '<rect x="44" y="92" width="34" height="46" rx="3" fill="#cfd8ea"/><circle cx="72" cy="116" r="2" fill="#2453e6"/><rect x="88" y="92" width="30" height="24" rx="3" fill="#a9c1ff"/><path d="M88 92 L108 92 L88 112 Z" fill="#fff" opacity=".5"/>']
  };
  const CAT_ART = { electronics: "phone", handmade: "ring", bakery: "cake", print3d: "cube", sewing: "yarn",
    clothes: "tshirt", home: "plant", kids: "blocks", hobby: "palette", beauty: "bottle", other: "gift" };
  const artCache = {};
  function artUrl(name) {
    if (!ART[name]) name = "gift";
    if (!artCache[name]) {
      const [defs, body] = ART[name];
      const s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs>' + ART_SH + defs + '</defs>' +
        '<ellipse cx="80" cy="147" rx="50" ry="7" fill="url(#sh)"/>' + body + "</svg>";
      artCache[name] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    }
    return artCache[name];
  }
  function art(name, cls) { return h("img", { class: "art" + (cls ? " " + cls : ""), src: artUrl(name), alt: "", draggable: "false", decoding: "async" }); }
  function catArt(c, cls) { return art((c && (c.art || CAT_ART[c.id])) || "gift", cls); }

  /* ---------- Создание элементов: тексты всегда как текст, не HTML ---------- */
  const PROPS = ["value", "checked", "disabled", "hidden", "selected"];
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    const add = (k) => {
      if (k === null || k === undefined || k === false) return;
      if (Array.isArray(k)) { k.forEach(add); return; }
      el.append(k instanceof Node ? k : document.createTextNode(String(k)));
    };
    kids.forEach(add);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") el.className = v;
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
        else if (PROPS.includes(k)) el[k] = v;
        else el.setAttribute(k, v === true ? "" : String(v));
      }
    }
    return el;
  }

  /* ---------- Хранилище браузера ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- Если библиотека не загрузилась ---------- */
  if (!C || !window.supabase) {
    view.replaceChildren(h("div", { class: "state" },
      h("div", { class: "state-ico" }, "⚠️"),
      h("h2", null, "Не удалось загрузить сайт"),
      h("p", null, "Проверьте интернет и обновите страницу.")));
    return;
  }
  // «Запомнить меня»: сессия в localStorage (остаётся) или в sessionStorage (до закрытия браузера)
  const REMEMBER_KEY = "rememberMe";
  const remembered = () => { try { return localStorage.getItem(REMEMBER_KEY) !== "0"; } catch (e) { return true; } };
  function setRemember(on) { try { localStorage.setItem(REMEMBER_KEY, on ? "1" : "0"); } catch (e) {} }
  const authStorage = {
    getItem(k) { try { return (remembered() ? localStorage : sessionStorage).getItem(k); } catch (e) { return null; } },
    setItem(k, v) { try { (remembered() ? localStorage : sessionStorage).setItem(k, v); } catch (e) {} },
    removeItem(k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }
  };
  const db = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, {
    auth: { storage: authStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  const CAT = new Map(C.CATEGORIES.map((c) => [c.id, c]));
  const OTHER = { id: "other", name: "Другое", icon: "📦", color: "#64748b" };
  const PHOTO_BASE = C.SUPABASE_URL.replace(/\/$/, "") + "/storage/v1/object/public/photos/";
  const LIST_FIELDS = "id,created_at,user_id,title,price,old_price,currency,category,subcategory,availability,make_days,city,photos,condition,views";
  const SELLER_COLS = "nickname,display_name,account_type,business_kind,company_name";
  const LIST_SELECT = LIST_FIELDS + ",seller:profiles(" + SELLER_COLS + ")";
  const ITEM_SELECT = "id,created_at,updated_at,user_id,title,description,price,old_price,currency,category,subcategory,availability,make_days,attrs,city,photos,views,condition,seller_name,contact_visibility," +
    "seller:profiles(id,created_at,avatar,city," + SELLER_COLS + ")";
  const PROFILE_FIELDS = "id,created_at,nickname,display_name,bio,account_type,business_kind,company_name,city,avatar,contact_visibility";
  const KIND = { shop: "Магазин", company: "Компания", manufacturer: "Производитель" };
  const CUR = { MDL: "MDL", EUR: "€", USD: "$" };
  const COOLDOWN_MS = 60 * 1000;

  /* ---------- Аккаунт ---------- */
  let session = null;
  const user = () => (session && session.user) || null;
  function userIdent(u) { return (u && (u.email || (u.phone ? "+" + String(u.phone).replace(/^\+/, "") : ""))) || "Пользователь"; }
  function userName(u) {
    const m = (u && u.user_metadata) || {};
    return m.name || m.full_name || m.user_name || (u && u.email ? u.email.split("@")[0] : userIdent(u));
  }
  // Профиль текущего пользователя (публичная карточка продавца)
  let myProfile = null;
  const profileReady = () => !!(user() && myProfile && myProfile.id === user().id);
  async function loadMyProfile() {
    const u = user();
    if (!u) { myProfile = null; paintAuth(); return null; }
    const { data } = await db.from("profiles").select(PROFILE_FIELDS).eq("id", u.id).maybeSingle();
    myProfile = data || null;
    paintAuth();
    return myProfile;
  }
  function sellerTitle(p) {
    if (!p) return "Продавец";
    if (p.account_type === "business" && p.company_name) return p.company_name;
    return p.display_name || p.nickname || "Продавец";
  }
  function sellerBadge(p) {
    if (!p || !p.account_type) return "";
    return p.account_type === "business" ? (KIND[p.business_kind] || "Компания") : "Частное лицо";
  }
  function avatarSrc(p) {
    if (!p || !p.avatar) return "";
    return /^https:\/\//.test(p.avatar) ? p.avatar : photoUrl(p.avatar);
  }
  function avatarNode(p, cls) {
    const name = sellerTitle(p);
    const el = h("div", { class: "avatar " + (cls || "") + (p && p.account_type === "business" ? " biz" : "") });
    const src = avatarSrc(p);
    if (src) {
      const img = h("img", { src, alt: "", referrerpolicy: "no-referrer", loading: "lazy" });
      img.addEventListener("error", () => { el.replaceChildren(name.charAt(0).toUpperCase()); });
      el.append(img);
    } else el.append(name.charAt(0).toUpperCase());
    return el;
  }
  function badgeNode(p) {
    const b = sellerBadge(p);
    if (!b) return null;
    return h("span", { class: "acc-badge " + (p.account_type === "business" ? "biz" : "") }, p.account_type === "business" ? icon("shop") : icon("user"), b);
  }
  function starsNode(avg, count, label) {
    const pct = Math.max(0, Math.min(100, (Number(avg) || 0) / 5 * 100));
    return h("span", { class: "stars-line" },
      h("span", { class: "stars", "aria-label": "Рейтинг " + (avg || 0) + " из 5" },
        h("span", { class: "stars-bg" }, "★★★★★"), h("span", { class: "stars-fg", style: "width:" + pct + "%" }, "★★★★★")),
      count ? h("b", null, Number(avg).toFixed(1).replace(".", ",")) : null,
      h("small", null, count ? count + " " + plural(count, "отзыв", "отзыва", "отзывов") : "нет отзывов"),
      label ? h("small", { class: "muted" }, label) : null);
  }
  async function loadRatings(userId) {
    const out = { seller: { avg: 0, count: 0 }, buyer: { avg: 0, count: 0 } };
    const { data } = await db.from("rating_summary").select("role,avg,count").eq("target_id", userId);
    (data || []).forEach((r) => { if (out[r.role]) out[r.role] = { avg: Number(r.avg) || 0, count: r.count || 0 }; });
    return out;
  }
  function paintAuth() {
    const u = user();
    $$("[data-auth-label]").forEach((el) => { el.textContent = u ? "Кабинет" : "Войти"; });
    const hu = $("#hdUser .hd-ava");
    if (hu) hu.replaceChildren(u && myProfile ? avatarNode(myProfile) : icon("user"));
  }
  async function logout() {
    try { await db.auth.signOut(); } catch (e) {}
    session = null;
    myProfile = null;
    paintAuth();
    toast("Вы вышли из аккаунта");
    location.hash = "#/";
  }

  /* ---------- Форматирование ---------- */
  function plural(n, one, few, many) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }
  function fmtNum(n) { return Number(n).toLocaleString("ru-RU", { maximumFractionDigits: 2 }); }
  function fmtPrice(it) {
    if (it.price === null || it.price === undefined) return "Договорная";
    return fmtNum(it.price) + " " + (CUR[it.currency] || it.currency);
  }
  function relDate(iso) {
    const d = new Date(iso), now = new Date();
    const time = d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (d.getTime() >= today) return "Сегодня, " + time;
    if (d.getTime() >= today - 86400000) return "Вчера, " + time;
    const opts = { day: "numeric", month: "long" };
    if (d.getFullYear() !== now.getFullYear()) opts.year = "numeric";
    return d.toLocaleDateString("ru-RU", opts);
  }
  const MONTHS_GEN = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  function sinceDate(iso) { const d = new Date(iso); return MONTHS_GEN[d.getMonth()] + " " + d.getFullYear(); }
  function fullDate(iso) {
    return new Date(iso).toLocaleString("ru-RU", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }
  function photoUrl(path) { return PHOTO_BASE + String(path).split("/").map(encodeURIComponent).join("/"); }
  function catOf(id) { return CAT.get(id) || OTHER; }
  const CAT_ICO = { electronics: "c_phone", handmade: "c_scissors", bakery: "c_cake", print3d: "c_cube", sewing: "c_spool",
    clothes: "c_shirt", home: "c_sofa", kids: "c_blocks", hobby: "c_palette", beauty: "c_spark", other: "c_box" };
  function catIcon(c, cls) { return icon(CAT_ICO[c && c.id] || "c_box", cls); }
  function subName(catId, subId) {
    const c = CAT.get(catId);
    const s = c && (c.subs || []).find((x) => x[0] === subId);
    return s ? s[1] : "";
  }
  function discountOf(it) {
    if (it.old_price === null || it.old_price === undefined || it.price === null || it.price === undefined) return 0;
    const o = Number(it.old_price), p = Number(it.price);
    return o > p && o > 0 ? Math.round((1 - p / o) * 100) : 0;
  }
  function fmtMoney(v, cur) { return fmtNum(v) + " " + (CUR[cur] || cur); }
  // Цена: число крупно, валюта мельче
  function priceNode(it, cls) {
    if (it.price === null || it.price === undefined || !isFinite(it.price)) return h("span", { class: cls + " soft" }, "Договорная");
    return h("span", { class: cls + (discountOf(it) > 0 ? " sale" : "") }, fmtNum(it.price), h("small", null, CUR[it.currency] || it.currency));
  }
  function clean(s, max) { return String(s || "").replace(/[%,()*\\:"'.]/g, " ").replace(/\s+/g, " ").trim().slice(0, max || 60); }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  /* ---------- Уведомления ---------- */
  function toast(msg, type) {
    const el = h("div", { class: "toast " + (type || "") },
      icon(type === "error" ? "alert" : "check"), h("span", null, msg));
    $("#toasts").append(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => { el.classList.remove("show"); setTimeout(() => el.remove(), 300); }, 2800);
  }

  /* ---------- Плавное появление при прокрутке ---------- */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }), { rootMargin: "0px 0px -30px 0px" })
    : null;
  function reveal(root) {
    rateCards();
    $$(".reveal:not(.in)", root).forEach((el, i) => {
      el.style.setProperty("--d", (i % 8) * 45 + "ms");
      if (io) io.observe(el); else el.classList.add("in");
    });
  }

  /* ---------- Избранное ---------- */
  let favs = new Set(store.get("favs", []).map(Number));
  function saveFavs() { store.set("favs", Array.from(favs)); updateFavBadges(); }
  function toggleFav(id) { if (favs.has(id)) favs.delete(id); else favs.add(id); saveFavs(); return favs.has(id); }
  function updateFavBadges() {
    $$("[data-fav-count]").forEach((b) => { b.textContent = favs.size ? String(favs.size) : ""; b.hidden = !favs.size; });
  }
  function favButton(id, labelled) {
    const b = h("button", { type: "button", class: labelled ? "btn btn-ghost fav-wide" : "fav-btn" });
    const paint = () => {
      const on = favs.has(id);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", on ? "Убрать из избранного" : "В избранное");
      b.replaceChildren(...[icon(on ? "heartFill" : "heart"), labelled ? (on ? "В избранном" : "В избранное") : null].filter(Boolean));
    };
    paint();
    b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      const on = toggleFav(id);
      paint();
      b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
      toast(on ? "Добавлено в избранное" : "Убрано из избранного");
    });
    return b;
  }

  /* ---------- Корзина: хранится в браузере, заказ оформляется напрямую у продавца ---------- */
  let cart = store.get("cart", []).map(Number).filter((n) => n > 0);
  function saveCart() { store.set("cart", cart); updateCartBadges(); }
  function inCart(id) { return cart.includes(id); }
  function addToCart(id) { if (!inCart(id)) { cart.push(id); saveCart(); } }
  function removeFromCart(id) { cart = cart.filter((x) => x !== id); saveCart(); }
  function updateCartBadges() {
    $$("[data-cart-count]").forEach((b) => { b.textContent = cart.length ? String(cart.length) : ""; b.hidden = !cart.length; });
  }
  function cartButton(it, cls) {
    const b = h("button", { type: "button", class: cls || "card-cart" });
    const paint = () => {
      const on = inCart(it.id);
      b.classList.toggle("on", on);
      b.replaceChildren(icon(on ? "check" : "cart"), h("span", null, on ? "В корзине" : "В корзину"));
      b.setAttribute("aria-label", on ? "Товар в корзине, открыть корзину" : "Добавить в корзину");
    };
    paint();
    b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      if (inCart(it.id)) { location.hash = "#/cart"; return; }
      addToCart(it.id);
      paint();
      b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
      toast("Товар в корзине. Оформите его у продавца", "success");
    });
    return b;
  }

  /* ---------- Общие блоки ---------- */
  // Сколько просмотров нужно, чтобы товар получил метку «Хит»
  const HIT_VIEWS = 100;
  function shortDate(iso) {
    const d = new Date(iso), now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (d.getTime() >= today) return "сегодня";
    if (d.getTime() >= today - 86400000) return "вчера";
    return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }).replace(".", "");
  }
  function card(it, opts) {
    const o = opts || {};
    const c = catOf(it.category);
    const photos = it.photos || [];
    const media = h("div", { class: "card-media", style: "--c:" + (c.color || "#8b8d97") });
    const ph = () => h("div", { class: "media-ph" }, catArt(c));
    if (photos.length) {
      const img = h("img", { src: photoUrl(photos[0]), alt: "", loading: "lazy", decoding: "async" });
      img.addEventListener("error", () => img.replaceWith(ph()));
      media.append(img);
      if (photos.length > 1 && !o.compact) media.append(h("span", { class: "media-count" }, icon("camera"), String(photos.length)));
    } else media.append(ph());
    const disc = discountOf(it);
    const flags = [];
    if ((it.views || 0) >= HIT_VIEWS) flags.push(["top", "Хит"]);
    if (it.availability === "order") flags.push(["order", "На заказ"]);
    else if (it.condition === "new") flags.push(["new", "Новое"]);
    if (o.compact) { if (disc > 0) media.append(h("span", { class: "flag sale corner" }, "−" + disc + "%")); }
    else if (flags.length) media.append(h("div", { class: "flags" }, flags.slice(0, 2).map(([k, t]) => h("span", { class: "flag " + k }, t))));
    media.append(favButton(it.id));
    const href = "#/item/" + it.id;

    if (o.compact) {
      return h("a", { class: "card card-sm reveal", href }, media,
        h("div", { class: "card-body" },
          h("div", { class: "card-price-row" }, priceNode(it, "card-price"),
            disc > 0 ? h("s", { class: "card-old" }, fmtNum(it.old_price)) : null),
          h("div", { class: "card-title" }, it.title)));
    }
    const biz = it.seller && it.seller.account_type === "business";
    const days = it.make_days ? it.make_days + " " + plural(it.make_days, "день", "дня", "дней") : "";
    return h("a", { class: "card reveal", href }, media,
      h("div", { class: "card-body" },
        h("div", { class: "card-price-row" }, priceNode(it, "card-price"),
          disc > 0 ? [h("s", { class: "card-old" }, fmtMoney(it.old_price, it.currency)), h("span", { class: "card-disc" }, "−" + disc + "%")] : null),
        h("div", { class: "card-title" }, it.title),
        it.user_id ? h("span", { class: "card-rating", "data-uid": it.user_id }) : null,
        h("div", { class: "card-meta" },
          it.availability === "order"
            ? h("span", { class: "card-ship order" }, icon("clock"), days ? "Сделают за " + days : "Сделают на заказ")
            : h("span", { class: "card-ship" }, icon("check"), "В наличии"),
          h("span", { class: "card-where" }, biz ? sellerTitle(it.seller) : (it.city || "Молдова"), " · ", shortDate(it.created_at))),
        o.noCart ? null : cartButton(it)));
  }

  // Рейтинг продавцов на карточках: один запрос на все видимые карточки
  let rateTimer = null;
  function rateCards() {
    clearTimeout(rateTimer);
    rateTimer = setTimeout(async () => {
      const els = $$(".card-rating:not(.done)");
      if (!els.length) return;
      els.forEach((e) => e.classList.add("done"));
      const ids = Array.from(new Set(els.map((e) => e.dataset.uid))).slice(0, 100);
      const { data } = await db.from("rating_summary").select("target_id,avg,count").eq("role", "seller").in("target_id", ids);
      const map = new Map((data || []).map((r) => [r.target_id, r]));
      els.forEach((e) => {
        const r = map.get(e.dataset.uid);
        if (!r || !r.count) { e.remove(); return; }
        e.replaceChildren(h("span", { class: "star" }, "★"), h("b", null, Number(r.avg).toFixed(1).replace(".", ",")),
          h("small", null, r.count + " " + plural(r.count, "отзыв", "отзыва", "отзывов")));
        e.title = "Рейтинг продавца";
      });
    }, 60);
  }
  function skeletons(n) {
    return Array.from({ length: n }, () => h("div", { class: "card skeleton" },
      h("div", { class: "card-media sk" }),
      h("div", { class: "card-body" }, h("div", { class: "sk sk-line w40 tall" }), h("div", { class: "sk sk-line" }), h("div", { class: "sk sk-line w60" }))));
  }
  const STATE_ICO = { "😕": "alert", "🛍️": "bag", "🔍": "search", "🔎": "search", "🗑️": "trash", "🔐": "lock", "⛔": "lock",
    "💬": "chat", "📭": "c_box", "💚": "heart", "🧭": "info", "⚠️": "alert" };
  // Пустые состояния: иллюстрация из набора (bag, gift…) или значок
  const STATE_ART = { "🛍️": "bag", "📭": "gift", "💚": "gift", "🔍": "bag", "💬": "gift" };
  function stateBox(emoji, title, text, action) {
    const artName = ART[emoji] ? emoji : STATE_ART[emoji];
    return h("div", { class: "state reveal" },
      artName ? h("div", { class: "state-art" }, art(artName)) : h("div", { class: "state-ico" }, icon(STATE_ICO[emoji] || "info")),
      h("h2", null, title), text ? h("p", null, text) : null, action || null);
  }
  function errorState(msg, retry) {
    return stateBox("😕", "Не удалось загрузить", msg,
      retry ? h("button", { type: "button", class: "btn btn-primary", onclick: retry }, "Попробовать снова") : null);
  }
  function section(title, body, more, cls) {
    return h("section", { class: "section " + (cls || "") },
      h("div", { class: "section-head" }, h("h2", null, title), more || null), body);
  }
  function field(label, control, hint, cls) {
    return h("div", { class: "field " + (cls || "") },
      h("span", { class: "field-label" }, label), control, hint ? h("small", { class: "hint" }, hint) : null);
  }
  function seg(name, options, value) {
    return h("div", { class: "seg", role: "radiogroup" }, options.map(([v, l]) =>
      h("label", null, h("input", { type: "radio", name, value: v, checked: v === value }), h("span", null, l))));
  }
  function selectEl(name, options, value, label) {
    return h("select", { name, value: value || "", "aria-label": label || name }, options.map(([v, l]) => h("option", { value: v }, l)));
  }
  function counter(input, max) {
    const el = h("small", { class: "counter" });
    const upd = () => { el.textContent = input.value.length + " / " + max; };
    input.addEventListener("input", upd); upd();
    return el;
  }
  function animateNumber(el, to) {
    const dur = 900, start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur);
      el.textContent = fmtNum(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Фильтры каталога ---------- */
  const SORTS = [["new", "Сначала новые"], ["cheap", "Сначала дешёвые"], ["expensive", "Сначала дорогие"], ["popular", "Популярные"]]; // eslint-disable-line no-unused-vars
  function readFilters(p) {
    return {
      q: p.get("q") || "", cat: p.get("cat") || "", city: p.get("city") || "",
      cond: p.get("cond") || "", cur: p.get("cur") || "",
      min: p.get("min") || "", max: p.get("max") || "",
      photo: p.get("photo") === "1", sort: p.get("sort") || "new",
      seller: p.get("seller") === "private" || p.get("seller") === "business" ? p.get("seller") : "",
      sub: p.get("sub") || "", sale: p.get("sale") === "1",
      avail: p.get("avail") === "stock" || p.get("avail") === "order" ? p.get("avail") : ""
    };
  }
  function filtersHash(f) {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(f)) {
      if (k === "photo" || k === "sale") { if (v) p.set(k, "1"); }
      else if (v && !(k === "sort" && v === "new")) p.set(k, v);
    }
    const s = p.toString();
    return "#/catalog" + (s ? "?" + s : "");
  }
  function buildQuery(f) {
    let q = f.seller
      ? db.from("listings").select(LIST_FIELDS + ",seller:profiles!inner(" + SELLER_COLS + ")", { count: "exact" }).eq("seller.account_type", f.seller)
      : db.from("listings").select(LIST_SELECT, { count: "exact" });
    if (f.cat) q = q.eq("category", f.cat);
    if (f.cat && f.sub) q = q.eq("subcategory", f.sub);
    if (f.avail) q = q.eq("availability", f.avail);
    const text = clean(f.q);
    if (text) q = q.or("title.ilike.%" + text + "%,description.ilike.%" + text + "%");
    const city = clean(f.city, 40);
    if (city) q = q.ilike("city", "%" + city + "%");
    if (f.cond === "new" || f.cond === "used") q = q.eq("condition", f.cond);
    if (CUR[f.cur]) q = q.eq("currency", f.cur);
    if (f.min !== "" && isFinite(Number(f.min))) q = q.gte("price", Number(f.min));
    if (f.max !== "" && isFinite(Number(f.max))) q = q.lte("price", Number(f.max));
    if (f.photo) q = q.neq("photos", "{}");
    if (f.sale) q = q.not("old_price", "is", null);
    if (f.sort === "cheap") q = q.order("price", { ascending: true, nullsFirst: false });
    else if (f.sort === "expensive") q = q.order("price", { ascending: false, nullsFirst: false });
    else if (f.sort === "popular") q = q.order("views", { ascending: false });
    return q.order("created_at", { ascending: false });
  }

  /* ================= СТРАНИЦЫ ================= */

  /* ----- Главная ----- */
  function shopCard(p) {
    return h("a", { class: "shop-card reveal", href: "#/u/" + p.nickname },
      avatarNode(p, "avatar-lg"),
      h("span", { class: "shop-name" }, h("b", null, sellerTitle(p)),
        h("small", null, (KIND[p.business_kind] || "Компания") + (p.city ? " · " + p.city : ""))),
      h("span", { class: "shop-rate", "data-uid": p.id }),
      h("span", { class: "shop-go" }, "В магазин", icon("arrow")));
  }

  // Стрелки для горизонтальной ленты
  function railArrows(body) {
    const go = (dir) => body.scrollBy({ left: dir * body.clientWidth * 0.85, behavior: "smooth" });
    const prev = h("button", { type: "button", class: "rail-btn", "aria-label": "Прокрутить назад", onclick: () => go(-1) }, icon("left"));
    const next = h("button", { type: "button", class: "rail-btn", "aria-label": "Прокрутить вперёд", onclick: () => go(1) }, icon("right"));
    const box = h("div", { class: "rail-arrows", hidden: true }, prev, next);
    const paint = () => {
      const max = body.scrollWidth - body.clientWidth - 2;
      box.hidden = max <= 0;
      prev.disabled = body.scrollLeft <= 2;
      next.disabled = body.scrollLeft >= max;
    };
    body.addEventListener("scroll", paint, { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(paint).observe(body);
    box.paint = () => requestAnimationFrame(paint);
    return box;
  }

  // Тонированный блок-подборка с лентой карточек (как «Хиты распродажи»)
  function dealBox(kind, artName, title, sub, href, body) {
    const arrows = railArrows(body);
    const sec = h("section", { class: "deal deal-" + kind },
      h("div", { class: "deal-head" },
        h("a", { class: "deal-title", href }, art(artName, "deal-art"),
          h("span", null, h("h2", null, title), h("small", null, sub))),
        h("div", { class: "deal-tools" }, arrows,
          h("a", { class: "round-link", href, "aria-label": "Смотреть все: " + title }, icon("arrow")))),
      body);
    sec.paintArrows = arrows.paint;
    return sec;
  }

  // Баннер-слайдер: слайды из config.js (BANNERS)
  function heroSlider(alive) {
    const banners = (C.BANNERS || []).filter((b) => b && b.title);
    if (!banners.length) return null;
    const n = banners.length;
    const slides = banners.map((b, i) => {
      const a = (b.art && b.art.length ? b.art : ["bag", "gift", "phone"]).concat(["gift", "bag"]);
      return h("div", { class: "hero-slide tone-" + (b.tone || "blue"), role: "group", "aria-roledescription": "слайд", "aria-label": (i + 1) + " из " + n },
        h("div", { class: "hero-copy" },
          b.kicker ? h("span", { class: "hero-kicker" }, b.kicker) : null,
          h("h2", { class: "hero-title" }, b.title, b.accent ? [" ", h("span", { class: "hero-accent" }, b.accent)] : null, b.after ? " " + b.after : null),
          b.text ? h("p", { class: "hero-text" }, b.text) : null,
          h("a", { class: "btn btn-primary btn-lg hero-cta", href: b.link || "#/catalog" }, b.button || "Перейти к покупкам", icon("arrow"))),
        h("div", { class: "hero-art", "aria-hidden": "true" },
          h("span", { class: "art-glow" }),
          h("span", { class: "spark s-a" }), h("span", { class: "spark s-b" }), h("span", { class: "spark s-c" }),
          h("span", { class: "stand s1" }, art(a[1], "obj"), h("span", { class: "pod" })),
          h("span", { class: "stand s3" }, art(a[2], "obj"), h("span", { class: "pod" })),
          h("span", { class: "stand s2" }, art(a[0], "obj"), h("span", { class: "pod" }))));
    });
    const track = h("div", { class: "hero-track" }, slides);
    let cur = 0, paused = false, timer = null;
    const dots = n > 1 ? h("div", { class: "hero-dots" }, banners.map((_, i) =>
      h("button", { type: "button", "aria-label": "Слайд " + (i + 1), onclick: () => { go(i); restart(); } }))) : null;
    function paint() {
      if (dots) Array.from(dots.children).forEach((d, j) => { d.classList.toggle("on", j === cur); d.setAttribute("aria-current", j === cur ? "true" : "false"); });
      slides.forEach((s, j) => { const l = $("a", s); if (l) l.tabIndex = j === cur ? 0 : -1; });
    }
    function go(i) {
      cur = (i + n) % n;
      track.scrollTo({ left: cur * track.clientWidth, behavior: "smooth" });
      paint();
    }
    track.addEventListener("scroll", () => {
      const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (i !== cur && i >= 0 && i < n) { cur = i; paint(); }
    }, { passive: true });
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function stop() { clearInterval(timer); timer = null; }
    function restart() {
      stop();
      if (reduce || n < 2) return;
      timer = setInterval(() => {
        if (!alive() || !track.isConnected) { stop(); return; }
        if (paused || document.hidden) return;
        go(cur + 1);
      }, 6500);
    }
    const hero = h("section", { class: "hero", "aria-roledescription": "карусель", "aria-label": "Предложения" },
      track,
      n > 1 ? [
        h("button", { type: "button", class: "hero-nav prev", "aria-label": "Предыдущий слайд", onclick: () => { go(cur - 1); restart(); } }, icon("left")),
        h("button", { type: "button", class: "hero-nav next", "aria-label": "Следующий слайд", onclick: () => { go(cur + 1); restart(); } }, icon("right")),
        dots] : null);
    hero.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") paused = true; });
    hero.addEventListener("pointerleave", () => { paused = false; });
    hero.addEventListener("focusin", () => { paused = true; });
    hero.addEventListener("focusout", () => { paused = false; });
    track.addEventListener("touchstart", () => restart(), { passive: true });
    hero.start = () => { paint(); restart(); };
    return hero;
  }

  async function pageHome(alive) {
    document.title = C.SITE_NAME + " — электроника, ручная работа и выпечка в Молдове";
    const visibleCats = C.CATEGORIES.filter((c) => !c.hidden);

    // 1. Баннер и две промо-карточки справа
    const hero = heroSlider(alive);
    const promo = (cls, href, artName, title, text, btn) => h("a", { class: "promo " + cls, href },
      h("span", { class: "promo-t" }, h("b", null, title), h("small", null, text), h("span", { class: "promo-btn" }, btn, icon("arrow"))),
      art(artName, "promo-art"));
    const top = h("div", { class: "home-top" }, hero,
      h("div", { class: "hero-side" },
        promo("promo-sale", "#/catalog?sale=1", "tag", "Со скидкой", "Продавцы снизили цены", "Смотреть"),
        promo("promo-sell", "#/new", "store", "Начните продавать", "Бесплатно и без комиссий", "Разместить")));

    // 2. Категории плитками с иллюстрациями
    const cats = h("nav", { class: "cat-strip", "aria-label": "Категории" },
      visibleCats.map((c) => h("a", { class: "cat-tile", href: "#/catalog?cat=" + c.id, style: "--c:" + c.color },
        h("span", { class: "cat-tile-art" }, catArt(c)), h("span", { class: "cat-tile-name" }, c.name))),
      h("a", { class: "cat-tile all", href: "#/categories" },
        h("span", { class: "cat-tile-art" }, icon("catalog")), h("span", { class: "cat-tile-name" }, "Все категории")));

    // 3. Подборки в тонированных блоках
    const sales = h("div", { class: "rail rail-sm" }, skeletons(6));
    const salesSec = dealBox("sale", "tag", "Со скидкой", "Продавцы снизили цену", "#/catalog?sale=1", sales);
    const ordered = h("div", { class: "rail rail-sm" }, skeletons(6));
    const orderedSec = dealBox("order", "cake", "Сделано на заказ", "Торты, 3D-печать, шитьё — к вашей дате", "#/catalog?avail=order", ordered);

    // 4. Лента «Рекомендуем»: новинки или популярное, догружается кнопкой
    const FEED = 18;
    let feedSort = "new", feedPage = 0, feedTotal = 0;
    const feedGrid = h("div", { class: "grid" }, skeletons(12));
    const feedMore = h("button", { type: "button", class: "btn btn-soft btn-lg" }, "Показать ещё");
    const feedMoreWrap = h("div", { class: "more-wrap", hidden: true }, feedMore);
    const tabBar = h("div", { class: "seg-tabs", role: "tablist", "aria-label": "Сортировка ленты" },
      [["new", "Новинки"], ["popular", "Популярное"]].map(([k, l]) => h("button", {
        type: "button", role: "tab", class: "seg-tab" + (k === feedSort ? " on" : ""), "data-k": k, "aria-selected": k === feedSort ? "true" : "false",
        onclick: () => {
          if (feedSort === k) return;
          feedSort = k; feedPage = 0;
          $$(".seg-tab", tabBar).forEach((b) => { const on = b.dataset.k === k; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
          loadFeed();
        } }, l)));
    const feedSec = h("section", { class: "section feed" },
      h("div", { class: "section-head" }, h("h2", null, "Рекомендуем"), tabBar), feedGrid, feedMoreWrap);
    feedMore.addEventListener("click", () => loadFeed());
    async function loadFeed() {
      const from = feedPage * FEED;
      if (!feedPage) feedGrid.replaceChildren(...skeletons(12));
      feedMore.disabled = true; feedMore.textContent = "Загрузка…";
      let q = db.from("listings").select(LIST_SELECT, { count: "exact" });
      q = feedSort === "popular" ? q.order("views", { ascending: false }).order("created_at", { ascending: false }) : q.order("created_at", { ascending: false });
      const { data, error, count } = await q.range(from, from + FEED - 1);
      if (!alive()) return;
      feedMore.disabled = false; feedMore.textContent = "Показать ещё";
      if (error) {
        if (!feedPage) feedGrid.replaceChildren(errorState(error.message, () => loadFeed()));
        else toast("Ошибка: " + error.message, "error");
        return;
      }
      feedTotal = count || 0;
      if (!feedPage) feedGrid.replaceChildren();
      if (!feedPage && !data.length) {
        tabBar.hidden = true;
        feedGrid.replaceChildren(stateBox("bag", "Объявлений пока нет", "Станьте первым продавцом: размещение бесплатное и занимает пару минут.",
          h("a", { class: "btn btn-primary", href: "#/new" }, icon("plus"), "Разместить объявление")));
        feedMoreWrap.hidden = true;
        return;
      }
      data.forEach((it) => feedGrid.append(card(it)));
      feedPage++;
      feedMoreWrap.hidden = feedGrid.querySelectorAll(".card:not(.skeleton)").length >= feedTotal;
      reveal(feedGrid);
    }

    // 5. Блок для продавцов
    const cta = h("section", { class: "sell-cta" },
      h("div", { class: "sell-copy" },
        h("span", { class: "sell-kicker" }, "Для продавцов и мастеров"),
        h("h2", null, "Продавайте свои товары бесплатно"),
        h("ul", { class: "sell-list" }, ["Без комиссий и платных размещений", "Объявление с фото — за пару минут", "Покупатели пишут вам напрямую"]
          .map((t) => h("li", null, icon("check"), t))),
        h("div", { class: "sell-actions" },
          h("a", { class: "btn btn-light btn-lg", href: "#/new" }, icon("plus"), "Разместить объявление"),
          h("a", { class: "btn btn-outline-light btn-lg", href: "#/rules" }, "Правила площадки"))),
      h("div", { class: "sell-art", "aria-hidden": "true" }, art("store", "sa1"), art("bag", "sa2"), art("gift", "sa3")));

    // 6. Магазины
    const shops = h("div", { class: "shop-grid" });
    const shopsSec = h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", null, "Магазины и мастерские"),
        h("a", { class: "link", href: "#/catalog?seller=business" }, "Все товары магазинов", icon("arrow"))),
      shops);

    // 7. Как это работает
    const steps = h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", null, "Как это работает")),
      h("div", { class: "steps" }, [
        ["search", "Найдите товар", "Каталог, поиск и фильтры по цене, городу и состоянию."],
        ["cart", "Соберите корзину", "Добавьте товары и отправьте продавцу готовый текст заказа."],
        ["shield", "Проверьте при встрече", "Оплачивайте после проверки. Не переводите предоплату незнакомым."],
        ["star", "Оставьте отзыв", "Оценка помогает другим выбрать надёжного продавца."]
      ].map(([ic, t, d], i) => h("div", { class: "step" },
        h("span", { class: "step-ic" }, icon(ic)), h("span", { class: "step-n" }, "Шаг " + (i + 1)), h("b", null, t), h("p", null, d)))));

    view.append(h("h1", { class: "sr-only" }, C.SITE_NAME + " — товары от мастеров и магазинов Молдовы"),
      top, cats, salesSec, orderedSec, feedSec, cta, shopsSec, steps);
    if (hero) hero.start();
    reveal(view);

    const fill = (res, body, sec) => {
      if (res.error || !res.data || !res.data.length) { sec.remove(); return; }
      body.replaceChildren(...res.data.map((it) => card(it, { compact: true })));
      if (sec.paintArrows) sec.paintArrows();
    };
    const [saleRes, ordRes, shopRes] = await Promise.all([
      db.from("listings").select(LIST_SELECT).not("old_price", "is", null).order("created_at", { ascending: false }).limit(14),
      db.from("listings").select(LIST_SELECT).eq("availability", "order").order("created_at", { ascending: false }).limit(14),
      db.from("profiles").select(PROFILE_FIELDS).eq("account_type", "business").order("created_at", { ascending: false }).limit(8),
      loadFeed()
    ]);
    if (!alive()) return;
    fill(saleRes, sales, salesSec);
    fill(ordRes, ordered, orderedSec);
    if (shopRes.error || !shopRes.data || !shopRes.data.length) shopsSec.remove();
    else {
      shops.replaceChildren(...shopRes.data.map(shopCard));
      const ids = shopRes.data.map((p) => p.id);
      db.from("rating_summary").select("target_id,avg,count").eq("role", "seller").in("target_id", ids).then(({ data }) => {
        const m = new Map((data || []).map((r) => [r.target_id, r]));
        $$(".shop-rate", shops).forEach((el) => {
          const r = m.get(el.dataset.uid);
          el.replaceChildren(...(r && r.count
            ? [h("span", { class: "star" }, "★"), h("b", null, Number(r.avg).toFixed(1).replace(".", ",")), h("small", null, r.count + " " + plural(r.count, "отзыв", "отзыва", "отзывов"))]
            : [h("small", null, "Пока без отзывов")]));
        });
      });
    }
    reveal(view);
  }

  /* ----- Каталог ----- */
  let wantFilters = false; // кнопка «Фильтры» в строке поиска
  async function pageCatalog(alive, m, params) {
    const f = readFilters(params);
    $("#searchInput").value = f.q;
    const cat = f.cat ? catOf(f.cat) : null;
    const sub = cat ? subName(f.cat, f.sub) : "";
    if (!sub) f.sub = "";
    const title = f.q ? "Поиск: «" + f.q + "»" : sub ? sub : cat ? cat.name : f.avail === "order" ? "Товары на заказ"
      : f.sale ? "Товары со скидкой" : f.seller === "business" ? "Товары магазинов и мастерских" : "Все товары";
    document.title = f.q ? "«" + f.q + "» — поиск | " + C.SITE_NAME
      : sub ? sub + " — " + cat.name + " | " + C.SITE_NAME
      : cat ? cat.name + " в Молдове: купить, продать — " + C.SITE_NAME
      : title + " в Молдове — " + C.SITE_NAME;

    // Форма фильтров
    const priceMin = h("input", { name: "min", type: "number", min: "0", inputmode: "decimal", placeholder: "от", value: f.min, "aria-label": "Цена от" });
    const priceMax = h("input", { name: "max", type: "number", min: "0", inputmode: "decimal", placeholder: "до", value: f.max, "aria-label": "Цена до" });
    const catSel = selectEl("cat", [["", "Все категории"]].concat(C.CATEGORIES.map((c) => [c.id, c.name])), f.cat, "Категория");
    const subSel = h("select", { name: "sub", "aria-label": "Подкатегория" });
    const subField = field("Подкатегория", subSel);
    const fillSubs = () => {
      const c = CAT.get(catSel.value);
      const subs = (c && c.subs) || [];
      subSel.replaceChildren(h("option", { value: "" }, "Все"), ...subs.map(([v, l]) => h("option", { value: v }, l)));
      subSel.value = catSel.value === f.cat ? f.sub : "";
      subField.hidden = !subs.length;
    };
    catSel.addEventListener("change", fillSubs);
    fillSubs();
    const form = h("form", { class: "filters-form" },
      field("Категория", catSel),
      subField,
      field("Наличие", seg("avail", [["", "Любое"], ["stock", "В наличии"], ["order", "На заказ"]], f.avail)),
      field("Цена", h("div", { class: "range" }, priceMin, h("span", null, "—"), priceMax)),
      field("Валюта", seg("cur", [["", "Любая"], ["MDL", "MDL"], ["EUR", "€"], ["USD", "$"]], f.cur)),
      field("Город", h("input", { name: "city", list: "cityList", placeholder: "Любой", value: f.city, "aria-label": "Город" })),
      field("Состояние", seg("cond", [["", "Любое"], ["new", "Новое"], ["used", "Б/у"]], f.cond)),
      field("Продавец", seg("seller", [["", "Любой"], ["private", "Частные"], ["business", "Компании"]], f.seller)),
      h("div", { class: "field" },
        h("label", { class: "check" }, h("input", { type: "checkbox", name: "photo", checked: f.photo }), h("span", null, "Только с фото")),
        h("label", { class: "check" }, h("input", { type: "checkbox", name: "sale", checked: f.sale }), h("span", null, "Только со скидкой"))),
      h("div", { class: "filters-actions" },
        h("button", { type: "submit", class: "btn btn-primary btn-block" }, "Показать"),
        h("button", { type: "button", class: "btn btn-ghost btn-block", onclick: () => { location.hash = filtersHash({ q: f.q, sort: f.sort }); } }, "Сбросить")));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      location.hash = filtersHash({
        q: f.q, sort: f.sort,
        cat: fd.get("cat") || "", sub: fd.get("sub") || "", avail: fd.get("avail") || "",
        cur: fd.get("cur") || "", city: String(fd.get("city") || "").trim(),
        cond: fd.get("cond") || "", min: fd.get("min") || "", max: fd.get("max") || "", photo: fd.get("photo") === "on", sale: fd.get("sale") === "on",
        seller: fd.get("seller") || ""
      });
    });
    const panel = h("aside", { class: "filters-panel" },
      h("div", { class: "sheet-head" }, h("h3", null, "Фильтры"),
        h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeLayers }, icon("close"))),
      form);

    // Активные фильтры
    const chips = [];
    if (f.q) chips.push(["q", "«" + f.q + "»"]);
    if (f.cat) chips.push(["cat", catOf(f.cat).name]);
    if (f.sub) chips.push(["sub", sub]);
    if (f.avail) chips.push(["avail", f.avail === "order" ? "На заказ" : "В наличии"]);
    if (f.min || f.max) chips.push(["price", (f.min ? "от " + fmtNum(f.min) : "") + (f.min && f.max ? " " : "") + (f.max ? "до " + fmtNum(f.max) : "")]);
    if (f.cur) chips.push(["cur", CUR[f.cur] || f.cur]);
    if (f.city) chips.push(["city", f.city]);
    if (f.cond) chips.push(["cond", f.cond === "new" ? "Новое" : "Б/у"]);
    if (f.photo) chips.push(["photo", "С фото"]);
    if (f.sale) chips.push(["sale", "Со скидкой"]);
    if (f.seller) chips.push(["seller", f.seller === "business" ? "Компании и магазины" : "Частные лица"]);
    const activeCount = chips.filter((c) => c[0] !== "q").length;
    const chipRow = chips.length ? h("div", { class: "chips" }, h("span", { class: "chips-label" }, "Выбрано:"), chips.map(([key, label]) =>
      h("button", { type: "button", class: "chip", onclick: () => {
        const nf = Object.assign({}, f);
        if (key === "price") { nf.min = ""; nf.max = ""; } else nf[key] = key === "photo" || key === "sale" ? false : "";
        if (key === "cat") nf.sub = "";
        location.hash = filtersHash(nf);
      } }, label, icon("close")))) : null;

    // Панель инструментов
    let mode = store.get("viewMode", "grid");
    const grid = h("div", { class: "grid" + (mode === "list" ? " list" : "") });
    const countEl = h("span", { class: "page-count" }, "Загрузка…");
    // Сортировка выпадающим списком
    const SORT_OPTS = [["new", "Сначала новые"], ["popular", "Популярные"], ["cheap", "Сначала дешевле"], ["expensive", "Сначала дороже"]];
    const sortSelect = selectEl("sort", SORT_OPTS, f.sort, "Сортировка");
    sortSelect.addEventListener("change", () => { location.hash = filtersHash(Object.assign({}, f, { sort: sortSelect.value })); });
    const sortSel = h("label", { class: "sort" }, h("span", null, "Сортировка"), sortSelect);
    const sortTabs = h("nav", { class: "sort-tabs", "aria-label": "Сортировка" }, SORT_OPTS.map(([v, l]) =>
      h("a", { class: "sort-tab" + (f.sort === v ? " on" : ""), href: filtersHash(Object.assign({}, f, { sort: v })) }, l)));
    const modeBtns = ["grid", "list"].map((md) => h("button", {
      type: "button", class: "icon-btn" + (mode === md ? " active" : ""), "aria-label": md === "grid" ? "Плиткой" : "Списком",
      onclick: (e) => {
        mode = md; store.set("viewMode", md); grid.classList.toggle("list", md === "list");
        modeBtns.forEach((b) => b.classList.toggle("active", b === e.currentTarget));
      } }, icon(md)));
    const filterBtn = h("button", { type: "button", class: "btn btn-ghost only-mobile", onclick: () => openSheet(panel) },
      icon("filter"), "Фильтры", activeCount ? h("span", { class: "badge" }, String(activeCount)) : null);

    const moreBtn = h("button", { type: "button", class: "btn btn-ghost btn-lg" }, "Показать ещё");
    const moreWrap = h("div", { class: "more-wrap", hidden: true }, moreBtn);

    // Вкладки: внутри категории — подкатегории, иначе — категории
    const tab = (href, label, on) => h("a", { href, class: "subnav-a" + (on ? " on" : "") }, label);
    const quick = cat && (cat.subs || []).length
      ? h("nav", { class: "subnav", "aria-label": "Подкатегории" },
          tab(filtersHash(Object.assign({}, f, { sub: "" })), "Все", !f.sub),
          cat.subs.map(([v, l]) => tab(filtersHash(Object.assign({}, f, { sub: v })), l, f.sub === v)))
      : cat ? null
      : h("nav", { class: "subnav", "aria-label": "Категории" },
          tab(filtersHash(Object.assign({}, f, { cat: "", sub: "" })), "Все", !f.cat),
          C.CATEGORIES.filter((c) => !c.hidden).map((c) => tab(filtersHash(Object.assign({}, f, { cat: c.id, sub: "" })), c.name, false)));

    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"),
        h("a", { href: "#/catalog" }, "Каталог"),
        cat ? [icon("right"), sub ? h("a", { href: filtersHash({ cat: f.cat }) }, cat.name) : h("span", null, cat.name)] : null,
        sub ? [icon("right"), h("span", null, sub)] : null),
      h("div", { class: "page-head" }, h("h1", null, title), countEl),
      quick,
      h("div", { class: "catalog-layout" }, panel,
        h("div", { class: "catalog-main" },
          h("div", { class: "toolbar" }, filterBtn, sortTabs, sortSel, h("div", { class: "mode" }, modeBtns)),
          chipRow, grid, moreWrap)));
    if (wantFilters) {
      wantFilters = false;
      if (window.matchMedia && matchMedia("(max-width: 899px)").matches) openSheet(panel);
      else { const first = $("select, input", form); if (first) first.focus(); }
    }
    const activeQuick = quick && $(".subnav-a.on", quick);
    if (activeQuick && activeQuick.scrollIntoView) activeQuick.scrollIntoView({ block: "nearest", inline: "center" });

    let page = 0, loaded = 0;
    async function loadPage() {
      const from = page * C.PAGE_SIZE, to = from + C.PAGE_SIZE - 1;
      if (page === 0) grid.replaceChildren(...skeletons(6));
      moreBtn.disabled = true; moreBtn.textContent = "Загрузка…";
      const { data, error, count } = await buildQuery(f).range(from, to);
      if (!alive()) return;
      moreBtn.disabled = false; moreBtn.textContent = "Показать ещё";
      if (error) {
        if (page === 0) grid.replaceChildren(errorState(error.message, loadPage));
        else toast("Ошибка: " + error.message, "error");
        return;
      }
      if (page === 0) grid.replaceChildren();
      data.forEach((it) => grid.append(card(it)));
      loaded += data.length; page++;
      const total = count || 0;
      countEl.textContent = total + " " + plural(total, "товар", "товара", "товаров");
      if (f.q) document.title = "«" + f.q + "» — " + total + " " + plural(total, "товар", "товара", "товаров") + " | " + C.SITE_NAME;
      if (!loaded) {
        grid.replaceChildren(stateBox("🔍", "Ничего не найдено", "Попробуйте изменить запрос или убрать часть фильтров.",
          h("a", { class: "btn btn-primary", href: "#/catalog" }, "Сбросить всё")));
      }
      moreWrap.hidden = loaded >= total;
      reveal(grid);
    }
    moreBtn.addEventListener("click", loadPage);
    await loadPage();
  }

  /* ----- Страница объявления ----- */
  function gallery(photos, c) {
    if (!photos.length) {
      return h("div", { class: "gallery" }, h("div", { class: "g-main g-empty", style: "--c:" + c.color },
        h("div", { class: "media-ph big" }, catArt(c)), h("span", null, "Продавец не добавил фото")));
    }
    let cur = 0;
    const track = h("div", { class: "g-track" }, photos.map((p, i) => h("div", { class: "g-slide" },
      h("img", { src: photoUrl(p), alt: "Фото " + (i + 1), loading: i ? "lazy" : "eager", onclick: () => openLightbox(photos, i) }))));
    const go = (i) => track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
    const counterEl = h("span", { class: "g-counter" }, "1 / " + photos.length);
    const dots = h("div", { class: "g-dots" }, photos.map((_, i) => h("button", { type: "button", class: i ? "" : "on", "aria-label": "Фото " + (i + 1), onclick: () => go(i) })));
    const thumbs = photos.length > 1 ? h("div", { class: "g-thumbs" }, photos.map((p, i) =>
      h("button", { type: "button", class: i ? "" : "on", "aria-label": "Фото " + (i + 1), onclick: () => go(i), onmouseenter: () => go(i) },
        h("img", { src: photoUrl(p), alt: "", loading: "lazy" })))) : null;
    track.addEventListener("scroll", () => {
      const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (i === cur) return;
      cur = i;
      counterEl.textContent = (i + 1) + " / " + photos.length;
      Array.from(dots.children).forEach((d, j) => d.classList.toggle("on", j === i));
      if (thumbs) Array.from(thumbs.children).forEach((d, j) => d.classList.toggle("on", j === i));
    }, { passive: true });
    const nav = photos.length > 1 ? [
      h("button", { type: "button", class: "g-nav prev", "aria-label": "Предыдущее фото", onclick: () => go(Math.max(0, cur - 1)) }, icon("left")),
      h("button", { type: "button", class: "g-nav next", "aria-label": "Следующее фото", onclick: () => go(Math.min(photos.length - 1, cur + 1)) }, icon("right")),
      dots
    ] : null;
    return h("div", { class: "gallery" + (thumbs ? " has-thumbs" : "") }, thumbs, h("div", { class: "g-main" }, track, nav, counterEl));
  }

  // Кнопки связи: телефон, Viber, WhatsApp, Telegram. text — готовое сообщение для WhatsApp.
  function contactActions(contact, text) {
    let phone = contact.replace(/[\s()\-.]/g, "");
    const isPhone = /^\+?\d{6,15}$/.test(phone);
    // Местные номера Молдовы: 069123456 → +37369123456
    if (/^0\d{8}$/.test(phone)) phone = "+373" + phone.slice(1);
    else if (/^373\d{8}$/.test(phone)) phone = "+" + phone;
    const tg = contact.match(/^(?:@|(?:https?:\/\/)?t\.me\/)([A-Za-z][A-Za-z0-9_]{3,31})$/i);
    const copyBtn = h("button", { type: "button", class: "icon-btn", "aria-label": "Скопировать контакт", onclick: () => {
      if (navigator.clipboard) navigator.clipboard.writeText(contact).then(() => toast("Контакт скопирован"), () => toast("Не удалось скопировать", "error"));
    } }, icon("copy"));
    const wrap = h("div", { class: "contact-reveal" }, h("div", { class: "contact-value" }, h("span", null, contact), copyBtn));
    const btns = h("div", { class: "contact-btns" });
    if (isPhone) {
      const digits = phone.replace(/^\+/, "");
      btns.append(
        h("a", { class: "btn btn-primary btn-block", href: "tel:" + phone }, icon("phone"), "Позвонить"),
        h("a", { class: "btn btn-viber btn-block", href: "viber://chat?number=" + encodeURIComponent(phone.startsWith("+") ? phone : "+" + digits) }, icon("chat"), "Viber"),
        h("a", { class: "btn btn-wa btn-block", href: "https://wa.me/" + digits + (text ? "?text=" + encodeURIComponent(text) : ""), target: "_blank", rel: "noopener noreferrer" }, icon("chat"), "WhatsApp"));
    }
    if (tg) {
      btns.append(h("a", { class: "btn btn-tg btn-block", href: "https://t.me/" + tg[1], target: "_blank", rel: "noopener noreferrer" }, icon("send"), "Telegram"));
    }
    if (btns.children.length) wrap.append(btns);
    return wrap;
  }

  async function share(it) {
    const url = location.href;
    try {
      if (navigator.share) { await navigator.share({ title: it.title, text: it.text || (it.title + " — " + fmtPrice(it)), url }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); toast("Ссылка скопирована"); }
    catch (e) { toast("Скопируйте ссылку из адресной строки"); }
  }

  const REVIEW_SELECT = "id,created_at,role,rating,text,author_id,author:profiles!reviews_author_id_fkey(nickname,avatar," + SELLER_COLS + ")";

  async function pageItem(alive, m) {
    const id = Number(m[1]);
    view.append(h("div", { class: "item-skel" }, h("div", { class: "sk sk-gallery" }),
      h("div", null, h("div", { class: "sk sk-line w40 tall" }), h("div", { class: "sk sk-line" }), h("div", { class: "sk sk-line w60" }))));
    const { data: it, error } = await db.from("listings").select(ITEM_SELECT).eq("id", id).maybeSingle();
    if (!alive()) return;
    if (error) { view.replaceChildren(errorState(error.message, () => router())); return; }
    if (!it) {
      view.replaceChildren(stateBox("🗑️", "Объявление не найдено", "Возможно, его уже удалили.",
        h("a", { class: "btn btn-primary", href: "#/catalog" }, "Перейти в каталог")));
      return;
    }
    const seller = it.seller || null;
    const c = catOf(it.category);
    const photos = it.photos || [];
    document.title = it.title.slice(0, 60) + " — " + (it.price === null ? "договорная" : fmtPrice(it)) +
      (it.availability === "order" ? ", на заказ" : "") + " — " + (it.city || "Молдова") + " | " + C.SITE_NAME;
    const disc = discountOf(it);

    // Просмотры: считаем один раз за сессию
    let views = it.views || 0;
    let seen = [];
    try { seen = JSON.parse(sessionStorage.getItem("seen") || "[]"); } catch (e) {}
    if (!seen.includes(id)) {
      views++;
      seen.push(id);
      try { sessionStorage.setItem("seen", JSON.stringify(seen.slice(-200))); } catch (e) {}
      db.rpc("add_view", { listing_id: id }).then(() => {}, () => {});
    }

    // Контакт не приходит вместе с объявлением: база отдаёт его отдельно и только тем, кому разрешено
    const contactBox = h("div", { class: "contact-box" });
    const membersOnly = it.contact_visibility === "members";
    const showBtn = h("button", { type: "button", class: "btn btn-soft btn-block btn-lg show-contact" },
      icon("phone"), h("span", null, "Показать контакт",
        h("small", null, membersOnly ? "Только для зарегистрированных" : "Телефон или мессенджер")));
    async function revealContact() {
      if (membersOnly && !user()) {
        contactBox.replaceChildren(h("div", { class: "contact-locked" },
          icon("lock"), h("p", null, "Продавец показывает контакт только зарегистрированным пользователям."),
          h("a", { class: "btn btn-primary btn-block", href: "#/login?next=" + encodeURIComponent("item/" + it.id) }, "Войти и посмотреть")));
        return;
      }
      showBtn.disabled = true;
      const { data: contact, error: cErr } = await db.rpc("get_contact", { p_listing: it.id });
      showBtn.disabled = false;
      if (cErr || !contact) { toast("Контакт недоступен" + (cErr ? ": " + cErr.message : ""), "error"); return; }
      contactBox.replaceChildren(contactActions(String(contact)));
    }
    showBtn.addEventListener("click", revealContact);
    contactBox.append(showBtn);

    const specs = [
      ["Категория", c.name + (subName(it.category, it.subcategory) ? " / " + subName(it.category, it.subcategory) : "")],
      ["Наличие", it.availability === "order" ? "На заказ" + (it.make_days ? ", изготовление " + it.make_days + " " + plural(it.make_days, "день", "дня", "дней") : "") : "В наличии"],
      ["Состояние", it.condition === "new" ? "Новое" : it.condition === "used" ? "Б/у" : "Не указано"]
    ];
    const attrs = it.attrs && typeof it.attrs === "object" ? it.attrs : {};
    (c.fields || []).forEach((fd) => {
      const v = attrs[fd.k];
      if (typeof v === "string" && v.trim()) specs.push([fd.label, v.trim()]);
    });
    specs.push(["Город", it.city || "Не указан"], ["Опубликовано", fullDate(it.created_at)]);
    if (it.updated_at) specs.push(["Изменено", fullDate(it.updated_at)]);
    specs.push(["Номер объявления", "№ " + it.id]);
    const specList = (rows, cls) => h("dl", { class: "specs " + (cls || "") }, rows.map(([k, v]) => h("div", null, h("dt", null, h("span", null, k)), h("dd", null, v))));

    const mine = !!user() && it.user_id === user().id;
    const ownerBar = mine ? h("div", { class: "panel owner-bar" },
      h("div", { class: "owner-label" }, icon("user"), h("b", null, "Это ваше объявление")),
      h("div", { class: "owner-actions" },
        h("a", { class: "btn btn-primary btn-sm", href: "#/edit/" + it.id }, icon("pencil"), "Изменить"),
        h("button", { type: "button", class: "btn btn-ghost btn-sm danger-text", onclick: () => confirmDelete(it, () => { location.hash = "#/account"; }) },
          icon("trash"), "Удалить"))) : null;
    const ratingSlot = h("div", { class: "seller-rating" });
    const headRating = h("span", { class: "item-rating", hidden: true });
    const sellerLink = seller ? "#/u/" + seller.nickname : null;
    const scrollTo = (el) => () => el.scrollIntoView({ behavior: "smooth", block: "start" });

    const descSec = h("section", { class: "item-sec" }, h("h2", null, "Описание"),
      it.description ? h("p", { class: "desc" }, it.description) : h("p", { class: "muted" }, "Продавец не добавил описание."));
    const specSec = h("section", { class: "item-sec" }, h("h2", null, "Характеристики"), specList(specs));
    const reviewsBox = h("div", { class: "reviews" });
    const reviewsSec = seller ? h("section", { class: "item-sec item-reviews", hidden: true },
      h("div", { class: "item-sec-head" }, h("h2", null, "Отзывы о продавце"), h("a", { class: "link", href: sellerLink }, "Все отзывы", icon("arrow"))),
      reviewsBox) : null;

    const priceRow = h("div", { class: "item-price-row" },
      priceNode(it, "item-price"),
      disc > 0 ? h("s", { class: "item-old" }, fmtMoney(it.old_price, it.currency)) : null,
      disc > 0 ? h("span", { class: "card-disc big" }, "−" + disc + "%") : null);

    const buyPanel = h("div", { class: "panel buy-panel" },
      priceRow,
      h("div", { class: "item-tags" },
        it.availability === "order"
          ? h("span", { class: "tag tag-order" }, icon("clock"), "На заказ" + (it.make_days ? ", " + it.make_days + " " + plural(it.make_days, "день", "дня", "дней") : ""))
          : h("span", { class: "tag tag-stock" }, icon("check"), "В наличии"),
        it.condition ? h("span", { class: "tag" }, it.condition === "new" ? "Новое" : "Б/у") : null,
        it.city ? h("span", { class: "tag" }, icon("pin"), it.city) : null),
      mine ? null : cartButton(it, "btn btn-primary btn-lg btn-block cart-btn"),
      contactBox,
      h("div", { class: "row-actions" },
        favButton(it.id, true),
        h("button", { type: "button", class: "btn btn-ghost", onclick: () => share(it) }, icon("share"), "Поделиться")),
      h("p", { class: "buy-note" }, icon("shield"), "Оплата и получение — напрямую у продавца. Не переводите предоплату."));

    const sellerCard = h("div", { class: "panel seller-card" },
      h(sellerLink ? "a" : "div", { class: "seller", href: sellerLink },
        avatarNode(seller, "avatar-md"),
        h("div", { class: "seller-info" },
          h("b", null, seller ? sellerTitle(seller) : (it.seller_name || "Продавец")),
          h("span", { class: "seller-sub" }, seller ? "@" + seller.nickname : null, badgeNode(seller))),
        sellerLink ? icon("right", "seller-go") : null),
      ratingSlot,
      seller ? h("small", { class: "muted" }, "На сайте с " + sinceDate(seller.created_at)) : null,
      sellerLink ? h("a", { class: "btn btn-ghost btn-block", href: sellerLink }, seller.account_type === "business" ? "Все товары магазина" : "Все объявления продавца") : null);

    const short = specs.slice(0, 6);
    const layout = h("div", { class: "item-layout" },
      h("div", { class: "item-gallery" }, gallery(photos, c)),
      h("div", { class: "item-info" },
        h("section", { class: "info-block" }, h("h2", null, "О товаре"), specList(short, "specs-short"),
          h("button", { type: "button", class: "link", onclick: scrollTo(specSec) }, "Все характеристики", icon("down"))),
        sellerCard,
        h("div", { class: "tip" }, icon("shield"),
          h("p", null, h("b", null, "Без предоплаты. "), "Встречайтесь лично и проверяйте товар до оплаты. " + C.SITE_NAME +
            " не занимается доставкой и не принимает оплату: ссылки «получить деньги» или «оформить доставку» присылают мошенники."))),
      h("aside", { class: "item-buy" }, ownerBar, buyPanel,
        h("button", { type: "button", class: "link report-link", onclick: () => openReport(it.id) }, icon("flag"), "Пожаловаться на объявление")));

    // Панель покупки внизу экрана на телефоне
    const buyBar = mine ? null : h("div", { class: "buy-bar" },
      h("div", { class: "buy-bar-price" }, priceNode(it, "bar-price"), disc > 0 ? h("s", null, fmtMoney(it.old_price, it.currency)) : null),
      h("button", { type: "button", class: "btn btn-soft buy-bar-call", "aria-label": "Показать контакт", onclick: () => { scrollTo(buyPanel)(); revealContact(); } }, icon("phone")),
      cartButton(it, "btn btn-primary buy-bar-cart"));

    const similar = h("div", { class: "rail" }, skeletons(6));
    const similarArrows = railArrows(similar);
    const similarSec = h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", null, "Похожие товары"),
        h("div", { class: "section-tools" }, h("a", { href: "#/catalog?cat=" + c.id, class: "link" }, "Все в категории", icon("arrow")), similarArrows)),
      similar);

    view.replaceChildren(
      h("nav", { class: "crumbs" },
        h("a", { href: "#/" }, "Главная"), icon("right"),
        h("a", { href: "#/catalog?cat=" + c.id }, c.name),
        subName(it.category, it.subcategory) ? [icon("right"), h("a", { href: "#/catalog?cat=" + c.id + "&sub=" + it.subcategory }, subName(it.category, it.subcategory))] : null),
      h("div", { class: "item-head" },
        h("h1", { class: "item-title" }, it.title),
        h("div", { class: "item-meta" },
          headRating,
          h("span", null, icon("eye"), views + " " + plural(views, "просмотр", "просмотра", "просмотров")),
          h("span", null, icon("clock"), relDate(it.created_at)),
          it.city ? h("span", null, icon("pin"), it.city) : null,
          h("span", null, "№ " + it.id))),
      layout,
      h("div", { class: "item-details" }, descSec, specSec, reviewsSec),
      ...[similarSec, buyBar].filter(Boolean));
    reveal(view);

    if (seller) {
      loadRatings(seller.id).then((r) => {
        if (!alive()) return;
        ratingSlot.replaceChildren(starsNode(r.seller.avg, r.seller.count, "как продавец"));
        if (r.seller.count) {
          headRating.hidden = false;
          headRating.replaceChildren(h("span", { class: "star" }, "★"), h("b", null, r.seller.avg.toFixed(1).replace(".", ",")),
            h("button", { type: "button", class: "link", onclick: scrollTo(reviewsSec) }, r.seller.count + " " + plural(r.seller.count, "отзыв", "отзыва", "отзывов") + " о продавце"));
        }
      });
      const loadRev = () => db.from("reviews").select(REVIEW_SELECT).eq("target_id", seller.id).eq("role", "seller")
        .order("created_at", { ascending: false }).limit(3).then(({ data }) => {
          if (!alive()) return;
          const list = data || [];
          reviewsSec.hidden = !list.length;
          reviewsBox.replaceChildren(...list.map((r) => reviewNode(r, loadRev, seller)));
          reveal(reviewsBox);
        });
      loadRev();
    }
    const { data: sim, error: simErr } = await db.from("listings").select(LIST_SELECT)
      .eq("category", it.category).neq("id", it.id).order("created_at", { ascending: false }).limit(12);
    if (!alive()) return;
    if (simErr || !sim || !sim.length) { similarSec.remove(); return; }
    similar.replaceChildren(...sim.map((x) => card(x)));
    similarArrows.paint();
    reveal(similar);
  }

  /* ----- Подать объявление ----- */
  function loadImg(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => { URL.revokeObjectURL(url); res(img); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("файл не похож на изображение")); };
      img.src = url;
    });
  }
  async function compressImage(file, max = 1600, quality = 0.82) {
    let src;
    try { src = await createImageBitmap(file, { imageOrientation: "from-image" }); }
    catch (e) { src = await loadImg(file); }
    const w0 = src.width, h0 = src.height;
    const k = Math.min(1, max / Math.max(w0, h0));
    const w = Math.round(w0 * k), hh = Math.round(h0 * k);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = hh;
    canvas.getContext("2d").drawImage(src, 0, 0, w, hh);
    if (src.close) src.close();
    const toBlob = (type) => new Promise((r) => canvas.toBlob(r, type, quality));
    let blob = await toBlob("image/webp");
    if (!blob || blob.type !== "image/webp") blob = await toBlob("image/jpeg");
    if (!blob) throw new Error("не удалось обработать фото");
    return blob;
  }

  /* ----- Форма объявления: новое и редактирование ----- */
  function loginPrompt(title, text, next) {
    return stateBox("🔐", title, text, h("div", { class: "state-actions" },
      h("a", { class: "btn btn-primary", href: "#/login?next=" + encodeURIComponent(next) }, "Войти"),
      h("a", { class: "btn btn-ghost", href: "#/login?mode=signup&next=" + encodeURIComponent(next) }, "Зарегистрироваться")));
  }

  function listingForm(existing) {
    const isEdit = !!existing;
    const meta = (user() && user().user_metadata) || {};
    let init;
    if (isEdit) {
      init = {
        title: existing.title, category: existing.category, condition: existing.condition || "",
        price: existing.price === null ? "" : String(existing.price), currency: existing.currency,
        negotiable: existing.price === null, description: existing.description || "",
        contact: existing.contact || "", city: existing.city || "",
        contact_visibility: existing.contact_visibility || "all",
        subcategory: existing.subcategory || "", availability: existing.availability || "stock",
        make_days: existing.make_days ? String(existing.make_days) : "",
        old_price: existing.old_price === null || existing.old_price === undefined ? "" : String(existing.old_price),
        attrs: existing.attrs && typeof existing.attrs === "object" ? existing.attrs : {}
      };
    } else {
      const u0 = user();
      init = {
        contact: meta.phone || (u0 && u0.phone ? "+" + String(u0.phone).replace(/^\+/, "") : ""),
        city: (myProfile && myProfile.city) || meta.city || "", currency: "MDL",
        contact_visibility: (myProfile && myProfile.contact_visibility) || "all"
      };
      const draft = store.get("draft", {});
      for (const [k, v] of Object.entries(draft)) if (v !== "" && v !== null && v !== undefined) init[k] = v;
    }
    // Фото: уже загруженные {path} и новые {file}
    let items = isEdit ? (existing.photos || []).map((p) => ({ path: p, url: photoUrl(p) })) : [];

    const fileInput = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true });
    const photoGrid = h("div", { class: "ph-grid" });
    function addFiles(list) {
      const picked = Array.from(list).filter((f) => f.type.startsWith("image/"));
      const room = C.MAX_PHOTOS - items.length;
      if (picked.length > room) toast("Можно добавить не больше " + C.MAX_PHOTOS + " фото", "error");
      picked.slice(0, Math.max(0, room)).forEach((file) => items.push({ file, url: URL.createObjectURL(file) }));
      renderPhotos();
    }
    function renderPhotos() {
      photoGrid.replaceChildren(
        ...items.map((f, i) => h("div", { class: "ph-item" + (i === 0 ? " main" : "") },
          h("img", { src: f.url, alt: "" }),
          i === 0 ? h("span", { class: "ph-badge" }, "Главное")
            : h("button", { type: "button", class: "ph-star", "aria-label": "Сделать главным", onclick: () => { items.unshift(items.splice(i, 1)[0]); renderPhotos(); } }, icon("star")),
          h("button", { type: "button", class: "ph-del", "aria-label": "Удалить фото", onclick: () => {
            if (f.file) URL.revokeObjectURL(f.url);
            items.splice(i, 1); renderPhotos();
          } }, icon("close")))),
        items.length < C.MAX_PHOTOS ? h("button", { type: "button", class: "ph-add", onclick: () => fileInput.click() },
          icon("camera"), h("span", null, items.length ? "Ещё фото" : "Добавить фото"), h("small", null, items.length + " / " + C.MAX_PHOTOS)) : "");
      paintPreview();
    }
    let paintPreview = () => {};
    fileInput.addEventListener("change", () => { addFiles(fileInput.files); fileInput.value = ""; });
    photoGrid.addEventListener("dragover", (e) => { e.preventDefault(); photoGrid.classList.add("drag"); });
    photoGrid.addEventListener("dragleave", () => photoGrid.classList.remove("drag"));
    photoGrid.addEventListener("drop", (e) => { e.preventDefault(); photoGrid.classList.remove("drag"); if (e.dataTransfer) addFiles(e.dataTransfer.files); });
    renderPhotos();

    // Поля
    const title = h("input", { name: "title", maxlength: 60, placeholder: "Сначала выберите категорию — подскажем, как назвать товар", value: init.title || "", "aria-label": "Название" });
    const titleTips = h("div", { class: "title-tips" });
    const catPick = h("div", { class: "cat-pick" }, C.CATEGORIES.map((c) => h("label", { class: "cat-opt", style: "--c:" + c.color },
      h("input", { type: "radio", name: "category", value: c.id, checked: init.category === c.id }),
      h("span", null, h("b", null, catIcon(c)), c.name))));
    const subSel = h("select", { name: "subcategory", "aria-label": "Подкатегория" });
    const subField = field("Подкатегория", subSel);
    const attrsBox = h("div", { class: "attrs-grid" });
    const attrsField = field("Характеристики", attrsBox, "Необязательно, но так товар легче найти и сравнить.");
    let curCat = init.category || "";
    let attrVals = Object.assign({}, init.attrs || {});
    function paintCategory() {
      const c = CAT.get(curCat);
      const subs = (c && c.subs) || [];
      subSel.replaceChildren(h("option", { value: "" }, subs.length ? "Выберите подкатегорию" : "—"), ...subs.map(([v, l]) => h("option", { value: v }, l)));
      subSel.value = subs.some((s) => s[0] === init.subcategory) && c.id === (init.category || "") ? init.subcategory : "";
      subField.hidden = !subs.length;
      title.placeholder = c ? c.title : "Сначала выберите категорию — подскажем, как назвать товар";
      desc.placeholder = c ? c.desc : "Состояние, размеры, комплект, как получить товар";
      attrsBox.replaceChildren(...((c && c.fields) || []).map((fd) => {
        const val = typeof attrVals[fd.k] === "string" ? attrVals[fd.k] : "";
        const ctl = fd.opts
          ? h("select", { "data-attr": fd.k, "aria-label": fd.label }, h("option", { value: "" }, "—"), fd.opts.map((o) => h("option", { value: o }, o)))
          : h("input", { "data-attr": fd.k, maxlength: 60, placeholder: fd.ph || "", "aria-label": fd.label });
        ctl.value = val;
        ctl.addEventListener("input", () => { attrVals[fd.k] = ctl.value; });
        ctl.addEventListener("change", () => { attrVals[fd.k] = ctl.value; });
        return h("label", { class: "attr" }, h("span", null, fd.label), ctl);
      }));
      attrsField.hidden = !attrsBox.children.length;
    }
    catPick.addEventListener("change", (e) => {
      if (e.target.name !== "category") return;
      if (curCat !== e.target.value) { curCat = e.target.value; attrVals = {}; init.subcategory = ""; }
      paintCategory();
    });

    // Подсказки к названию (мягкие, кроме телефона и ссылок)
    const STOP = /(^|[\s!,.])(продам|продаю|продается|продаётся|срочно|дёшево|дешево|торг)(?=$|[\s!,.])/i;
    function titleIssues(t) {
      const out = [];
      const letters = t.replace(/[^A-Za-zА-Яа-яЁё]/g, "");
      if (letters.length >= 6 && letters === letters.toUpperCase()) out.push(["warn", "Пишите обычными буквами, а не ЗАГЛАВНЫМИ — так объявление выглядит надёжнее."]);
      if (STOP.test(t) || /!{2,}/.test(t)) out.push(["warn", "Слова «продам», «срочно» и «!!!» не помогают поиску. Лучше укажите модель, размер или материал."]);
      if (/\+\d[\d\s()-]{8,}|(^|\D)0[2-9]\d[\s-]?\d{3}[\s-]?\d{3}(\D|$)|(^|\D)373\d{8}|https?:\/\/|www\.|t\.me\/|@[A-Za-z][A-Za-z0-9_]{4,}/i.test(t)) out.push(["block", "Телефон и ссылки указывайте в поле «Контакты», а не в названии."]);
      if (t.trim() && t.trim().split(/\s+/).length < 2) out.push(["warn", "Добавьте характеристику: например, «iPhone 13 128 ГБ», а не просто «Телефон»."]);
      return out;
    }
    const paintTips = () => {
      titleTips.replaceChildren(...titleIssues(title.value).map(([k, t]) => h("p", { class: "tip-" + k }, icon(k === "block" ? "alert" : "info"), t)));
    };
    title.addEventListener("input", paintTips);
    const price = h("input", { name: "price", type: "number", min: "0", step: "any", inputmode: "decimal", placeholder: "0", value: init.price || "", "aria-label": "Цена" });
    const negotiable = h("input", { type: "checkbox", name: "negotiable", checked: !!init.negotiable });
    const syncPrice = () => { price.disabled = negotiable.checked; if (negotiable.checked) price.value = ""; };
    negotiable.addEventListener("change", syncPrice); syncPrice();
    const desc = h("textarea", { name: "description", maxlength: 2000, rows: 6, placeholder: "Состояние, размеры, комплект, как получить товар", value: init.description || "", "aria-label": "Описание" });
    const oldPrice = h("input", { name: "old_price", type: "number", min: "0", step: "any", inputmode: "decimal", placeholder: "Необязательно", value: init.old_price || "", "aria-label": "Старая цена" });
    const makeDays = h("input", { name: "make_days", type: "number", min: "1", max: "90", inputmode: "numeric", placeholder: "Например: 3", value: init.make_days || "", "aria-label": "Срок изготовления" });
    const makeField = field("Срок изготовления, дней", makeDays, "Сколько дней нужно, чтобы сделать товар после заказа.");
    const availSeg = seg("availability", [["stock", "В наличии"], ["order", "Сделаю на заказ"]], init.availability || "stock");
    const syncAvail = () => { makeField.hidden = (availSeg.querySelector("input:checked") || {}).value !== "order"; };
    availSeg.addEventListener("change", syncAvail);
    const contact = h("input", { name: "contact", maxlength: 100, placeholder: "+373 69 123 456 или @username", value: init.contact || "", "aria-label": "Контакт" });
    const city = h("input", { name: "city", maxlength: 60, list: "cityList", placeholder: "Например: Кишинёв", value: init.city || "", "aria-label": "Город" });
    const hp = h("input", { name: "website", tabindex: "-1", autocomplete: "off" });

    const errBox = h("div", { class: "form-error", role: "alert" });
    const progress = h("div", { class: "progress", hidden: true }, h("div", { class: "progress-bar" }), h("span", null, ""));
    const submitBtn = h("button", { type: "submit", class: "btn btn-accent btn-lg btn-block" }, isEdit ? "Сохранить изменения" : "Опубликовать объявление");

    const step = (n, t, ...body) => h("section", { class: "form-step reveal" },
      h("h2", null, h("span", { class: "step-badge" }, String(n)), t), ...body);

    const form = h("form", { class: "new-form", novalidate: true },
      step(1, "Фотографии",
        h("p", { class: "muted small" }, "Первое фото будет на обложке. Нажмите ★, чтобы сделать фото главным."),
        photoGrid, fileInput),
      step(2, "Что продаёте",
        field("Категория *", catPick),
        subField,
        field("Название *", title, "Формула: что это + модель или материал + 1–2 характеристики. До 60 символов.", "with-counter"),
        titleTips,
        field("Наличие", availSeg),
        makeField,
        field("Состояние", seg("condition", [["", "Не указано"], ["new", "Новое"], ["used", "Б/у"]], init.condition || "")),
        attrsField),
      step(3, "Цена",
        h("div", { class: "price-row" }, price, seg("currency", [["MDL", "MDL"], ["EUR", "€"], ["USD", "$"]], init.currency || "MDL")),
        h("label", { class: "check" }, negotiable, h("span", null, "Договорная цена")),
        field("Старая цена", oldPrice, "Если цена снижена, укажите прежнюю — на карточке появится скидка «−20%».")),
      step(4, "Описание", desc),
      step(5, "Контакты",
        field("Телефон или Telegram *", contact, "Покупатели увидят его после нажатия «Показать контакт»."),
        field("Кто видит контакт", seg("contact_visibility", [["all", "Все посетители"], ["members", "Только вошедшие"]], init.contact_visibility || "all"),
          "Контакт открывается кнопкой «Показать контакт». Почта аккаунта не показывается никому."),
        field("Город", city)),
      h("div", { class: "hp", "aria-hidden": "true" }, hp),
      h("div", { class: "submit-bar" }, errBox, progress,
        isEdit ? h("div", { class: "submit-row" },
          h("a", { class: "btn btn-ghost btn-lg", href: "#/item/" + existing.id }, "Отмена"), submitBtn) : submitBtn,
        isEdit ? null : h("small", { class: "muted" }, "Публикуя объявление, вы соглашаетесь с ", h("a", { href: "#/rules" }, "правилами"), ".")));
    $(".field.with-counter", form).append(counter(title, 60));
    paintCategory(); paintTips(); syncAvail();
    desc.after(counter(desc, 2000));

    // Предпросмотр карточки: так объявление увидят в каталоге
    const preview = h("div", { class: "preview-slot", "aria-hidden": "true" });
    paintPreview = () => {
      const fd = new FormData(form);
      const pr = price.value.trim() === "" || negotiable.checked ? null : Number(price.value.replace(",", "."));
      const op = oldPrice.value.trim() === "" ? null : Number(oldPrice.value.replace(",", "."));
      const el = card({
        id: 0, title: title.value.trim() || "Название товара", price: isFinite(pr) ? pr : null, old_price: isFinite(op) ? op : null,
        currency: String(fd.get("currency") || "MDL"), category: String(fd.get("category") || "other"),
        availability: fd.get("availability") === "order" ? "order" : "stock", make_days: Number(makeDays.value) || null,
        condition: fd.get("condition") || null, city: city.value.trim(), created_at: new Date().toISOString(),
        photos: [], seller: myProfile, user_id: null
      });
      el.removeAttribute("href");
      el.classList.add("in");
      $$("button", el).forEach((b) => { b.disabled = true; b.tabIndex = -1; });
      if (items.length) { const ph = $(".media-ph", el); if (ph) ph.replaceWith(h("img", { src: items[0].url, alt: "" })); }
      preview.replaceChildren(el);
    };
    form.addEventListener("input", () => paintPreview());
    form.addEventListener("change", () => paintPreview());
    paintPreview();
    const aside = h("aside", { class: "form-aside" },
      h("div", { class: "aside-box" }, h("h3", null, "Так объявление увидят в каталоге"), preview),
      h("div", { class: "aside-box" }, h("h3", null, "Чтобы продать быстрее"),
        h("ul", { class: "ticks" },
          h("li", null, "Снимайте при дневном свете, на однотонном фоне."),
          h("li", null, "В названии укажите модель, размер или материал."),
          h("li", null, "Опишите состояние честно, с дефектами."),
          h("li", null, "Для товаров на заказ укажите срок изготовления."))));

    // Черновик (только для нового объявления)
    if (!isEdit) {
      form.addEventListener("input", () => {
        const fd = new FormData(form);
        store.set("draft", {
          title: title.value, category: fd.get("category") || "", condition: fd.get("condition") || "",
          price: price.value, currency: fd.get("currency") || "MDL", negotiable: negotiable.checked,
          description: desc.value, contact: contact.value, city: city.value, contact_visibility: fd.get("contact_visibility") || "all",
          subcategory: subSel.value, availability: fd.get("availability") || "stock", make_days: makeDays.value,
          old_price: oldPrice.value, attrs: attrVals
        });
      });
    }

    const fail = (msg, el) => {
      errBox.textContent = msg;
      errBox.classList.remove("shake"); void errBox.offsetWidth; errBox.classList.add("shake");
      if (el) { el.focus(); el.scrollIntoView({ behavior: "smooth", block: "center" }); }
    };
    const setProgress = (text, p) => {
      progress.hidden = false;
      progress.lastChild.textContent = text;
      progress.firstChild.style.width = Math.round(p * 100) + "%";
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errBox.textContent = "";
      if (hp.value) return;
      const u = user();
      if (!u) return fail("Сначала войдите в аккаунт.");
      const fd = new FormData(form);
      const data = {
        title: title.value.trim(),
        category: String(fd.get("category") || ""),
        condition: fd.get("condition") || null,
        currency: String(fd.get("currency") || "MDL"),
        description: desc.value.trim(),
        seller_name: sellerTitle(myProfile).slice(0, 50),
        contact_visibility: fd.get("contact_visibility") === "members" ? "members" : "all",
        contact: contact.value.trim(),
        city: city.value.trim() || null,
        price: null
      };
      if (!CAT.has(data.category)) return fail("Выберите категорию.", catPick);
      if (data.title.length < 3) return fail("Название должно быть не короче 3 символов.", title);
      const blockTip = titleIssues(data.title).find((x) => x[0] === "block");
      if (blockTip) return fail(blockTip[1], title);
      const cat0 = CAT.get(data.category);
      data.subcategory = (cat0.subs || []).some((s) => s[0] === subSel.value) ? subSel.value : null;
      data.availability = fd.get("availability") === "order" ? "order" : "stock";
      data.make_days = null;
      if (data.availability === "order" && makeDays.value.trim() !== "") {
        const d = Math.round(Number(makeDays.value));
        if (!(d >= 1 && d <= 90)) return fail("Срок изготовления: от 1 до 90 дней.", makeDays);
        data.make_days = d;
      }
      const attrsOut = {};
      (cat0.fields || []).forEach((fdef) => {
        const v = typeof attrVals[fdef.k] === "string" ? attrVals[fdef.k].trim().slice(0, 60) : "";
        if (v) attrsOut[fdef.k] = v;
      });
      data.attrs = attrsOut;
      if (!negotiable.checked && price.value.trim() !== "") {
        const p = Number(price.value.replace(",", "."));
        if (!isFinite(p) || p < 0) return fail("Цена должна быть положительным числом.", price);
        data.price = p;
      }
      data.old_price = null;
      if (oldPrice.value.trim() !== "") {
        const op = Number(oldPrice.value.replace(",", "."));
        if (!isFinite(op) || op < 0) return fail("Старая цена должна быть положительным числом.", oldPrice);
        if (data.price === null || op <= data.price) return fail("Старая цена должна быть больше новой. Или оставьте поле пустым.", oldPrice);
        data.old_price = op;
      }
      if (data.contact.length < 3) return fail("Укажите телефон или Telegram.", contact);
      if (!isEdit) {
        const wait = COOLDOWN_MS - (Date.now() - Number(store.get("lastPost", 0)));
        if (wait > 0) return fail("Подождите " + Math.ceil(wait / 1000) + " с перед следующим объявлением.");
      }

      submitBtn.disabled = true;
      const uploaded = [];
      try {
        const newCount = items.filter((x) => x.file).length;
        const total = newCount + 1;
        const paths = [];
        for (const it of items) {
          if (it.path) { paths.push(it.path); continue; }
          setProgress("Загружаем фото " + (uploaded.length + 1) + " из " + newCount + "…", uploaded.length / total);
          const blob = await compressImage(it.file);
          const ext = blob.type === "image/webp" ? "webp" : "jpg";
          const path = u.id + "/" + uid() + "." + ext;
          const up = await db.storage.from("photos").upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
          if (up.error) throw new Error("фото не загрузилось (" + up.error.message + ")");
          uploaded.push(path);
          paths.push(path);
        }
        setProgress(isEdit ? "Сохраняем изменения…" : "Публикуем объявление…", newCount / total);
        data.photos = paths;
        let id;
        if (isEdit) {
          const { data: rows, error } = await db.from("listings").update(data).eq("id", existing.id).select("id");
          if (error) throw new Error(error.message);
          if (!rows || !rows.length) throw new Error("нет доступа к этому объявлению");
          id = existing.id;
          const removed = (existing.photos || []).filter((p) => !paths.includes(p));
          if (removed.length) db.storage.from("photos").remove(removed).then(() => {}, () => {});
        } else {
          const { data: row, error } = await db.from("listings").insert(data).select("id").single();
          if (error) throw new Error(error.message);
          id = row.id;
          store.set("lastPost", Date.now());
          store.del("draft");
        }
        setProgress("Готово!", 1);
        items.forEach((f) => { if (f.file) URL.revokeObjectURL(f.url); });
        toast(isEdit ? "Изменения сохранены" : "Объявление опубликовано!", "success");
        location.hash = "#/item/" + id;
      } catch (err) {
        if (uploaded.length) db.storage.from("photos").remove(uploaded).then(() => {}, () => {});
        progress.hidden = true;
        submitBtn.disabled = false;
        fail((isEdit ? "Не удалось сохранить: " : "Не удалось опубликовать: ") + err.message);
      }
    });
    return h("div", { class: "form-layout" }, form, aside);
  }

  async function pageNew() {
    document.title = "Новое объявление — " + C.SITE_NAME;
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Новое объявление")),
      h("div", { class: "page-head" }, h("h1", null, "Новое объявление"), h("span", { class: "page-count" }, "Размещение бесплатное")));
    if (!user()) {
      view.append(loginPrompt("Войдите, чтобы подать объявление",
        "С аккаунтом вы сможете редактировать и удалять свои объявления в личном кабинете.", "new"));
    } else {
      view.append(listingForm(null));
    }
    reveal(view);
  }

  async function pageEdit(alive, m) {
    const id = Number(m[1]);
    document.title = "Редактирование — " + C.SITE_NAME;
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/account" }, "Кабинет"), icon("right"), h("span", null, "Редактирование")),
      h("div", { class: "page-head" }, h("h1", null, "Редактирование")));
    if (!user()) {
      view.append(loginPrompt("Войдите в аккаунт", "Редактировать можно только свои объявления.", "edit/" + id));
      reveal(view);
      return;
    }
    const loading = h("div", { class: "state" }, h("div", { class: "spinner" }));
    view.append(loading);
    const { data: it, error } = await db.from("listings").select(ITEM_SELECT).eq("id", id).maybeSingle();
    if (!alive()) return;
    if (it && it.user_id === user().id) {
      const { data: contact } = await db.rpc("get_contact", { p_listing: id });
      if (!alive()) return;
      it.contact = contact || "";
    }
    loading.remove();
    if (error) view.append(errorState(error.message, () => router()));
    else if (!it) view.append(stateBox("🗑️", "Объявление не найдено", "Возможно, его уже удалили."));
    else if (it.user_id !== user().id) view.append(stateBox("⛔", "Нет доступа", "Редактировать можно только свои объявления."));
    else view.append(listingForm(it));
    reveal(view);
  }

  /* ----- Вход и регистрация ----- */
  function safeNext(s) { return /^([a-z]+(\/\d+)?|u\/[a-z0-9_.]{3,24})$/.test(s || "") ? s : "account"; }
  function authError(e) {
    const m = ((e && e.code) || "") + " " + ((e && e.message) || "");
    const l = m.toLowerCase();
    if (l.includes("invalid login") || l.includes("invalid_credentials")) return "Неверная почта или пароль.";
    if (l.includes("already registered") || l.includes("user_already_exists")) return "Эта почта уже зарегистрирована. Попробуйте войти.";
    if (l.includes("not confirmed")) return "Почта не подтверждена. Попросите администратора отключить подтверждение почты.";
    if (l.includes("not authorized") || l.includes("sending confirmation") || l.includes("error sending"))
      return "Сайт не может отправить письмо. Администратору нужно отключить подтверждение почты в Supabase.";
    if (l.includes("rate limit") || l.includes("too many")) return "Слишком много попыток. Подождите немного и попробуйте снова.";
    if (l.includes("weak") || l.includes("at least")) return "Слишком простой пароль: нужно не меньше 6 символов.";
    if (l.includes("signup") && l.includes("disabled")) return "Регистрация сейчас отключена.";
    if (l.includes("invalid") && l.includes("email")) return "Проверьте адрес почты.";
    return (e && e.message) || "Неизвестная ошибка.";
  }

  // Встроенные сервисы Supabase. Кнопка показывается, только если сервис включён в Supabase.
  const SOCIAL = [
    { id: "google", name: "Google", color: "#ea4335", hint: "Gmail" },
    { id: "facebook", name: "Facebook", color: "#1877f2" }
  ];
  let authSettingsP = null;
  function authSettings() {
    if (!authSettingsP) {
      authSettingsP = fetch(C.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/settings", { headers: { apikey: C.SUPABASE_KEY } })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
    }
    return authSettingsP;
  }
  function normPhone(raw) {
    let p = String(raw || "").replace(/[\s()\-.]/g, "");
    if (/^0\d{8}$/.test(p)) p = "+373" + p.slice(1);
    else if (/^373\d{8}$/.test(p)) p = "+" + p;
    return /^\+\d{8,15}$/.test(p) ? p : null;
  }

  async function pageLogin(alive, m, params) {
    const next = safeNext(params.get("next"));
    if (user()) { location.replace("#/" + (profileReady() ? next : "welcome?next=" + encodeURIComponent(next))); return; }
    let mode = params.get("mode") === "signup" ? "signup" : "login";
    const rememberChk = h("input", { type: "checkbox", checked: remembered() });
    const rememberRow = h("label", { class: "check remember" }, rememberChk,
      h("span", null, "Запомнить меня на этом устройстве", h("small", { class: "muted" }, "Если выключить, выход произойдёт при закрытии браузера")));
    let method = "email";

    const heading = h("h1", null);
    const sub = h("p", { class: "muted" });
    const err = h("div", { class: "form-error", role: "alert" });
    const setErr = (t) => { err.textContent = t; err.classList.remove("shake"); void err.offsetWidth; if (t) err.classList.add("shake"); };

    // Кнопки сервисов (заполняются после ответа Supabase)
    const socialBox = h("div", { class: "social" });
    const divider = h("div", { class: "or", hidden: true }, h("span", null, "или"));
    async function oauth(provider, btn) {
      setErr("");
      setRemember(rememberChk.checked);
      try { sessionStorage.setItem("authNext", next); } catch (e) {}
      btn.disabled = true;
      btn.classList.add("loading");
      const { error } = await db.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname } });
      if (error) {
        btn.disabled = false;
        btn.classList.remove("loading");
        setErr(authError(error));
      }
    }
    const socialBtn = (p) => {
      const letter = p.name.charAt(0).toUpperCase();
      const logo = (C.AUTH_LOGOS || {})[p.id];
      const mark = h("span", { class: "social-mark" + (logo ? " has-logo" : "") });
      if (logo) {
        const img = h("img", { src: logo, alt: "" });
        img.addEventListener("error", () => { mark.classList.remove("has-logo"); mark.replaceChildren(letter); });
        mark.append(img);
      } else mark.append(letter);
      const b = h("button", { type: "button", class: "social-btn" + (p.off ? " off" : ""), style: "--c:" + p.color },
        mark,
        h("span", { class: "social-name" }, p.name, p.hint ? h("small", null, p.hint) : null),
        p.off ? h("span", { class: "soon" }, "скоро") : null);
      b.addEventListener("click", () => {
        if (p.off) { toast("Вход через " + p.name + " ещё не подключён", "error"); return; }
        oauth(p.id, b);
      });
      return b;
    };

    // Почта
    const email = h("input", { type: "email", name: "email", autocomplete: "email", inputmode: "email", placeholder: "you@mail.com", "aria-label": "Почта" });
    const pass = h("input", { type: "password", name: "password", placeholder: "Не меньше 6 символов", "aria-label": "Пароль" });
    const eye = h("button", { type: "button", class: "icon-btn pass-eye", "aria-label": "Показать пароль", onclick: () => {
      pass.type = pass.type === "password" ? "text" : "password";
      eye.classList.toggle("active", pass.type === "text");
    } }, icon("eye"));
    const name = h("input", { name: "name", maxlength: 50, autocomplete: "name", placeholder: "Как к вам обращаться", "aria-label": "Имя" });
    const nameField = field("Имя", name);
    const emailBtn = h("button", { type: "submit", class: "btn btn-primary btn-lg btn-block" });
    const switchLink = h("button", { type: "button", class: "link switch-mode", onclick: () => { mode = mode === "login" ? "signup" : "login"; setErr(""); paint(); } });
    const emailForm = h("form", { class: "auth-form", novalidate: true },
      nameField, field("Почта", email), field("Пароль", h("div", { class: "pass-wrap" }, pass, eye)), emailBtn, switchLink);

    emailForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setErr("");
      const em = email.value.trim(), pw = pass.value;
      if (!/^\S+@\S+\.\S+$/.test(em)) { setErr("Введите почту, например name@mail.com."); email.focus(); return; }
      if (pw.length < 6) { setErr("Пароль должен быть не короче 6 символов."); pass.focus(); return; }
      setRemember(rememberChk.checked);
      emailBtn.disabled = true;
      const label = emailBtn.textContent;
      emailBtn.textContent = "Подождите…";
      let res;
      try {
        res = mode === "signup"
          ? await db.auth.signUp({ email: em, password: pw, options: { data: { name: name.value.trim() } } })
          : await db.auth.signInWithPassword({ email: em, password: pw });
      } catch (ex) { res = { error: ex }; }
      if (!alive()) return;
      emailBtn.disabled = false;
      emailBtn.textContent = label;
      if (res.error) { setErr(authError(res.error)); return; }
      if (!res.data || !res.data.session) {
        setErr("Аккаунт создан, но войти можно только после подтверждения почты. Если письмо не пришло, обратитесь к администратору.");
        return;
      }
      done(res.data.session, mode === "signup" ? "Аккаунт создан. Добро пожаловать!" : "Вы вошли в аккаунт");
    });

    // Телефон: код по SMS
    const phone = h("input", { type: "tel", autocomplete: "tel", inputmode: "tel", placeholder: "069 123 456 или +373 69 123 456", "aria-label": "Номер телефона" });
    const code = h("input", { inputmode: "numeric", autocomplete: "one-time-code", maxlength: 8, placeholder: "Код из SMS", class: "otp", "aria-label": "Код из SMS" });
    const codeField = field("Код из SMS", code, null, "otp-field");
    codeField.hidden = true;
    const phoneBtn = h("button", { type: "submit", class: "btn btn-primary btn-lg btn-block" }, "Получить код");
    const resend = h("button", { type: "button", class: "link switch-mode", hidden: true }, "Изменить номер");
    let sentTo = null;
    let phoneOff = false;
    resend.addEventListener("click", () => { sentTo = null; codeField.hidden = true; resend.hidden = true; phone.disabled = false; phoneBtn.textContent = "Получить код"; setErr(""); phone.focus(); });
    const phoneForm = h("form", { class: "auth-form", novalidate: true },
      field("Номер телефона", phone, "Мы отправим SMS с кодом. Регистрация произойдёт автоматически."), codeField, phoneBtn, resend);
    phoneForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setErr("");
      if (phoneOff) { setErr("Вход по SMS ещё не подключён: нужен SMS-сервис в настройках Supabase."); return; }
      setRemember(rememberChk.checked);
      if (!sentTo) {
        const p = normPhone(phone.value);
        if (!p) { setErr("Введите номер в формате 069 123 456 или +373 69 123 456."); phone.focus(); return; }
        phoneBtn.disabled = true; phoneBtn.textContent = "Отправляем…";
        const { error } = await db.auth.signInWithOtp({ phone: p });
        if (!alive()) return;
        phoneBtn.disabled = false;
        if (error) { phoneBtn.textContent = "Получить код"; setErr(authError(error)); return; }
        sentTo = p;
        phone.value = p; phone.disabled = true;
        codeField.hidden = false; resend.hidden = false;
        phoneBtn.textContent = "Войти";
        toast("Код отправлен на " + p, "success");
        code.focus();
        return;
      }
      const token = code.value.replace(/\D/g, "");
      if (token.length < 4) { setErr("Введите код из SMS."); code.focus(); return; }
      phoneBtn.disabled = true; phoneBtn.textContent = "Проверяем…";
      const { data, error } = await db.auth.verifyOtp({ phone: sentTo, token, type: "sms" });
      if (!alive()) return;
      phoneBtn.disabled = false; phoneBtn.textContent = "Войти";
      if (error || !data || !data.session) { setErr(error ? authError(error) : "Не удалось войти."); return; }
      done(data.session, "Вы вошли в аккаунт");
    });

    async function done(s, msg) {
      session = s;
      await loadMyProfile();
      if (!alive()) return;
      toast(msg, "success");
      location.replace("#/" + (myProfile ? next : "welcome?next=" + encodeURIComponent(next)));
    }

    // Переключатель «Почта / Телефон»
    const methodTabs = h("div", { class: "auth-tabs", hidden: true },
      [["email", "Почта"], ["phone", "Телефон"]].map(([md, label]) =>
        h("button", { type: "button", class: "tab", "data-m": md, onclick: () => { method = md; setErr(""); paint(); } }, label)));

    function paint() {
      $$(".tab", methodTabs).forEach((b) => b.classList.toggle("on", b.dataset.m === method));
      emailForm.hidden = method !== "email";
      phoneForm.hidden = method !== "phone";
      nameField.hidden = mode !== "signup";
      pass.setAttribute("autocomplete", mode === "signup" ? "new-password" : "current-password");
      emailBtn.textContent = mode === "signup" ? "Создать аккаунт" : "Войти";
      switchLink.textContent = mode === "signup" ? "Уже есть аккаунт? Войти" : "Нет аккаунта? Зарегистрироваться";
      heading.textContent = mode === "signup" ? "Регистрация" : "Вход в кабинет";
      sub.textContent = mode === "signup"
        ? "Следующим шагом выберете: частное лицо или компания (магазин, производитель)."
        : "Войдите, чтобы управлять своими объявлениями.";
      document.title = heading.textContent + " — " + C.SITE_NAME;
    }
    paint();

    view.append(h("div", { class: "auth-wrap" },
      h("div", { class: "auth-side" },
        h("div", { class: "auth-art", "aria-hidden": "true" }, h("span", { class: "auth-mark" }, icon("bag"))),
        h("h2", null, "Ваш личный кабинет"),
        h("ul", { class: "auth-perks" },
          h("li", null, icon("check"), "Все ваши объявления в одном месте"),
          h("li", null, icon("check"), "Редактирование цены, фото и описания"),
          h("li", null, icon("check"), "Удаление проданных товаров"),
          h("li", null, icon("check"), "Статистика просмотров"))),
      h("div", { class: "panel auth-card reveal" },
        h("div", { class: "auth-form" }, heading, sub),
        socialBox, divider, methodTabs, err, emailForm, phoneForm, rememberRow,
        h("p", { class: "muted small legal" }, "Входя на сайт, вы соглашаетесь с ",
          h("a", { href: "#/rules" }, "правилами"), " и ", h("a", { href: "#/privacy" }, "политикой конфиденциальности"), "."))));
    reveal(view);

    // Какие способы входа включены в Supabase
    const st = await authSettings();
    if (!alive()) return;
    const ext = (st && st.external) || {};
    const custom = C.AUTH_CUSTOM || [];
    const list = C.AUTH_PREVIEW
      // Тестовый режим: видны все кнопки, неподключённые — серые
      ? SOCIAL.map((p) => Object.assign({}, p, { off: ext[p.id] !== true }))
          .concat(custom.map((p) => Object.assign({}, p, { off: !p.enabled })))
          .sort((x, y) => (x.off ? 1 : 0) - (y.off ? 1 : 0))
      : SOCIAL.filter((p) => ext[p.id] === true).concat(custom.filter((p) => p.enabled));
    const order = C.AUTH_ORDER || [];
    const rank = (p) => { const i = order.indexOf(p.id); return i < 0 ? 99 : i; };
    list.sort((x, y) => ((x.off ? 100 : 0) + rank(x)) - ((y.off ? 100 : 0) + rank(y)));
    if (list.length) {
      socialBox.replaceChildren(...list.map(socialBtn));
      divider.hidden = false;
    }
    if (ext.phone === true) methodTabs.hidden = false;
    else if (C.AUTH_PREVIEW) { methodTabs.hidden = false; phoneOff = true; }
    if (st && ext.email === false) {
      methodTabs.hidden = true;
      if (ext.phone === true) { method = "phone"; paint(); }
      else emailForm.hidden = true;
    }
    if (st && st.disable_signup && mode === "signup") {
      mode = "login"; paint();
      setErr("Регистрация новых пользователей сейчас отключена.");
    }
  }

  /* ----- Политика конфиденциальности ----- */
  function pagePrivacy() {
    document.title = "Политика конфиденциальности — " + C.SITE_NAME;
    const block = (ic, t, items) => h("section", { class: "panel rules-block reveal" },
      h("h2", null, icon(ic), t), h("ul", null, items.map((x) => h("li", null, x))));
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Конфиденциальность")),
      h("div", { class: "page-head" }, h("h1", null, "Политика конфиденциальности")),
      h("div", { class: "rules" },
        block("user", "Какие данные мы храним", [
          "Почту или номер телефона, через которые вы вошли.",
          "Публичный профиль: ник, имя или название компании, тип аккаунта, город, описание и фото профиля.",
          "Если вы вошли через Google, Facebook или другой сервис, — имя и почту, которые он передал.",
          "Ваши объявления: текст, фото, цену, город и контакт для покупателей.",
          "Отзывы и оценки, количество просмотров объявлений и жалобы посетителей."
        ]),
        block("eye", "Кто видит данные", [
          "Объявления, их фото, публичный профиль и отзывы видны всем посетителям сайта.",
          "Контакт в объявлении видят все или только вошедшие пользователи — как выберет продавец.",
          "Почту и телефон, через которые вы вошли, другие посетители не видят.",
          "Данные хранятся в сервисе Supabase. Мы не продаём и не передаём их третьим лицам."
        ]),
        block("shield", "В вашем браузере", [
          "Сайт сохраняет в браузере сессию входа, избранное, тему оформления и черновик объявления.",
          "Эти данные не отправляются на сервер, кроме сессии входа."
        ]),
        block("trash", "Как удалить свои данные", [
          "Объявление можно удалить в личном кабинете кнопкой «Удалить».",
          "Аккаунт со всеми объявлениями, фото и отзывами удаляется в личном кабинете: «Вход и безопасность» → «Удаление аккаунта».",
          "Данные входа можно стереть с устройства там же: «Удалить данные входа с этого устройства».",
          C.ADMIN_CONTACT ? "По другим вопросам пишите администратору: " + C.ADMIN_CONTACT
            : "По другим вопросам обращайтесь к администратору сайта."
        ])));
    reveal(view);
  }

  /* ----- Личный кабинет ----- */
  async function deleteListing(it) {
    const { data, error } = await db.from("listings").delete().eq("id", it.id).select("id");
    if (error) throw new Error(error.message);
    if (!data || !data.length) throw new Error("нет доступа к этому объявлению");
    if (it.photos && it.photos.length) db.storage.from("photos").remove(it.photos).then(() => {}, () => {});
    if (favs.has(it.id)) { favs.delete(it.id); saveFavs(); }
  }
  function confirmDelete(it, onDone) {
    const btn = h("button", { type: "button", class: "btn btn-danger btn-block" }, "Удалить");
    btn.addEventListener("click", async () => {
      btn.disabled = true; btn.textContent = "Удаляем…";
      try {
        await deleteListing(it);
        closeModal();
        toast("Объявление удалено", "success");
        if (onDone) onDone();
      } catch (e) {
        btn.disabled = false; btn.textContent = "Удалить";
        toast("Не удалось удалить: " + e.message, "error");
      }
    });
    openModal(h("div", { class: "modal" },
      h("div", { class: "modal-head" }, h("h3", null, "Удалить объявление?"),
        h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeModal }, icon("close"))),
      h("p", { class: "confirm-title" }, it.title),
      h("p", { class: "muted" }, "Объявление и его фото будут удалены навсегда. Это нельзя отменить."),
      h("div", { class: "modal-actions" },
        h("button", { type: "button", class: "btn btn-ghost btn-block", onclick: closeModal }, "Отмена"), btn)));
  }

  function myRow(it, onDeleted) {
    const c = catOf(it.category);
    const photos = it.photos || [];
    const thumb = h("a", { class: "my-thumb", href: "#/item/" + it.id, tabindex: "-1", "aria-hidden": "true" },
      photos.length ? h("img", { src: photoUrl(photos[0]), alt: "", loading: "lazy" }) : catArt(c));
    const row = h("div", { class: "my-row reveal" },
      thumb,
      h("div", { class: "my-info" },
        h("a", { class: "my-title", href: "#/item/" + it.id }, it.title),
        h("div", { class: "my-meta" },
          h("span", null, c.name),
          h("span", null, relDate(it.created_at)),
          it.city ? h("span", null, it.city) : null)),
      priceNode(it, "my-price"),
      h("div", { class: "my-views", title: "Просмотры" }, icon("eye"), String(it.views || 0)),
      h("div", { class: "my-actions" },
        h("a", { class: "btn btn-ghost btn-sm", href: "#/edit/" + it.id, "aria-label": "Изменить", title: "Изменить" }, icon("pencil"), h("span", null, "Изменить")),
        h("button", { type: "button", class: "btn btn-ghost btn-sm danger-text", "aria-label": "Удалить", title: "Удалить", onclick: () => confirmDelete(it, () => {
          row.classList.add("removing");
          setTimeout(() => { row.remove(); if (onDeleted) onDeleted(it); }, 250);
        }) }, icon("trash"), h("span", null, "Удалить"))));
    return row;
  }

  /* ----- Удаление аккаунта и данных входа ----- */
  function clearLoginData() {
    for (const st of [localStorage, sessionStorage]) {
      try {
        Object.keys(st).filter((k) => k.startsWith("sb-")).forEach((k) => st.removeItem(k));
        st.removeItem("authNext");
      } catch (e) {}
    }
  }
  // Перенести текущую сессию между «помнить» и «до закрытия браузера»
  function moveSession(toLocal) {
    try {
      const from = toLocal ? sessionStorage : localStorage, to = toLocal ? localStorage : sessionStorage;
      Object.keys(from).filter((k) => k.startsWith("sb-")).forEach((k) => { to.setItem(k, from.getItem(k)); from.removeItem(k); });
    } catch (e) {}
    setRemember(toLocal);
  }

  function confirmDeleteAccount() {
    const word = "УДАЛИТЬ";
    const input = h("input", { placeholder: word, autocomplete: "off", "aria-label": "Подтверждение" });
    const btn = h("button", { type: "button", class: "btn btn-danger btn-block", disabled: true }, "Удалить навсегда");
    input.addEventListener("input", () => { btn.disabled = input.value.trim().toUpperCase() !== word; });
    btn.addEventListener("click", async () => {
      const u = user();
      if (!u) return;
      btn.disabled = true; btn.textContent = "Удаляем…";
      try {
        // Все файлы пользователя лежат в его папке: фото объявлений и аватар
        const { data: files } = await db.storage.from("photos").list(u.id, { limit: 1000 });
        const paths = (files || []).map((f) => u.id + "/" + f.name);
        if (paths.length) await db.storage.from("photos").remove(paths);
        const { error } = await db.rpc("delete_my_account");
        if (error) throw new Error(error.message);
        try { await db.auth.signOut({ scope: "local" }); } catch (e) {}
        clearLoginData();
        session = null; myProfile = null; paintAuth();
        closeModal();
        toast("Аккаунт удалён", "success");
        location.hash = "#/";
      } catch (e) {
        btn.disabled = false; btn.textContent = "Удалить навсегда";
        toast("Не удалось удалить: " + e.message, "error");
      }
    });
    openModal(h("div", { class: "modal" },
      h("div", { class: "modal-head" }, h("h3", null, "Удалить аккаунт?"),
        h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeModal }, icon("close"))),
      h("p", { class: "muted" }, "Будут удалены аккаунт, профиль, все объявления, фото и ваши отзывы. Чтобы подтвердить, введите слово ", h("b", null, word), "."),
      input,
      h("div", { class: "modal-actions" }, h("button", { type: "button", class: "btn btn-ghost btn-block", onclick: closeModal }, "Отмена"), btn)));
  }

  /* ----- Профиль: общая форма для регистрации и кабинета ----- */
  function nickFrom(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9_.]/g, "").slice(0, 24); }
  function safeAvatarUrl(meta) {
    const v = [meta.avatar_url, meta.picture].find((x) => typeof x === "string" && /^https:\/\//.test(x));
    return v && v.length <= 500 && /^https:\/\/[A-Za-z0-9._~:\/?#@!$&=+%-]+$/.test(v) ? v : null;
  }

  function profileForm(opts) {
    const p = opts.profile || null;
    const u = user();
    const meta = (u && u.user_metadata) || {};
    let type = p ? p.account_type : "";

    const typeCards = h("div", { class: "type-pick" }, [
      ["private", "user", "Частное лицо", "Продаю свои вещи"],
      ["business", "building", "Юридическое лицо", "Магазин, компания, производство"]
    ].map(([v, ic, t, d]) => h("label", { class: "type-opt" },
      h("input", { type: "radio", name: "account_type", value: v, checked: type === v }),
      h("span", null, h("span", { class: "type-ic" }, icon(ic)), h("b", null, t), h("small", null, d)))));

    const company = h("input", { name: "company_name", maxlength: 100, value: (p && p.company_name) || "", placeholder: "Например: ТехноМаркет", "aria-label": "Название" });
    const bizBox = h("div", { class: "stack biz-box" },
      field("Вид деятельности", seg("business_kind", [["shop", "Магазин"], ["company", "Компания"], ["manufacturer", "Производитель"]], (p && p.business_kind) || "shop")),
      field("Название компании или магазина *", company, "Будет показано на карточках товаров."));

    const startNick = p ? p.nickname : nickFrom(meta.user_name || meta.preferred_username || (u && u.email ? u.email.split("@")[0] : ""));
    const nick = h("input", { name: "nickname", maxlength: 24, value: startNick, autocapitalize: "off", autocomplete: "off", spellcheck: "false", "aria-label": "Ник" });
    const nickStatus = h("small", { class: "nick-status" });
    const nickField = field("Ник *", h("div", { class: "nick-wrap" }, h("span", null, "@"), nick),
      "Адрес вашей страницы. Латиница, цифры, точка и _, от 3 до 24 символов.");
    nickField.append(nickStatus);
    let nickTimer = null;
    nick.addEventListener("input", () => {
      const v = nickFrom(nick.value);
      if (v !== nick.value) nick.value = v;
      clearTimeout(nickTimer);
      nickStatus.textContent = ""; nickStatus.className = "nick-status";
      if (v.length < 3 || (p && v === p.nickname)) return;
      nickTimer = setTimeout(async () => {
        const { data } = await db.from("profiles").select("id").eq("nickname", v).maybeSingle();
        if (nick.value !== v) return;
        const taken = !!data && (!u || data.id !== u.id);
        nickStatus.textContent = taken ? "Этот ник уже занят" : "Ник свободен";
        nickStatus.classList.add(taken ? "bad" : "ok");
      }, 400);
    });

    const dname = h("input", { name: "display_name", maxlength: 60, value: (p && p.display_name) || meta.name || meta.full_name || "", placeholder: "Например: Иван", "aria-label": "Имя" });
    const dnameField = field("Ваше имя *", dname);
    const city = h("input", { name: "city", maxlength: 60, list: "cityList", value: (p && p.city) || meta.city || "", placeholder: "Например: Кишинёв", "aria-label": "Город" });
    const bio = h("textarea", { name: "bio", maxlength: 1000, rows: 4, value: (p && p.bio) || "", placeholder: "Пара слов о себе или о магазине: что продаёте, доставка, график работы", "aria-label": "Описание" });
    const err = h("div", { class: "form-error", role: "alert" });
    const btn = h("button", { type: "submit", class: "btn btn-primary btn-lg btn-block" }, opts.submitLabel || "Сохранить");

    function paint() {
      bizBox.hidden = type !== "business";
      dnameField.firstChild.textContent = type === "business" ? "Контактное лицо" : "Ваше имя *";
      dname.placeholder = type === "business" ? "Необязательно" : "Например: Иван";
    }
    typeCards.addEventListener("change", () => {
      const r = typeCards.querySelector("input:checked");
      type = r ? r.value : "";
      paint();
    });
    paint();

    const form = h("form", { class: "stack profile-form", novalidate: true },
      field("Тип аккаунта *", typeCards), bizBox, nickField, dnameField, field("Город", city),
      field("О себе / о магазине", bio, "Видно на вашей странице."), err, btn);
    bio.after(counter(bio, 1000));

    const fail = (msg, el) => {
      err.textContent = msg;
      err.classList.remove("shake"); void err.offsetWidth; err.classList.add("shake");
      if (el && el.focus) el.focus();
    };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      err.textContent = "";
      if (!user()) return fail("Сначала войдите в аккаунт.");
      const fd = new FormData(form);
      const t = fd.get("account_type");
      if (t !== "private" && t !== "business") return fail("Выберите тип аккаунта: частное лицо или юридическое лицо.");
      const nk = nickFrom(nick.value);
      if (!/^[a-z0-9_.]{3,24}$/.test(nk)) return fail("Ник: от 3 до 24 символов, латиница, цифры, точка и _.", nick);
      const data = {
        nickname: nk,
        display_name: dname.value.trim() || null,
        city: city.value.trim() || null,
        bio: bio.value.trim(),
        account_type: t,
        business_kind: t === "business" ? String(fd.get("business_kind") || "shop") : null,
        company_name: t === "business" ? company.value.trim() : null
      };
      if (t === "business" && data.company_name.length < 2) return fail("Укажите название компании или магазина.", company);
      if (t === "private" && !data.display_name) return fail("Укажите, как к вам обращаться.", dname);
      btn.disabled = true;
      let res;
      if (p) {
        res = await db.from("profiles").update(data).eq("id", user().id).select(PROFILE_FIELDS).single();
      } else {
        const av = safeAvatarUrl(meta);
        if (av) data.avatar = av;
        res = await db.from("profiles").insert(data).select(PROFILE_FIELDS).single();
      }
      btn.disabled = false;
      if (res.error) {
        const dup = res.error.code === "23505" || /duplicate|unique/i.test(res.error.message || "");
        return fail(dup ? "Этот ник уже занят, выберите другой." : "Не удалось сохранить: " + res.error.message, dup ? nick : null);
      }
      myProfile = res.data;
      paintAuth();
      if (opts.onSaved) opts.onSaved(myProfile);
    });
    return form;
  }

  /* ----- Завершение регистрации ----- */
  function pageWelcome(alive, m, params) {
    const next = safeNext(params.get("next"));
    if (!user()) { location.replace("#/login?next=" + encodeURIComponent(next)); return; }
    if (profileReady()) { location.replace("#/" + next); return; }
    document.title = "Завершение регистрации — " + C.SITE_NAME;
    view.append(h("div", { class: "welcome" },
      h("div", { class: "welcome-head reveal" },
        h("div", { class: "welcome-ic" }, icon("user")),
        h("h1", null, "Почти готово!"),
        h("p", { class: "muted" }, "Выберите тип аккаунта и заполните профиль. Его увидят покупатели на ваших объявлениях.")),
      h("div", { class: "panel reveal" }, profileForm({
        submitLabel: "Создать профиль",
        onSaved: () => { toast("Профиль создан", "success"); location.replace("#/" + next); }
      }))));
    reveal(view);
  }

  /* ----- Отзывы ----- */
  const ROLE_LABEL = { seller: "о продавце", buyer: "о покупателе" };
  function starInput(value, onChange) {
    let v = value || 0;
    const wrap = h("div", { class: "star-input", role: "radiogroup", "aria-label": "Оценка" });
    const paint = () => Array.from(wrap.children).forEach((b, i) => b.classList.toggle("on", i < v));
    for (let i = 1; i <= 5; i++) {
      wrap.append(h("button", { type: "button", "aria-label": i + " из 5", onclick: () => { v = i; paint(); onChange(i); } }, "★"));
    }
    paint();
    return wrap;
  }
  function openReviewForm(target, existing, onDone) {
    let rating = existing ? existing.rating : 0;
    let role = existing ? existing.role : "seller";
    const text = h("textarea", { rows: 4, maxlength: 1000, value: existing ? existing.text : "", placeholder: "Как прошла сделка? Совпал ли товар с описанием, вежливость, скорость ответа", "aria-label": "Отзыв" });
    const roleSeg = seg("role", [["seller", "Я покупал(а) у него"], ["buyer", "Он(а) покупал(а) у меня"]], role);
    roleSeg.addEventListener("change", (e) => { role = e.target.value; });
    if (existing) Array.from(roleSeg.querySelectorAll("input")).forEach((i) => { i.disabled = true; });
    const btn = h("button", { type: "submit", class: "btn btn-primary btn-block" }, existing ? "Сохранить отзыв" : "Опубликовать отзыв");
    const form = h("form", { class: "modal" },
      h("div", { class: "modal-head" }, h("h3", null, existing ? "Изменить отзыв" : "Отзыв о " + sellerTitle(target)),
        h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeModal }, icon("close"))),
      field("Кем был этот пользователь в сделке", roleSeg),
      field("Оценка", starInput(rating, (n) => { rating = n; })),
      text, btn);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!rating) { toast("Поставьте оценку от 1 до 5", "error"); return; }
      const u = user();
      if (!u) return;
      btn.disabled = true;
      const body = { rating, text: text.value.trim() };
      let res;
      if (existing) {
        res = await db.from("reviews").update(body).eq("id", existing.id).select("id");
      } else {
        res = await db.from("reviews").insert(Object.assign({ target_id: target.id, role }, body)).select("id");
        if (res.error && res.error.code === "23505") {
          res = await db.from("reviews").update(body).eq("author_id", u.id).eq("target_id", target.id).eq("role", role).select("id");
        }
      }
      btn.disabled = false;
      if (res.error) { toast("Не удалось сохранить: " + res.error.message, "error"); return; }
      closeModal();
      toast("Спасибо за отзыв!", "success");
      if (onDone) onDone();
    });
    openModal(form);
  }
  function reviewNode(r, onChanged, target) {
    const a = r.author || null;
    const mine = !!user() && r.author_id === user().id;
    return h("article", { class: "review reveal" },
      h("div", { class: "review-head" },
        a ? h("a", { href: "#/u/" + a.nickname, class: "review-author" }, avatarNode(a, "avatar-sm"),
          h("span", null, h("b", null, sellerTitle(a)), h("small", { class: "muted" }, relDate(r.created_at))))
          : h("span", { class: "review-author" }, h("b", null, "Пользователь удалён")),
        h("span", { class: "review-role" }, ROLE_LABEL[r.role] || "")),
      starsNode(r.rating, 0),
      r.text ? h("p", { class: "review-text" }, r.text) : null,
      mine ? h("div", { class: "review-actions" },
        h("button", { type: "button", class: "link", onclick: () => openReviewForm(target, r, onChanged) }, icon("pencil"), "Изменить"),
        h("button", { type: "button", class: "link danger-text", onclick: async () => {
          const { error } = await db.from("reviews").delete().eq("id", r.id);
          if (error) { toast("Не удалось удалить: " + error.message, "error"); return; }
          toast("Отзыв удалён"); onChanged();
        } }, icon("trash"), "Удалить")) : null);
  }

  /* ----- Публичная страница продавца ----- */
  async function pageUser(alive, m) {
    const nick = m[1].toLowerCase();
    const loading = h("div", { class: "state" }, h("div", { class: "spinner" }));
    view.append(loading);
    const { data: p, error } = await db.from("profiles").select(PROFILE_FIELDS).eq("nickname", nick).maybeSingle();
    if (!alive()) return;
    loading.remove();
    if (error) { view.append(errorState(error.message, () => router())); return; }
    if (!p) {
      view.append(stateBox("🔎", "Пользователь не найден", "Возможно, он сменил ник или удалил аккаунт.",
        h("a", { class: "btn btn-primary", href: "#/catalog" }, "Перейти в каталог")));
      reveal(view); return;
    }
    document.title = sellerTitle(p) + " — " + C.SITE_NAME;
    const isMe = !!user() && user().id === p.id;
    const isBiz = p.account_type === "business";

    const ratingBox = h("div", { class: "profile-ratings" }, h("div", { class: "sk sk-line w60" }));
    const goods = h("div", { class: "grid" }, skeletons(4));
    const reviewsList = h("div", { class: "reviews" });
    let reviewFilter = "";
    let allReviews = [];
    const goodsTab = h("button", { type: "button", class: "ptab on" }, isBiz ? "Товары" : "Объявления");
    const revTab = h("button", { type: "button", class: "ptab" }, "Отзывы");
    const goodsPanel = h("div", null, goods);
    const revFilter = seg("rf", [["", "Все"], ["seller", "О продавце"], ["buyer", "О покупателе"]], "");
    revFilter.addEventListener("change", (e) => { reviewFilter = e.target.value; paintReviews(); });
    const reviewBtn = isMe ? null : h("button", { type: "button", class: "btn btn-primary" }, icon("star"), "Оставить отзыв");
    const revPanel = h("div", { hidden: true },
      h("div", { class: "rev-toolbar" }, revFilter, reviewBtn), reviewsList);
    goodsTab.addEventListener("click", () => { goodsTab.classList.add("on"); revTab.classList.remove("on"); goodsPanel.hidden = false; revPanel.hidden = true; });
    revTab.addEventListener("click", () => { revTab.classList.add("on"); goodsTab.classList.remove("on"); goodsPanel.hidden = true; revPanel.hidden = false; });

    function paintReviews() {
      const list = allReviews.filter((r) => !reviewFilter || r.role === reviewFilter);
      reviewsList.replaceChildren(...(list.length ? list.map((r) => reviewNode(r, loadReviews, p))
        : [stateBox("💬", "Отзывов пока нет", isMe ? "Отзывы появятся, когда покупатели и продавцы оценят сделки с вами." : "Станьте первым, кто оставит отзыв.")]));
      reveal(reviewsList);
    }
    async function loadReviews() {
      const [rr, ratings] = await Promise.all([
        db.from("reviews").select("id,created_at,role,rating,text,author_id,author:profiles!reviews_author_id_fkey(nickname,avatar," + SELLER_COLS + ")")
          .eq("target_id", p.id).order("created_at", { ascending: false }).limit(200),
        loadRatings(p.id)
      ]);
      if (!alive()) return;
      allReviews = rr.data || [];
      revTab.textContent = "Отзывы (" + allReviews.length + ")";
      ratingBox.replaceChildren(
        h("div", null, h("small", { class: "muted" }, "Как продавец"), starsNode(ratings.seller.avg, ratings.seller.count)),
        h("div", null, h("small", { class: "muted" }, "Как покупатель"), starsNode(ratings.buyer.avg, ratings.buyer.count)));
      paintReviews();
    }
    if (reviewBtn) reviewBtn.addEventListener("click", () => {
      if (!user()) { location.hash = "#/login?next=" + encodeURIComponent("u/" + p.nickname); return; }
      if (!profileReady()) { location.hash = "#/welcome?next=" + encodeURIComponent("u/" + p.nickname); return; }
      const existing = allReviews.find((r) => r.author_id === user().id && r.role === "seller");
      openReviewForm(p, existing || null, loadReviews);
    });

    const since = sinceDate(p.created_at);
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, sellerTitle(p))),
      h("section", { class: "profile-hero reveal" + (isBiz ? " biz" : "") },
        h("div", { class: "profile-main" },
          avatarNode(p, "avatar-xl"),
          h("div", { class: "profile-who" },
            h("h1", null, sellerTitle(p)),
            h("div", { class: "profile-sub" }, h("span", { class: "muted" }, "@" + p.nickname), badgeNode(p)),
            h("div", { class: "profile-meta" },
              p.city ? h("span", null, icon("pin"), p.city) : null,
              h("span", null, icon("clock"), "На сайте с " + since),
              isBiz && p.display_name ? h("span", null, icon("user"), "Контактное лицо: " + p.display_name) : null)),
          h("div", { class: "profile-actions" },
            isMe ? h("a", { class: "btn btn-ghost", href: "#/account?tab=profile" }, icon("pencil"), "Редактировать") : null,
            h("button", { type: "button", class: "btn btn-ghost", onclick: () => share({ title: sellerTitle(p), text: sellerTitle(p) + " на " + C.SITE_NAME }) }, icon("share"), "Поделиться"))),
        ratingBox),
      p.bio ? h("section", { class: "panel profile-bio reveal" }, h("h2", null, isBiz ? "О компании" : "О себе"), h("p", { class: "desc" }, p.bio)) : "",
      h("div", { class: "ptabs" }, goodsTab, revTab),
      goodsPanel, revPanel);
    reveal(view);

    const [listRes] = await Promise.all([
      db.from("listings").select(LIST_SELECT).eq("user_id", p.id).order("created_at", { ascending: false }).limit(60),
      loadReviews()
    ]);
    if (!alive()) return;
    const items = (listRes && listRes.data) || [];
    goodsTab.textContent = (isBiz ? "Товары" : "Объявления") + " (" + items.length + ")";
    goods.replaceChildren(...(items.length ? items.map(card)
      : [stateBox("📭", "Пока нет объявлений", isMe ? "Разместите первое объявление." : "Загляните позже.",
          isMe ? h("a", { class: "btn btn-primary", href: "#/new" }, icon("plus"), "Разместить объявление") : null)]));
    reveal(goods);
  }

  /* ----- Личный кабинет ----- */
  async function pageAccount(alive, m, params) {
    if (!user()) { location.replace("#/login?next=account"); return; }
    const u = user();
    const meta = u.user_metadata || {};
    const p = myProfile;
    document.title = "Личный кабинет — " + C.SITE_NAME;
    const tabs = { listings: "Объявления", profile: "Профиль", security: "Вход и безопасность" };
    let tab = tabs[params.get("tab")] ? params.get("tab") : "listings";
    const rerender = (t) => { history.replaceState(null, "", location.pathname + "#/account?tab=" + t); router(); };

    // Шапка с аватаром
    const avatarWrap = h("div", { class: "avatar-edit" }, avatarNode(p, "avatar-lg"));
    const avInput = h("input", { type: "file", accept: "image/*", hidden: true });
    const avBtn = h("button", { type: "button", class: "avatar-btn", "aria-label": "Сменить фото профиля", onclick: () => avInput.click() }, icon("camera"));
    avatarWrap.append(avBtn, avInput);
    avInput.addEventListener("change", async () => {
      const file = avInput.files && avInput.files[0];
      avInput.value = "";
      if (!file) return;
      avBtn.disabled = true; avatarWrap.classList.add("loading");
      try {
        const blob = await compressImage(file, 400, 0.85);
        const path = u.id + "/avatar-" + uid() + (blob.type === "image/webp" ? ".webp" : ".jpg");
        const up = await db.storage.from("photos").upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
        if (up.error) throw new Error(up.error.message);
        const old = myProfile.avatar;
        const { data, error } = await db.from("profiles").update({ avatar: path }).eq("id", u.id).select(PROFILE_FIELDS).single();
        if (error) { db.storage.from("photos").remove([path]).then(() => {}, () => {}); throw new Error(error.message); }
        myProfile = data;
        if (old && !/^https:/.test(old)) db.storage.from("photos").remove([old]).then(() => {}, () => {});
        avatarWrap.firstChild.replaceWith(avatarNode(myProfile, "avatar-lg"));
        toast("Фото профиля обновлено", "success");
      } catch (e) { toast("Не удалось загрузить фото: " + e.message, "error"); }
      avBtn.disabled = false; avatarWrap.classList.remove("loading");
    });

    const statCount = h("dd", null, "…"), statViews = h("dd", null, "…"), statRating = h("dd", null, "…");
    const TAB_ICO = { listings: "list", profile: "user", security: "shield" };
    const aside = h("aside", { class: "acc-aside" },
      h("div", { class: "acc-card" },
        avatarWrap,
        h("div", { class: "acc-who" },
          h("b", { class: "acc-name" }, sellerTitle(p)),
          h("span", { class: "acc-sub" }, "@" + p.nickname),
          badgeNode(p))),
      h("dl", { class: "acc-stats" },
        h("div", null, h("dt", null, "Объявлений"), statCount),
        h("div", null, h("dt", null, "Просмотров"), statViews),
        h("div", null, h("dt", null, "Рейтинг"), statRating)),
      h("nav", { class: "acc-nav", "aria-label": "Разделы кабинета" },
        Object.entries(tabs).map(([k, label]) => h("button", { type: "button", class: "acc-tab" + (k === tab ? " on" : ""),
          "aria-current": k === tab ? "page" : null, onclick: () => { if (k !== tab) rerender(k); } }, icon(TAB_ICO[k]), label)),
        h("a", { class: "acc-tab", href: "#/u/" + p.nickname }, icon("eye"), "Моя страница"),
        h("button", { type: "button", class: "acc-tab out", onclick: logout }, icon("logout"), "Выйти")));
    const content = h("div", { class: "acc-content" });
    const titles = { listings: "Мои объявления", profile: "Профиль", security: "Вход и безопасность" };
    content.append(h("div", { class: "acc-title" }, h("h1", null, titles[tab]),
      tab === "listings" ? h("a", { class: "btn btn-accent", href: "#/new" }, icon("plus"), "Разместить") : null));

    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Личный кабинет")),
      h("div", { class: "acc-layout" }, aside, content));

    loadRatings(u.id).then((r) => {
      if (!alive()) return;
      statRating.textContent = r.seller.count ? r.seller.avg.toFixed(1).replace(".", ",") + " из 5" : "нет отзывов";
    });

    /* --- Вкладка «Объявления» --- */
    if (tab === "listings") {
      const list = h("div", { class: "my-list" }, Array.from({ length: 3 }, () => h("div", { class: "my-row" },
        h("div", { class: "my-thumb sk" }), h("div", { class: "my-info" }, h("div", { class: "sk sk-line w60" }), h("div", { class: "sk sk-line w40" })))));
      content.append(list);
      reveal(view);
      const { data, error } = await db.from("listings").select(LIST_FIELDS)
        .eq("user_id", u.id).order("created_at", { ascending: false });
      if (!alive()) return;
      if (error) { list.replaceChildren(errorState(error.message, () => router())); return; }
      let rows = data || [];
      const paintStats = () => {
        statCount.textContent = String(rows.length);
        statViews.textContent = fmtNum(rows.reduce((s, r) => s + (r.views || 0), 0));
      };
      const emptyBox = () => stateBox("📭", "У вас пока нет объявлений", "Разместите первое — это займёт минуту.",
        h("a", { class: "btn btn-primary", href: "#/new" }, icon("plus"), "Разместить объявление"));
      const onDeleted = (it) => {
        rows = rows.filter((r) => r.id !== it.id);
        paintStats();
        if (!rows.length) { list.replaceChildren(emptyBox()); reveal(list); }
      };
      paintStats();
      list.replaceChildren(...(rows.length ? rows.map((r) => myRow(r, onDeleted)) : [emptyBox()]));
      reveal(list);
      return;
    }

    // Для остальных вкладок счётчики грузим отдельно
    db.from("listings").select("views").eq("user_id", u.id).then(({ data }) => {
      if (!alive()) return;
      const rows = data || [];
      statCount.textContent = String(rows.length);
      statViews.textContent = fmtNum(rows.reduce((s, r) => s + (r.views || 0), 0));
    });

    /* --- Вкладка «Профиль» --- */
    if (tab === "profile") {
      const contactIn = h("input", { maxlength: 100, value: meta.phone || "", placeholder: "+373 69 123 456 или @username", "aria-label": "Контакт" });
      const visSeg = seg("vis", [["all", "Все посетители"], ["members", "Только вошедшие"]], p.contact_visibility || "all");
      const applyAll = h("input", { type: "checkbox" });
      const privBtn = h("button", { type: "submit", class: "btn btn-primary btn-block" }, "Сохранить");
      const privForm = h("form", { class: "stack" },
        field("Телефон или Telegram по умолчанию", contactIn, "Подставляется в новые объявления. Нигде не показывается сам по себе."),
        field("Кто видит контакт в объявлениях", visSeg),
        h("label", { class: "check" }, applyAll, h("span", null, "Применить ко всем моим объявлениям")),
        h("p", { class: "muted small note" }, icon("lock"), "Почта и номер, через которые вы входите на сайт, другим пользователям не видны."),
        privBtn);
      privForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const vis = new FormData(privForm).get("vis") === "members" ? "members" : "all";
        privBtn.disabled = true;
        const r1 = await db.auth.updateUser({ data: { phone: contactIn.value.trim() } });
        const r2 = await db.from("profiles").update({ contact_visibility: vis }).eq("id", u.id).select(PROFILE_FIELDS).single();
        let r3 = { error: null };
        if (applyAll.checked) r3 = await db.from("listings").update({ contact_visibility: vis }).eq("user_id", u.id).select("id");
        privBtn.disabled = false;
        const er = r1.error || r2.error || r3.error;
        if (er) { toast("Не удалось сохранить: " + er.message, "error"); return; }
        myProfile = r2.data;
        toast("Настройки сохранены", "success");
      });
      content.append(h("div", { class: "acc-grid" },
        h("section", { class: "panel reveal" }, h("h2", null, "Публичный профиль"),
          profileForm({ profile: p, submitLabel: "Сохранить профиль", onSaved: () => { toast("Профиль сохранён", "success"); rerender("profile"); } })),
        h("section", { class: "panel reveal" }, h("h2", null, "Контакты и приватность"), privForm)));
      reveal(view);
      return;
    }

    /* --- Вкладка «Вход и безопасность» --- */
    const provider = (u.app_metadata && u.app_metadata.provider) || "email";
    const PROV = { email: "почта и пароль", phone: "номер телефона", google: "Google", facebook: "Facebook" };
    const provName = PROV[provider] || provider.replace(/^custom:/, "");

    const remember = h("input", { type: "checkbox", checked: remembered() });
    remember.addEventListener("change", () => {
      moveSession(remember.checked);
      toast(remember.checked ? "Вы останетесь в аккаунте на этом устройстве" : "Выход произойдёт при закрытии браузера");
    });

    const np1 = h("input", { type: "password", autocomplete: "new-password", placeholder: "Новый пароль", "aria-label": "Новый пароль" });
    const np2 = h("input", { type: "password", autocomplete: "new-password", placeholder: "Повторите пароль", "aria-label": "Повторите пароль" });
    const passBtn = h("button", { type: "submit", class: "btn btn-ghost btn-block" }, "Сменить пароль");
    const passForm = h("form", { class: "stack" }, np1, np2, passBtn);
    passForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (np1.value.length < 6) { toast("Пароль должен быть не короче 6 символов", "error"); return; }
      if (np1.value !== np2.value) { toast("Пароли не совпадают", "error"); return; }
      passBtn.disabled = true;
      const { error } = await db.auth.updateUser({ password: np1.value });
      passBtn.disabled = false;
      if (error) { toast(authError(error), "error"); return; }
      np1.value = ""; np2.value = "";
      toast("Пароль изменён", "success");
    });

    const outAll = h("button", { type: "button", class: "btn btn-ghost btn-block" }, icon("devices"), "Выйти на всех устройствах");
    outAll.addEventListener("click", async () => {
      outAll.disabled = true;
      try { await db.auth.signOut({ scope: "global" }); } catch (e) {}
      clearLoginData();
      session = null; myProfile = null; paintAuth();
      toast("Вы вышли на всех устройствах", "success");
      location.hash = "#/";
    });
    const forget = h("button", { type: "button", class: "btn btn-ghost btn-block" }, icon("trash"), "Удалить данные входа с этого устройства");
    forget.addEventListener("click", async () => {
      try { await db.auth.signOut({ scope: "local" }); } catch (e) {}
      clearLoginData();
      try { localStorage.removeItem(REMEMBER_KEY); } catch (e) {}
      session = null; myProfile = null; paintAuth();
      toast("Данные входа удалены с этого устройства", "success");
      location.hash = "#/";
    });

    content.append(h("div", { class: "acc-grid" },
      h("section", { class: "panel reveal" }, h("h2", null, "Вход"),
        h("dl", { class: "specs" },
          h("dt", null, "Способ входа"), h("dd", null, provName),
          h("dt", null, provider === "phone" ? "Телефон" : "Почта"), h("dd", null, userIdent(u))),
        h("label", { class: "check remember" }, remember,
          h("span", null, "Запомнить меня на этом устройстве", h("small", { class: "muted" }, "Если выключить, выход произойдёт при закрытии браузера"))),
        h("h3", { class: "sub-h" }, "Пароль"),
        h("p", { class: "muted small" }, provider === "email" ? "Смена пароля для входа по почте." : "Можно задать пароль, чтобы входить и по почте."),
        passForm),
      h("div", { class: "stack" },
        h("section", { class: "panel reveal" }, h("h2", null, "Устройства"),
          h("p", { class: "muted small" }, "Если вы входили с чужого телефона или компьютера, выйдите везде."),
          h("div", { class: "stack" }, outAll, forget)),
        h("section", { class: "panel reveal danger-zone" }, h("h2", null, "Удаление аккаунта"),
          h("p", { class: "muted small" }, "Удалятся аккаунт, профиль, все объявления, фото и ваши отзывы. Это нельзя отменить."),
          h("button", { type: "button", class: "btn btn-ghost btn-block danger-text", onclick: confirmDeleteAccount }, "Удалить аккаунт")))));
    reveal(view);
  }

  /* ----- Избранное ----- */
  async function pageFavorites(alive) {
    document.title = "Избранное — " + C.SITE_NAME;
    const ids = Array.from(favs);
    const grid = h("div", { class: "grid" });
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Избранное")),
      h("div", { class: "page-head" }, h("h1", null, "Избранное"),
        h("span", { class: "muted" }, ids.length + " " + plural(ids.length, "объявление", "объявления", "объявлений"))),
      grid);
    if (!ids.length) {
      grid.replaceChildren(stateBox("💚", "Здесь пока пусто", "Нажимайте ♡ на объявлениях, чтобы сохранить их здесь.",
        h("a", { class: "btn btn-primary", href: "#/catalog" }, "Перейти в каталог")));
      reveal(view);
      return;
    }
    grid.append(...skeletons(Math.min(ids.length, 8)));
    const { data, error } = await db.from("listings").select(LIST_SELECT).in("id", ids);
    if (!alive()) return;
    if (error) { grid.replaceChildren(errorState(error.message, () => router())); return; }
    // Удалённые объявления убираем из избранного
    const found = new Set(data.map((d) => d.id));
    let changed = false;
    ids.forEach((id) => { if (!found.has(id)) { favs.delete(id); changed = true; } });
    if (changed) saveFavs();
    const order = new Map(ids.map((id, i) => [id, i]));
    data.sort((a, b) => order.get(b.id) - order.get(a.id));
    grid.replaceChildren(...(data.length ? data.map(card) : [stateBox("💚", "Здесь пока пусто", "Сохранённые объявления были удалены.")]));
    reveal(view);
  }

  /* ----- Корзина ----- */
  const CART_SELECT = LIST_FIELDS + ",contact_visibility,seller_name,seller:profiles(id,avatar,city," + SELLER_COLS + ")";
  function sumText(items) {
    const m = new Map();
    let deal = 0;
    items.forEach((it) => {
      if (it.price === null || it.price === undefined) { deal++; return; }
      m.set(it.currency, (m.get(it.currency) || 0) + Number(it.price));
    });
    const parts = Array.from(m, ([cur, v]) => fmtMoney(v, cur));
    if (deal) parts.push(deal + " " + plural(deal, "товар", "товара", "товаров") + " по договорённости");
    return parts.join(" + ") || "—";
  }
  function orderText(items) {
    const base = location.origin + location.pathname + "#/item/";
    const lines = items.map((it, i) => (i + 1) + ". " + it.title + " — " + fmtPrice(it) + "\n   " + base + it.id);
    return "Здравствуйте! Пишу с сайта «" + C.SITE_NAME + "». Хочу купить:\n" + lines.join("\n") +
      "\nИтого: " + sumText(items) + "\nТовары ещё в наличии? Как удобнее забрать?";
  }

  async function pageCart(alive) {
    document.title = "Корзина — " + C.SITE_NAME;
    const countEl = h("span", { class: "page-count" });
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Корзина")),
      h("div", { class: "page-head" }, h("h1", null, "Корзина"), countEl));
    const emptyBox = () => stateBox("bag", "Корзина пуста", "Добавляйте товары кнопкой «В корзину», а потом оформите их у продавца одним сообщением.",
      h("a", { class: "btn btn-primary", href: "#/catalog" }, "Перейти в каталог"));
    if (!cart.length) { view.append(emptyBox()); reveal(view); return; }

    const loading = h("div", { class: "state" }, h("div", { class: "spinner" }));
    view.append(loading);
    const { data, error } = await db.from("listings").select(CART_SELECT).in("id", cart);
    if (!alive()) return;
    loading.remove();
    if (error) { view.append(errorState(error.message, () => router())); return; }
    // Удалённые объявления убираем из корзины
    const rowsIn = data.filter((d) => cart.includes(d.id));
    const found = new Set(rowsIn.map((d) => d.id));
    if (cart.some((id) => !found.has(id))) { cart = cart.filter((id) => found.has(id)); saveCart(); }
    if (!rowsIn.length) { view.append(emptyBox()); reveal(view); return; }
    const order = new Map(cart.map((id, i) => [id, i]));
    let items = rowsIn.sort((a, b) => order.get(a.id) - order.get(b.id));

    // Сводка справа
    const sumCount = h("span"), sumTotal = h("b", { class: "sum-total" }), sumSellers = h("span");
    const summary = h("aside", { class: "cart-summary" },
      h("div", { class: "panel" },
        h("h2", null, "Ваша корзина"),
        h("dl", { class: "sum-list" },
          h("div", null, h("dt", null, "Товары"), h("dd", null, sumCount)),
          h("div", null, h("dt", null, "Продавцы"), h("dd", null, sumSellers))),
        h("div", { class: "sum-row" }, h("span", null, "Итого"), sumTotal),
        h("p", { class: "buy-note" }, icon("shield"), "Оплата и получение — напрямую у продавца. Нажмите «Оформить у продавца» в его блоке."),
        h("a", { class: "btn btn-ghost btn-block", href: "#/catalog" }, "Продолжить покупки")));
    const paintSummary = () => {
      const sellers = new Set(items.map((x) => x.user_id)).size;
      countEl.textContent = items.length + " " + plural(items.length, "товар", "товара", "товаров");
      sumCount.textContent = String(items.length);
      sumSellers.textContent = String(sellers);
      sumTotal.textContent = sumText(items);
    };

    const groupsBox = h("div", { class: "cart-groups" });
    const groups = new Map();
    items.forEach((it) => { const k = it.user_id || "none"; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it); });

    function cartGroup(list) {
      const s = list[0].seller;
      const rows = h("div", { class: "cart-rows" });
      const subtotal = h("b");
      const contactSlot = h("div", { class: "cart-contact" });
      const orderBtn = h("button", { type: "button", class: "btn btn-primary" }, icon("chat"), "Оформить у продавца");
      const paintSub = () => { subtotal.textContent = sumText(list); };
      const group = h("section", { class: "cart-group panel reveal" },
        h("div", { class: "cart-group-head" },
          s ? h("a", { class: "seller", href: "#/u/" + s.nickname },
            avatarNode(s, "avatar-md"),
            h("div", { class: "seller-info" }, h("b", null, sellerTitle(s)),
              h("span", { class: "seller-sub" }, badgeNode(s), h("span", { class: "card-rating", "data-uid": s.id }))))
            : h("b", null, list[0].seller_name || "Продавец")),
        rows,
        h("div", { class: "cart-group-foot" }, h("span", null, "У этого продавца: ", subtotal), orderBtn),
        contactSlot);
      list.forEach((it) => {
        const c = catOf(it.category);
        const ph = it.photos && it.photos.length;
        const row = h("div", { class: "cart-row" },
          h("a", { class: "cart-thumb", href: "#/item/" + it.id, tabindex: "-1", "aria-hidden": "true" },
            ph ? h("img", { src: photoUrl(it.photos[0]), alt: "", loading: "lazy" }) : catArt(c)),
          h("div", { class: "cart-info" },
            h("a", { class: "cart-title", href: "#/item/" + it.id }, it.title),
            h("div", { class: "cart-meta" },
              it.availability === "order" ? h("span", { class: "card-ship order" }, icon("clock"), "На заказ") : h("span", { class: "card-ship" }, icon("check"), "В наличии"),
              it.city ? h("span", null, it.city) : null)),
          h("div", { class: "cart-price" }, priceNode(it, "card-price"), discountOf(it) > 0 ? h("s", { class: "card-old" }, fmtMoney(it.old_price, it.currency)) : null),
          h("div", { class: "cart-actions" },
            favButton(it.id),
            h("button", { type: "button", class: "icon-btn", "aria-label": "Убрать из корзины", title: "Убрать из корзины", onclick: () => {
              removeFromCart(it.id);
              items = items.filter((x) => x.id !== it.id);
              list.splice(list.indexOf(it), 1);
              row.remove();
              if (!list.length) group.remove(); else paintSub();
              if (!items.length) { view.replaceChildren(emptyBox()); reveal(view); return; }
              paintSummary();
              contactSlot.replaceChildren();
            } }, icon("trash"))));
        rows.append(row);
      });
      orderBtn.addEventListener("click", async () => {
        const membersOnly = list.some((x) => x.contact_visibility === "members");
        if (membersOnly && !user()) {
          contactSlot.replaceChildren(h("div", { class: "contact-locked" }, icon("lock"),
            h("p", null, "Продавец показывает контакт только зарегистрированным пользователям."),
            h("a", { class: "btn btn-primary", href: "#/login?next=cart" }, "Войти")));
          return;
        }
        orderBtn.disabled = true;
        const { data: contact, error: cErr } = await db.rpc("get_contact", { p_listing: list[0].id });
        orderBtn.disabled = false;
        if (cErr || !contact) { toast("Контакт недоступен" + (cErr ? ": " + cErr.message : ""), "error"); return; }
        const text = orderText(list);
        const area = h("textarea", { class: "order-text", readonly: true, rows: Math.min(10, 3 + list.length * 2), value: text, "aria-label": "Текст заказа" });
        const copy = h("button", { type: "button", class: "btn btn-ghost" }, icon("copy"), "Скопировать текст заказа");
        copy.addEventListener("click", () => {
          const done = () => toast("Текст заказа скопирован", "success");
          if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => { area.select(); document.execCommand("copy"); done(); });
          else { area.select(); document.execCommand("copy"); done(); }
        });
        contactSlot.replaceChildren(h("div", { class: "order-box" },
          h("div", { class: "order-steps" },
            h("p", null, h("b", null, "1. "), "Скопируйте сообщение с заказом."),
            h("p", null, h("b", null, "2. "), "Напишите продавцу удобным способом и договоритесь об оплате и получении.")),
          area, copy, contactActions(String(contact), text)));
        contactSlot.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      paintSub();
      return group;
    }
    groups.forEach((list) => groupsBox.append(cartGroup(list)));
    paintSummary();
    view.append(h("div", { class: "cart-layout" }, groupsBox, summary));
    reveal(view);
  }

  /* ----- Каталог категорий (на телефоне — вкладка «Каталог») ----- */
  function pageCategories() {
    document.title = "Каталог товаров — " + C.SITE_NAME;
    const quick = [["#/catalog", "grid", "Все товары"], ["#/catalog?sale=1", "percent", "Со скидкой"],
      ["#/catalog?avail=order", "clock", "Сделано на заказ"], ["#/catalog?seller=business", "shop", "Магазины"]];
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Каталог")),
      h("div", { class: "page-head" }, h("h1", null, "Каталог")),
      h("div", { class: "quick-row" }, quick.map(([href, ic, t]) => h("a", { class: "quick", href }, h("span", { class: "quick-ic" }, icon(ic)), t))),
      h("div", { class: "cat-grid" }, C.CATEGORIES.filter((c) => !c.hidden).map((c) => h("section", { class: "cat-card reveal", style: "--c:" + c.color },
        h("a", { class: "cat-card-head", href: "#/catalog?cat=" + c.id },
          h("span", { class: "cat-card-art" }, catArt(c)),
          h("span", { class: "cat-card-name" }, h("b", null, c.name), h("small", null, "Все товары раздела")),
          icon("right", "cat-card-go")),
        (c.subs || []).length ? h("div", { class: "cat-card-subs" }, c.subs.map(([v, l]) => h("a", { href: "#/catalog?cat=" + c.id + "&sub=" + v }, l))) : null))));
    reveal(view);
  }

  /* ----- Правила ----- */
  function pageRules() {
    document.title = "Правила и безопасность — " + C.SITE_NAME;
    const block = (ic, t, items) => h("section", { class: "panel rules-block reveal" },
      h("h2", null, icon(ic), t), h("ul", null, items.map((x) => h("li", null, x))));
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Правила")),
      h("div", { class: "page-head" }, h("h1", null, "Правила и безопасность")),
      h("div", { class: "rules" },
        block("shield", "Как не попасться мошенникам", [
          "Не переводите предоплату незнакомым продавцам.",
          "Никому не сообщайте коды из SMS, данные карты и пароли.",
          "Встречайтесь в людных местах и проверяйте товар до оплаты.",
          "Слишком низкая цена — частый признак обмана."
        ]),
        block("alert", "Что запрещено размещать", [
          "Оружие, наркотики, лекарства по рецепту, алкоголь и табак.",
          "Поддельные документы, краденые вещи и личные данные других людей.",
          "Оскорбления, спам, рекламу сторонних сайтов и одинаковые объявления.",
          "Товары и услуги, запрещённые законом."
        ]),
        block("info", "Как работают объявления", [
          "Смотреть объявления можно без регистрации, а подавать — после входа в аккаунт.",
          "Объявление появляется сразу после публикации.",
          "Изменить или удалить своё объявление можно в личном кабинете.",
          C.ADMIN_CONTACT ? "Если забыли пароль, напишите администратору: " + C.ADMIN_CONTACT
            : "Если забыли пароль, обратитесь к администратору сайта.",
          "Нарушающие правила объявления удаляет модератор."
        ])));
    reveal(view);
  }

  /* ---------- Просмотр фото на весь экран ---------- */
  const lightbox = $("#lightbox");
  function openLightbox(photos, start) {
    const track = h("div", { class: "lb-track" }, photos.map((p) => h("div", { class: "lb-slide" }, h("img", { src: photoUrl(p), alt: "" }))));
    const cnt = h("div", { class: "lb-counter" }, (start + 1) + " / " + photos.length);
    track.addEventListener("scroll", () => {
      cnt.textContent = (Math.round(track.scrollLeft / Math.max(1, track.clientWidth)) + 1) + " / " + photos.length;
    }, { passive: true });
    lightbox.replaceChildren(track, cnt,
      h("button", { type: "button", class: "lb-close", "aria-label": "Закрыть", onclick: () => closeLightbox() }, icon("close")));
    lightbox.classList.add("open");
    document.body.classList.add("no-scroll");
    requestAnimationFrame(() => { track.scrollLeft = start * track.clientWidth; });
  }
  function closeLightbox(instant) {
    if (!lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    document.body.classList.remove("no-scroll");
    if (instant) lightbox.replaceChildren(); else setTimeout(() => { if (!lightbox.classList.contains("open")) lightbox.replaceChildren(); }, 250);
  }

  /* ---------- Окно жалобы ---------- */
  const modal = $("#modal");
  function openModal(content) {
    modal.replaceChildren(h("div", { class: "modal-bg", onclick: closeModal }), content);
    modal.classList.add("open");
    document.body.classList.add("no-scroll");
  }
  function closeModal() {
    if (!modal.classList.contains("open")) return;
    modal.classList.remove("open");
    document.body.classList.remove("no-scroll");
    setTimeout(() => { if (!modal.classList.contains("open")) modal.replaceChildren(); }, 250);
  }
  function openReport(id) {
    const reasons = ["Мошенничество", "Спам или реклама", "Запрещённый товар", "Неверная категория", "Товар уже продан", "Другое"];
    const note = h("textarea", { rows: 3, maxlength: 250, placeholder: "Комментарий (необязательно)", "aria-label": "Комментарий" });
    const btn = h("button", { type: "submit", class: "btn btn-primary btn-block" }, "Отправить жалобу");
    const form = h("form", { class: "modal" },
      h("div", { class: "modal-head" }, h("h3", null, "Пожаловаться"),
        h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeModal }, icon("close"))),
      h("div", { class: "radio-list" }, reasons.map((r) => h("label", { class: "radio" },
        h("input", { type: "radio", name: "reason", value: r }), h("span", null, r)))),
      note, btn);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const picked = form.querySelector("input[name=reason]:checked");
      if (!picked) { toast("Выберите причину", "error"); return; }
      let reason = picked.value;
      if (note.value.trim()) reason += ": " + note.value.trim();
      btn.disabled = true; btn.textContent = "Отправляем…";
      const { error } = await db.from("reports").insert({ listing_id: id, reason: reason.slice(0, 300) });
      if (error) { btn.disabled = false; btn.textContent = "Отправить жалобу"; toast("Не удалось отправить: " + error.message, "error"); return; }
      closeModal();
      toast("Спасибо! Жалоба отправлена модератору", "success");
    });
    openModal(form);
  }

  /* ---------- Каталог-меню, шторки, тема ---------- */
  const overlay = $("#overlay"), mega = $("#mega"), catBtn = $("#catBtn");
  function openSheet(panel) { panel.classList.add("open"); overlay.classList.add("show"); document.body.classList.add("no-scroll"); }
  function openMega() {
    mega.hidden = false;
    requestAnimationFrame(() => mega.classList.add("open"));
    catBtn.classList.add("on");
    catBtn.setAttribute("aria-expanded", "true");
    overlay.classList.add("show", "under-hd");
  }
  function closeMega() {
    if (mega.hidden) return;
    mega.classList.remove("open");
    mega.hidden = true;
    catBtn.classList.remove("on");
    catBtn.setAttribute("aria-expanded", "false");
  }
  function closeLayers() {
    closeMega();
    $$(".filters-panel.open").forEach((p) => p.classList.remove("open"));
    overlay.classList.remove("show", "under-hd");
    if (!lightbox.classList.contains("open") && !modal.classList.contains("open")) document.body.classList.remove("no-scroll");
  }
  overlay.addEventListener("click", closeLayers);
  catBtn.addEventListener("click", () => {
    if (window.innerWidth < 900) { closeLayers(); location.hash = "#/categories"; return; }
    if (mega.hidden) openMega(); else closeLayers();
  });
  mega.addEventListener("click", (e) => { if (e.target.closest("a")) closeLayers(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeLightbox(); closeModal(); closeLayers();
  });
  function buildMega() {
    const cats = C.CATEGORIES.filter((c) => !c.hidden);
    const list = $("#megaCats"), panel = $("#megaPanel");
    const show = (c) => {
      $$("a[data-cat]", list).forEach((a) => a.classList.toggle("on", a.dataset.cat === c.id));
      panel.replaceChildren(
        h("div", { class: "mega-head" }, h("a", { href: "#/catalog?cat=" + c.id }, c.name, icon("arrow"))),
        h("div", { class: "mega-subs" },
          (c.subs || []).map(([v, l]) => h("a", { href: "#/catalog?cat=" + c.id + "&sub=" + v }, h("span", null, l), icon("right"))),
          h("a", { class: "all", href: "#/catalog?cat=" + c.id }, h("span", null, "Все товары раздела"), icon("arrow"))),
        h("div", { class: "mega-quick-row" },
          h("a", { class: "pill pill-hot", href: "#/catalog?cat=" + c.id + "&sale=1" }, icon("percent"), "Со скидкой в разделе"),
          h("a", { class: "pill pill-order", href: "#/catalog?cat=" + c.id + "&avail=order" }, icon("clock"), "На заказ"),
          h("a", { class: "pill", href: "#/catalog?cat=" + c.id + "&sort=popular" }, "Популярное")),
        h("a", { class: "mega-art", href: "#/catalog?cat=" + c.id, style: "--c:" + c.color, "aria-hidden": "true", tabindex: "-1" }, catArt(c)));
    };
    list.replaceChildren(
      ...[["#/catalog?sale=1", "percent", "Со скидкой"], ["#/catalog?avail=order", "clock", "Сделано на заказ"], ["#/catalog?seller=business", "shop", "Магазины и мастерские"]]
        .map(([href, ic, t]) => h("a", { class: "mega-quick", href }, icon(ic), h("span", null, t))),
      h("div", { class: "mega-sep", role: "separator" }),
      ...cats.map((c) => {
        const a = h("a", { href: "#/catalog?cat=" + c.id, "data-cat": c.id }, h("span", { class: "mega-ic", style: "--c:" + c.color }, catArt(c)), h("span", null, c.name), icon("right", "mega-chev"));
        a.addEventListener("mouseenter", () => show(c));
        a.addEventListener("focus", () => show(c));
        return a;
      }));
    show(cats[0]);
  }

  const themeBtn = $("#themeBtn");
  function storedTheme() { try { const t = localStorage.getItem("theme"); return t === "dark" || t === "light" ? t : ""; } catch (e) { return ""; } }
  function systemTheme() { return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }
  function currentTheme() { return document.documentElement.dataset.theme || storedTheme() || systemTheme(); }
  function paintTheme() {
    const dark = currentTheme() === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    themeBtn.classList.toggle("is-dark", dark);
    themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
    themeBtn.setAttribute("aria-label", dark ? "Включить светлую тему" : "Включить тёмную тему");
    themeBtn.title = dark ? "Светлая тема" : "Тёмная тема";
    $$('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", dark ? "#0b0b0e" : "#ffffff"));
  }
  if (window.matchMedia) {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onSys = () => { if (!storedTheme()) { document.documentElement.dataset.theme = systemTheme(); paintTheme(); } };
    if (mq.addEventListener) mq.addEventListener("change", onSys); else if (mq.addListener) mq.addListener(onSys);
  }
  themeBtn.addEventListener("click", () => {
    const t = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("theme", t); } catch (e) {}
    paintTheme();
  });

  $("#searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#searchInput").value.trim();
    const raw = location.hash.replace(/^#/, "");
    const qi = raw.indexOf("?");
    const onCatalog = (qi < 0 ? raw : raw.slice(0, qi)) === "/catalog";
    const f = onCatalog ? readFilters(new URLSearchParams(qi < 0 ? "" : raw.slice(qi + 1))) : readFilters(new URLSearchParams());
    f.q = q;
    location.hash = filtersHash(f);
    $("#searchInput").blur();
  });

  $("#searchFilter").addEventListener("click", () => {
    wantFilters = true;
    const q = $("#searchInput").value.trim();
    const raw = location.hash.replace(/^#/, "");
    const qi = raw.indexOf("?");
    const onCatalog = (qi < 0 ? raw : raw.slice(0, qi)) === "/catalog";
    const f = readFilters(new URLSearchParams(onCatalog && qi >= 0 ? raw.slice(qi + 1) : ""));
    f.q = q;
    const target = filtersHash(f);
    if (location.hash === target) router(); else location.hash = target;
  });

  const toTop = $("#toTop"), topbar = $("#topbar");
  window.addEventListener("scroll", () => {
    toTop.classList.toggle("show", window.scrollY > 700);
    topbar.classList.toggle("scrolled", window.scrollY > 4);
  }, { passive: true });
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Маршрутизация ---------- */
  let renderId = 0;
  const ROUTES = [
    [/^\/?$/, "home", pageHome],
    [/^\/catalog$/, "catalog", pageCatalog],
    [/^\/item\/(\d+)$/, "item", pageItem],
    [/^\/new$/, "new", pageNew],
    [/^\/favorites$/, "favorites", pageFavorites],
    [/^\/rules$/, "rules", pageRules],
    [/^\/login$/, "login", pageLogin],
    [/^\/account$/, "account", pageAccount],
    [/^\/edit\/(\d+)$/, "edit", pageEdit],
    [/^\/privacy$/, "privacy", pagePrivacy],
    [/^\/welcome$/, "welcome", pageWelcome],
    [/^\/u\/([A-Za-z0-9_.]{3,24})$/, "user", pageUser],
    [/^\/cart$/, "cart", pageCart],
    [/^\/categories$/, "categories", pageCategories]
  ];
  const NAV_ALIAS = { login: "account", edit: "account", welcome: "account", categories: "catalog" };
  const NEEDS_PROFILE = ["new", "edit", "account"];
  async function router() {
    const raw = location.hash.replace(/^#/, "");
    const qi = raw.indexOf("?");
    const path = qi < 0 ? raw : raw.slice(0, qi);
    const params = new URLSearchParams(qi < 0 ? "" : raw.slice(qi + 1));
    const id = ++renderId;
    const alive = () => id === renderId;

    closeLayers(); closeModal(); closeLightbox(true);
    let route = null, match = null;
    for (const r of ROUTES) { match = path.match(r[0]); if (match) { route = r; break; } }
    // Без профиля (тип аккаунта, ник) нельзя подавать объявления и открывать кабинет
    if (route && NEEDS_PROFILE.includes(route[1]) && user() && !profileReady()) {
      const nx = route[1] === "edit" ? "edit/" + match[1] : route[1];
      location.replace("#/welcome?next=" + encodeURIComponent(nx));
      return;
    }
    const navKey = route ? (NAV_ALIAS[route[1]] || route[1]) : "";
    $$("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === navKey));
    // Подборки под шапкой: подсвечиваем текущую
    $$("#hdLinks a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === location.hash));
    document.body.dataset.route = route ? route[1] : "404";
    if (!route || route[1] !== "catalog") $("#searchInput").value = "";

    view.replaceChildren();
    view.classList.remove("page-in"); void view.offsetWidth; view.classList.add("page-in");
    window.scrollTo(0, 0);

    if (!route) {
      document.title = "Страница не найдена — " + C.SITE_NAME;
      view.append(stateBox("🧭", "Страница не найдена", "Возможно, ссылка устарела.",
        h("a", { class: "btn btn-primary", href: "#/" }, "На главную")));
      reveal(view);
      return;
    }
    try {
      await route[2](alive, match, params);
    } catch (err) {
      console.error(err);
      if (alive()) view.replaceChildren(errorState(String(err && err.message || err), () => router()));
    }
  }

  /* ---------- Запуск ---------- */
  async function init() {
    $$("[data-icon]").forEach((el) => {
      if (el.tagName === "SPAN") el.classList.add("ic");
      el.innerHTML = svg(el.dataset.icon);
    });
    $$("[data-site-name]").forEach((el) => { el.textContent = C.SITE_NAME; });
    $$("[data-site-letter]").forEach((el) => { el.textContent = C.SITE_NAME.charAt(0).toUpperCase(); });
    $("#year").textContent = String(new Date().getFullYear());
    $$("[data-site-slogan]").forEach((el) => { el.textContent = C.SLOGAN || ""; });
    // Каталог-меню и подборки под шапкой
    buildMega();
    $("#hdLinks").replaceChildren(
      h("a", { class: "pill pill-hot", href: "#/catalog?sale=1" }, icon("fire"), "Со скидкой"),
      h("a", { class: "pill pill-order", href: "#/catalog?avail=order" }, icon("clock"), "Сделано на заказ"),
      h("a", { class: "pill", href: "#/catalog?sort=popular" }, "Популярное"),
      h("a", { class: "pill", href: "#/catalog" }, "Новинки"),
      h("a", { class: "pill", href: "#/catalog?seller=business" }, "Магазины"),
      h("span", { class: "pill-sep", "aria-hidden": "true" }),
      ...C.CATEGORIES.filter((c) => !c.hidden).map((c) => h("a", { class: "pill", href: "#/catalog?cat=" + c.id }, c.name)));
    $("#footerCats").replaceChildren(...C.CATEGORIES.filter((c) => !c.hidden).map((c) => h("li", null, h("a", { href: "#/catalog?cat=" + c.id }, c.name))));
    document.body.append(h("datalist", { id: "cityList" }, C.CITIES.map((c) => h("option", { value: c }))));
    paintTheme();
    updateFavBadges();
    updateCartBadges();

    // Вход: сессия хранится в браузере, восстанавливаем её
    const authInUrl = /(^#|[#&])(access_token|error_description|error)=/.test(location.hash) ||
      /[?&](code|error|error_description)=/.test(location.search);
    try { const { data } = await db.auth.getSession(); session = data.session; } catch (e) { session = null; }
    if (user()) { try { await loadMyProfile(); } catch (e) {} }
    paintAuth();
    db.auth.onAuthStateChange((event, s) => {
      const had = !!user();
      const prevId = had ? user().id : null;
      session = s;
      if (!user()) myProfile = null;
      else if (user().id !== prevId) setTimeout(() => { loadMyProfile(); }, 0);
      paintAuth();
      if (had && !user()) {
        const p = location.hash.replace(/^#/, "").split("?")[0];
        if (/^\/(account|edit\/)/.test(p)) location.hash = "#/";
      }
    });
    if (authInUrl) {
      const errText = new URLSearchParams(location.hash.slice(1)).get("error_description") ||
        new URLSearchParams(location.search).get("error_description");
      let next = "account";
      try { next = safeNext(sessionStorage.getItem("authNext")); sessionStorage.removeItem("authNext"); } catch (e) {}
      history.replaceState(null, "", location.pathname + (!user() ? "#/login" : profileReady() ? "#/" + next : "#/welcome?next=" + encodeURIComponent(next)));
      if (errText) toast("Не удалось войти: " + errText, "error");
      else if (user()) toast("Вы вошли в аккаунт", "success");
    }

    window.addEventListener("hashchange", router);
    router();
  }
  init();
})();
