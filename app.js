const SEED_ITEMS = [
  { id: "i1", title: "Kinto Travel Tumbler", description: "A double-walled tumbler designed to keep drinks at the right temperature while you're on the move.", domain: "kinto-usa.com", url: "https://kinto-usa.com/collections/tumblers", collection: "everyday", status: "saved", favorite: true, note: "ชอบทรงเรียบ ๆ พกไปทำงานได้ทุกวัน", date: 6 },
  { id: "i2", title: "The Row — Everyday Bag", description: "Quietly considered carryalls, made to move through the everyday.", domain: "therow.com", url: "https://www.therow.com/collections/bags", collection: "space", status: "saved", favorite: false, note: "", date: 5 },
  { id: "i3", title: "HAY Colour Crate", description: "A stackable storage crate that brings a little order to a room.", domain: "hay.com", url: "https://hay.com/en-us", collection: "space", status: "got", favorite: false, note: "", date: 4 },
  { id: "i4", title: "Aesop Resurrection Rinse-Free Hand Mist", description: "A refreshing, waterless hand cleanser for the bag you take everywhere.", domain: "aesop.com", url: "https://www.aesop.com/", collection: "everyday", status: "saved", favorite: false, note: "ลองกลิ่นที่ร้านก่อนตัดสินใจ", date: 3 },
  { id: "i5", title: "Onitsuka Tiger Mexico 66", description: "A slim classic with a low profile and a familiar, easy shape.", domain: "onitsukatiger.com", url: "https://www.onitsukatiger.com/", collection: "littlejoys", status: "got", favorite: true, note: "", date: 2 },
  { id: "i6", title: "Muuto Restore Basket", description: "Soft recycled-fibre storage for the small things that need a home.", domain: "muuto.com", url: "https://www.muuto.com/", collection: "space", status: "saved", favorite: false, note: "", date: 1 }
];
const DEFAULT_COLLECTIONS = [
  { id: "space", name: "พื้นที่ของเรา", color: "clay" },
  { id: "everyday", name: "ของใช้ทุกวัน", color: "olive" },
  { id: "littlejoys", name: "little joys", color: "blue" }
];
const STORAGE_KEY = "almost-wantlist-v1";
const COLLECTION_STORAGE_KEY = "almost-collections-v1";
const COLOR_NAMES = ["clay", "olive", "blue", "plum"];
const IMAGE_BUDGET_KEY = "almost-metadata-budget-v1";
const DAILY_METADATA_LIMIT = 20;
const PRODUCT_IMAGES = {
  apparel: ["https://images.unsplash.com/photo-1742911072884-3cbf51117247?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1786280870376-888fa1b03bba?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1766079234360-cb31e05da1c5?auto=format&fit=crop&w=1000&q=85"],
  footwear: ["https://images.unsplash.com/photo-1778521157912-620fd0d3c6e1?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1522897355400-c4fdec73d979?auto=format&fit=crop&w=1000&q=85"],
  bags: ["https://images.unsplash.com/photo-1759717760080-6659d0b34e27?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1766079234360-cb31e05da1c5?auto=format&fit=crop&w=1000&q=85"],
  accessories: ["https://images.unsplash.com/photo-1783069628211-aa0e3dc9afe8?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1741332966363-10975551d0f9?auto=format&fit=crop&w=1000&q=85"],
  other: []
};
const PRODUCT_CATEGORY_ICONS = {
  all: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg>',
  apparel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 4 4 2 4-2 5 3-2.5 4-2.5-1.5V21H8V9.5L5.5 11 3 7l5-3Z" /></svg>',
  footwear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 14c3.5 0 5.6-2 7-6l3 1 2 4 5 2c1 .4 1.5 1.2 1.5 2.2V20H3v-6Z"/><path d="M7 16h4m2-1h2"/></svg>',
  bags: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>',
  accessories: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 14c1.6-5 5-8 9-8s7.4 3 9 8H3Z"/><path d="M3 14c4 0 6 2 9 2s5-2 9-2"/></svg>',
  other: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>'
};
let sharedPayload = readSharedPayload();
let readOnly = Boolean(sharedPayload);
let items = sharedPayload?.items || loadItems();
let collections = sharedPayload?.collections || loadCollections();
let currentFilter = "all";
let currentCategoryFilter = "all";
let pendingMetadata = null;
let editingItemId = null;
let editingCollectionId = null;
let contextCollectionId = null;
let toastTimer;

const grid = document.querySelector("#item-grid");
const dialog = document.querySelector("#add-dialog");
const collectionDialog = document.querySelector("#collection-dialog");
const urlInput = document.querySelector("#url-input");
const fetchButton = document.querySelector("#fetch-link");
const saveButton = document.querySelector("#save-link");
const preview = document.querySelector("#metadata-preview");
const galleryLightbox = document.querySelector("#gallery-lightbox");
let galleryItems = [];
let galleryIndex = 0;
let galleryReturnFocus = null;
let galleryTouchStart = null;

