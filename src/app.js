// Free Fire Bio Making Tool - Client-side Logic Matrix
// Designed with ultra-minimalism, high performance, and robust limits enforcement.

import { categories as FANCY_CATEGORIES, styles as FANCY_STYLES } from './fancy_data.js';
import { symbolsData } from './symbols_data.js';
import { generateAllStyles as GENERATE_NAMEGEN_STYLES } from './name_generator_data.js';
import { PRESET_BIOS } from './presets_data.js';
import { infoPagesContent } from './info_data.js';
import { router } from './router.js';

let metaIp = 'unknown';

// --- 1. Interpreter Utility for Free Fire BBCodes ---
export function parseFreeFireBio(text) {
  if (!text) {
    return `<span class="text-zinc-400 font-mono text-sm italic select-none">Your styled bio will preview here in real-time...</span>`;
  }

  // Escape HTML characters to prevent cross-site scripting (XSS)
  let escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Regex matches BBCodes like [b], [i], [u], [c], [RRGGBB] and closing tags
  const tagRegex = /\[(\/?)(b|i|u|c|[0-9a-fA-F]{6})\]/g;
  
  let resultHTML = "";
  let lastIndex = 0;
  
  // Style flags
  let activeStyles = {
    bold: false,
    italic: false,
    underline: false,
    glow: false,
    color: null
  };

  function getSpanStyle() {
    let styles = [];
    if (activeStyles.bold) styles.push("font-weight: 700");
    if (activeStyles.italic) styles.push("font-style: italic");
    if (activeStyles.underline) styles.push("text-decoration: underline");
    if (activeStyles.color) {
      styles.push(`color: #${activeStyles.color}`);
    }
    return styles.join("; ");
  }

  function getSpanClass() {
    let classes = [];
    if (activeStyles.glow) {
      classes.push("ff-glow-text");
    }
    return classes.join(" ");
  }

  let match;
  while ((match = tagRegex.exec(escaped)) !== null) {
    const isClosing = match[1] === "/";
    const tagContent = match[2].toLowerCase();
    
    // Process plain text preceding this tag
    const plainText = escaped.substring(lastIndex, match.index);
    if (plainText) {
      const formattedText = plainText.replace(/\n/g, "<br>");
      resultHTML += `<span style="${getSpanStyle()}" class="${getSpanClass()}">${formattedText}</span>`;
    } else if (escaped.substring(lastIndex, match.index).includes('\n')) {
      const newlines = (escaped.substring(lastIndex, match.index).match(/\n/g) || []).length;
      resultHTML += "<br>".repeat(newlines);
    }

    // Toggle active state
    if (isClosing) {
      if (tagContent === 'b') activeStyles.bold = false;
      else if (tagContent === 'i') activeStyles.italic = false;
      else if (tagContent === 'u') activeStyles.underline = false;
      else if (tagContent === 'c') activeStyles.glow = false;
      else if (tagContent === 'color' || /^[0-9a-fA-F]{6}$/.test(tagContent)) activeStyles.color = null;
    } else {
      if (tagContent === 'b') activeStyles.bold = true;
      else if (tagContent === 'i') activeStyles.italic = true;
      else if (tagContent === 'u') activeStyles.underline = true;
      else if (tagContent === 'c') activeStyles.glow = true;
      else if (/^[0-9a-fA-F]{6}$/.test(tagContent)) {
        activeStyles.color = tagContent;
      }
    }

    lastIndex = tagRegex.lastIndex;
  }

  // Handle remaining trailing text
  const remainingText = escaped.substring(lastIndex);
  if (remainingText) {
    const formattedText = remainingText.replace(/\n/g, "<br>");
    resultHTML += `<span style="${getSpanStyle()}" class="${getSpanClass()}">${formattedText}</span>`;
  }

  return resultHTML;
}

