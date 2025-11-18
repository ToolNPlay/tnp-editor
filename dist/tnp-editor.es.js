const d = /* @__PURE__ */ new Map();
function l(a) {
  d.set(a.type, a);
}
function b(a) {
  return d.get(a);
}
function h() {
  return Array.from(d.values());
}
l({
  type: "paragraph",
  title: "Paragraph",
  icon: "¶",
  defaultContent: ""
});
l({
  type: "heading",
  title: "Heading",
  icon: "H2",
  defaultContent: "Heading"
});
class u {
  constructor() {
    this._blocks = [], this._activeBlockId = null;
  }
  get blocks() {
    return this._blocks;
  }
  get activeBlockId() {
    return this._activeBlockId;
  }
  set blocks(t) {
    this._blocks = t;
  }
  set activeBlockId(t) {
    this._activeBlockId = t;
  }
  createBlockId() {
    return "b_" + Math.random().toString(36).slice(2, 10);
  }
  insertBlock(t, e = "", o) {
    const n = {
      id: this.createBlockId(),
      type: t,
      attributes: { content: e }
    };
    return o === void 0 || o < 0 || o > this._blocks.length ? this._blocks.push(n) : this._blocks.splice(o, 0, n), this._activeBlockId = n.id, n;
  }
  updateBlock(t, e) {
    const o = this._blocks.find((n) => n.id === t);
    o && (o.attributes = { ...o.attributes, ...e });
  }
  removeBlock(t) {
    var o, n;
    const e = this._blocks.findIndex((i) => i.id === t);
    e !== -1 && (this._blocks.splice(e, 1), this._activeBlockId === t && (this._activeBlockId = ((o = this._blocks[e]) == null ? void 0 : o.id) || ((n = this._blocks[e - 1]) == null ? void 0 : n.id) || null));
  }
  moveBlock(t, e) {
    const o = this._blocks.findIndex((s) => s.id === t);
    if (o === -1) return;
    const n = e === "up" ? o - 1 : o + 1;
    if (n < 0 || n >= this._blocks.length) return;
    const [i] = this._blocks.splice(o, 1);
    this._blocks.splice(n, 0, i);
  }
  toJSON() {
    return JSON.parse(JSON.stringify(this._blocks));
  }
  toHTML() {
    return this._blocks.map((t) => {
      const e = (t.attributes.content || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      return t.type === "heading" ? `<h2>${e}</h2>` : `<p>${e}</p>`;
    }).join(`
`);
  }
}
const p = document.createElement("template");
p.innerHTML = `
  <style>
    :host {
      display: block;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #111827;
    }

    .tnp-editor-root {
      border-radius: 8px;
      background: #f3f4f6;
      border: 1px solid #e5e7eb;
      display: flex;
      flex-direction: column;
      min-height: 400px;
      overflow: hidden;
    }

    .tnp-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      background: #111827;
      color: #f9fafb;
      font-size: 13px;
    }

    .tnp-logo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      background: #4f46e5;
      font-size: 11px;
      font-weight: 700;
      margin-right: 6px;
    }

    .tnp-topbar-left {
      display: flex;
      align-items: center;
    }

    .tnp-topbar-actions button {
      margin-left: 4px;
      padding: 3px 8px;
      border-radius: 4px;
      border: 1px solid rgba(249,250,251,0.2);
      background: transparent;
      color: #f9fafb;
      font-size: 12px;
      cursor: pointer;
    }

    .tnp-topbar-actions button:hover {
      background: rgba(249,250,251,0.1);
    }

    .tnp-body {
      display: flex;
      gap: 12px;
      padding: 12px;
    }

    .tnp-canvas {
      flex: 1;
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.12);
      padding: 18px 28px;
    }

    .tnp-toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 10px;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 6px;
    }

    .tnp-toolbar button {
      padding: 4px 8px;
      border-radius: 999px;
      border: 1px solid #e5e7eb;
      background: #f9fafb;
      font-size: 12px;
      cursor: pointer;
    }

    .tnp-toolbar button:hover {
      background: #e5e7eb;
    }

    .tnp-block-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      position: relative;
    }

    .tnp-block {
      position: relative;
      padding: 4px 6px;
      border-radius: 4px;
      border: 1px solid transparent;
    }

    .tnp-block--active {
      border-color: #4f46e5;
      background: #eef2ff;
    }

    .tnp-block-controls {
      position: absolute;
      left: -70px;
      top: 4px;
      opacity: 0;
      pointer-events: none;
      display: flex;
      gap: 2px;
    }

    .tnp-block:hover .tnp-block-controls,
    .tnp-block.tnp-block--active .tnp-block-controls {
      opacity: 1;
      pointer-events: auto;
    }

    .tnp-block-controls button {
      border: 1px solid #d1d5db;
      background: #f9fafb;
      border-radius: 4px;
      padding: 2px 5px;
      font-size: 11px;
      cursor: pointer;
    }

    .tnp-block-controls button:hover {
      background: #e5e7eb;
    }

    .tnp-block-content[contenteditable="true"] {
      outline: none;
      min-height: 18px;
      cursor: text;
    }

    .tnp-block-content--paragraph {
      font-size: 14px;
      line-height: 1.6;
    }

    .tnp-block-content--heading {
      font-size: 24px;
      font-weight: 700;
      margin: 8px 0 4px;
    }

    .tnp-sidebar {
      width: 220px;
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 8px 20px rgba(15,23,42,0.08);
      padding: 10px;
      font-size: 12px;
    }

    .tnp-sidebar-section {
      margin-bottom: 10px;
      padding-bottom: 6px;
      border-bottom: 1px solid #e5e7eb;
    }

    .tnp-sidebar-title {
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 4px;
    }

    .tnp-sidebar-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 2px;
      color: #4b5563;
    }

    .tnp-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 6px;
      border-radius: 999px;
      background: #eef2ff;
      color: #4338ca;
      font-size: 11px;
      margin-top: 4px;
    }
  </style>
  <div class="tnp-editor-root">
    <div class="tnp-topbar">
      <div class="tnp-topbar-left">
        <div class="tnp-logo">TnP</div>
        <span>TnP Editor · Alpha</span>
      </div>
      <div class="tnp-topbar-actions">
        <button data-action="log-json">Log JSON</button>
        <button data-action="log-html">Log HTML</button>
      </div>
    </div>
    <div class="tnp-body">
      <div class="tnp-canvas">
        <div class="tnp-toolbar" data-ref="toolbar"></div>
        <div class="tnp-block-list" data-ref="blockList"></div>
      </div>
      <aside class="tnp-sidebar">
        <div class="tnp-sidebar-section">
          <div class="tnp-sidebar-title">Document</div>
          <div class="tnp-sidebar-row">
            <span>Blocks</span><span data-ref="blockCount">0</span>
          </div>
          <span class="tnp-badge">From scratch</span>
        </div>
        <div class="tnp-sidebar-section">
          <div class="tnp-sidebar-title">Selection</div>
          <div class="tnp-sidebar-row">
            <span>Active ID</span><span data-ref="activeId">None</span>
          </div>
          <div class="tnp-sidebar-row">
            <span>Type</span><span data-ref="activeType">-</span>
          </div>
        </div>
      </aside>
    </div>
  </div>
`;
class f extends HTMLElement {
  constructor() {
    super(), this.state = new u();
    const t = this.attachShadow({ mode: "open" });
    t.appendChild(p.content.cloneNode(!0)), this.toolbarEl = t.querySelector('[data-ref="toolbar"]'), this.blockListEl = t.querySelector('[data-ref="blockList"]'), this.sidebarEls = {
      blockCount: t.querySelector('[data-ref="blockCount"]'),
      activeId: t.querySelector('[data-ref="activeId"]'),
      activeType: t.querySelector('[data-ref="activeType"]')
    }, this.handleTopbarClick = this.handleTopbarClick.bind(this);
  }
  connectedCallback() {
    var t, e;
    (e = (t = this.shadowRoot) == null ? void 0 : t.querySelector(".tnp-topbar-actions")) == null || e.addEventListener("click", this.handleTopbarClick), this.renderToolbar(), this.state.insertBlock("paragraph", ""), this.render();
  }
  disconnectedCallback() {
    var t, e;
    (e = (t = this.shadowRoot) == null ? void 0 : t.querySelector(".tnp-topbar-actions")) == null || e.removeEventListener("click", this.handleTopbarClick);
  }
  handleTopbarClick(t) {
    const e = t.target.closest("button");
    if (!e) return;
    const o = e.getAttribute("data-action");
    o === "log-json" && console.log("TnP Editor JSON:", this.state.toJSON()), o === "log-html" && console.log(`TnP Editor HTML:
`, this.state.toHTML());
  }
  renderToolbar() {
    const t = h();
    this.toolbarEl.innerHTML = "", t.forEach((e) => {
      const o = document.createElement("button");
      o.textContent = `${e.icon ? e.icon + " " : ""}${e.title}`, o.addEventListener("click", () => {
        const n = b(e.type);
        this.state.insertBlock(e.type, (n == null ? void 0 : n.defaultContent) ?? ""), this.render();
      }), this.toolbarEl.appendChild(o);
    });
  }
  render() {
    this.renderBlocks(), this.updateSidebar();
  }
  renderBlocks() {
    this.blockListEl.innerHTML = "", this.state.blocks.forEach((t) => {
      const e = document.createElement("div");
      e.className = "tnp-block", t.id === this.state.activeBlockId && e.classList.add("tnp-block--active"), e.dataset.blockId = t.id;
      const o = document.createElement("div");
      o.className = "tnp-block-controls", o.innerHTML = `
        <button data-action="up">↑</button>
        <button data-action="down">↓</button>
        <button data-action="delete">✕</button>
      `, o.addEventListener("click", (s) => {
        s.stopPropagation();
        const r = s.target.closest("button");
        if (!r) return;
        const c = r.getAttribute("data-action");
        c === "up" && this.state.moveBlock(t.id, "up"), c === "down" && this.state.moveBlock(t.id, "down"), c === "delete" && this.state.removeBlock(t.id), this.render();
      });
      const n = t.type === "heading" ? "h2" : "p", i = document.createElement(n);
      i.className = "tnp-block-content " + (t.type === "heading" ? "tnp-block-content--heading" : "tnp-block-content--paragraph"), i.contentEditable = "true", i.innerText = t.attributes.content, i.addEventListener("input", (s) => {
        const r = s.target.innerText;
        this.state.updateBlock(t.id, { content: r });
      }), e.addEventListener("click", () => {
        this.state.activeBlockId = t.id, this.render();
      }), e.appendChild(o), e.appendChild(i), this.blockListEl.appendChild(e);
    });
  }
  updateSidebar() {
    this.sidebarEls.blockCount.textContent = String(this.state.blocks.length);
    const t = this.state.blocks.find((e) => e.id === this.state.activeBlockId) || null;
    this.sidebarEls.activeId.textContent = t ? t.id : "None", this.sidebarEls.activeType.textContent = t ? t.type : "-";
  }
  // Public API (for later)
  getValueAsJSON() {
    return this.state.toJSON();
  }
  getValueAsHTML() {
    return this.state.toHTML();
  }
}
customElements.get("tnp-editor") || customElements.define("tnp-editor", f);
export {
  u as EditorState,
  f as TnpEditorElement
};
//# sourceMappingURL=tnp-editor.es.js.map