function normalizeCollection(collection, index) {
  if (!collection || typeof collection !== "object") return null;
  const name = String(collection.name || "").trim().slice(0, 32);
  if (!name) return null;
  let id = String(collection.id || `collection-${index}`).slice(0, 60);
  if (["all", "saved", "got", "favorites"].includes(id)) id = `collection-${id}-${index}`;
  return {
    id,
    name,
    color: COLOR_NAMES.includes(collection.color) ? collection.color : "olive"
  };
}
function normalizeItem(item, index) {
  if (!item || typeof item !== "object") return null;
  let parsedUrl;
  try { parsedUrl = new URL(item.url); } catch { return null; }
  if (!/^https?:$/.test(parsedUrl.protocol)) return null;
  const domain = parsedUrl.hostname.replace(/^www\./, "");
  return {
    id: String(item.id || `item-${Date.now()}-${index}`).slice(0, 80),
    title: String(item.title || domain).trim().slice(0, 180),
    description: String(item.description || "").trim().slice(0, 500),
    domain,
    url: parsedUrl.href,
    imageUrl: safeImageUrl(item.imageUrl),
    imageCheckedAt: Number(item.imageCheckedAt) || 0,
    category: classifyProductCategory(item.category, item.title, item.description, parsedUrl.href),
    collection: String(item.collection || ""),
    status: item.status === "got" ? "got" : "saved",
    favorite: Boolean(item.favorite),
    note: String(item.note || "").trim().slice(0, 180),
    date: Number(item.date) || Date.now() - index
  };
}
function classifyProductCategory(...values) {
  if (["apparel", "footwear", "bags", "accessories", "other"].includes(values[0])) return values[0];
  const text = values.join(" ").toLowerCase();
  if (/shoe|shoes|sneaker|trainer|boot|รองเท้า|onitsuka/.test(text)) return "footwear";
  if (/bag|backpack|tote|handbag|กระเป๋า|carryall/.test(text)) return "bags";
  if (/cap|hat|beanie|belt|sunglass|accessor|หมวก|แว่น|เข็มขัด/.test(text)) return "accessories";
  if (/hoodie|shirt|tee|t-shirt|jacket|coat|sweater|clothing|apparel|เสื้อ|ชุด|scuffers/.test(text)) return "apparel";
  return "other";
}
function prefersCategoryImage(item) {
  if (!item) return false;
  try {
    const path = new URL(item.url).pathname.toLowerCase();
    return path === "/" || /\/(collections?|categories|catalog|shop)(\/|$)/.test(path);
  } catch { return false; }
}
function safeImageUrl(value) {
  try {
    const url = new URL(String(value || ""));
    return /^https?:$/.test(url.protocol) ? url.href : "";
  } catch { return ""; }
}
function categoryImage(item) {
  const images = PRODUCT_IMAGES[item.category] || [];
  if (!images.length) return "";
  const hash = [...String(item.id || item.title)].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return images[hash % images.length];
}
function decodeBase64Url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}
function readSharedPayload() {
  const shareValue = new URLSearchParams(window.location.hash.slice(1)).get("share");
  if (!shareValue) return null;
  try {
    const parsed = decodeBase64Url(shareValue);
    if (!Array.isArray(parsed.items) || !Array.isArray(parsed.collections)) return null;
    const safeCollections = parsed.collections.map(normalizeCollection).filter(Boolean).slice(0, 40);
    const safeItems = parsed.items.map(normalizeItem).filter(Boolean).slice(0, 400);
    if (!safeCollections.length) safeCollections.push(...DEFAULT_COLLECTIONS);
    safeItems.forEach((item) => {
      if (!safeCollections.some((collection) => collection.id === item.collection)) item.collection = safeCollections[0].id;
    });
    return { title: String(parsed.title || "ลิสต์ที่แชร์มา").slice(0, 80), items: safeItems, collections: safeCollections };
  } catch { return null; }
}
function loadItems() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(stored)) return SEED_ITEMS.map(normalizeItem).filter(Boolean);
    return stored.map(normalizeItem).filter(Boolean);
  } catch { return SEED_ITEMS.map(normalizeItem).filter(Boolean); }
}
function loadCollections() {
  try {
    const stored = JSON.parse(localStorage.getItem(COLLECTION_STORAGE_KEY));
    if (Array.isArray(stored) && stored.length) {
      const normalized = stored.map(normalizeCollection).filter(Boolean);
      if (normalized.length) return normalized;
    }
  } catch { /* Start with the default collections. */ }
  return DEFAULT_COLLECTIONS.map((collection) => ({ ...collection }));
}
function persist() {
  if (readOnly) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(collections));
  } catch {
    showToast("บันทึกไม่สำเร็จ พื้นที่จัดเก็บของเบราว์เซอร์อาจเต็ม");
  }
}
function collectionName(id) { return collections.find((collection) => collection.id === id)?.name || "ไม่มีคอลเลกชัน"; }
function collectionColor(id) { return collections.find((collection) => collection.id === id)?.color || "olive"; }
function hostFromUrl(value) { try { return new URL(value).hostname.replace(/^www\./, ""); } catch { return "website"; } }
function isPublicWebUrl(url) {
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".test")) return false;
  if (host.includes(":")) return false;
  const octets = host.split(".").map(Number);
  if (!host.includes(".") || host.startsWith(".")) return false;
  if (octets.length === 4 && octets.every((part) => Number.isInteger(part) && part >= 0 && part <= 255)) {
    const [first, second] = octets;
    if (first === 0 || first === 10 || first === 127 || first >= 224) return false;
    if (first === 169 && second === 254) return false;
    if (first === 172 && second >= 16 && second <= 31) return false;
    if (first === 192 && second === 168) return false;
    if (first === 100 && second >= 64 && second <= 127) return false;
  }
  return true;
}
function monogramFor(domain) { return domain.replace(/^www\./, "").split(".")[0].slice(0, 2).toUpperCase(); }
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
}
function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}
async function copyText(value) {
  try {
    if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch { copied = false; }
    field.remove();
    return copied;
  }
}
function renderCollectionControls() {
  const links = document.querySelector("#collection-links");
  if (links) {
    links.innerHTML = collections.map((collection) => {
      const count = items.filter((item) => item.collection === collection.id).length;
      return `<div class="collection-row"><button class="nav-link collection-link ${currentFilter === collection.id ? "active" : ""}" data-filter="${escapeHtml(collection.id)}" type="button"><span class="collection-dot dot-${escapeHtml(collection.color)}"></span><span class="collection-name">${escapeHtml(collection.name)}</span><span class="nav-count">${String(count).padStart(2, "0")}</span></button>${readOnly ? "" : `<button class="collection-row-menu" data-collection-menu="${escapeHtml(collection.id)}" type="button" aria-label="จัดการ ${escapeHtml(collection.name)}" title="จัดการคอลเลกชัน">···</button>`}</div>`;
    }).join("");
  }
  const select = document.querySelector("#collection-select");
  if (select) {
    const previous = select.value;
    select.innerHTML = collections.map((collection) => `<option value="${escapeHtml(collection.id)}">${escapeHtml(collection.name)}</option>`).join("");
    if (collections.some((collection) => collection.id === previous)) select.value = previous;
    syncCollectionPicker();
    document.querySelectorAll("#collection-options [role=option]").forEach((option) => option.remove());
    const options = document.querySelector("#collection-options");
    if (options) options.innerHTML = collections.map((collection) => `<button type="button" class="custom-select-option" role="option" data-option="${escapeHtml(collection.id)}" aria-selected="${collection.id === select.value}"><span class="collection-dot dot-${escapeHtml(collection.color)}"></span>${escapeHtml(collection.name)}</button>`).join("");
  }
}
function syncCollectionPicker() {
  const select = document.querySelector("#collection-select");
  if (!select) return;
  const collection = collections.find((entry) => entry.id === select.value) || collections[0];
  if (!collection) return;
  select.value = collection.id;
  const label = document.querySelector("#collection-select-value");
  const dot = document.querySelector("#collection-select-dot");
  if (label) label.textContent = collection.name;
  if (dot) { dot.className = `collection-dot dot-${collection.color}`; }
}
function syncColorPicker() {
  const value = document.querySelector("#collection-color")?.value;
  document.querySelectorAll("#collection-color-picker [data-color]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.color === value)));
}
function filterMatches(item, filter) {
  if (filter === "all") return true;
  if (filter === "saved" || filter === "got") return item.status === filter;
  if (filter === "favorites") return item.favorite;
  return item.collection === filter;
}
function filterTitle(filter) {
  if (filter === "all") return "ทั้งหมด";
  if (filter === "saved") return "เก็บไว้ก่อน";
  if (filter === "got") return "ได้มาแล้ว";
  if (filter === "favorites") return "รายการโปรด";
  return collectionName(filter);
}
function getVisibleItems() {
  const query = document.querySelector("#search").value.trim().toLowerCase();
  const sort = document.querySelector("#sort").value;
  const visible = items.filter((item) => filterMatches(item, currentFilter) && (currentCategoryFilter === "all" || item.category === currentCategoryFilter) && `${item.title} ${item.description} ${item.domain} ${item.note} ${collectionName(item.collection)}`.toLowerCase().includes(query));
  if (sort === "az") visible.sort((a, b) => a.title.localeCompare(b.title, "th"));
  else if (sort === "favorite") visible.sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.date - a.date);
  else visible.sort((a, b) => b.date - a.date);
  return visible;
}
function cardMarkup(item) {
  const color = collectionColor(item.collection);
  const menu = readOnly ? "" : `<div class="card-menu-wrap"><button class="card-menu" type="button" aria-label="ตัวเลือกเพิ่มเติม" data-menu="${escapeHtml(item.id)}">···</button></div>`;
  const menuPanel = readOnly ? "" : `<div class="card-menu-panel" data-panel="${escapeHtml(item.id)}" hidden><button data-action="edit" data-id="${escapeHtml(item.id)}" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" /></svg><span>แก้ไขรายละเอียด</span></button>${item.imageUrl ? "" : `<button data-action="retry-image" data-id="${escapeHtml(item.id)}" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg><span>ดึงรูปสินค้าอีกครั้ง</span></button>`}<button data-action="toggle" data-id="${escapeHtml(item.id)}" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7" /></svg><span>${item.status === "got" ? "ย้ายไปเก็บไว้ก่อน" : "ทำเครื่องหมายว่าได้แล้ว"}</span></button><button class="menu-delete" data-action="delete" data-id="${escapeHtml(item.id)}" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg><span>ลบออกจากลิสต์</span></button></div>`;
  const favorite = readOnly ? "" : `<button class="favorite-toggle ${item.favorite ? "is-favorite" : ""}" type="button" aria-label="${item.favorite ? "นำออกจากรายการโปรด" : "เพิ่มในรายการโปรด"}" aria-pressed="${item.favorite}" data-favorite="${escapeHtml(item.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.8 2.5 5.1 5.6.8-4.1 4 1 5.7-5-2.7-5 2.7 1-5.7-4.1-4 5.6-.8 2.5-5.1Z" /></svg></button>`;
  const actions = readOnly ? "" : `<div class="card-actions">${favorite}${menu}</div>`;
  const note = item.note ? `<p class="card-note"><span>โน้ตของฉัน</span>${escapeHtml(item.note)}</p>` : "";
  const status = item.status === "got" ? "ได้มาแล้ว" : "เก็บไว้ก่อน";
  const categoryFallback = categoryImage(item);
  const primaryImage = item.imageUrl && !prefersCategoryImage(item) ? item.imageUrl : categoryFallback;
  const mainImage = primaryImage ? `<img class="product-image" data-product-image src="${escapeHtml(primaryImage)}" alt="${escapeHtml(item.title)}" loading="lazy" referrerpolicy="no-referrer">` : "";
  const placeholder = `<span class="image-placeholder" ${primaryImage ? "hidden" : "data-image-placeholder"}>${escapeHtml(monogramFor(item.domain))}</span>`;
  const fallbackAttribute = categoryFallback ? `data-fallback-image="${escapeHtml(categoryFallback)}"` : "";
  const categoryLabel = ({ apparel: "เสื้อผ้า", footwear: "รองเท้า", bags: "กระเป๋า", accessories: "หมวกและของแต่ง", other: "อื่น ๆ" })[item.category];
  const categoryIcon = PRODUCT_CATEGORY_ICONS[item.category] || PRODUCT_CATEGORY_ICONS.other;
  const media = `<div class="product-image-stack" data-category="${escapeHtml(item.category)}">${mainImage.replace("data-product-image", `data-product-image ${fallbackAttribute}`)}${placeholder}<span class="product-category-label">${categoryIcon}<span>${categoryLabel}</span></span></div>`;
  return `<article class="item-card" data-id="${escapeHtml(item.id)}"><a class="open-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="เปิด ${escapeHtml(item.title)}"></a><div class="card-top"><div class="site-lockup"><span class="site-monogram monogram-${escapeHtml(color)}">${escapeHtml(monogramFor(item.domain))}</span><span class="site-domain">${escapeHtml(item.domain)}</span></div>${actions}</div>${menuPanel}<button class="product-media gallery-open" data-category="${escapeHtml(item.category)}" data-media-for="${escapeHtml(item.id)}" data-gallery-open="${escapeHtml(item.id)}" type="button" aria-label="ดูรูป ${escapeHtml(item.title)}">${media}<span class="gallery-open-hint"><strong>${escapeHtml(item.title)}</strong><span>${categoryLabel} · ดูรูปเต็ม</span></span></button><h3 class="card-title">${escapeHtml(item.title)}</h3><p class="card-description">${escapeHtml(item.description || "เปิดเว็บไซต์ต้นทางเพื่อดูรายละเอียดเพิ่มเติม")}</p>${note}<div class="card-bottom"><span class="collection-pill pill-${escapeHtml(color)}"><span class="collection-dot dot-${escapeHtml(color)}"></span>${escapeHtml(collectionName(item.collection))}</span><span class="item-status ${item.status === "got" ? "is-got" : "is-saved"}"><span class="status-dot"></span>${status}</span></div></article>`;
}
function animateCards() {
  const cards = [...grid.querySelectorAll(".item-card")];
  if (!("IntersectionObserver" in window)) {
    cards.forEach((card) => card.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        activeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
  cards.forEach((card, index) => {
    card.style.setProperty("--card-order", Math.min(index, 6));
    observer.observe(card);
  });
  observeMissingImages(cards);
}
let imageObserver;
let activeImageRequests = 0;
const pendingImageItems = [];
function metadataBudget() {
  try {
    const stored = JSON.parse(localStorage.getItem(IMAGE_BUDGET_KEY) || "null");
    const day = new Date().toISOString().slice(0, 10);
    return stored?.day === day ? stored : { day, count: 0 };
  } catch { return { day: new Date().toISOString().slice(0, 10), count: 0 }; }
}
function canFetchMetadata() { return metadataBudget().count < DAILY_METADATA_LIMIT; }
function countMetadataRequest() {
  const budget = metadataBudget();
  budget.count += 1;
  try { localStorage.setItem(IMAGE_BUDGET_KEY, JSON.stringify(budget)); } catch { /* Best effort quota guard. */ }
}
function observeMissingImages(cards) {
  if (readOnly) return;
  if (!("IntersectionObserver" in window)) {
    cards.forEach((card) => { const item = items.find((candidate) => candidate.id === card.dataset.id); if (item && !item.imageUrl) queueImageFetch(item); });
    return;
  }
  if (!imageObserver) imageObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      imageObserver.unobserve(entry.target);
      const item = items.find((candidate) => candidate.id === entry.target.dataset.id);
      if (item && !item.imageUrl && (!item.imageCheckedAt || Date.now() - item.imageCheckedAt > 7 * 86400000)) queueImageFetch(item);
    });
  }, { rootMargin: "160px" });
  cards.forEach((card) => {
    const item = items.find((candidate) => candidate.id === card.dataset.id);
    if (item && !item.imageUrl && (!item.imageCheckedAt || Date.now() - item.imageCheckedAt > 7 * 86400000)) imageObserver.observe(card);
  });
}
function queueImageFetch(item) {
  if (pendingImageItems.some((entry) => entry.id === item.id)) return;
  pendingImageItems.push(item);
  processImageQueue();
}
function processImageQueue() {
  while (activeImageRequests < 2 && pendingImageItems.length) {
    const item = pendingImageItems.shift();
    if (!items.some((candidate) => candidate.id === item.id)) continue;
    if (!canFetchMetadata()) { showToast("โควตาดึงข้อมูลวันนี้ครบแล้ว"); continue; }
    activeImageRequests += 1;
    requestProductImage(item).finally(() => { activeImageRequests -= 1; processImageQueue(); });
  }
}
async function requestProductImage(item) {
  const url = new URL(item.url);
  if (!isPublicWebUrl(url)) return;
  const api = new URL("https://api.microlink.io/");
  api.searchParams.set("url", url.href);
  api.searchParams.set("meta.title", "false");
  api.searchParams.set("meta.description", "false");
  api.searchParams.set("meta.image", "true");
  api.searchParams.set("meta.logo", "false");
  api.searchParams.set("filter", "image.url");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 16000);
  countMetadataRequest();
  try {
    const response = await fetch(api, { signal: controller.signal });
    if (!response.ok) throw new Error("image request failed");
    const result = await response.json();
    const imageUrl = safeImageUrl(result.data?.image?.url);
    item.imageUrl = imageUrl;
    item.imageCheckedAt = Date.now();
    persist();
    if (prefersCategoryImage(item) && item.category === "other") return;
    const media = grid.querySelector(`[data-media-for="${CSS.escape(item.id)}"]`);
    if (media && imageUrl) {
      let image = media.querySelector("[data-product-image]");
      if (!image) {
        image = document.createElement("img");
        image.className = "product-image";
        image.dataset.productImage = "";
        image.alt = item.title;
        image.loading = "lazy";
        image.referrerPolicy = "no-referrer";
        media.prepend(image);
      }
      if (!prefersCategoryImage(item)) image.src = imageUrl;
      image.hidden = false;
      const placeholder = media.querySelector("[data-image-placeholder]");
      if (placeholder) placeholder.hidden = true;
      media.classList.remove("image-unavailable");
    }
    else if (media) media.classList.add("image-unavailable");
  } catch {
    item.imageCheckedAt = Date.now();
    persist();
  } finally { clearTimeout(timeout); }
}
function updateCounts(visible) {
  const savedCount = items.filter((item) => item.status === "saved").length;
  const gotCount = items.filter((item) => item.status === "got").length;
  const favoriteCount = items.filter((item) => item.favorite).length;
  document.querySelector("#all-count").textContent = String(items.length).padStart(2, "0");
  document.querySelector("#saved-count").textContent = String(savedCount).padStart(2, "0");
  document.querySelector("#got-count").textContent = String(gotCount).padStart(2, "0");
  document.querySelector("#favorite-count").textContent = String(favoriteCount).padStart(2, "0");
  document.querySelector("#total-number").textContent = String(items.length).padStart(2, "0");
  document.querySelector("#section-count").textContent = String(visible.length).padStart(2, "0");
  document.querySelectorAll(".filter-tab").forEach((button) => {
    button.classList.toggle("selected", button.dataset.filter === currentFilter);
    button.setAttribute("aria-selected", String(button.dataset.filter === currentFilter));
    const count = button.dataset.filter === "all" ? items.length : button.dataset.filter === "saved" ? savedCount : button.dataset.filter === "got" ? gotCount : favoriteCount;
    button.querySelector("span").textContent = String(count).padStart(2, "0");
  });
  document.querySelectorAll(".nav-link[data-filter]").forEach((button) => button.classList.toggle("active", button.dataset.filter === currentFilter));
  document.querySelectorAll(".product-filter").forEach((button) => {
    const selected = button.dataset.category === currentCategoryFilter;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
    const baseItems = items.filter((item) => filterMatches(item, currentFilter));
    const count = button.dataset.category === "all" ? baseItems.length : baseItems.filter((item) => item.category === button.dataset.category).length;
    button.querySelector("span").textContent = String(count).padStart(2, "0");
  });
}
function render() {
  renderCollectionControls();
  const visible = getVisibleItems();
  grid.innerHTML = visible.map(cardMarkup).join("");
  grid.hidden = visible.length === 0;
  document.querySelector("#empty-state").hidden = visible.length > 0;
  const query = document.querySelector("#search").value.trim();
  const categoryTitles = { apparel: "เสื้อผ้า", footwear: "รองเท้า", bags: "กระเป๋า", accessories: "หมวกและแอ็กเซสซอรี", other: "อื่น ๆ" };
  const title = currentCategoryFilter === "all" ? filterTitle(currentFilter) : categoryTitles[currentCategoryFilter];
  document.querySelector("#section-title").firstChild.textContent = `${title} `;
  document.querySelector("#breadcrumb-current").textContent = filterTitle(currentFilter);
  document.querySelector("#empty-state h3").textContent = query ? "ไม่เจอรายการที่ค้นหา" : "ยังไม่มีลิงก์ในลิสต์นี้";
  document.querySelector("#empty-state p").textContent = query ? "ลองค้นด้วยชื่อเว็บไซต์หรือคำอื่น" : "เจออะไรที่ชอบก็เก็บไว้ก่อน ค่อยตัดสินใจทีหลังได้";
  document.querySelector("#section-heading p").textContent = readOnly ? "รายการที่แชร์มา เปิดดูรายละเอียดได้ที่เว็บไซต์ต้นทาง" : currentCategoryFilter === "all" ? "ลิงก์จากเว็บที่คุณอยากกลับมาดูอีกครั้ง" : `รายการ${categoryTitles[currentCategoryFilter]}ที่เก็บไว้ในลิสต์ของคุณ`;
  updateCounts(visible);
  if (!readOnly) animateCards();
}
function resetDialog() {
  document.querySelector("#add-form").reset();
  pendingMetadata = null;
  editingItemId = null;
  preview.hidden = true;
  document.querySelector("#collection-options").hidden = true;
  document.querySelector("#collection-picker-trigger").setAttribute("aria-expanded", "false");
  saveButton.disabled = true;
  document.querySelector("#item-dialog-title").textContent = "เก็บสิ่งที่ชอบไว้";
  saveButton.innerHTML = "เพิ่มลงลิสต์ <span>↗</span>";
  document.querySelector("#fetch-help").textContent = "ส่งลิงก์ให้ Microlink อ่านชื่อ คำอธิบาย และรูปสินค้า ไม่ดึงราคา";
  document.querySelector("#preview-media").hidden = true;
  fetchButton.disabled = false;
  fetchButton.textContent = "ดึงข้อมูล";
}
function openAddDialog() {
  if (readOnly) return;
  resetDialog();
  dialog.showModal();
  setTimeout(() => urlInput.focus(), 50);
}
function openEditDialog(id) {
  const item = items.find((entry) => entry.id === id);
  if (!item || readOnly) return;
  resetDialog();
  editingItemId = id;
  pendingMetadata = { title: item.title, description: item.description, domain: item.domain, url: item.url, imageUrl: item.imageUrl || "" };
  document.querySelector("#item-dialog-title").textContent = "แก้ไขสิ่งที่บันทึกไว้";
  document.querySelector("#save-link").innerHTML = "บันทึกการเปลี่ยนแปลง <span>↗</span>";
  document.querySelector("#save-link").disabled = false;
  urlInput.value = item.url;
  document.querySelector("#note-input").value = item.note || "";
  document.querySelector("#collection-select").value = item.collection;
  syncCollectionPicker();
  showMetadata(pendingMetadata);
  dialog.showModal();
}
async function fetchMetadata() {
  let url;
  try { url = new URL(urlInput.value.trim()); } catch { showToast("ใส่ลิงก์เว็บไซต์ให้ถูกต้องก่อน"); urlInput.focus(); return; }
  if (!/^https?:$/.test(url.protocol)) { showToast("รองรับลิงก์ HTTP หรือ HTTPS เท่านั้น"); return; }
  if (!isPublicWebUrl(url)) { showToast("ใส่ลิงก์เว็บไซต์สาธารณะเท่านั้น"); return; }
  fetchButton.disabled = true;
  fetchButton.textContent = "กำลังอ่าน…";
  document.querySelector("#fetch-help").textContent = "กำลังอ่านข้อมูลจากหน้าเว็บ";
  if (!canFetchMetadata()) {
    pendingMetadata = { title: "", description: "", domain: hostFromUrl(url.href), url: url.href, imageUrl: "" };
    document.querySelector("#preview-title").textContent = "ถึงขีดจำกัดการดึงข้อมูลวันนี้แล้ว";
    document.querySelector("#preview-description").textContent = "ยังบันทึกลิงก์ไว้ได้ โดยใช้ชื่อเว็บไซต์แทนชื่อหน้าเว็บ";
    document.querySelector("#preview-domain").textContent = pendingMetadata.domain;
    preview.hidden = false;
    saveButton.disabled = false;
    fetchButton.disabled = false;
    fetchButton.textContent = "ดึงข้อมูล";
    return;
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);
  try {
    const api = new URL("https://api.microlink.io/");
    api.searchParams.set("url", url.href);
    api.searchParams.set("meta.title", "true");
    api.searchParams.set("meta.description", "true");
    api.searchParams.set("meta.publisher", "true");
    api.searchParams.set("meta.image", "true");
    api.searchParams.set("meta.logo", "false");
    api.searchParams.set("filter", "title,description,publisher,url,image.url");
    countMetadataRequest();
    const response = await fetch(api, { signal: controller.signal });
    if (response.status === 429) throw new Error("quota");
    if (!response.ok) throw new Error("metadata request failed");
    const result = await response.json();
    if (result.code === "ERATE") throw new Error("quota");
    if (result.status !== "success") throw new Error(result.message || "metadata unavailable");
    pendingMetadata = { title: result.data?.title || hostFromUrl(url.href), description: result.data?.description || "", domain: hostFromUrl(result.data?.url || url.href), url: url.href, imageUrl: safeImageUrl(result.data?.image?.url) };
    showMetadata(pendingMetadata);
    document.querySelector("#fetch-help").textContent = "ได้ข้อมูลจากหน้าเว็บแล้ว เพิ่มลงลิสต์ได้เลย";
    saveButton.disabled = false;
  } catch (error) {
    pendingMetadata = { title: "", description: "", domain: hostFromUrl(url.href), url: url.href, imageUrl: "" };
    document.querySelector("#preview-title").textContent = error.message === "quota" ? "ถึงขีดจำกัดการดึงข้อมูลวันนี้แล้ว" : "อ่านข้อมูลหน้านี้ไม่สำเร็จ";
    document.querySelector("#preview-description").textContent = error.message === "quota" ? "ยังบันทึกลิงก์ไว้ได้ โดยใช้ชื่อเว็บไซต์แทนชื่อหน้าเว็บ" : "เว็บนี้อาจจำกัดการอ่านข้อมูล คุณยังบันทึกลิงก์ไว้ก่อนได้";
    document.querySelector("#preview-domain").textContent = pendingMetadata.domain;
    preview.hidden = false;
    document.querySelector("#fetch-help").textContent = error.message === "quota" ? "โควตาฟรีครบแล้ว ระบบจะใช้ชื่อเว็บไซต์แทน" : "ถ้าดึงชื่อไม่ได้ ระบบจะใช้ชื่อเว็บไซต์แทน";
    saveButton.disabled = false;
  } finally {
    clearTimeout(timeout);
    fetchButton.disabled = false;
    fetchButton.textContent = "ลองอีกครั้ง";
  }
}
function showMetadata(data) {
  document.querySelector("#preview-title").textContent = data.title || data.domain;
  document.querySelector("#preview-description").textContent = data.description || "หน้านี้ยังไม่มีคำอธิบาย";
  document.querySelector("#preview-domain").textContent = data.domain;
  const media = document.querySelector("#preview-media");
  const image = document.querySelector("#preview-image");
  image.onerror = () => { media.hidden = true; };
  if (data.imageUrl) { image.src = data.imageUrl; media.hidden = false; }
  else { image.removeAttribute("src"); media.hidden = true; }
  preview.hidden = false;
}
function upsertItem(event) {
  event.preventDefault();
  if (!pendingMetadata || readOnly) return;
  const data = pendingMetadata;
  const duplicate = items.find((item) => item.url === data.url && item.id !== editingItemId);
  if (duplicate) { showToast("ลิงก์นี้อยู่ในลิสต์แล้ว"); return; }
  const editItem = items.find((item) => item.id === editingItemId);
  const nextItem = {
    ...(editItem || {}),
    id: editItem?.id || globalThis.crypto?.randomUUID?.() || String(Date.now()),
    title: data.title || data.domain,
    description: data.description || "",
    domain: data.domain,
    url: data.url,
    category: classifyProductCategory(data.title, data.description, data.domain, data.url),
    imageUrl: data.imageUrl || editItem?.imageUrl || "",
    imageCheckedAt: data.imageUrl ? Date.now() : (editItem?.imageCheckedAt || 0),
    collection: document.querySelector("#collection-select").value || collections[0]?.id,
    status: editItem?.status || "saved",
    favorite: editItem?.favorite || false,
    note: document.querySelector("#note-input").value.trim().slice(0, 180),
    date: editItem?.date || Date.now()
  };
  if (editItem) items = items.map((item) => item.id === editItem.id ? nextItem : item);
  else items.unshift(nextItem);
  document.querySelector("#search").value = "";
  persist();
  currentFilter = "all";
  render();
  dialog.close();
  showToast(editItem ? "บันทึกการเปลี่ยนแปลงแล้ว" : "เพิ่มลงลิสต์แล้ว");
}
function renderCollectionManager() {
  document.querySelector("#collection-manager-list").innerHTML = collections.map((collection) => `<div class="managed-collection"><span class="collection-dot dot-${escapeHtml(collection.color)}"></span><span>${escapeHtml(collection.name)}</span><span class="managed-count">${items.filter((item) => item.collection === collection.id).length}</span><button type="button" data-edit-collection="${escapeHtml(collection.id)}">แก้ไข</button><button type="button" data-delete-collection="${escapeHtml(collection.id)}" aria-label="ลบ ${escapeHtml(collection.name)}">ลบ</button></div>`).join("");
}
function closeCollectionContextMenu() {
  const menu = document.querySelector("#collection-context-menu");
  menu.hidden = true;
  contextCollectionId = null;
}
function openCollectionContextMenu(collectionId, x, y) {
  if (readOnly) return;
  const collection = collections.find((entry) => entry.id === collectionId);
  if (!collection) return;
  contextCollectionId = collectionId;
  document.querySelector("#context-collection-name").textContent = collection.name;
  const menu = document.querySelector("#collection-context-menu");
  const menuWidth = 232;
  const menuHeight = 150;
  menu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - menuWidth - 8))}px`;
  menu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - menuHeight - 8))}px`;
  menu.hidden = false;
  document.querySelector("#context-edit-collection").focus();
}
function openEditCollection(collectionId) {
  const collection = collections.find((entry) => entry.id === collectionId);
  if (!collection || readOnly) return;
  editingCollectionId = collection.id;
  document.querySelector("#collection-name").value = collection.name;
  document.querySelector("#collection-color").value = collection.color;
  syncColorPicker();
  document.querySelector("#collection-dialog-title").textContent = "แก้ไขคอลเลกชัน";
  document.querySelector("#save-collection").innerHTML = "บันทึกการเปลี่ยนแปลง <span>↗</span>";
  renderCollectionManager();
  if (!collectionDialog.open) collectionDialog.showModal();
  document.querySelector("#collection-name").focus();
}
function openCollectionManager() {
  if (readOnly) return;
  editingCollectionId = null;
  document.querySelector("#collection-form").reset();
  document.querySelector("#collection-color").value = "clay";
  syncColorPicker();
  document.querySelector("#collection-dialog-title").textContent = "คอลเลกชัน";
  document.querySelector("#save-collection").innerHTML = "สร้างคอลเลกชัน <span>↗</span>";
  renderCollectionManager();
  collectionDialog.showModal();
  document.querySelector("#collection-name").focus();
}
function saveCollection(event) {
  event.preventDefault();
  const name = document.querySelector("#collection-name").value.trim();
  const color = document.querySelector("#collection-color").value;
  if (!name) return;
  const duplicate = collections.some((collection) => collection.name.toLowerCase() === name.toLowerCase() && collection.id !== editingCollectionId);
  if (duplicate) { showToast("มีคอลเลกชันชื่อนี้แล้ว"); return; }
  const wasEditing = Boolean(editingCollectionId);
  if (editingCollectionId) {
    const item = collections.find((collection) => collection.id === editingCollectionId);
    if (item) { item.name = name.slice(0, 32); item.color = color; }
  } else {
    const id = globalThis.crypto?.randomUUID?.() || `collection-${Date.now()}`;
    collections.push({ id, name: name.slice(0, 32), color });
  }
  editingCollectionId = null;
  persist();
  render();
  renderCollectionManager();
  document.querySelector("#collection-form").reset();
  document.querySelector("#collection-dialog-title").textContent = "คอลเลกชัน";
  document.querySelector("#save-collection").innerHTML = "สร้างคอลเลกชัน <span>↗</span>";
  if (collectionDialog.open) collectionDialog.close();
  showToast(wasEditing ? "แก้ไขคอลเลกชันแล้ว" : "สร้างคอลเลกชันแล้ว");
}
function removeCollection(id) {
  if (collections.length <= 1) { showToast("ต้องเหลืออย่างน้อยหนึ่งคอลเลกชัน"); return; }
  const collection = collections.find((entry) => entry.id === id);
  if (!collection) return;
  if (!window.confirm(`ลบ “${collection.name}” และย้ายรายการไปยังคอลเลกชันแรกหรือไม่`)) return;
  const fallback = collections.find((entry) => entry.id !== id);
  items.forEach((item) => { if (item.collection === id) item.collection = fallback.id; });
  collections = collections.filter((entry) => entry.id !== id);
  if (currentFilter === id) currentFilter = fallback.id;
  persist();
  render();
  renderCollectionManager();
  if (collectionDialog.open) collectionDialog.close();
  showToast("ลบคอลเลกชันแล้ว");
}
function exportBackup() {
  const content = JSON.stringify({ app: "almost", version: 1, exportedAt: new Date().toISOString(), collections, items }, null, 2);
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `almost-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
  showToast("ดาวน์โหลดข้อมูลสำรองแล้ว");
}
function importBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const backup = JSON.parse(String(reader.result));
      if (!Array.isArray(backup.items) || !Array.isArray(backup.collections)) throw new Error("invalid backup");
      const importedCollections = backup.collections.map(normalizeCollection).filter(Boolean).slice(0, 40);
      if (!importedCollections.length) throw new Error("no collections");
      const importedItems = backup.items.map(normalizeItem).filter(Boolean).slice(0, 4000);
      importedItems.forEach((item) => {
        if (!importedCollections.some((collection) => collection.id === item.collection)) item.collection = importedCollections[0].id;
      });
      if (!window.confirm(`นำเข้า ${importedItems.length} รายการและ ${importedCollections.length} คอลเลกชัน เพื่อแทนข้อมูลปัจจุบันหรือไม่`)) return;
      items = importedItems;
      collections = importedCollections;
      currentFilter = "all";
      persist();
      render();
      showToast("กู้คืนข้อมูลเรียบร้อย");
    } catch { showToast("ไฟล์นี้ไม่ใช่ข้อมูลสำรองของ almost"); }
    finally { document.querySelector("#import-file").value = ""; }
  };
  reader.readAsText(file);
}
function encodeShareData() {
  const publicItems = items.map(({ note, ...item }) => item);
  const payload = JSON.stringify({ title: "ลิสต์ของฉัน", collections, items: publicItems });
  const bytes = new TextEncoder().encode(payload);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function shareList() {
  const plainText = items.map((item) => `${item.title} — ${item.url}`).join("\n");
  const hosted = (window.location.protocol === "https:" || window.location.protocol === "http:") && isPublicWebUrl(new URL(window.location.href));
  if (hosted) {
    const shareUrl = new URL(window.location.href);
    shareUrl.hash = `share=${encodeShareData()}`;
    if (shareUrl.href.length > 18000) { showToast("ลิสต์ยาวเกินไปสำหรับลิงก์แชร์ ลองส่งออกข้อมูลแทน"); return; }
    try {
      if (navigator.share) await navigator.share({ title: "almost — ลิสต์ของฉัน", text: "ลิสต์สิ่งที่อยากได้ของฉัน", url: shareUrl.href });
      else if (await copyText(shareUrl.href)) showToast("คัดลอกลิงก์แชร์แล้ว");
      else showToast("คัดลอกลิงก์ไม่สำเร็จในเบราว์เซอร์นี้");
    } catch (error) {
      if (error.name !== "AbortError") {
        if (await copyText(shareUrl.href)) showToast("คัดลอกลิงก์แชร์แล้ว");
        else showToast("แชร์ไม่สำเร็จในเบราว์เซอร์นี้");
      }
    }
    return;
  }
  try {
    if (navigator.share) await navigator.share({ title: "almost — ลิสต์ของฉัน", text: plainText });
    else if (await copyText(plainText)) showToast("คัดลอกรายการพร้อมลิงก์แล้ว");
    else showToast("คัดลอกรายการไม่สำเร็จในเบราว์เซอร์นี้");
  } catch (error) {
    if (error.name !== "AbortError") {
      if (await copyText(plainText)) showToast("คัดลอกรายการพร้อมลิงก์แล้ว");
      else showToast("แชร์ไม่สำเร็จในเบราว์เซอร์นี้");
    }
  }
}
function prepareSharedView() {
  if (!readOnly) return;
  document.body.classList.add("shared-view");
  document.querySelector("#shared-banner").hidden = false;
  document.querySelector("#shared-banner").querySelector("b").textContent = sharedPayload.title;
  document.querySelector("#share-list").hidden = true;
  document.querySelector("#export-data").hidden = true;
  document.querySelector("#empty-state .text-action").hidden = true;
  document.querySelector("#add-dialog").remove();
  document.querySelector("#collection-dialog").remove();
  currentFilter = "all";
  document.querySelector("#section-heading p").textContent = "รายการที่แชร์มา เปิดดูรายละเอียดได้ที่เว็บไซต์ต้นทาง";
}

function gallerySource(item) {
  const cardImage = grid.querySelector(`[data-media-for="${CSS.escape(item.id)}"] [data-product-image]`);
  return cardImage?.currentSrc || cardImage?.src || item.imageUrl || PRODUCT_IMAGES[item.category]?.[0] || "";
}
function renderLightboxImage() {
  const item = galleryItems[galleryIndex];
  if (!item) return;
  const image = document.querySelector("#lightbox-image");
  const placeholder = document.querySelector("#lightbox-placeholder");
  const src = gallerySource(item);
  image.alt = item.title;
  image.onerror = () => { image.hidden = true; placeholder.hidden = false; placeholder.textContent = monogramFor(item.domain); };
  if (src) { image.hidden = false; placeholder.hidden = true; image.src = src; }
  else { image.removeAttribute("src"); image.hidden = true; placeholder.hidden = false; placeholder.textContent = monogramFor(item.domain); }
  document.querySelector("#lightbox-title").textContent = item.title;
  document.querySelector("#lightbox-category").innerHTML = `${PRODUCT_CATEGORY_ICONS[item.category] || PRODUCT_CATEGORY_ICONS.other}<span>${escapeHtml(({ apparel: "เสื้อผ้า", footwear: "รองเท้า", bags: "กระเป๋า", accessories: "หมวกและของแต่ง", other: "อื่น ๆ" })[item.category])}</span>`;
  document.querySelector("#lightbox-counter").textContent = `${String(galleryIndex + 1).padStart(2, "0")} / ${String(galleryItems.length).padStart(2, "0")}`;
  document.querySelector("#gallery-previous").hidden = galleryItems.length < 2;
  document.querySelector("#gallery-next").hidden = galleryItems.length < 2;
  const frame = document.querySelector("#lightbox-image-frame");
  frame.classList.remove("lightbox-change");
  requestAnimationFrame(() => frame.classList.add("lightbox-change"));
}
function openGallery(itemId, opener) {
  closeCardMenus();
  galleryItems = getVisibleItems();
  galleryIndex = galleryItems.findIndex((item) => item.id === itemId);
  if (galleryIndex < 0) return;
  galleryReturnFocus = opener;
  renderLightboxImage();
  galleryLightbox.hidden = false;
  document.body.classList.add("gallery-is-open");
  document.querySelector("#gallery-close").focus({ preventScroll: true });
}
function closeGallery() {
  if (!galleryLightbox || galleryLightbox.hidden) return;
  galleryLightbox.hidden = true;
  document.body.classList.remove("gallery-is-open");
  galleryItems = [];
  galleryIndex = 0;
  galleryReturnFocus?.focus({ preventScroll: true });
  galleryReturnFocus = null;
}
function stepGallery(direction) {
  if (galleryItems.length < 2) return;
  galleryIndex = (galleryIndex + direction + galleryItems.length) % galleryItems.length;
  renderLightboxImage();
}
function closeCardMenus() {
  grid.querySelectorAll(".card-menu-panel").forEach((panel) => {
    panel.hidden = true;
    panel.style.removeProperty("left");
    panel.style.removeProperty("top");
    panel.style.removeProperty("width");
    panel.closest(".item-card")?.classList.remove("has-open-menu");
  });
}
function positionCardMenu(button, panel) {
  const width = Math.min(260, window.innerWidth - 24);
  const buttonBounds = button.getBoundingClientRect();
  panel.style.width = `${width}px`;
  const left = Math.max(12, Math.min(buttonBounds.right - width, window.innerWidth - width - 12));
  let top = buttonBounds.bottom + 8;
  if (top + panel.offsetHeight > window.innerHeight - 12) top = buttonBounds.top - panel.offsetHeight - 8;
  panel.style.left = `${left}px`;
  panel.style.top = `${Math.max(12, top)}px`;
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (button && (button.dataset.filter === "all" || button.dataset.filter === "saved" || button.dataset.filter === "got" || button.dataset.filter === "favorites" || collections.some((collection) => collection.id === button.dataset.filter))) {
    currentFilter = button.dataset.filter;
    render();
  }
});
document.querySelector("#product-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  currentCategoryFilter = button.dataset.category;
  render();
});
document.querySelector("#search").addEventListener("input", render);
document.querySelector("#sort").addEventListener("change", render);
const themeToggle = document.querySelector("#theme-toggle");
function syncThemeControl() {
  const isDark = document.documentElement.dataset.theme === "dark";
  const label = isDark ? "เปลี่ยนเป็นธีมสว่าง" : "เปลี่ยนเป็นธีมมืด";
  themeToggle.setAttribute("aria-label", label);
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.title = label;
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#191816" : "#f5f2ec";
}
syncThemeControl();
themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = nextTheme;
  try { localStorage.setItem("almost-theme", nextTheme); } catch { /* Keep the current theme for this session. */ }
  syncThemeControl();
});
const sortControl = document.querySelector("#sort-control");
const sortTrigger = document.querySelector("#sort-trigger");
const sortOptions = document.querySelector("#sort-options");
const sortSelect = document.querySelector("#sort");
const sortValue = document.querySelector("#sort-value");
function closeSortOptions(returnFocus = false) {
  sortOptions.hidden = true;
  sortTrigger.setAttribute("aria-expanded", "false");
  if (returnFocus) sortTrigger.focus();
}
function openSortOptions() {
  sortOptions.hidden = false;
  sortTrigger.setAttribute("aria-expanded", "true");
  sortOptions.querySelector(`[data-sort="${CSS.escape(sortSelect.value)}"]`)?.focus();
}
sortTrigger.addEventListener("click", () => {
  if (sortOptions.hidden) openSortOptions();
  else closeSortOptions();
});
sortOptions.addEventListener("click", (event) => {
  const option = event.target.closest("[data-sort]");
  if (!option) return;
  sortSelect.value = option.dataset.sort;
  sortValue.textContent = option.textContent.trim();
  sortOptions.querySelectorAll("[role=option]").forEach((entry) => entry.setAttribute("aria-selected", String(entry === option)));
  closeSortOptions(true);
  sortSelect.dispatchEvent(new Event("change", { bubbles: true }));
});
sortControl.addEventListener("keydown", (event) => {
  const options = [...sortOptions.querySelectorAll("[role=option]")];
  if (!options.length) return;
  if (sortOptions.hidden && ["ArrowDown", "Enter", " "].includes(event.key)) {
    event.preventDefault();
    openSortOptions();
    return;
  }
  if (sortOptions.hidden) return;
  const active = options.indexOf(document.activeElement);
  let next = active;
  if (event.key === "ArrowDown") next = (active + 1 + options.length) % options.length;
  else if (event.key === "ArrowUp") next = active < 0 ? options.length - 1 : (active - 1 + options.length) % options.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = options.length - 1;
  else if (event.key === "Escape") { event.preventDefault(); closeSortOptions(true); return; }
  else if (event.key === "Tab") { closeSortOptions(); return; }
  else return;
  event.preventDefault();
  options[next]?.focus();
});
document.addEventListener("click", (event) => {
  if (!sortOptions.hidden && !sortControl.contains(event.target)) closeSortOptions();
});
document.querySelector("#open-add").addEventListener("click", openAddDialog);
document.querySelector("#mobile-add").addEventListener("click", openAddDialog);
document.querySelector("#empty-add").addEventListener("click", openAddDialog);
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#cancel-add").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", resetDialog);
fetchButton.addEventListener("click", fetchMetadata);
urlInput.addEventListener("keydown", (event) => { if (event.key === "Enter") { event.preventDefault(); fetchMetadata(); } });
urlInput.addEventListener("input", () => {
  const originalItem = editingItemId ? items.find((item) => item.id === editingItemId) : null;
  if (originalItem && urlInput.value.trim() === originalItem.url) return;
  pendingMetadata = null;
  preview.hidden = true;
  saveButton.disabled = true;
  fetchButton.textContent = "ดึงข้อมูล";
});
document.querySelector("#add-form").addEventListener("submit", upsertItem);
document.querySelector("#new-collection").addEventListener("click", openCollectionManager);
document.querySelector("#close-collections").addEventListener("click", () => collectionDialog.close());
document.querySelector("#cancel-collection").addEventListener("click", () => collectionDialog.close());
document.querySelector("#collection-form").addEventListener("submit", saveCollection);
document.querySelector("#collection-picker-trigger").addEventListener("click", () => {
  const trigger = document.querySelector("#collection-picker-trigger");
  const options = document.querySelector("#collection-options");
  options.hidden = !options.hidden;
  trigger.setAttribute("aria-expanded", String(!options.hidden));
  if (!options.hidden) options.querySelector(`[data-option="${CSS.escape(document.querySelector("#collection-select").value)}"]`)?.focus();
});
document.querySelector("#collection-options").addEventListener("click", (event) => {
  const option = event.target.closest("[data-option]");
  if (!option) return;
  document.querySelector("#collection-select").value = option.dataset.option;
  document.querySelectorAll("#collection-options [role=option]").forEach((entry) => entry.setAttribute("aria-selected", String(entry === option)));
  syncCollectionPicker();
  document.querySelector("#collection-options").hidden = true;
  document.querySelector("#collection-picker-trigger").setAttribute("aria-expanded", "false");
  document.querySelector("#collection-picker-trigger").focus();
});
document.querySelector("#collection-picker").addEventListener("keydown", (event) => {
  const options = [...document.querySelectorAll("#collection-options [role=option]")];
  if (!options.length) return;
  const active = options.indexOf(document.activeElement);
  let next = active;
  if (event.key === "ArrowDown") next = (active + 1 + options.length) % options.length;
  else if (event.key === "ArrowUp") next = active < 0 ? options.length - 1 : (active - 1 + options.length) % options.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = options.length - 1;
  else if (event.key === "Escape") {
    document.querySelector("#collection-options").hidden = true;
    document.querySelector("#collection-picker-trigger").setAttribute("aria-expanded", "false");
    document.querySelector("#collection-picker-trigger").focus();
    return;
  } else return;
  event.preventDefault();
  document.querySelector("#collection-options").hidden = false;
  document.querySelector("#collection-picker-trigger").setAttribute("aria-expanded", "true");
  options[next]?.focus();
});
document.querySelector("#collection-options").addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") { event.preventDefault(); document.activeElement.click(); }
});
document.querySelector("#collection-color-picker").addEventListener("click", (event) => {
  const button = event.target.closest("[data-color]");
  if (!button) return;
  document.querySelector("#collection-color").value = button.dataset.color;
  syncColorPicker();
});
document.querySelector("#collection-manager-list").addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-edit-collection]");
  const deleteButton = event.target.closest("[data-delete-collection]");
  if (editButton) {
    openEditCollection(editButton.dataset.editCollection);
  } else if (deleteButton) removeCollection(deleteButton.dataset.deleteCollection);
});
document.querySelector("#collection-links").addEventListener("contextmenu", (event) => {
  const collectionLink = event.target.closest(".collection-link");
  if (!collectionLink || readOnly) return;
  event.preventDefault();
  openCollectionContextMenu(collectionLink.dataset.filter, event.clientX, event.clientY);
});
document.querySelector("#collection-links").addEventListener("click", (event) => {
  const menuButton = event.target.closest("[data-collection-menu]");
  if (!menuButton) return;
  event.preventDefault(); event.stopPropagation();
  const bounds = menuButton.getBoundingClientRect();
  openCollectionContextMenu(menuButton.dataset.collectionMenu, bounds.right - 232, bounds.bottom + 4);
});
document.querySelector("#collection-links").addEventListener("keydown", (event) => {
  if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
  const collectionLink = event.target.closest(".collection-link");
  if (!collectionLink) return;
  event.preventDefault();
  const bounds = collectionLink.getBoundingClientRect();
  openCollectionContextMenu(collectionLink.dataset.filter, bounds.right, bounds.bottom);
});
document.querySelector("#collection-context-menu").addEventListener("click", (event) => {
  const edit = event.target.closest("#context-edit-collection");
  const remove = event.target.closest("#context-delete-collection");
  if (!edit && !remove) return;
  const collectionId = contextCollectionId;
  closeCollectionContextMenu();
  if (collectionId && edit) openEditCollection(collectionId);
  else if (collectionId && remove) removeCollection(collectionId);
});
window.addEventListener("scroll", closeCollectionContextMenu, true);
window.addEventListener("resize", closeCollectionContextMenu);
window.addEventListener("scroll", closeCardMenus, true);
window.addEventListener("resize", closeCardMenus);
grid.addEventListener("click", (event) => {
  const galleryButton = event.target.closest("[data-gallery-open]");
  if (galleryButton) {
    event.preventDefault(); event.stopPropagation();
    openGallery(galleryButton.dataset.galleryOpen, galleryButton);
    return;
  }
  const menuButton = event.target.closest("[data-menu]");
  if (menuButton) {
    event.preventDefault(); event.stopPropagation();
    const panel = grid.querySelector(`[data-panel="${CSS.escape(menuButton.dataset.menu)}"]`);
    const wasOpen = !panel.hidden;
    closeCardMenus();
    if (!wasOpen) {
      panel.closest(".item-card")?.classList.add("has-open-menu");
      panel.hidden = false;
      positionCardMenu(menuButton, panel);
    }
    return;
  }
  const favoriteButton = event.target.closest("[data-favorite]");
  if (favoriteButton) {
    event.preventDefault(); event.stopPropagation();
    const item = items.find((entry) => entry.id === favoriteButton.dataset.favorite);
    if (!item) return;
    item.favorite = !item.favorite;
    persist(); render(); showToast(item.favorite ? "เพิ่มในรายการโปรดแล้ว" : "นำออกจากรายการโปรดแล้ว");
    return;
  }
  const action = event.target.closest("[data-action]");
  if (!action) return;
  event.preventDefault(); event.stopPropagation();
  const item = items.find((entry) => entry.id === action.dataset.id);
  if (action.dataset.action === "edit" && item) { closeCardMenus(); openEditDialog(item.id); return; }
  if (action.dataset.action === "retry-image" && item) {
    item.imageCheckedAt = 0;
    closeCardMenus();
    persist();
    queueImageFetch(item);
    showToast("กำลังค้นหารูปสินค้า");
    return;
  }
  if (action.dataset.action === "toggle" && item) {
    item.status = item.status === "got" ? "saved" : "got";
    showToast(item.status === "got" ? "ย้ายไปได้มาแล้ว" : "ย้ายกลับไปเก็บไว้ก่อน");
  }
  if (action.dataset.action === "delete" && item) {
    if (!window.confirm(`ลบ “${item.title}” ออกจากลิสต์หรือไม่`)) return;
    items = items.filter((entry) => entry.id !== item.id);
    showToast("ลบออกจากลิสต์แล้ว");
  }
  persist(); render();
});
document.addEventListener("error", (event) => {
  if (!event.target.matches?.("[data-product-image]")) return;
  const media = event.target.closest(".product-media, .metadata-preview-media");
  if (!media) return;
  const fallbackImage = event.target.dataset.fallbackImage;
  if (fallbackImage && !event.target.dataset.fallbackTried) {
    event.target.dataset.fallbackTried = "true";
    event.target.src = fallbackImage;
    return;
  }
  event.target.hidden = true;
  const placeholder = media.querySelector(".image-placeholder");
  if (placeholder) placeholder.hidden = false;
  media.classList.add("image-unavailable");
}, true);
document.addEventListener("click", (event) => {
  if (!event.target.closest("#collection-context-menu")) closeCollectionContextMenu();
  if (!event.target.closest(".card-menu-wrap, .card-menu-panel")) closeCardMenus();
});
document.querySelector("#share-list").addEventListener("click", shareList);
document.querySelector("#gallery-close").addEventListener("click", closeGallery);
document.querySelector("#gallery-previous").addEventListener("click", () => stepGallery(-1));
document.querySelector("#gallery-next").addEventListener("click", () => stepGallery(1));
galleryLightbox.addEventListener("click", (event) => { if (event.target === galleryLightbox) closeGallery(); });
const lightboxFrame = document.querySelector("#lightbox-image-frame");
lightboxFrame.addEventListener("pointerdown", (event) => { galleryTouchStart = { x: event.clientX, time: Date.now() }; });
lightboxFrame.addEventListener("pointerup", (event) => {
  if (!galleryTouchStart) return;
  const distance = event.clientX - galleryTouchStart.x;
  const elapsed = Date.now() - galleryTouchStart.time;
  if (distance < -80 || (distance < -35 && elapsed < 220)) stepGallery(1);
  else if (distance > 80 || (distance > 35 && elapsed < 220)) stepGallery(-1);
  galleryTouchStart = null;
});
lightboxFrame.addEventListener("pointercancel", () => { galleryTouchStart = null; });
document.querySelector("#export-data").addEventListener("click", exportBackup);
document.querySelector("#import-file").addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (file) importBackup(file);
});
document.querySelector(".storage-profile").addEventListener("click", () => { if (!readOnly) document.querySelector("#import-file").click(); });
document.querySelector(".storage-profile").setAttribute("role", "button");
document.querySelector(".storage-profile").setAttribute("tabindex", "0");
document.querySelector(".storage-profile").setAttribute("aria-label", "นำเข้าข้อมูลสำรอง");
document.querySelector(".storage-profile").addEventListener("keydown", (event) => { if (!readOnly && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); document.querySelector("#import-file").click(); } });
document.addEventListener("keydown", (event) => {
  if (!galleryLightbox.hidden) {
    if (event.key === "Escape") { event.preventDefault(); closeGallery(); return; }
    if (event.key === "ArrowRight") { event.preventDefault(); stepGallery(1); return; }
    if (event.key === "ArrowLeft") { event.preventDefault(); stepGallery(-1); return; }
    if (event.key === "Tab") {
      const focusable = [...galleryLightbox.querySelectorAll('button:not([hidden]):not([disabled])')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    return;
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); openAddDialog(); }
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) { event.preventDefault(); document.querySelector("#search").focus(); }
  if (event.key === "Escape") {
    closeCollectionContextMenu();
    closeCardMenus();
  }
});
prepareSharedView();
render();