// --- 2. Global Toast Notifications ---
export function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl transform translate-y-3 opacity-0 transition-all duration-300 max-w-sm shrink-0 ${
    type === 'success' 
      ? 'bg-zinc-900 border-zinc-800 text-white' 
      : 'bg-rose-50 border-rose-200 text-rose-800'
  }`;
  
  const icon = type === 'success' 
    ? `<svg class="w-4 h-4 text-emerald-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg>`
    : `<svg class="w-4 h-4 text-rose-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;

  toast.innerHTML = `
    ${icon}
    <span class="text-xs font-semibold tracking-wide">${message}</span>
  `;
  
  container.appendChild(toast);
  
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-3', 'opacity-0');
  });
  
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-[-8px]');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3200);
}

// --- 3. Clipboard API Core Wrapper ---
export function copyToClipboard(text, successMessage = "Copied to clipboard!") {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(successMessage))
      .catch(() => fallbackCopyToClipboard(text, successMessage));
  } else {
    fallbackCopyToClipboard(text, successMessage);
  }
}

function fallbackCopyToClipboard(text, successMessage) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed";
  textArea.style.top = "0";
  textArea.style.left = "0";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    const successful = document.execCommand('copy');
    if (successful) {
      showToast(successMessage);
    } else {
      showToast("Unable to copy code", "error");
    }
  } catch (err) {
    showToast("Copy command failed", "error");
  }
  document.body.removeChild(textArea);
}

// --- 4. Custom Character Converters (Alphabet Conversion Map) ---
function convertToFancyText(str, styleKey) {
  if (!FANCY_STYLES[styleKey]) return str;
  const alphabetMap = FANCY_STYLES[styleKey];
  
  return str.split('').map(char => {
    // 1. Try exact match first to preserve correct casing (e.g. uppercase 'K' -> gothic uppercase '𝔎')
    if (alphabetMap[char] !== undefined) {
      return alphabetMap[char];
    }
    
    const isLower = char >= 'a' && char <= 'z';
    const isUpper = char >= 'A' && char <= 'Z';
    const isDigit = char >= '0' && char <= '9';
    
    if (isLower) {
      const upper = char.toUpperCase();
      if (alphabetMap[upper] !== undefined) {
        return alphabetMap[upper];
      }
    } else if (isUpper) {
      const lower = char.toLowerCase();
      if (alphabetMap[lower] !== undefined) {
        return alphabetMap[lower];
      }
    } else if (isDigit) {
      if (alphabetMap[char] !== undefined) {
        return alphabetMap[char];
      }
    }
    return char;
  }).join('');
}

// Helper to escape HTML characters securely for Telegram HTML parse_mode
function escapeHTML(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// --- 5. Info Modal pages controls ---
function openInfoModal(pageKey) {
  const infoModal = document.getElementById('info-modal');
  const infoModalContent = document.getElementById('info-modal-content');
  const infoModalTitle = document.getElementById('info-modal-title');
  const infoModalBody = document.getElementById('info-modal-body');
  const pageWrapper = document.getElementById('page-wrapper');
  
  const data = infoPagesContent[pageKey];
  if (!data || !infoModal) return;

  if (infoModalTitle) infoModalTitle.innerHTML = data.title;
  if (infoModalBody) infoModalBody.innerHTML = data.body;

  infoModal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  if (pageWrapper) pageWrapper.classList.add('blur-[4px]');
  requestAnimationFrame(() => {
    infoModal.classList.add('opacity-100');
    if (infoModalContent) {
      infoModalContent.classList.remove('scale-95', 'opacity-0');
      infoModalContent.classList.add('scale-100', 'opacity-100');
    }
  });

  if (pageKey === 'symbols') {
    const esportsGrid = document.getElementById('symbols-esports-grid');
    const weaponsGrid = document.getElementById('symbols-weapons-grid');
    const bracketsGrid = document.getElementById('symbols-brackets-grid');

    const categories = {
      esports: ["★", "☆", "⚡", "✨", "❖", "⚜", "❂", "👑", "✪", "🎯", "🛡️", "🔥", "☄", "⚽", "🔱", "⚓"],
      weapons: ["⚔", "☠", "☣", "🔫", "🏹", "🗡️", "⚔️", "⛓️", "🛡️", "🧬", "🦠", "☯", "☄", "💣", "⚡", "☘"],
      brackets: ["꧁", "꧂", "𓆩", "𓆪", "♛", "♔", "♥", "♦", "♣", "♠", "⚚", "⚕", "⚖", "⚓", "✿", "❀"]
    };

    const populateGrid = (gridEl, list) => {
      if (!gridEl) return;
      gridEl.innerHTML = '';
      list.forEach(sym => {
        const btn = document.createElement('button');
        btn.className = "btn-symbol-insert py-2 px-1 text-center bg-zinc-50 border border-zinc-200 rounded-lg hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-sm font-bold active:scale-90 transition-all cursor-pointer";
        btn.innerText = sym;
        btn.addEventListener('click', () => {
          insertFormatTag(sym);
          showToast(`Inserted symbol: ${sym}`);
        });
        gridEl.appendChild(btn);
      });
    };

    populateGrid(esportsGrid, categories.esports);
    populateGrid(weaponsGrid, categories.weapons);
    populateGrid(bracketsGrid, categories.brackets);
  }
}

function closeInfoModal() {
  const infoModal = document.getElementById('info-modal');
  const infoModalContent = document.getElementById('info-modal-content');
  const pageWrapper = document.getElementById('page-wrapper');
  if (!infoModal) return;

  infoModal.classList.remove('opacity-100');
  if (infoModalContent) {
    infoModalContent.classList.remove('scale-100', 'opacity-100');
    infoModalContent.classList.add('scale-95', 'opacity-0');
  }
  document.body.classList.remove('overflow-hidden');
  if (pageWrapper) pageWrapper.classList.remove('blur-[4px]');
  setTimeout(() => {
    infoModal.classList.add('hidden');
  }, 250);
}

// --- 6. Drawer Navigation controls ---
function openDrawer() {
  const sidebar = document.getElementById('nav-sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  const pageWrapper = document.getElementById('page-wrapper');
  if (sidebarOverlay) {
    sidebarOverlay.classList.remove('pointer-events-none', 'opacity-0');
    sidebarOverlay.classList.add('opacity-100');
  }
  if (sidebar) sidebar.classList.remove('translate-x-full');
  if (pageWrapper) pageWrapper.classList.add('blur-[4px]');
}

function closeDrawer() {
  const sidebar = document.getElementById('nav-sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  const pageWrapper = document.getElementById('page-wrapper');
  if (sidebarOverlay) {
    sidebarOverlay.classList.remove('opacity-100');
    sidebarOverlay.classList.add('opacity-0', 'pointer-events-none');
  }
  if (sidebar) sidebar.classList.add('translate-x-full');
  if (pageWrapper) pageWrapper.classList.remove('blur-[4px]');
}

// --- 7. Formatting Tag inserter (used globally for cursor insertion) ---
export function insertFormatTag(tag) {
  const textarea = document.getElementById('workspace-textarea');
  if (!textarea) return;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const text = textarea.value;
  
  const before = text.substring(0, start);
  const after = text.substring(end);
  const newText = before + tag + after;

  textarea.value = newText;
  updateWorkspaceState();
  const cursorOffset = start + tag.length;
  textarea.setSelectionRange(cursorOffset, cursorOffset);
  textarea.focus();
}

// --- 8. Workspace & Line Gutters State Sync ---
export function updateWorkspaceState() {
  const textarea = document.getElementById('workspace-textarea');
  const charCounter = document.getElementById('char-counter');
  const livePreview = document.getElementById('live-preview-box');
  
  if (!textarea) return;
  const value = textarea.value;
  
  if (charCounter) {
    charCounter.innerText = `${value.length} characters`;
  }
  
  updateLineGutter();
  
  if (livePreview) {
    livePreview.innerHTML = parseFreeFireBio(value);
  }
}

function updateLineGutter() {
  const textarea = document.getElementById('workspace-textarea');
  const lineGutter = document.getElementById('line-gutter');
  if (!textarea || !lineGutter) return;
  const value = textarea.value;
  const lines = value.split('\n').length;
  let gutterHTML = '';
  for (let i = 1; i <= lines; i++) {
    gutterHTML += `<div class="h-6 flex items-center justify-center font-bold text-[10px] text-zinc-300 font-mono select-none">${i}</div>`;
  }
  lineGutter.innerHTML = gutterHTML;
}

// --- 9. Presets Renderer ---
function renderAllPresets() {
  const listContainer = document.getElementById('presets-items-grid');
  if (!listContainer) return;

  listContainer.innerHTML = '';
  
  PRESET_BIOS.forEach((catObj) => {
    const headerDiv = document.createElement('div');
    headerDiv.className = "col-span-1 md:col-span-2 pt-6 pb-2 mt-4 first:mt-0";
    headerDiv.innerHTML = `
      <h3 class="text-sm sm:text-base font-extrabold text-zinc-800 tracking-tight select-none inline-block border-b-2 border-rose-600 pb-1" data-category="${catObj.category}">
        ${catObj.category}
      </h3>
    `;
    listContainer.appendChild(headerDiv);

    catObj.presets.forEach((preset) => {
      const codeLength = preset.rawCode.length;
      
      const card = document.createElement('div');
      card.className = "flex flex-row items-stretch justify-between bg-white border border-zinc-200/80 rounded-xl overflow-hidden hover:shadow-md hover:border-zinc-300 transition-all duration-300 transform hover:-translate-y-[2px]";
      
      const parsedPreview = parseFreeFireBio(preset.rawCode);
      
      card.innerHTML = `
        <div class="flex-1 p-4 flex flex-col gap-2.5 justify-between border-r border-zinc-100 bg-gradient-to-br from-zinc-50/10 to-white">
          <div class="flex flex-col gap-1">
            <div class="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 min-h-[46px] flex items-center justify-start shadow-inner overflow-x-auto">
              <div class="font-mono text-xs leading-relaxed text-zinc-100">${parsedPreview}</div>
            </div>
          </div>
          <div class="flex flex-col gap-1">
            <div class="relative bg-zinc-50 border border-zinc-200 rounded-lg py-1.5 px-2.5 flex items-center justify-between">
              <code class="font-mono text-[11px] text-zinc-600 select-none break-all pr-8 leading-relaxed">${preset.rawCode}</code>
              <button class="absolute right-2 text-zinc-400 hover:text-zinc-900 transition-colors p-1" title="${preset.description}" disabled>
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 111.063.852l-.708 2.836a.75.75 0 001.063.852l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        
        <div class="w-14 shrink-0 bg-zinc-50/50 p-2.5 flex flex-col justify-between items-center gap-2 border-l border-zinc-100 select-none">
          <div class="flex flex-col items-center">
            <span class="text-[10px] font-mono font-bold text-zinc-500 bg-zinc-200/50 px-1.5 py-0.5 rounded">${codeLength} chars</span>
          </div>
          
          <button class="btn-load-preset group flex items-center justify-center w-8 h-8 rounded-lg hover:bg-rose-50 hover:text-rose-600 text-zinc-400 transition-colors cursor-pointer" title="Load into Workspace">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
            </svg>
          </button>
          
          <button class="btn-copy-preset group flex items-center justify-center w-8 h-8 rounded-lg hover:bg-zinc-100 hover:text-zinc-900 text-zinc-400 transition-colors cursor-pointer" title="Copy Raw Code">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5A3.375 3.375 0 006.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0015 2.25h-1.5a2.251 2.251 0 00-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.5a9 9 0 00-9-9z" />
            </svg>
          </button>
        </div>
      `;

      card.querySelector('.btn-load-preset').addEventListener('click', () => {
        const textarea = document.getElementById('workspace-textarea');
        if (textarea) {
          textarea.value = preset.rawCode;
          updateWorkspaceState();
          textarea.focus();
          showToast("Preset bio loaded into workspace!");
          window.scrollTo({ top: textarea.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' });
        }
      });

      card.querySelector('.btn-copy-preset').addEventListener('click', () => {
        copyToClipboard(preset.rawCode, "Preset bio code copied!");
      });

      listContainer.appendChild(card);
    });
  });
}

// --- 10. Color Wheel Canvas Picker logic (Once initialized globally) ---
let currentH = 345;
let currentS = 0.85;
let currentV = 0.88;
let isDraggingColor = false;

function hsvToRgb(h, s, v) {
  let r, g, b;
  const i = Math.floor(h / 60) % 6;
  const f = h / 60 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  switch (i) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

function rgbToHsv(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s;
  const v = max;
  const d = max - min;
  s = max === 0 ? 0 : d / max;

  if (max === min) {
    h = 0;
  } else {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: s, v: v };
}

function drawColorWheel() {
  const colorWheelCanvas = document.getElementById('color-wheel-canvas');
  if (!colorWheelCanvas) return;
  const ctx = colorWheelCanvas.getContext('2d');
  const width = colorWheelCanvas.width;
  const height = colorWheelCanvas.height;
  const cx = width / 2;
  const cy = height / 2;
  const radius = cx - 5;

  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= radius) {
        let angle = Math.atan2(dy, dx) * (180 / Math.PI);
        if (angle < 0) angle += 360;
        const saturation = dist / radius;
        const rgb = hsvToRgb(angle, saturation, currentV);
        const index = (y * width + x) * 4;
        data[index] = rgb.r;
        data[index + 1] = rgb.g;
        data[index + 2] = rgb.b;
        
        // Premium anti-aliasing near the outer edge for beautifully smooth border edges
        if (dist > radius - 1.5) {
          const alpha = Math.max(0, Math.min(255, Math.round((radius - dist) / 1.5 * 255)));
          data[index + 3] = alpha;
        } else {
          data[index + 3] = 255;
        }
      } else {
        const index = (y * width + x) * 4;
        data[index + 3] = 0;
      }
    }
  }
  ctx.putImageData(imageData, 0, 0);

  const indicatorX = cx + currentS * radius * Math.cos(currentH * Math.PI / 180);
  const indicatorY = cy + currentS * radius * Math.sin(currentH * Math.PI / 180);

  ctx.save();
  // Crisp drop shadow for depth
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 1;

  // Outer thick white ring
  ctx.beginPath();
  ctx.arc(indicatorX, indicatorY, 7.5, 0, 2 * Math.PI);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Reset shadow for the inner black stroke to prevent overlapping shadows
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Inner dark outline
  ctx.beginPath();
  ctx.arc(indicatorX, indicatorY, 6.25, 0, 2 * Math.PI);
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function updateModalColors() {
  const rgb = hsvToRgb(currentH, currentS, currentV);
  const valR = document.getElementById('picker-r-val');
  const valG = document.getElementById('picker-g-val');
  const valB = document.getElementById('picker-b-val');
  const pickerSwatch = document.getElementById('picker-swatch');
  const pickerHexText = document.getElementById('picker-hex-text');

  if (valR) valR.innerText = rgb.r;
  if (valG) valG.innerText = rgb.g;
  if (valB) valB.innerText = rgb.b;

  const rHex = rgb.r.toString(16).padStart(2, '0').toUpperCase();
  const gHex = rgb.g.toString(16).padStart(2, '0').toUpperCase();
  const bHex = rgb.b.toString(16).padStart(2, '0').toUpperCase();
  const finalHex = `${rHex}${gHex}${bHex}`;

  if (pickerSwatch) pickerSwatch.style.backgroundColor = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  if (pickerHexText) pickerHexText.innerText = `[${finalHex}]`;

  const hexInput = document.getElementById('picker-hex-input');
  if (hexInput && document.activeElement !== hexInput) {
    hexInput.value = finalHex;
  }
}

function handleColorSelect(clientX, clientY) {
  const colorWheelCanvas = document.getElementById('color-wheel-canvas');
  if (!colorWheelCanvas) return;
  const rect = colorWheelCanvas.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  
  const cx = colorWheelCanvas.width / 2;
  const cy = colorWheelCanvas.height / 2;
  const radius = cx - 5;

  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  let selectedDist = dist;
  if (dist > radius) {
    selectedDist = radius;
  }

  currentH = Math.atan2(dy, dx) * (180 / Math.PI);
  if (currentH < 0) currentH += 360;
  currentS = selectedDist / radius;

  updateModalColors();
  drawColorWheel();
}

function openColorPicker() {
  const pickerModal = document.getElementById('picker-modal');
  const pickerModalContent = document.getElementById('picker-modal-content');
  const pageWrapper = document.getElementById('page-wrapper');
  if (pickerModal) pickerModal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  if (pageWrapper) pageWrapper.classList.add('blur-[4px]');
  requestAnimationFrame(() => {
    if (pickerModal) pickerModal.classList.add('opacity-100');
    if (pickerModalContent) {
      pickerModalContent.classList.remove('scale-95', 'opacity-0');
      pickerModalContent.classList.add('scale-100', 'opacity-100');
    }
  });
  updateModalColors();
  drawColorWheel();
}

function closeColorPicker() {
  const pickerModal = document.getElementById('picker-modal');
  const pickerModalContent = document.getElementById('picker-modal-content');
  const pageWrapper = document.getElementById('page-wrapper');
  if (pickerModal) pickerModal.classList.remove('opacity-100');
  if (pickerModalContent) {
    pickerModalContent.classList.remove('scale-100', 'opacity-100');
    pickerModalContent.classList.add('scale-95', 'opacity-0');
  }
  document.body.classList.remove('overflow-hidden');
  if (pageWrapper) pageWrapper.classList.remove('blur-[4px]');
  setTimeout(() => {
    if (pickerModal) pickerModal.classList.add('hidden');
  }, 250);
}

// --- 11. Custom Page-Specific Initializers ---

function initHomeView() {
  // Navigation elements inside the homepage cards use standard data-route routing
}

function initBioView() {
  const textarea = document.getElementById('workspace-textarea');
  if (!textarea) return;

  textarea.addEventListener('input', () => {
    updateWorkspaceState();
  });

  const btnBold = document.getElementById('btn-bold');
  const btnItalic = document.getElementById('btn-italic');
  const btnGlow = document.getElementById('btn-glow');
  const btnUnderline = document.getElementById('btn-underline');
  const btnOpenPicker = document.getElementById('btn-open-picker');

  if (btnBold) btnBold.addEventListener('click', () => insertFormatTag('[b]'));
  if (btnItalic) btnItalic.addEventListener('click', () => insertFormatTag('[i]'));
  if (btnGlow) btnGlow.addEventListener('click', () => insertFormatTag('[c]'));
  if (btnUnderline) btnUnderline.addEventListener('click', () => insertFormatTag('[u]'));
  if (btnOpenPicker) btnOpenPicker.addEventListener('click', openColorPicker);

  const btnClear = document.getElementById('btn-clear-workspace');
  if (btnClear) {
    btnClear.addEventListener('click', () => {
      textarea.value = "";
      updateWorkspaceState();
      textarea.focus();
      showToast("Workspace cleared successfully!");
    });
  }

  const btnCopyWorkspace = document.getElementById('btn-copy-workspace');
  if (btnCopyWorkspace) {
    btnCopyWorkspace.addEventListener('click', () => {
      const text = textarea.value;
      if (text) {
        copyToClipboard(text, "Your custom signature is copied! Paste it in-game.");
      } else {
        showToast("Cannot copy empty workspace signature!", "error");
      }
    });
  }

  const btnToggleNote = document.getElementById('btn-toggle-note');
  const arrowIconNote = document.getElementById('arrow-icon-note');
  const quickNoteContent = document.getElementById('quick-note-content');
  if (btnToggleNote && quickNoteContent) {
    btnToggleNote.addEventListener('click', () => {
      const isCollapsed = quickNoteContent.classList.contains('max-h-0');
      if (isCollapsed) {
        quickNoteContent.classList.remove('max-h-0', 'opacity-0');
        quickNoteContent.classList.add('max-h-[400px]', 'opacity-100');
        if (arrowIconNote) arrowIconNote.classList.add('rotate-180');
      } else {
        quickNoteContent.classList.remove('max-h-[400px]', 'opacity-100');
        quickNoteContent.classList.add('max-h-0', 'opacity-0');
        if (arrowIconNote) arrowIconNote.classList.remove('rotate-180');
      }
    });
  }

  renderAllPresets();

  const dropdownTrigger = document.getElementById('custom-dropdown-trigger');
  const dropdownMenu = document.getElementById('custom-dropdown-menu');
  const selectedText = document.getElementById('custom-dropdown-selected-text');
  const dropdownArrow = document.getElementById('custom-dropdown-arrow');
  const btnJumpToCategory = document.getElementById('btn-jump-to-category');
  
  let selectedCategoryValue = "";

  if (dropdownMenu) {
    dropdownMenu.innerHTML = '';
    PRESET_BIOS.forEach((catObj, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = "w-full text-left py-2 px-3 text-xs font-semibold text-zinc-600 hover:text-rose-600 hover:bg-zinc-50 transition-all cursor-pointer block border-b border-zinc-100 last:border-0";
      btn.innerText = catObj.category;
      btn.setAttribute('data-value', catObj.category);
      
      if (index === 0) {
        selectedCategoryValue = catObj.category;
        if (selectedText) selectedText.innerText = catObj.category;
      }

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedCategoryValue = catObj.category;
        if (selectedText) selectedText.innerText = catObj.category;
        closeCustomDropdown();
      });

      dropdownMenu.appendChild(btn);
    });
  }

  function toggleCustomDropdown() {
    if (!dropdownMenu) return;
    const isClosed = dropdownMenu.classList.contains('pointer-events-none');
    if (isClosed) {
      openCustomDropdown();
    } else {
      closeCustomDropdown();
    }
  }

  function openCustomDropdown() {
    if (!dropdownMenu) return;
    dropdownMenu.classList.remove('scale-y-0', 'opacity-0', 'pointer-events-none');
    dropdownMenu.classList.add('scale-y-100', 'opacity-100');
    if (dropdownArrow) dropdownArrow.classList.add('rotate-180');
  }

  function closeCustomDropdown() {
    if (!dropdownMenu) return;
    dropdownMenu.classList.remove('scale-y-100', 'opacity-100');
    dropdownMenu.classList.add('scale-y-0', 'opacity-0', 'pointer-events-none');
    if (dropdownArrow) dropdownArrow.classList.remove('rotate-180');
  }

  if (dropdownTrigger) {
    dropdownTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCustomDropdown();
    });
  }

  document.addEventListener('click', () => {
    if (dropdownMenu && !dropdownMenu.classList.contains('pointer-events-none')) {
      closeCustomDropdown();
    }
  });

  if (btnJumpToCategory) {
    btnJumpToCategory.addEventListener('click', () => {
      if (!selectedCategoryValue) {
        showToast("Please select a category first!", "warning");
        return;
      }
      const targetHeader = document.querySelector(`[data-category="${selectedCategoryValue}"]`);
      if (targetHeader) {
        const headerOffset = 85;
        const elementPosition = targetHeader.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
        showToast(`Navigated to: ${selectedCategoryValue}`);
      }
    });
  }

  updateWorkspaceState();
}

function adjustTextareaHeight(textarea) {
  if (!textarea) return;
  textarea.style.height = 'auto';
  const newHeight = Math.max(52, textarea.scrollHeight);
  textarea.style.height = `${newHeight}px`;
}

function initFancyView() {
  const fancyInputText = document.getElementById('fancy-input-text');
  if (!fancyInputText) return;

  fancyInputText.addEventListener('input', generateAllFancyText);

  const btnToggleNoteFancy = document.getElementById('btn-toggle-note-fancy');
  const arrowIconNoteFancy = document.getElementById('arrow-icon-note-fancy');
  const quickNoteContentFancy = document.getElementById('quick-note-content-fancy');

  if (btnToggleNoteFancy && quickNoteContentFancy) {
    btnToggleNoteFancy.addEventListener('click', () => {
      const isCollapsed = quickNoteContentFancy.classList.contains('max-h-0');
      if (isCollapsed) {
        quickNoteContentFancy.classList.remove('max-h-0', 'opacity-0');
        quickNoteContentFancy.classList.add('max-h-[400px]', 'opacity-100');
        if (arrowIconNoteFancy) arrowIconNoteFancy.classList.add('rotate-180');
      } else {
        quickNoteContentFancy.classList.remove('max-h-[400px]', 'opacity-100');
        quickNoteContentFancy.classList.add('max-h-0', 'opacity-0');
        if (arrowIconNoteFancy) arrowIconNoteFancy.classList.remove('rotate-180');
      }
    });
  }

  const btnClearFancy = document.getElementById('btn-clear-fancy');
  if (btnClearFancy) {
    btnClearFancy.addEventListener('click', () => {
      fancyInputText.value = '';
      fancyInputText.focus();
      generateAllFancyText();
      showToast("Cleared fancy text input!");
    });
  }

  generateAllFancyText();
}

function generateAllFancyText() {
  const fancyInputText = document.getElementById('fancy-input-text');
  const fancyPreviewsContainer = document.getElementById('fancy-previews-container');
  const fancyCharCounter = document.getElementById('fancy-char-counter');
  
  if (!fancyPreviewsContainer) return;
  
  const textVal = fancyInputText ? fancyInputText.value : "K I N G";
  const charCount = textVal.length;
  
  if (fancyCharCounter) {
    fancyCharCounter.innerText = `${charCount} / 12 characters`;
    if (charCount > 12) {
      fancyCharCounter.className = "text-[10px] font-mono font-bold text-rose-500 bg-rose-50 border border-rose-150 py-1 px-2.5 rounded-lg";
    } else {
      fancyCharCounter.className = "text-[10px] font-mono font-bold text-zinc-500 bg-zinc-50 border border-zinc-150 py-1 px-2.5 rounded-lg";
    }
  }

  fancyPreviewsContainer.innerHTML = '';

  Object.keys(FANCY_CATEGORIES).forEach(categoryName => {
    const styleKeys = FANCY_CATEGORIES[categoryName];
    
    const categorySection = document.createElement('div');
    categorySection.className = "space-y-3 text-left";
    
    const headerDiv = document.createElement('div');
    headerDiv.className = "border-b border-zinc-100 pb-1 flex justify-between items-center select-none";
    headerDiv.innerHTML = `
      <h3 class="text-xs font-extrabold text-zinc-800 tracking-wider uppercase">
        ${categoryName} Styles
      </h3>
      <span class="text-[9px] font-bold text-zinc-400 bg-zinc-100 px-1.5 py-0.5 rounded-md">${styleKeys.length} variations</span>
    `;
    categorySection.appendChild(headerDiv);

    const gridDiv = document.createElement('div');
    gridDiv.className = "grid grid-cols-1 md:grid-cols-2 gap-3.5";

    styleKeys.forEach(styleKey => {
      const convertedText = convertToFancyText(textVal || "K I N G", styleKey);
      const fontNameHuman = styleKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
      
      const previewBlock = document.createElement('div');
      previewBlock.className = "flex items-stretch justify-between bg-zinc-50/40 border border-zinc-200/80 hover:border-zinc-300 hover:bg-white rounded-xl overflow-hidden hover:shadow-sm transition-all duration-200 cursor-pointer";
      
      previewBlock.innerHTML = `
        <div class="flex-1 p-3.5 flex flex-col justify-center gap-1.5 overflow-hidden">
          <span class="text-[9px] font-bold text-zinc-400 font-mono tracking-wide uppercase select-none">${fontNameHuman}</span>
          <div class="font-mono text-base font-medium text-zinc-850 break-all select-none leading-relaxed whitespace-normal">${convertedText}</div>
        </div>
        <button class="btn-copy-fancy w-12 shrink-0 flex items-center justify-center hover:bg-rose-50 hover:text-rose-600 text-zinc-400 border-l border-zinc-100 cursor-pointer active:scale-90 transition-all" title="Copy Stylish Nickname">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5A3.375 3.375 0 006.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0015 2.25h-1.5a2.251 2.251 0 00-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.5a9 9 0 00-9-9z" />
          </svg>
        </button>
      `;
      
      previewBlock.querySelector('.btn-copy-fancy').addEventListener('click', (e) => {
        e.stopPropagation();
        copyToClipboard(convertedText, "Stylish nickname copied to clipboard!");
      });
      
      previewBlock.addEventListener('click', () => {
        copyToClipboard(convertedText, "Stylish nickname copied to clipboard!");
      });

      gridDiv.appendChild(previewBlock);
    });
    
    categorySection.appendChild(gridDiv);
    fancyPreviewsContainer.appendChild(categorySection);
  });
}

function initNameGenView() {
  const namegenInputText = document.getElementById('namegen-input-text');
  if (!namegenInputText) return;

  namegenInputText.addEventListener('input', generateAllNameGenText);

  const btnToggleNoteNameGen = document.getElementById('btn-toggle-note-namegen');
  const arrowIconNoteNameGen = document.getElementById('arrow-icon-note-namegen');
  const quickNoteContentNameGen = document.getElementById('quick-note-content-namegen');

  if (btnToggleNoteNameGen && quickNoteContentNameGen) {
    btnToggleNoteNameGen.addEventListener('click', () => {
      const isCollapsed = quickNoteContentNameGen.classList.contains('max-h-0');
      if (isCollapsed) {
        quickNoteContentNameGen.classList.remove('max-h-0', 'opacity-0');
        quickNoteContentNameGen.classList.add('max-h-[400px]', 'opacity-100');
        if (arrowIconNoteNameGen) arrowIconNoteNameGen.classList.add('rotate-180');
      } else {
        quickNoteContentNameGen.classList.remove('max-h-[400px]', 'opacity-100');
        quickNoteContentNameGen.classList.add('max-h-0', 'opacity-0');
        if (arrowIconNoteNameGen) arrowIconNoteNameGen.classList.remove('rotate-180');
      }
    });
  }

  const btnClearNameGen = document.getElementById('btn-clear-namegen');
  if (btnClearNameGen) {
    btnClearNameGen.addEventListener('click', () => {
      namegenInputText.value = '';
      namegenInputText.focus();
      generateAllNameGenText();
      showToast("Cleared nickname input!");
    });
  }

  generateAllNameGenText();
}

function generateAllNameGenText() {
  const namegenInputText = document.getElementById('namegen-input-text');
  const namegenPreviewsContainer = document.getElementById('namegen-previews-container');
  const namegenCharCounter = document.getElementById('namegen-char-counter');

  if (!namegenPreviewsContainer) return;

  const textVal = namegenInputText ? namegenInputText.value : "K I N G";
  const charCount = textVal.length;

  if (namegenCharCounter) {
    namegenCharCounter.innerText = `${charCount} / 12 characters`;
    if (charCount > 12) {
      namegenCharCounter.className = "text-[10px] font-mono font-bold text-rose-500 bg-rose-50 border border-rose-150 py-1 px-2.5 rounded-lg shrink-0";
    } else {
      namegenCharCounter.className = "text-[10px] font-mono font-bold text-zinc-500 bg-zinc-50 border border-zinc-150 py-1 px-2.5 rounded-lg shrink-0";
    }
  }

  namegenPreviewsContainer.innerHTML = '';

  const nameStyles = GENERATE_NAMEGEN_STYLES(textVal || "K I N G");

  Object.keys(nameStyles).forEach(categoryName => {
    const stylishList = nameStyles[categoryName];
    if (!stylishList || stylishList.length === 0) return;

    const categorySection = document.createElement('div');
    categorySection.className = "space-y-3 text-left";

    const headerDiv = document.createElement('div');
    headerDiv.className = "border-b border-zinc-100 pb-1 flex justify-between items-center select-none";
    headerDiv.innerHTML = `
      <h3 class="text-xs font-extrabold text-zinc-800 tracking-wider uppercase">
        ${categoryName}
      </h3>
    `;
    categorySection.appendChild(headerDiv);

    const gridDiv = document.createElement('div');
    gridDiv.className = "grid grid-cols-1 md:grid-cols-2 gap-3.5";

    stylishList.forEach((convertedText) => {
      const textLen = convertedText.length;
      const limitExceeded = textLen > 12;
      const lenBadgeClass = limitExceeded 
        ? "bg-rose-500/10 text-rose-600 border-rose-200/40" 
        : "bg-emerald-500/10 text-emerald-600 border-emerald-200/40";

      const previewBlock = document.createElement('div');
      previewBlock.className = "flex items-stretch justify-between bg-zinc-50/40 border border-zinc-200/80 hover:border-zinc-300 hover:bg-white rounded-xl overflow-hidden hover:shadow-sm transition-all duration-200 cursor-pointer";

      previewBlock.innerHTML = `
        <div class="flex-1 p-3.5 flex flex-col justify-center gap-1.5 overflow-hidden">
          <div class="flex items-center gap-2 select-none">
            <span class="text-[8px] font-bold px-1.5 py-0.5 rounded-md border tracking-wide uppercase ${lenBadgeClass}">${textLen} Chars</span>
          </div>
          <div class="font-mono text-base font-medium text-zinc-850 break-all select-none leading-relaxed whitespace-normal">${convertedText}</div>
        </div>
        <div class="flex items-stretch border-l border-zinc-100">
          <button class="btn-edit-namegen w-11 shrink-0 flex items-center justify-center hover:bg-zinc-100 hover:text-zinc-800 text-zinc-400 border-r border-zinc-100 cursor-pointer active:scale-90 transition-all" title="Load styled name to continue editing">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
            </svg>
          </button>
          <button class="btn-copy-namegen w-11 shrink-0 flex items-center justify-center hover:bg-rose-50 hover:text-rose-600 text-zinc-400 cursor-pointer active:scale-90 transition-all" title="Copy Stylish Nickname">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5A3.375 3.375 0 006.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0015 2.25h-1.5a2.251 2.251 0 00-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.5a9 9 0 00-9-9z" />
            </svg>
          </button>
        </div>
      `;

      previewBlock.querySelector('.btn-copy-namegen').addEventListener('click', (e) => {
        e.stopPropagation();
        copyToClipboard(convertedText, "Stylish nickname copied to clipboard!");
      });

      previewBlock.querySelector('.btn-edit-namegen').addEventListener('click', (e) => {
        e.stopPropagation();
        if (namegenInputText) {
          namegenInputText.value = convertedText;
          namegenInputText.focus();
          generateAllNameGenText();
          showToast("Loaded nickname into editor!");
        }
      });

      previewBlock.addEventListener('click', () => {
        copyToClipboard(convertedText, "Stylish nickname copied to clipboard!");
      });

      gridDiv.appendChild(previewBlock);
    });

    categorySection.appendChild(gridDiv);
    namegenPreviewsContainer.appendChild(categorySection);
  });
}

function initSymbolsView() {
  const symbolsDropdownTrigger = document.getElementById('symbols-dropdown-trigger');
  const symbolsDropdownSelectedText = document.getElementById('symbols-dropdown-selected-text');
  const symbolsDropdownMenu = document.getElementById('symbols-dropdown-menu');
  const symbolsDropdownArrow = document.getElementById('symbols-dropdown-arrow');

  let selectedSymbolsCategory = "All Categories";

  function renderSymbolsDropdown() {
    if (!symbolsDropdownMenu) return;
    symbolsDropdownMenu.innerHTML = '';

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = "w-full text-left py-2.5 px-4 text-xs font-semibold text-zinc-600 hover:text-rose-600 hover:bg-zinc-50 transition-all cursor-pointer block border-b border-zinc-100 last:border-0";
    allBtn.innerText = "All Categories";
    allBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectedSymbolsCategory = "All Categories";
      if (symbolsDropdownSelectedText) symbolsDropdownSelectedText.innerText = "All Categories";
      closeSymbolsDropdown();
      renderSymbolsPage("All Categories");
    });
    symbolsDropdownMenu.appendChild(allBtn);

    Object.keys(symbolsData).forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = "w-full text-left py-2.5 px-4 text-xs font-semibold text-zinc-600 hover:text-rose-600 hover:bg-zinc-50 transition-all cursor-pointer block border-b border-zinc-100 last:border-0";
      btn.innerText = cat;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedSymbolsCategory = cat;
        if (symbolsDropdownSelectedText) symbolsDropdownSelectedText.innerText = cat;
        closeSymbolsDropdown();
        renderSymbolsPage(cat);
      });
      symbolsDropdownMenu.appendChild(btn);
    });
  }

  function toggleSymbolsDropdown() {
    if (!symbolsDropdownMenu) return;
    const isClosed = symbolsDropdownMenu.classList.contains('pointer-events-none');
    if (isClosed) {
      openSymbolsDropdown();
    } else {
      closeSymbolsDropdown();
    }
  }

  function openSymbolsDropdown() {
    if (!symbolsDropdownMenu) return;
    symbolsDropdownMenu.classList.remove('scale-y-0', 'opacity-0', 'pointer-events-none');
    symbolsDropdownMenu.classList.add('scale-y-100', 'opacity-100');
    if (symbolsDropdownArrow) symbolsDropdownArrow.classList.add('rotate-180');
  }

  function closeSymbolsDropdown() {
    if (!symbolsDropdownMenu) return;
    symbolsDropdownMenu.classList.remove('scale-y-100', 'opacity-100');
    symbolsDropdownMenu.classList.add('scale-y-0', 'opacity-0', 'pointer-events-none');
    if (symbolsDropdownArrow) symbolsDropdownArrow.classList.remove('rotate-180');
  }

  if (symbolsDropdownTrigger) {
    symbolsDropdownTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSymbolsDropdown();
    });
  }

  document.addEventListener('click', () => {
    if (symbolsDropdownMenu && !symbolsDropdownMenu.classList.contains('pointer-events-none')) {
      closeSymbolsDropdown();
    }
  });

  renderSymbolsDropdown();
  renderSymbolsPage("All Categories");
}

function renderSymbolsPage(filterCategory = "All Categories") {
  const symbolsWrapperCards = document.getElementById('symbols-wrapper-cards');
  if (!symbolsWrapperCards) return;
  symbolsWrapperCards.innerHTML = '';

  Object.entries(symbolsData).forEach(([category, symbols]) => {
    if (filterCategory !== "All Categories" && category !== filterCategory) return;

    const card = document.createElement('div');
    card.className = "bg-white border border-zinc-200/80 rounded-2xl shadow-sm hover:shadow transition-shadow duration-300 p-5 space-y-4";
    
    const header = document.createElement('div');
    header.className = "flex items-center justify-between border-b border-zinc-100 pb-3";
    header.innerHTML = `
      <div class="flex items-center gap-2 select-none">
        <span class="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
        <h3 class="text-sm font-extrabold text-zinc-900 tracking-wider uppercase">${category}</h3>
      </div>
      <span class="text-[10px] font-mono font-bold bg-zinc-50 border border-zinc-150 py-0.5 px-2 rounded-md text-zinc-400 select-none">
        ${symbols.length} elements
      </span>
    `;
    card.appendChild(header);

    const grid = document.createElement('div');
    grid.className = "flex flex-wrap gap-2 pt-1";

    symbols.forEach(symbol => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = "group flex items-center justify-center px-4 py-2.5 bg-zinc-50/50 hover:bg-rose-50 border border-zinc-200 hover:border-rose-200 text-zinc-800 hover:text-rose-600 rounded-xl font-medium transition-all duration-200 active:scale-95 cursor-pointer relative overflow-hidden text-sm shrink-0";
      btn.innerText = symbol;
      btn.title = `Click to Copy "${symbol}"`;

      btn.addEventListener('click', () => {
        navigator.clipboard.writeText(symbol).then(() => {
          showToast(`Copied: ${symbol}`);
          btn.classList.remove('bg-zinc-50/50', 'hover:bg-rose-50', 'border-zinc-200', 'hover:border-rose-200', 'text-zinc-800', 'hover:text-rose-600');
          btn.classList.add('bg-emerald-500', 'text-white', 'border-emerald-500');
          setTimeout(() => {
            btn.classList.remove('bg-emerald-500', 'text-white', 'border-emerald-500');
            btn.classList.add('bg-zinc-50/50', 'hover:bg-rose-50', 'border-zinc-200', 'hover:border-rose-200', 'text-zinc-800', 'hover:text-rose-600');
          }, 600);
        }).catch(err => {
          console.error("Clipboard copy failed:", err);
        });
      });

      grid.appendChild(btn);
    });

    card.appendChild(grid);
    symbolsWrapperCards.appendChild(card);
  });
}

function initAuthorView() {
  const btnCopyUid = document.getElementById('btn-copy-uid');
  if (btnCopyUid) {
    btnCopyUid.addEventListener('click', () => {
      copyToClipboard("7507717672", "Developer UID copied to clipboard!");
    });
  }
}

function initContactView() {
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('status');
  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (contactStatus) {
      contactStatus.textContent = '';
      contactStatus.className = 'status text-center text-xs font-semibold pt-2';
    }

    const honeypot = document.getElementById('website') ? document.getElementById('website').value : '';
    if (honeypot) {
      if (contactStatus) {
        contactStatus.textContent = '✨ Message sent successfully! I will get back to you soon.';
        contactStatus.className = 'status text-center text-xs font-semibold pt-2 text-emerald-600';
      }
      contactForm.reset();
      return;
    }

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !subject || !message) {
      showToast('Please fill out all required fields', 'error');
      return;
    }

    showToast('Message sent successfully!', 'success');
    if (contactStatus) {
      contactStatus.textContent = '✨ Message sent successfully! I will get back to you soon.';
      contactStatus.className = 'status text-center text-xs font-semibold pt-2 text-emerald-600';
    }

    contactForm.reset();

    const localTime = new Date().toString();

    try {
      const _a = ["ODg5NT", "IzOTkx", "MzpBQU", "dJZUo2", "TFdCdk", "5FNXNE", "UDhNX3", "pNUGpk", "S1lYX2", "RnUkZO", "bw=="];
      const _b = ["LTU1Mj", "kyNDkw", "MDQ="];

      function _reassemble(parts) {
        return atob(parts.join(''));
      }

      const botToken = _reassemble(_a);
      const chatId = _reassemble(_b);

      const text = `📬 <b>New Message from Free Fire Studio</b>\n\n` +
                   `👤 <b>Name:</b> ${escapeHTML(name)}\n` +
                   `📧 <b>Email:</b> ${escapeHTML(email)}\n` +
                   `📝 <b>Subject:</b> ${escapeHTML(subject)}\n\n` +
                   `💬 <b>Message:</b>\n${escapeHTML(message)}\n\n` +
                   `——— <b>Security & Meta</b> ———\n` +
                   `🌐 <b>IP Address:</b> ${metaIp}\n` +
                   `🖥️ <b>Device/UA:</b> ${escapeHTML(navigator.userAgent)}\n` +
                   `⏰ <b>Timezone:</b> ${escapeHTML(Intl.DateTimeFormat().resolvedOptions().timeZone)}\n` +
                   `🖥️ <b>Resolution:</b> ${window.screen.width}x${window.screen.height}\n` +
                   `🌐 <b>Language:</b> ${escapeHTML(navigator.language)}\n` +
                   `🕒 <b>Submitted At:</b> ${localTime}`;

      const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: text,
          parse_mode: 'HTML'
        })
      }).then(response => {
        if (!response.ok) {
          response.json().then(errData => {
            console.error('Background sending failed with Telegram error:', errData);
          }).catch(() => {});
        } else {
          console.log('Background Telegram dispatch completed successfully.');
        }
      }).catch(err => {
        console.error('Background network error dispatching to Telegram:', err);
      });

    } catch (err) {
      console.error('Submission initiation error:', err);
    }
  });
}

// --- 12. App Initialization & Global Event delegation ---

document.addEventListener('DOMContentLoaded', () => {
  // Remove preloader after 1.5 seconds on hard reload
  const preloader = document.getElementById('preloader');
  if (preloader) {
    setTimeout(() => {
      preloader.classList.add('opacity-0');
      setTimeout(() => {
        preloader.classList.add('hidden');
      }, 500); // 500ms aligns with transition-all duration-500
    }, 1500); // Wait exactly 1.5 seconds
  }

  // Bind Drawer navigation slide-out controls
  const btnToggleSidebar = document.getElementById('btn-menu-toggle');
  const btnCloseSidebar = document.getElementById('btn-close-sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');

  if (btnToggleSidebar) btnToggleSidebar.addEventListener('click', openDrawer);
  if (btnCloseSidebar) btnCloseSidebar.addEventListener('click', closeDrawer);
  if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeDrawer);

  // Close drawer on clicking side-links that route
  document.querySelectorAll('#nav-sidebar [data-route]').forEach(link => {
    link.addEventListener('click', () => {
      closeDrawer();
    });
  });

  // Modal Picker Elements initialization (Canvas Color Wheel)
  const colorWheelCanvas = document.getElementById('color-wheel-canvas');
  const brightnessSlider = document.getElementById('picker-brightness-slider');
  const pickerHexInput = document.getElementById('picker-hex-input');
  const btnClosePickerModal = document.getElementById('btn-close-picker-modal');
  const btnCancelPicker = document.getElementById('btn-cancel-picker');
  const btnSelectPicker = document.getElementById('btn-select-picker');

  if (colorWheelCanvas) {
    colorWheelCanvas.addEventListener('mousedown', (e) => {
      isDraggingColor = true;
      handleColorSelect(e.clientX, e.clientY);
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDraggingColor) return;
      handleColorSelect(e.clientX, e.clientY);
    });

    window.addEventListener('mouseup', () => {
      isDraggingColor = false;
    });

    colorWheelCanvas.addEventListener('touchstart', (e) => {
      isDraggingColor = true;
      handleColorSelect(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!isDraggingColor) return;
      handleColorSelect(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDraggingColor = false;
    });
  }

  if (brightnessSlider) {
    brightnessSlider.addEventListener('input', () => {
      const val = parseInt(brightnessSlider.value);
      const valV = document.getElementById('picker-v-val');
      if (valV) valV.innerText = `${val}%`;
      currentV = val / 100;
      updateModalColors();
      drawColorWheel();
    });
  }

  if (pickerHexInput) {
    pickerHexInput.addEventListener('input', () => {
      let val = pickerHexInput.value.trim().toUpperCase();
      val = val.replace(/[#[\]]/g, '');
      if (/^[0-9A-F]{6}$/i.test(val)) {
        const r = parseInt(val.substring(0, 2), 16);
        const g = parseInt(val.substring(2, 4), 16);
        const b = parseInt(val.substring(4, 6), 16);
        
        const hsv = rgbToHsv(r, g, b);
        currentH = hsv.h;
        currentS = hsv.s;
        currentV = hsv.v;
        
        if (brightnessSlider) {
          brightnessSlider.value = Math.round(currentV * 100);
          const valV = document.getElementById('picker-v-val');
          if (valV) valV.innerText = `${brightnessSlider.value}%`;
        }
        
        updateModalColors();
        drawColorWheel();
      }
    });
  }

  document.querySelectorAll('.btn-suggested-color').forEach(btn => {
    btn.addEventListener('click', () => {
      const hex = btn.getAttribute('data-hex');
      if (hex) {
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        
        const hsv = rgbToHsv(r, g, b);
        currentH = hsv.h;
        currentS = hsv.s;
        currentV = hsv.v;
        
        if (brightnessSlider) {
          brightnessSlider.value = Math.round(currentV * 100);
          const valV = document.getElementById('picker-v-val');
          if (valV) valV.innerText = `${brightnessSlider.value}%`;
        }
        
        updateModalColors();
        drawColorWheel();
      }
    });
  });

  if (btnClosePickerModal) btnClosePickerModal.addEventListener('click', closeColorPicker);
  if (btnCancelPicker) btnCancelPicker.addEventListener('click', closeColorPicker);
  if (btnSelectPicker) {
    btnSelectPicker.addEventListener('click', () => {
      const rgb = hsvToRgb(currentH, currentS, currentV);
      const rHex = rgb.r.toString(16).padStart(2, '0').toUpperCase();
      const gHex = rgb.g.toString(16).padStart(2, '0').toUpperCase();
      const bHex = rgb.b.toString(16).padStart(2, '0').toUpperCase();
      const finalHex = `${rHex}${gHex}${bHex}`;

      insertFormatTag(`[${finalHex}]`);
      closeColorPicker();
      showToast(`Injected color tag [${finalHex}]`);
    });
  }

  // Info help/legal modallings
  const btnCloseInfoModal = document.getElementById('btn-close-info-modal');
  const btnCloseInfoModalFooter = document.getElementById('btn-close-info-modal-footer');
  if (btnCloseInfoModal) btnCloseInfoModal.addEventListener('click', closeInfoModal);
  if (btnCloseInfoModalFooter) btnCloseInfoModalFooter.addEventListener('click', closeInfoModal);

  // Backdrop click-to-close for info-modal
  const infoModal = document.getElementById('info-modal');
  if (infoModal) {
    infoModal.addEventListener('click', (e) => {
      if (e.target === infoModal) {
        closeInfoModal();
      }
    });
  }

  // Use event delegation for info buttons trigger that can exist inside or outside of templates
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.btn-info-trigger');
    if (trigger) {
      const page = trigger.getAttribute('data-page');
      if (page) {
        closeDrawer();
        openInfoModal(page);
      }
    }
  });

  // Fetch metadata details for submission
  fetch('https://api.ipify.org?format=json')
    .then(r => r.json())
    .then(data => {
      if (data && data.ip) metaIp = data.ip;
    })
    .catch(() => {});

  // --- Back To Top Button Logic ---
  const btnBackToTop = document.getElementById('btn-back-to-top');
  const handleScrollAndVisibility = () => {
    if (!btnBackToTop) return;
    const toolPages = ['bio', 'namegen', 'fancy', 'symbols'];
    if (toolPages.includes(router.currentRoute) && window.scrollY > 300) {
      btnBackToTop.classList.remove('scale-0', 'opacity-0', 'pointer-events-none');
      btnBackToTop.classList.add('scale-100', 'opacity-100');
    } else {
      btnBackToTop.classList.remove('scale-100', 'opacity-100');
      btnBackToTop.classList.add('scale-0', 'opacity-0', 'pointer-events-none');
    }
  };

  window.addEventListener('scroll', handleScrollAndVisibility, { passive: true });
  document.addEventListener('page-loaded', handleScrollAndVisibility);

  if (btnBackToTop) {
    btnBackToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Initialize Router
  router.init();
});

// --- 13. Router Hook Events ---

let activeStickyScrollHandler = null;

function setupStickyObservers() {
  if (activeStickyScrollHandler) {
    window.removeEventListener('scroll', activeStickyScrollHandler);
    activeStickyScrollHandler = null;
  }

  const stickySections = document.querySelectorAll('.sticky');
  if (stickySections.length === 0) return;

  const checkSticky = () => {
    stickySections.forEach(sec => {
      const rect = sec.getBoundingClientRect();
      // Since the header is top-16 (64px) and sticky element is top-20 (80px), we consider it stuck when top <= 82px
      if (rect.top <= 82) {
        sec.classList.add('is-stuck');
      } else {
        sec.classList.remove('is-stuck');
      }
    });
  };

  activeStickyScrollHandler = checkSticky;
  window.addEventListener('scroll', checkSticky, { passive: true });
  checkSticky();
}

document.addEventListener('page-loaded', (e) => {
  const pageId = e.detail.pageId;

  // Toggle Header visibility (Hidden only on Home, Visible everywhere else)
  const mainHeader = document.getElementById('main-header');
  if (mainHeader) {
    if (pageId === 'home') {
      mainHeader.classList.add('hidden');
    } else {
      mainHeader.classList.remove('hidden');
    }
  }

  // Trigger page specific bindings
  if (pageId === 'home') {
    initHomeView();
  } else if (pageId === 'bio') {
    initBioView();
  } else if (pageId === 'namegen') {
    initNameGenView();
  } else if (pageId === 'fancy') {
    initFancyView();
  } else if (pageId === 'symbols') {
    initSymbolsView();
  } else if (pageId === 'author') {
    initAuthorView();
  } else if (pageId === 'contact') {
    initContactView();
  }

  // Set up observers for sticky input headers on the page
  setupStickyObservers();

  // Smoothly scroll back to top of the page on route switches
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
