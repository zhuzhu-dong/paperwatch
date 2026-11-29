/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function so(e) {
  const n = /* @__PURE__ */ Object.create(null);
  for (const t of e.split(",")) n[t] = 1;
  return (t) => t in n;
}
const Fe = {}, qn = [], an = () => {
}, Ra = () => !1, cr = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), ur = (e) => e.startsWith("onUpdate:"), ot = Object.assign, lo = (e, n) => {
  const t = e.indexOf(n);
  t > -1 && e.splice(t, 1);
}, sl = Object.prototype.hasOwnProperty, Ae = (e, n) => sl.call(e, n), de = Array.isArray, Mn = (e) => ri(e) === "[object Map]", ei = (e) => ri(e) === "[object Set]", Mo = (e) => ri(e) === "[object Date]", be = (e) => typeof e == "function", Ge = (e) => typeof e == "string", sn = (e) => typeof e == "symbol", Oe = (e) => e !== null && typeof e == "object", Pa = (e) => (Oe(e) || be(e)) && be(e.then) && be(e.catch), Ia = Object.prototype.toString, ri = (e) => Ia.call(e), ll = (e) => ri(e).slice(8, -1), Oa = (e) => ri(e) === "[object Object]", co = (e) => Ge(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, mi = /* @__PURE__ */ so(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), cl = 1e4, dr = (e) => {
  let n = /* @__PURE__ */ Object.create(null), t = 0;
  return ((i) => {
    const r = n[i];
    return r !== void 0 ? r : (++t > cl && (n = /* @__PURE__ */ Object.create(null), t = 1), n[i] = e(i));
  });
}, ul = /-\w/g, Ut = /* @__PURE__ */ dr((e) => e.replace(ul, (n) => n.slice(1).toUpperCase())), dl = /\B([A-Z])/g, Vn = /* @__PURE__ */ dr(
  (e) => e.replace(dl, "-$1").toLowerCase()
), Na = /* @__PURE__ */ dr((e) => e.charAt(0).toUpperCase() + e.slice(1)), Cr = /* @__PURE__ */ dr((e) => e ? `on${Na(e)}` : ""), on = (e, n) => !Object.is(e, n), Gi = (e, ...n) => {
  for (let t = 0; t < e.length; t++)
    e[t](...n);
}, Fa = (e, n, t, i = !1) => {
  Object.defineProperty(e, n, {
    configurable: !0,
    enumerable: !1,
    writable: i,
    value: t
  });
}, uo = (e) => {
  const n = parseFloat(e);
  return isNaN(n) ? e : n;
};
let To;
const fr = () => To || (To = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function fo(e) {
  if (de(e)) {
    const n = {};
    for (let t = 0; t < e.length; t++) {
      const i = e[t], r = Ge(i) ? ml(i) : fo(i);
      if (r)
        for (const a in r)
          n[a] = r[a];
    }
    return n;
  } else if (Ge(e) || Oe(e))
    return e;
}
const fl = /;(?![^(]*\))/g, pl = /:([^]+)/, hl = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function ml(e) {
  const n = {};
  return e.replace(hl, (t) => t.startsWith("/*") ? "" : t).split(fl).forEach((t) => {
    if (t) {
      const i = t.split(pl);
      i.length > 1 && (n[i[0].trim()] = i[1].trim());
    }
  }), n;
}
function po(e) {
  let n = "";
  if (Ge(e))
    n = e;
  else if (de(e))
    for (let t = 0; t < e.length; t++) {
      const i = po(e[t]);
      i && (n += i + " ");
    }
  else if (Oe(e))
    for (const t in e)
      e[t] && (n += t + " ");
  return n.trim();
}
const gl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", vl = /* @__PURE__ */ so(gl);
function La(e) {
  return !!e || e === "";
}
function bl(e, n, t) {
  if (e.length !== n.length) return !1;
  let i = !0;
  for (let r = 0; i && r < e.length; r++)
    i = oi(e[r], n[r], t);
  return i;
}
function Ao(e, n, t) {
  if (e.size !== n.size) return !1;
  const i = Array.from(n), r = new Uint8Array(i.length);
  for (const a of e) {
    let s = -1;
    for (let c = 0; c < i.length; c++)
      if (!r[c] && oi(a, i[c], t)) {
        s = c;
        break;
      }
    if (s < 0) return !1;
    r[s] = 1;
  }
  return !0;
}
function yl(e, n, t) {
  let i = Mn(e), r = Mn(n);
  if (i || r || (i = ei(e), r = ei(n), i || r))
    return i && r ? Ao(e, n, t) : !1;
  const a = Object.keys(e).length, s = Object.keys(n).length;
  if (a !== s)
    return !1;
  for (const c in e) {
    const u = Ae(e, c), b = Ae(n, c);
    if (u && !b || !u && b || !oi(e[c], n[c], t))
      return !1;
  }
  return Po(e) === Po(n);
}
function Ro(e, n, t, i) {
  t || (t = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [r, a] = t;
  if (r.has(e) || a.has(n))
    return r.get(e) === n && a.get(n) === e;
  r.set(e, n), a.set(n, e);
  const s = i(e, n, t);
  return r.delete(e), a.delete(n), s;
}
function oi(e, n, t) {
  if (e === n) return !0;
  let i = Mo(e), r = Mo(n);
  return i || r ? i && r ? e.getTime() === n.getTime() : !1 : (i = sn(e), r = sn(n), i || r ? e === n : (i = de(e), r = de(n), i || r ? i && r ? Ro(e, n, t, bl) : !1 : (i = Oe(e), r = Oe(n), i || r ? !i || !r ? !1 : Ro(e, n, t, yl) : String(e) === String(n))));
}
function ja(e, n) {
  return e.findIndex((t) => oi(t, n));
}
function Po(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? ri(e) : String(e);
}
const qa = (e) => !!(e && e.__v_isRef === !0), P = (e) => Ge(e) ? e : e == null ? "" : de(e) || Oe(e) && (e.toString === Ia || !be(e.toString)) ? qa(e) ? P(e.value) : JSON.stringify(e, Ha, 2) : String(e), Ha = (e, n) => qa(n) ? Ha(e, n.value) : Mn(n) ? {
  [`Map(${n.size})`]: [...n.entries()].reduce(
    (t, [i, r], a) => (t[kr(i, a) + " =>"] = r, t),
    {}
  )
} : ei(n) ? {
  [`Set(${n.size})`]: [...n.values()].map((t) => kr(t))
} : sn(n) ? kr(n) : Oe(n) && !de(n) && !Oa(n) ? String(n) : n, kr = (e, n = "") => {
  var t;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    sn(e) ? `Symbol(${(t = e.description) != null ? t : n})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ft;
class wl {
  // TODO isolatedDeclarations "__v_skip"
  constructor(n = !1) {
    this.detached = n, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !n && ft && (ft.active ? (this.parent = ft, this.index = (ft.scopes || (ft.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let n, t;
      if (this.scopes) {
        const i = this.scopes.slice();
        for (n = 0, t = i.length; n < t; n++)
          i[n].pause();
      }
      for (n = 0, t = this.effects.length; n < t; n++)
        this.effects[n].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let n, t;
      if (this.scopes) {
        const r = this.scopes.slice();
        for (n = 0, t = r.length; n < t; n++)
          r[n].resume();
      }
      const i = this.effects.slice();
      for (n = 0, t = i.length; n < t; n++)
        i[n].resume();
    }
  }
  run(n) {
    if (this._active) {
      const t = ft;
      try {
        return ft = this, n();
      } finally {
        ft = t;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = ft, ft = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (ft === this)
        ft = this.prevScope;
      else {
        let n = ft;
        for (; n; ) {
          if (n.prevScope === this) {
            n.prevScope = this.prevScope;
            break;
          }
          n = n.prevScope;
        }
      }
      this.prevScope = void 0;
    }
  }
  stop(n) {
    if (this._active) {
      this._active = !1;
      let t, i;
      for (t = 0, i = this.effects.length; t < i; t++)
        this.effects[t].stop();
      for (this.effects.length = 0, t = 0, i = this.cleanups.length; t < i; t++)
        this.cleanups[t]();
      if (this.cleanups.length = 0, this.scopes) {
        const r = this.scopes.slice();
        for (t = 0, i = r.length; t < i; t++)
          r[t].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !n) {
        const r = this.parent.scopes.pop();
        r && r !== this && (this.parent.scopes[this.index] = r, r.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function xl() {
  return ft;
}
let Le;
const Dr = /* @__PURE__ */ new WeakSet();
class $a {
  constructor(n) {
    this.fn = n, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ft && (ft.active ? ft.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Dr.has(this) && (Dr.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Va(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Io(this), Wa(this);
    const n = Le, t = Yt;
    Le = this, Yt = !0;
    try {
      return this.fn();
    } finally {
      Ua(this), Le = n, Yt = t, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let n = this.deps; n; n = n.nextDep)
        go(n);
      this.deps = this.depsTail = void 0, Io(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Dr.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Ur(this) && this.run();
  }
  get dirty() {
    return Ur(this);
  }
}
let Ba = 0, gi, vi;
function Va(e, n = !1) {
  if (e.flags |= 8, n) {
    e.next = vi, vi = e;
    return;
  }
  e.next = gi, gi = e;
}
function ho() {
  Ba++;
}
function mo() {
  if (--Ba > 0)
    return;
  if (vi) {
    let n = vi;
    for (vi = void 0; n; ) {
      const t = n.next;
      n.next = void 0, n.flags &= -9, n = t;
    }
  }
  let e;
  for (; gi; ) {
    let n = gi;
    for (gi = void 0; n; ) {
      const t = n.next;
      if (n.next = void 0, n.flags &= -9, n.flags & 1)
        try {
          n.trigger();
        } catch (i) {
          e || (e = i);
        }
      n = t;
    }
  }
  if (e) throw e;
}
function Wa(e) {
  for (let n = e.deps; n; n = n.nextDep)
    n.version = -1, n.prevActiveLink = n.dep.activeLink, n.dep.activeLink = n;
}
function Ua(e) {
  let n, t = e.depsTail, i = t;
  for (; i; ) {
    const r = i.prevDep;
    i.version === -1 ? (i === t && (t = r), go(i), _l(i)) : n = i, i.dep.activeLink = i.prevActiveLink, i.prevActiveLink = void 0, i = r;
  }
  e.deps = n, e.depsTail = t;
}
function Ur(e) {
  for (let n = e.deps; n; n = n.nextDep)
    if (n.dep.version !== n.version || n.dep.computed && (Ya(n.dep.computed) || n.dep.version !== n.version))
      return !0;
  return !!e._dirty;
}
function Ya(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Di) || (e.globalVersion = Di, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Ur(e))))
    return;
  e.flags |= 2;
  const n = e.dep, t = Le, i = Yt;
  Le = e, Yt = !0;
  try {
    Wa(e);
    const r = e.fn(e._value);
    (n.version === 0 || on(r, e._value)) && (e.flags |= 128, e._value = r, n.version++);
  } catch (r) {
    throw n.version++, r;
  } finally {
    Le = t, Yt = i, Ua(e), e.flags &= -3;
  }
}
function go(e, n = !1) {
  const { dep: t, prevSub: i, nextSub: r } = e;
  if (i && (i.nextSub = r, e.prevSub = void 0), r && (r.prevSub = i, e.nextSub = void 0), t.subs === e && (t.subs = i, !i && t.computed)) {
    t.computed.flags &= -5;
    for (let a = t.computed.deps; a; a = a.nextDep)
      go(a, !0);
  }
  !n && !--t.sc && t.map && t.map.delete(t.key);
}
function _l(e) {
  const { prevDep: n, nextDep: t } = e;
  n && (n.nextDep = t, e.prevDep = void 0), t && (t.prevDep = n, e.nextDep = void 0);
}
let Yt = !0;
const Ka = [];
function ln() {
  Ka.push(Yt), Yt = !1;
}
function cn() {
  const e = Ka.pop();
  Yt = e === void 0 ? !0 : e;
}
function Io(e) {
  const { cleanup: n } = e;
  if (e.cleanup = void 0, n) {
    const t = Le;
    Le = void 0;
    try {
      n();
    } finally {
      Le = t;
    }
  }
}
let Di = 0;
class Cl {
  constructor(n, t) {
    this.sub = n, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class vo {
  // TODO isolatedDeclarations "__v_skip"
  constructor(n) {
    this.computed = n, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(n) {
    if (!Le || !Yt || Le === this.computed)
      return;
    let t = this.activeLink;
    if (t === void 0 || t.sub !== Le)
      t = this.activeLink = new Cl(Le, this), Le.deps ? (t.prevDep = Le.depsTail, Le.depsTail.nextDep = t, Le.depsTail = t) : Le.deps = Le.depsTail = t, Ga(t);
    else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
      const i = t.nextDep;
      i.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = i), t.prevDep = Le.depsTail, t.nextDep = void 0, Le.depsTail.nextDep = t, Le.depsTail = t, Le.deps === t && (Le.deps = i);
    }
    return t;
  }
  trigger(n) {
    this.version++, Di++, this.notify(n);
  }
  notify(n) {
    ho();
    try {
      for (let t = this.subs; t; t = t.prevSub)
        t.sub.notify() && t.sub.dep.notify();
    } finally {
      mo();
    }
  }
}
function Ga(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const n = e.dep.computed;
    if (n && !e.dep.subs) {
      n.flags |= 20;
      for (let i = n.deps; i; i = i.nextDep)
        Ga(i);
    }
    const t = e.dep.subs;
    t !== e && (e.prevSub = t, t && (t.nextSub = e)), e.dep.subs = e;
  }
}
const Yr = /* @__PURE__ */ new WeakMap(), $n = /* @__PURE__ */ Symbol(
  ""
), Kr = /* @__PURE__ */ Symbol(
  ""
), Ei = /* @__PURE__ */ Symbol(
  ""
);
function vt(e, n, t) {
  if (Yt && Le) {
    let i = Yr.get(e);
    i || Yr.set(e, i = /* @__PURE__ */ new Map());
    let r = i.get(t);
    r || (i.set(t, r = new vo()), r.map = i, r.key = t), r.track();
  }
}
function vn(e, n, t, i, r, a) {
  const s = Yr.get(e);
  if (!s) {
    Di++;
    return;
  }
  const c = (u) => {
    u && u.trigger();
  };
  if (ho(), n === "clear")
    s.forEach(c);
  else {
    const u = de(e), b = u && co(t);
    if (u && t === "length") {
      const m = Number(i);
      s.forEach((d, C) => {
        (C === "length" || C === Ei || !sn(C) && C >= m) && c(d);
      });
    } else
      switch ((t !== void 0 || s.has(void 0)) && c(s.get(t)), b && c(s.get(Ei)), n) {
        case "add":
          u ? b && c(s.get("length")) : (c(s.get($n)), Mn(e) && c(s.get(Kr)));
          break;
        case "delete":
          u || (c(s.get($n)), Mn(e) && c(s.get(Kr)));
          break;
        case "set":
          Mn(e) && c(s.get($n));
          break;
      }
  }
  mo();
}
function Kn(e) {
  const n = /* @__PURE__ */ Ie(e);
  return n === e || (vt(n, "iterate", Ei), /* @__PURE__ */ Bt(e)) ? n : /* @__PURE__ */ un(e) ? /* @__PURE__ */ Tn(e) ? n.map((t) => An(Vt(t))) : n.map(An) : n.map(Vt);
}
function pr(e) {
  return vt(e = /* @__PURE__ */ Ie(e), "iterate", Ei), e;
}
function tn(e, n) {
  return /* @__PURE__ */ un(e) ? An(/* @__PURE__ */ Tn(e) ? Vt(n) : n) : Vt(n);
}
const kl = {
  __proto__: null,
  [Symbol.iterator]() {
    return Er(this, Symbol.iterator, (e) => tn(this, e));
  },
  concat(...e) {
    return Kn(this).concat(
      ...e.map((n) => de(n) ? Kn(n) : n)
    );
  },
  entries() {
    return Er(this, "entries", (e) => (e[1] = tn(this, e[1]), e));
  },
  every(e, n) {
    return pn(this, "every", e, n, void 0, arguments);
  },
  filter(e, n) {
    return pn(
      this,
      "filter",
      e,
      n,
      (t) => t.map((i) => tn(this, i)),
      arguments
    );
  },
  find(e, n) {
    return pn(
      this,
      "find",
      e,
      n,
      (t) => tn(this, t),
      arguments
    );
  },
  findIndex(e, n) {
    return pn(this, "findIndex", e, n, void 0, arguments);
  },
  findLast(e, n) {
    return pn(
      this,
      "findLast",
      e,
      n,
      (t) => tn(this, t),
      arguments
    );
  },
  findLastIndex(e, n) {
    return pn(this, "findLastIndex", e, n, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, n) {
    return pn(this, "forEach", e, n, void 0, arguments);
  },
  includes(...e) {
    return Sr(this, "includes", e);
  },
  indexOf(...e) {
    return Sr(this, "indexOf", e);
  },
  join(e) {
    return Kn(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Sr(this, "lastIndexOf", e);
  },
  map(e, n) {
    return pn(this, "map", e, n, void 0, arguments);
  },
  pop() {
    return ui(this, "pop");
  },
  push(...e) {
    return ui(this, "push", e);
  },
  reduce(e, ...n) {
    return No(this, "reduce", e, n);
  },
  reduceRight(e, ...n) {
    return No(this, "reduceRight", e, n);
  },
  shift() {
    return ui(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, n) {
    return pn(this, "some", e, n, void 0, arguments);
  },
  splice(...e) {
    return ui(this, "splice", e);
  },
  toReversed() {
    return Kn(this).toReversed();
  },
  toSorted(e) {
    return Kn(this).toSorted(e);
  },
  toSpliced(...e) {
    return Kn(this).toSpliced(...e);
  },
  unshift(...e) {
    return ui(this, "unshift", e);
  },
  values() {
    return Er(this, "values", (e) => tn(this, e));
  }
};
function Er(e, n, t) {
  const i = pr(e), r = i[n], a = r.call(i);
  if (i !== e && !/* @__PURE__ */ Bt(e)) {
    if (a[Symbol.toStringTag] === "Array Iterator") {
      const s = Object.create(Object.getPrototypeOf(a));
      return s.next = () => Oo(a.next(), t), r !== za[n] && Object.defineProperties(s, {
        return: {
          get() {
            const c = a.return;
            return typeof c == "function" ? c.bind(a) : c;
          }
        },
        throw: {
          get() {
            const c = a.throw;
            return typeof c == "function" ? c.bind(a) : c;
          }
        }
      }), s;
    }
    a._next = a.next, a.next = () => Oo(a._next(), t);
  }
  return a;
}
function Oo(e, n) {
  return e.done || (e.value = n(e.value)), e;
}
const za = Array.prototype;
function pn(e, n, t, i, r, a) {
  const s = pr(e), c = s !== e && !/* @__PURE__ */ Bt(e), u = s[n];
  if (u !== za[n]) {
    const d = u.apply(e, a);
    return c ? Vt(d) : d;
  }
  let b = t;
  s !== e && (c ? b = function(d, C) {
    return t.call(this, tn(e, d), C, e);
  } : t.length > 2 && (b = function(d, C) {
    return t.call(this, d, C, e);
  }));
  const m = u.call(s, b, i);
  return c && r ? r(m) : m;
}
function No(e, n, t, i) {
  const r = pr(e), a = r !== e && !/* @__PURE__ */ Bt(e);
  let s = t, c = !1;
  r !== e && (a ? (c = i.length === 0, s = function(b, m, d) {
    return c && (c = !1, b = tn(e, b)), t.call(this, b, tn(e, m), d, e);
  }) : t.length > 3 && (s = function(b, m, d) {
    return t.call(this, b, m, d, e);
  }));
  const u = r[n](s, ...i);
  return c ? tn(e, u) : u;
}
function Sr(e, n, t) {
  const i = /* @__PURE__ */ Ie(e);
  vt(i, "iterate", Ei);
  const r = i[n](...t);
  return (r === -1 || r === !1) && /* @__PURE__ */ wo(t[0]) ? (t[0] = /* @__PURE__ */ Ie(t[0]), i[n](...t)) : r;
}
function ui(e, n, t = []) {
  ln(), ho();
  const i = (/* @__PURE__ */ Ie(e))[n].apply(e, t);
  return mo(), cn(), i;
}
const Dl = /* @__PURE__ */ so("__proto__,__v_isRef,__isVue"), Ja = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(sn)
);
function El(e) {
  sn(e) || (e = String(e));
  const n = /* @__PURE__ */ Ie(this);
  return vt(n, "has", e), n.hasOwnProperty(e);
}
class Qa {
  constructor(n = !1, t = !1) {
    this._isReadonly = n, this._isShallow = t;
  }
  get(n, t, i) {
    if (t === "__v_skip") return n.__v_skip;
    const r = this._isReadonly, a = this._isShallow;
    if (t === "__v_isReactive")
      return !r;
    if (t === "__v_isReadonly")
      return r;
    if (t === "__v_isShallow")
      return a;
    if (t === "__v_raw")
      return i === (r ? a ? Fl : ts : a ? es : Za).get(n) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(n) === Object.getPrototypeOf(i) ? n : void 0;
    const s = de(n);
    if (!r) {
      let u;
      if (s && (u = kl[t]))
        return u;
      if (t === "hasOwnProperty")
        return El;
    }
    const c = Reflect.get(
      n,
      t,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ bt(n) ? n : i
    );
    if ((sn(t) ? Ja.has(t) : Dl(t)) || (r || vt(n, "get", t), a))
      return c;
    if (/* @__PURE__ */ bt(c)) {
      const u = s && co(t) ? c : c.value;
      return r && Oe(u) ? /* @__PURE__ */ zr(u) : u;
    }
    return Oe(c) ? r ? /* @__PURE__ */ zr(c) : /* @__PURE__ */ Ni(c) : c;
  }
}
class Xa extends Qa {
  constructor(n = !1) {
    super(!1, n);
  }
  set(n, t, i, r) {
    let a = n[t];
    const s = de(n) && co(t);
    if (!this._isShallow) {
      const b = /* @__PURE__ */ un(a);
      if (!/* @__PURE__ */ Bt(i) && !/* @__PURE__ */ un(i) && (a = /* @__PURE__ */ Ie(a), i = /* @__PURE__ */ Ie(i)), !s && /* @__PURE__ */ bt(a) && !/* @__PURE__ */ bt(i))
        return b || (a.value = i), !0;
    }
    const c = s ? Number(t) < n.length : Ae(n, t), u = Reflect.set(
      n,
      t,
      i,
      /* @__PURE__ */ bt(n) ? n : r
    );
    return n === /* @__PURE__ */ Ie(r) && u && (c ? on(i, a) && vn(n, "set", t, i) : vn(n, "add", t, i)), u;
  }
  deleteProperty(n, t) {
    const i = Ae(n, t);
    n[t];
    const r = Reflect.deleteProperty(n, t);
    return r && i && vn(n, "delete", t, void 0), r;
  }
  has(n, t) {
    const i = Reflect.has(n, t);
    return (!sn(t) || !Ja.has(t)) && vt(n, "has", t), i;
  }
  ownKeys(n) {
    return vt(
      n,
      "iterate",
      de(n) ? "length" : $n
    ), Reflect.ownKeys(n);
  }
}
class Sl extends Qa {
  constructor(n = !1) {
    super(!0, n);
  }
  set(n, t) {
    return !0;
  }
  deleteProperty(n, t) {
    return !0;
  }
}
const Ml = /* @__PURE__ */ new Xa(), Tl = /* @__PURE__ */ new Sl(), Al = /* @__PURE__ */ new Xa(!0);
const Gr = (e) => e, $i = (e) => Reflect.getPrototypeOf(e);
function Rl(e, n, t) {
  return function(...i) {
    const r = this.__v_raw, a = /* @__PURE__ */ Ie(r), s = Mn(a), c = e === "entries" || e === Symbol.iterator && s, u = e === "keys" && s, b = r[e](...i), m = t ? Gr : n ? An : Vt;
    return !n && vt(
      a,
      "iterate",
      u ? Kr : $n
    ), ot(
      // inheriting all iterator properties
      Object.create(b),
      {
        // iterator protocol
        next() {
          const { value: d, done: C } = b.next();
          return C ? { value: d, done: C } : {
            value: c ? [m(d[0]), m(d[1])] : m(d),
            done: C
          };
        }
      }
    );
  };
}
function Bi(e) {
  return function(...n) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Pl(e, n) {
  const t = {
    get(r) {
      const a = this.__v_raw, s = /* @__PURE__ */ Ie(a), c = /* @__PURE__ */ Ie(r);
      e || (on(r, c) && vt(s, "get", r), vt(s, "get", c));
      const { has: u } = $i(s), b = n ? Gr : e ? An : Vt;
      if (u.call(s, r))
        return b(a.get(r));
      if (u.call(s, c))
        return b(a.get(c));
      a !== s && a.get(r);
    },
    get size() {
      const r = this.__v_raw;
      return !e && vt(/* @__PURE__ */ Ie(r), "iterate", $n), r.size;
    },
    has(r) {
      const a = this.__v_raw, s = /* @__PURE__ */ Ie(a), c = /* @__PURE__ */ Ie(r);
      return e || (on(r, c) && vt(s, "has", r), vt(s, "has", c)), r === c ? a.has(r) : a.has(r) || a.has(c);
    },
    forEach(r, a) {
      const s = this, c = s.__v_raw, u = /* @__PURE__ */ Ie(c), b = n ? Gr : e ? An : Vt;
      return !e && vt(u, "iterate", $n), c.forEach((m, d) => r.call(a, b(m), b(d), s));
    }
  };
  return ot(
    t,
    e ? {
      add: Bi("add"),
      set: Bi("set"),
      delete: Bi("delete"),
      clear: Bi("clear")
    } : {
      add(r) {
        const a = /* @__PURE__ */ Ie(this), s = $i(a), c = /* @__PURE__ */ Ie(r), u = !n && !/* @__PURE__ */ Bt(r) && !/* @__PURE__ */ un(r) ? c : r;
        return s.has.call(a, u) || on(r, u) && s.has.call(a, r) || on(c, u) && s.has.call(a, c) || (a.add(u), vn(a, "add", u, u)), this;
      },
      set(r, a) {
        !n && !/* @__PURE__ */ Bt(a) && !/* @__PURE__ */ un(a) && (a = /* @__PURE__ */ Ie(a));
        const s = /* @__PURE__ */ Ie(this), { has: c, get: u } = $i(s);
        let b = c.call(s, r);
        b || (r = /* @__PURE__ */ Ie(r), b = c.call(s, r));
        const m = u.call(s, r);
        return s.set(r, a), b ? on(a, m) && vn(s, "set", r, a) : vn(s, "add", r, a), this;
      },
      delete(r) {
        const a = /* @__PURE__ */ Ie(this), { has: s, get: c } = $i(a);
        let u = s.call(a, r);
        u || (r = /* @__PURE__ */ Ie(r), u = s.call(a, r)), c && c.call(a, r);
        const b = a.delete(r);
        return u && vn(a, "delete", r, void 0), b;
      },
      clear() {
        const r = /* @__PURE__ */ Ie(this), a = r.size !== 0, s = r.clear();
        return a && vn(
          r,
          "clear",
          void 0,
          void 0
        ), s;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((r) => {
    t[r] = Rl(r, e, n);
  }), t;
}
function bo(e, n) {
  const t = Pl(e, n);
  return (i, r, a) => r === "__v_isReactive" ? !e : r === "__v_isReadonly" ? e : r === "__v_isShallow" ? n : r === "__v_raw" ? i : Reflect.get(
    Ae(t, r) && r in i ? t : i,
    r,
    a
  );
}
const Il = {
  get: /* @__PURE__ */ bo(!1, !1)
}, Ol = {
  get: /* @__PURE__ */ bo(!1, !0)
}, Nl = {
  get: /* @__PURE__ */ bo(!0, !1)
};
const Za = /* @__PURE__ */ new WeakMap(), es = /* @__PURE__ */ new WeakMap(), ts = /* @__PURE__ */ new WeakMap(), Fl = /* @__PURE__ */ new WeakMap();
function Ll(e) {
  switch (e) {
    case "Object":
    case "Array":
      return 1;
    case "Map":
    case "Set":
    case "WeakMap":
    case "WeakSet":
      return 2;
    default:
      return 0;
  }
}
// @__NO_SIDE_EFFECTS__
function Ni(e) {
  return /* @__PURE__ */ un(e) ? e : yo(
    e,
    !1,
    Ml,
    Il,
    Za
  );
}
// @__NO_SIDE_EFFECTS__
function ns(e) {
  return yo(
    e,
    !1,
    Al,
    Ol,
    es
  );
}
// @__NO_SIDE_EFFECTS__
function zr(e) {
  return yo(
    e,
    !0,
    Tl,
    Nl,
    ts
  );
}
function yo(e, n, t, i, r) {
  if (!Oe(e) || e.__v_raw && !(n && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const a = r.get(e);
  if (a)
    return a;
  const s = Ll(ll(e));
  if (s === 0)
    return e;
  const c = new Proxy(
    e,
    s === 2 ? i : t
  );
  return r.set(e, c), c;
}
// @__NO_SIDE_EFFECTS__
function Tn(e) {
  return /* @__PURE__ */ un(e) ? /* @__PURE__ */ Tn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function un(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Bt(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function wo(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Ie(e) {
  const n = e && e.__v_raw;
  return n ? /* @__PURE__ */ Ie(n) : e;
}
function jl(e) {
  return !Ae(e, "__v_skip") && Object.isExtensible(e) && Fa(e, "__v_skip", !0), e;
}
const Vt = (e) => Oe(e) ? /* @__PURE__ */ Ni(e) : e, An = (e) => Oe(e) ? /* @__PURE__ */ zr(e) : e;
// @__NO_SIDE_EFFECTS__
function bt(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function st(e) {
  return is(e, !1);
}
// @__NO_SIDE_EFFECTS__
function ql(e) {
  return is(e, !0);
}
function is(e, n) {
  return /* @__PURE__ */ bt(e) ? e : new Hl(e, n);
}
class Hl {
  constructor(n, t) {
    this.dep = new vo(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? n : /* @__PURE__ */ Ie(n), this._value = t ? n : Vt(n), this.__v_isShallow = t;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(n) {
    const t = this._rawValue, i = this.__v_isShallow || /* @__PURE__ */ Bt(n) || /* @__PURE__ */ un(n);
    n = i ? n : /* @__PURE__ */ Ie(n), on(n, t) && (this._rawValue = n, this._value = i ? n : Vt(n), this.dep.trigger());
  }
}
function S(e) {
  return /* @__PURE__ */ bt(e) ? e.value : e;
}
const $l = {
  get: (e, n, t) => n === "__v_raw" ? e : S(Reflect.get(e, n, t)),
  set: (e, n, t, i) => {
    const r = e[n];
    return /* @__PURE__ */ bt(r) && !/* @__PURE__ */ bt(t) ? (r.value = t, !0) : Reflect.set(e, n, t, i);
  }
};
function rs(e) {
  return /* @__PURE__ */ Tn(e) ? e : new Proxy(e, $l);
}
class Bl {
  constructor(n, t, i) {
    this.fn = n, this.setter = t, this._value = void 0, this.dep = new vo(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Di - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = i;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Le !== this)
      return Va(this, !0), !0;
  }
  get value() {
    const n = this.dep.track();
    return Ya(this), n && (n.version = this.dep.version), this._value;
  }
  set value(n) {
    this.setter && this.setter(n);
  }
}
// @__NO_SIDE_EFFECTS__
function Vl(e, n, t = !1) {
  let i, r;
  return be(e) ? i = e : (i = e.get, r = e.set), new Bl(i, r, t);
}
const Vi = {}, Xi = /* @__PURE__ */ new WeakMap();
let Fn;
function Wl(e, n = !1, t = Fn) {
  if (t) {
    let i = Xi.get(t);
    i || Xi.set(t, i = []), i.push(e);
  }
}
function Ul(e, n, t = Fe) {
  const { immediate: i, deep: r, once: a, scheduler: s, augmentJob: c, call: u } = t, b = (j) => r ? j : /* @__PURE__ */ Bt(j) || r === !1 || r === 0 ? bn(j, 1) : bn(j);
  let m, d, C, E, z = !1, O = !1;
  if (/* @__PURE__ */ bt(e) ? (d = () => e.value, z = /* @__PURE__ */ Bt(e)) : /* @__PURE__ */ Tn(e) ? (d = () => b(e), z = !0) : de(e) ? (O = !0, z = e.some((j) => /* @__PURE__ */ Tn(j) || /* @__PURE__ */ Bt(j)), d = () => e.map((j) => {
    if (/* @__PURE__ */ bt(j))
      return j.value;
    if (/* @__PURE__ */ Tn(j))
      return b(j);
    if (be(j))
      return u ? u(j, 2) : j();
  })) : be(e) ? n ? d = u ? () => u(e, 2) : e : d = () => {
    if (C) {
      ln();
      try {
        C();
      } finally {
        cn();
      }
    }
    const j = Fn;
    Fn = m;
    try {
      return u ? u(e, 3, [E]) : e(E);
    } finally {
      Fn = j;
    }
  } : d = an, n && r) {
    const j = d, le = r === !0 ? 1 / 0 : r;
    d = () => bn(j(), le);
  }
  const ie = xl(), ee = () => {
    m.stop(), ie && ie.active && lo(ie.effects, m);
  };
  if (a && n) {
    const j = n;
    n = (...le) => {
      try {
        return j(...le);
      } finally {
        ee();
      }
    };
  }
  let H = O ? new Array(e.length).fill(Vi) : Vi;
  const $ = (j) => {
    if (!(!(m.flags & 1) || !m.dirty && !j))
      if (n) {
        const le = m.run();
        if (j || r || z || (O ? le.some((ke, me) => on(ke, H[me])) : on(le, H))) {
          const ke = Fn;
          ln();
          try {
            C && C(), Fn = m;
            const me = [
              le,
              // pass undefined as the old value when it's changed for the first time
              H === Vi ? void 0 : O && H[0] === Vi ? [] : H,
              E
            ];
            H = le, u ? u(n, 3, me) : (
              // @ts-expect-error
              n(...me)
            );
          } finally {
            Fn = ke, cn();
          }
        }
      } else
        m.run();
  };
  return c && c($), m = new $a(d), m.scheduler = s ? () => s($, !1) : $, E = (j) => Wl(j, !1, m), C = m.onStop = () => {
    const j = Xi.get(m);
    if (j) {
      if (u)
        u(j, 4);
      else
        for (const le of j) le();
      Xi.delete(m);
    }
  }, n ? i ? $(!0) : H = m.run() : s ? s($.bind(null, !0), !0) : m.run(), ee.pause = m.pause.bind(m), ee.resume = m.resume.bind(m), ee.stop = ee, ee;
}
function bn(e, n = 1 / 0, t) {
  if (n <= 0 || !Oe(e) || e.__v_skip || (t = t || /* @__PURE__ */ new Map(), (t.get(e) || 0) >= n))
    return e;
  if (t.set(e, n), n--, /* @__PURE__ */ bt(e))
    bn(e.value, n, t);
  else if (de(e))
    for (let i = 0; i < e.length; i++)
      bn(e[i], n, t);
  else if (ei(e) || Mn(e))
    e.forEach((i) => {
      bn(i, n, t);
    });
  else if (Oa(e)) {
    for (const i in e)
      bn(e[i], n, t);
    for (const i of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, i) && bn(e[i], n, t);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Fi(e, n, t, i) {
  try {
    return i ? e(...i) : e();
  } catch (r) {
    hr(r, n, t);
  }
}
function Kt(e, n, t, i) {
  if (be(e)) {
    const r = Fi(e, n, t, i);
    return r && Pa(r) && r.catch((a) => {
      hr(a, n, t, void 0, !0);
    }), r;
  }
  if (de(e)) {
    const r = [];
    for (let a = 0; a < e.length; a++)
      r.push(Kt(e[a], n, t, i));
    return r;
  }
}
function hr(e, n, t, i = !0, r = !1) {
  const a = n ? n.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: c } = n && n.appContext.config || Fe;
  if (n) {
    let u = n.parent;
    const b = n.proxy, m = `https://vuejs.org/error-reference/#runtime-${t}`;
    for (; u; ) {
      const d = u.ec;
      if (d && !u.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!r || u.scope.active)) {
        for (let C = 0; C < d.length; C++)
          if (d[C](e, b, m) === !1)
            return;
      }
      u = u.parent;
    }
    if (s) {
      ln(), Fi(s, null, 10, [
        e,
        b,
        m
      ]), cn();
      return;
    }
  }
  Yl(e, t, a, i, c);
}
function Yl(e, n, t, i = !0, r = !1) {
  if (r)
    throw e;
  console.error(e);
}
const Et = [];
let Wt = -1;
const nn = [];
let kn = null, zn = 0;
const os = /* @__PURE__ */ Promise.resolve();
let Zi = null;
function mr(e) {
  const n = Zi || os;
  return e ? n.then(this ? e.bind(this) : e) : n;
}
function Kl(e) {
  let n = Wt + 1, t = Et.length;
  for (; n < t; ) {
    const i = n + t >>> 1, r = Et[i], a = Si(r);
    a < e || a === e && r.flags & 2 ? n = i + 1 : t = i;
  }
  return n;
}
function xo(e) {
  if (!(e.flags & 1)) {
    const n = Si(e), t = Et[Et.length - 1];
    !t || // fast path when the job id is larger than the tail
    !(e.flags & 2) && n >= Si(t) ? Et.push(e) : Et.splice(Kl(n), 0, e), e.flags |= 1, as();
  }
}
function as() {
  Zi || (Zi = os.then(cs));
}
function Gl(e) {
  if (!de(e))
    kn && e.id === -1 ? kn.splice(zn + 1, 0, e) : e.flags & 1 || (nn.push(e), e.flags |= 1);
  else
    for (let n = 0; n < e.length; n++)
      nn.push(e[n]);
  as();
}
function ss(e, n, t, i = Wt + 1) {
  for (; i < Et.length; i++) {
    const r = Et[i];
    if (r && r.flags & 2) {
      if (e && r.id !== e.uid || n !== void 0 && !(r.id >= n))
        continue;
      Et.splice(i, 1), i = e ? i - 1 : Wt, r.flags & 4 && (r.flags &= -2), r(), r.flags & 4 || (r.flags &= -2);
    }
  }
}
function ls(e, n, t = 0) {
  if (nn.length) {
    let i = nn, r = 0;
    if (n) {
      i = [];
      for (let s = 0; s < nn.length; s++) {
        const c = nn[s];
        (c.i !== void 0 ? !c.i || c.i.uid < t : n.has(c)) ? nn[r++] = c : i.push(c);
      }
    }
    const a = [...new Set(i)].sort((s, c) => Si(s) - Si(c));
    if (nn.length = r, kn) {
      for (let s = 0; s < a.length; s++)
        kn.push(a[s]);
      return;
    }
    for (kn = a, zn = 0; zn < kn.length; zn++) {
      const s = kn[zn];
      s.flags & 4 && (s.flags &= -2), s.flags & 8 || s(), s.flags &= -2;
    }
    kn = null, zn = 0;
  }
}
let Mr = !1;
function zl(e, n) {
  if (Mr) {
    e();
    return;
  }
  const t = n === void 0 ? void 0 : new Set(nn);
  e(), Mr = !0;
  try {
    ss(void 0, n), ls(void 0, t, n);
  } finally {
    Mr = !1;
  }
}
const Si = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function cs(e) {
  try {
    for (Wt = 0; Wt < Et.length; Wt++) {
      const n = Et[Wt];
      n && !(n.flags & 8) && (n.flags & 4 && (n.flags &= -2), Fi(
        n,
        n.i,
        n.i ? 15 : 14
      ), n.flags & 4 || (n.flags &= -2));
    }
  } finally {
    for (; Wt < Et.length; Wt++) {
      const n = Et[Wt];
      n && (n.flags &= -2);
    }
    Wt = -1, Et.length = 0, ls(), Zi = null, (Et.length || nn.length) && cs();
  }
}
let $t = null, us = null;
function er(e) {
  const n = $t;
  return $t = e, us = e && e.type.__scopeId || null, n;
}
function Jl(e, n = $t, t) {
  if (!n || e._n)
    return e;
  const i = (...r) => {
    i._d && ir(-1);
    const a = er(n), s = Bn.length;
    let c;
    try {
      c = e(...r);
    } finally {
      for (let u = Bn.length; u > s; u--) Ns();
      er(a), i._d && ir(1);
    }
    return c;
  };
  return i._n = !0, i._c = !0, i._d = !0, i;
}
function Fo(e, n) {
  if ($t === null)
    return e;
  const t = yr($t), i = e.dirs || (e.dirs = []);
  for (let r = 0; r < n.length; r++) {
    let [a, s, c, u = Fe] = n[r];
    a && (be(a) && (a = {
      mounted: a,
      updated: a
    }), a.deep && bn(s), i.push({
      dir: a,
      instance: t,
      value: s,
      oldValue: void 0,
      arg: c,
      modifiers: u
    }));
  }
  return e;
}
function On(e, n, t, i) {
  let r = e;
  if (i === "beforeMount")
    e._mount = e;
  else if (i === "beforeUpdate") {
    const c = n && n._mount;
    c && (c._latest = e, e._mount = c);
  } else if (i === "mounted") {
    const c = e._latest;
    e._mount = e._latest = void 0, c && (r = c, c._mount = void 0);
  }
  const a = r.dirs, s = n && n.dirs;
  for (let c = 0; c < a.length; c++) {
    let u = a[c];
    s ? u.oldValue = s[c].value : i === "mounted" && u.oldValue !== void 0 && (u = ot({}, u, { oldValue: void 0 }));
    let b = u.dir[i];
    b && (ln(), Kt(b, t, 8, [
      e.el,
      u,
      r,
      n
    ]), cn());
  }
}
function zi(e, n) {
  if (St) {
    let t = St.provides;
    const i = St.parent && St.parent.provides;
    i === t && (t = St.provides = Object.create(i)), t[e] = n;
  }
}
function yn(e, n, t = !1) {
  const i = Gc();
  if (i || Qn) {
    let r = Qn ? Qn._context.provides : i ? i.parent == null || i.ce ? i.vnode.appContext && i.vnode.appContext.provides : i.parent.provides : void 0;
    if (r && e in r)
      return r[e];
    if (arguments.length > 1)
      return t && be(n) ? n.call(i && i.proxy) : n;
  }
}
const Ql = /* @__PURE__ */ Symbol.for("v-scx"), Xl = () => yn(Ql);
function Ji(e, n, t) {
  return ds(e, n, t);
}
function ds(e, n, t = Fe) {
  const { immediate: i, deep: r, flush: a, once: s } = t, c = ot({}, t), u = n && i || !n && a !== "post";
  let b;
  if (Pi) {
    if (a === "sync") {
      const E = Xl();
      b = E.__watcherHandles || (E.__watcherHandles = []);
    } else if (!u) {
      const E = () => {
      };
      return E.stop = an, E.resume = an, E.pause = an, E;
    }
  }
  const m = St;
  c.call = (E, z, O) => Kt(E, m, z, O);
  let d = !1;
  a === "post" ? c.scheduler = (E) => {
    E.i = m, kt(E, m && m.suspense);
  } : a !== "sync" && (d = !0, c.scheduler = (E, z) => {
    z ? E() : xo(E);
  }), c.augmentJob = (E) => {
    n && (E.flags |= 4), d && (E.flags |= 2, m && (E.id = m.uid, E.i = m));
  };
  const C = Ul(e, n, c);
  return Pi && (b ? b.push(C) : u && C()), C;
}
function Zl(e, n, t) {
  const i = this.proxy, r = Ge(e) ? e.includes(".") ? fs(i, e) : () => i[e] : e.bind(i, i);
  let a;
  be(n) ? a = n : (a = n.handler, t = n);
  const s = Li(this), c = ds(r, a.bind(i), t);
  return s(), c;
}
function fs(e, n) {
  const t = n.split(".");
  return () => {
    let i = e;
    for (let r = 0; r < t.length && i; r++)
      i = i[t[r]];
    return i;
  };
}
const ec = /* @__PURE__ */ Symbol("_vte"), gr = (e) => e.__isTeleport, Tr = /* @__PURE__ */ Symbol("_leaveCb");
function tc(e) {
  let n = e[0];
  if (e.length > 1) {
    for (const t of e)
      if (t.type !== Gt) {
        n = t;
        break;
      }
  }
  return n;
}
function ps(e) {
  if (!_o(e))
    return gr(e.type) && e.children ? tc(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: n, children: t } = e;
  if (t) {
    if (n & 16)
      return t[0];
    if (n & 32 && be(t.default))
      return t.default();
  }
}
function bi(e, n) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = n;
    const t = e.component.subTree;
    bi(
      gr(t.type) && ps(t) || t,
      n
    );
  } else if (e.shapeFlag & 128) {
    const t = e.suspense;
    if (t) {
      const i = t.isHydrating ? t.pendingBranch : t.activeBranch;
      i && bi(i, n.clone(i));
    } else
      e.ssContent.transition = n.clone(e.ssContent), e.ssFallback.transition = n.clone(e.ssFallback);
  } else if (e.transition = n, e.type === lt && de(e.children)) {
    const t = _s(e.children, !1);
    t && bi(t, n);
  }
}
function Jr(e) {
  if (e.component)
    return Jr(e.component.subTree);
  if (e.type === lt) {
    const n = de(e.children) && _s(e.children, !1);
    return n ? Jr(n) : void 0;
  }
  if (e.type !== Gt)
    return e;
}
// @__NO_SIDE_EFFECTS__
function Mt(e, n) {
  return be(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    ot({ name: e.name }, n, { setup: e })
  ) : e;
}
function hs(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Lo(e, n) {
  let t;
  return !!((t = Object.getOwnPropertyDescriptor(e, n)) && !t.configurable);
}
const tr = /* @__PURE__ */ new WeakMap();
function yi(e, n, t, i, r = !1) {
  if (de(e)) {
    e.forEach(
      (O, ie) => yi(
        O,
        n && (de(n) ? n[ie] : n),
        t,
        i,
        r
      )
    );
    return;
  }
  if (wi(i) && !r) {
    i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && yi(e, n, t, i.component.subTree);
    return;
  }
  const a = i.shapeFlag & 4 ? yr(i.component) : i.el, s = r ? null : a, { i: c, r: u } = e, b = n && n.r, m = c.refs === Fe ? c.refs = {} : c.refs, d = c.setupState, C = /* @__PURE__ */ Ie(d), E = d === Fe ? Ra : (O) => Lo(m, O) ? !1 : Ae(C, O), z = (O, ie) => !(ie && Lo(m, ie));
  if (b != null && b !== u) {
    if (jo(n), Ge(b))
      m[b] = null, E(b) && (d[b] = null);
    else if (/* @__PURE__ */ bt(b)) {
      const O = n;
      z(b, O.k) && (b.value = null), O.k && (m[O.k] = null);
    }
  }
  if (be(u))
    Fi(u, c, 12, [s, m]);
  else {
    const O = Ge(u), ie = /* @__PURE__ */ bt(u);
    if (O || ie) {
      const ee = () => {
        if (e.f) {
          const H = O ? E(u) ? d[u] : m[u] : z() || !e.k ? u.value : m[e.k];
          if (r)
            de(H) && lo(H, a);
          else if (de(H))
            H.includes(a) || H.push(a);
          else if (O)
            m[u] = [a], E(u) && (d[u] = m[u]);
          else {
            const $ = [a];
            z(u, e.k) && (u.value = $), e.k && (m[e.k] = $);
          }
        } else O ? (m[u] = s, E(u) && (d[u] = s)) : ie && (z(u, e.k) && (u.value = s), e.k && (m[e.k] = s));
      };
      if (s) {
        const H = () => {
          ee(), tr.delete(e);
        };
        H.id = -1, tr.set(e, H), kt(H, t);
      } else
        jo(e), ee();
    }
  }
}
function jo(e) {
  const n = tr.get(e);
  n && (n.flags |= 8, tr.delete(e));
}
fr().requestIdleCallback;
fr().cancelIdleCallback;
const wi = (e) => !!e.type.__asyncLoader, _o = (e) => e.type.__isKeepAlive;
function nc(e, n) {
  ms(e, "a", n);
}
function ic(e, n) {
  ms(e, "da", n);
}
function ms(e, n, t = St) {
  const i = e.__wdc || (e.__wdc = () => {
    let r = t;
    for (; r; ) {
      if (r.isDeactivated)
        return;
      r = r.parent;
    }
    return e();
  });
  if (Mi(n, i, t), t) {
    let r = t.parent;
    for (; r && r.parent; )
      _o(r.parent.vnode) && rc(i, n, t, r), r = r.parent;
  }
}
function rc(e, n, t, i) {
  const r = Mi(
    n,
    e,
    i,
    !0
    /* prepend */
  ), a = Mi(
    "um",
    () => lo(i[n], r),
    t
  );
  a.flags = 16;
}
function Mi(e, n, t = St, i = !1) {
  if (t) {
    const r = t[e] || (t[e] = []), a = n.__weh || (n.__weh = (...s) => {
      ln();
      const c = Li(t), u = Kt(n, t, e, s);
      return c(), cn(), u;
    });
    return i ? r.unshift(a) : r.push(a), a;
  }
}
const wn = (e) => (n, t = St) => {
  (!Pi || e === "sp") && Mi(e, (...i) => n(...i), t);
}, oc = wn("bm"), gs = wn("m"), ac = wn(
  "bu"
), sc = wn("u"), vs = wn(
  "bum"
), lc = wn("um"), cc = wn(
  "sp"
), uc = wn("rtg"), dc = wn("rtc");
function fc(e, n = St) {
  Mi("ec", e, n);
}
const pc = /* @__PURE__ */ Symbol.for("v-ndc");
function qo(e, n, t, i) {
  let r;
  const a = t, s = de(e);
  if (s || Ge(e)) {
    const c = s && /* @__PURE__ */ Tn(e);
    let u = !1, b = !1;
    c && (u = !/* @__PURE__ */ Bt(e), b = /* @__PURE__ */ un(e), e = pr(e)), r = new Array(e.length);
    for (let m = 0, d = e.length; m < d; m++)
      r[m] = n(
        u ? b ? An(Vt(e[m])) : Vt(e[m]) : e[m],
        m,
        void 0,
        a
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      r = [];
    else {
      r = new Array(e);
      for (let c = 0; c < e; c++)
        r[c] = n(c + 1, c, void 0, a);
    }
  else if (Oe(e))
    if (e[Symbol.iterator])
      r = Array.from(
        e,
        (c, u) => n(c, u, void 0, a)
      );
    else {
      const c = Object.keys(e);
      r = new Array(c.length);
      for (let u = 0, b = c.length; u < b; u++) {
        const m = c[u];
        r[u] = n(e[m], m, u, a);
      }
    }
  else
    r = [];
  return r;
}
const Qr = (e) => e ? qs(e) ? yr(e) : Qr(e.parent) : null, xi = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ ot(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => Qr(e.parent),
    $root: (e) => Qr(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => ys(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      xo(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = mr.bind(e.proxy)),
    $watch: (e) => Zl.bind(e)
  })
), Ar = (e, n) => e !== Fe && !e.__isScriptSetup && Ae(e, n), hc = {
  get({ _: e }, n) {
    if (n === "__v_skip")
      return !0;
    const { ctx: t, setupState: i, data: r, props: a, accessCache: s, type: c, appContext: u } = e;
    if (n[0] !== "$") {
      const C = s[n];
      if (C !== void 0)
        switch (C) {
          case 1:
            return i[n];
          case 2:
            return r[n];
          case 4:
            return t[n];
          case 3:
            return a[n];
        }
      else {
        if (Ar(i, n))
          return s[n] = 1, i[n];
        if (r !== Fe && Ae(r, n))
          return s[n] = 2, r[n];
        if (Ae(a, n))
          return s[n] = 3, a[n];
        if (t !== Fe && Ae(t, n))
          return s[n] = 4, t[n];
        Xr && (s[n] = 0);
      }
    }
    const b = xi[n];
    let m, d;
    if (b)
      return n === "$attrs" && vt(e.attrs, "get", ""), b(e);
    if (
      // css module (injected by vue-loader)
      (m = c.__cssModules) && (m = m[n])
    )
      return m;
    if (t !== Fe && Ae(t, n))
      return s[n] = 4, t[n];
    if (
      // global properties
      d = u.config.globalProperties, Ae(d, n)
    )
      return d[n];
  },
  set({ _: e }, n, t) {
    const { data: i, setupState: r, ctx: a } = e;
    return Ar(r, n) ? (r[n] = t, !0) : i !== Fe && Ae(i, n) ? (i[n] = t, !0) : Ae(e.props, n) || n[0] === "$" && n.slice(1) in e ? !1 : (a[n] = t, !0);
  },
  has({
    _: { data: e, setupState: n, accessCache: t, ctx: i, appContext: r, props: a, type: s }
  }, c) {
    let u;
    return !!(t[c] || e !== Fe && c[0] !== "$" && Ae(e, c) || Ar(n, c) || Ae(a, c) || Ae(i, c) || Ae(xi, c) || Ae(r.config.globalProperties, c) || (u = s.__cssModules) && u[c]);
  },
  defineProperty(e, n, t) {
    return t.get != null ? e._.accessCache[n] = 0 : Ae(t, "value") && this.set(e, n, t.value, null), Reflect.defineProperty(e, n, t);
  }
};
function Ho(e) {
  return de(e) ? e.reduce(
    (n, t) => (n[t] = null, n),
    {}
  ) : e;
}
let Xr = !0;
function mc(e) {
  const n = ys(e), t = e.proxy, i = e.ctx;
  Xr = !1, n.beforeCreate && $o(n.beforeCreate, e, "bc");
  const {
    // state
    data: r,
    computed: a,
    methods: s,
    watch: c,
    provide: u,
    inject: b,
    // lifecycle
    created: m,
    beforeMount: d,
    mounted: C,
    beforeUpdate: E,
    updated: z,
    activated: O,
    deactivated: ie,
    beforeDestroy: ee,
    beforeUnmount: H,
    destroyed: $,
    unmounted: j,
    render: le,
    renderTracked: ke,
    renderTriggered: me,
    errorCaptured: $e,
    serverPrefetch: at,
    // public API
    expose: Be,
    inheritAttrs: yt,
    // assets
    components: ze,
    directives: Ve,
    filters: Je
  } = n;
  if (b && gc(b, i, null), s)
    for (const Z in s) {
      const _e = s[Z];
      be(_e) && (i[Z] = _e.bind(t));
    }
  if (r) {
    const Z = r.call(t, t);
    Oe(Z) && (e.data = /* @__PURE__ */ Ni(Z));
  }
  if (Xr = !0, a)
    for (const Z in a) {
      const _e = a[Z], je = be(_e) ? _e.bind(t, t) : be(_e.get) ? _e.get.bind(t, t) : an, Tt = !be(_e) && be(_e.set) ? _e.set.bind(t) : an, Ze = Ht({
        get: je,
        set: Tt
      });
      Object.defineProperty(i, Z, {
        enumerable: !0,
        configurable: !0,
        get: () => Ze.value,
        set: (We) => Ze.value = We
      });
    }
  if (c)
    for (const Z in c)
      bs(c[Z], i, t, Z);
  if (u) {
    const Z = be(u) ? u.call(t) : u;
    Reflect.ownKeys(Z).forEach((_e) => {
      zi(_e, Z[_e]);
    });
  }
  m && $o(m, e, "c");
  function ne(Z, _e) {
    de(_e) ? _e.forEach((je) => Z(je.bind(t))) : _e && Z(_e.bind(t));
  }
  if (ne(oc, d), ne(gs, C), ne(ac, E), ne(sc, z), ne(nc, O), ne(ic, ie), ne(fc, $e), ne(dc, ke), ne(uc, me), ne(vs, H), ne(lc, j), ne(cc, at), de(Be))
    if (Be.length) {
      const Z = e.exposed || (e.exposed = {});
      Be.forEach((_e) => {
        Object.defineProperty(Z, _e, {
          get: () => t[_e],
          set: (je) => t[_e] = je,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  le && e.render === an && (e.render = le), yt != null && (e.inheritAttrs = yt), ze && (e.components = ze), Ve && (e.directives = Ve), at && hs(e);
}
function gc(e, n, t = an) {
  de(e) && (e = Zr(e));
  for (const i in e) {
    const r = e[i];
    let a;
    Oe(r) ? "default" in r ? a = yn(
      r.from || i,
      r.default,
      !0
    ) : a = yn(r.from || i) : a = yn(r), /* @__PURE__ */ bt(a) ? Object.defineProperty(n, i, {
      enumerable: !0,
      configurable: !0,
      get: () => a.value,
      set: (s) => a.value = s
    }) : n[i] = a;
  }
}
function $o(e, n, t) {
  Kt(
    de(e) ? e.map((i) => i.bind(n.proxy)) : e.bind(n.proxy),
    n,
    t
  );
}
function bs(e, n, t, i) {
  let r = i.includes(".") ? fs(t, i) : () => t[i];
  if (Ge(e)) {
    const a = n[e];
    be(a) && Ji(r, a);
  } else if (be(e))
    Ji(r, e.bind(t));
  else if (Oe(e))
    if (de(e))
      e.forEach((a) => bs(a, n, t, i));
    else {
      const a = be(e.handler) ? e.handler.bind(t) : n[e.handler];
      be(a) && Ji(r, a, e);
    }
}
function ys(e) {
  const n = e.type, { mixins: t, extends: i } = n, {
    mixins: r,
    optionsCache: a,
    config: { optionMergeStrategies: s }
  } = e.appContext, c = a.get(n);
  let u;
  return c ? u = c : !r.length && !t && !i ? u = n : (u = {}, r.length && r.forEach(
    (b) => nr(u, b, s, !0)
  ), nr(u, n, s)), Oe(n) && a.set(n, u), u;
}
function nr(e, n, t, i = !1) {
  const { mixins: r, extends: a } = n;
  a && nr(e, a, t, !0), r && r.forEach(
    (s) => nr(e, s, t, !0)
  );
  for (const s in n)
    if (!(i && s === "expose")) {
      const c = vc[s] || t && t[s];
      e[s] = c ? c(e[s], n[s]) : n[s];
    }
  return e;
}
const vc = {
  data: Bo,
  props: Vo,
  emits: Vo,
  // objects
  methods: pi,
  computed: pi,
  // lifecycle
  beforeCreate: Ct,
  created: Ct,
  beforeMount: Ct,
  mounted: Ct,
  beforeUpdate: Ct,
  updated: Ct,
  beforeDestroy: Ct,
  beforeUnmount: Ct,
  destroyed: Ct,
  unmounted: Ct,
  activated: Ct,
  deactivated: Ct,
  errorCaptured: Ct,
  serverPrefetch: Ct,
  // assets
  components: pi,
  directives: pi,
  // watch
  watch: yc,
  // provide / inject
  provide: Bo,
  inject: bc
};
function Bo(e, n) {
  return n ? e ? function() {
    return ot(
      be(e) ? e.call(this, this) : e,
      be(n) ? n.call(this, this) : n
    );
  } : n : e;
}
function bc(e, n) {
  return pi(Zr(e), Zr(n));
}
function Zr(e) {
  if (de(e)) {
    const n = {};
    for (let t = 0; t < e.length; t++)
      n[e[t]] = e[t];
    return n;
  }
  return e;
}
function Ct(e, n) {
  return e ? [...new Set([].concat(e, n))] : n;
}
function pi(e, n) {
  return e ? ot(/* @__PURE__ */ Object.create(null), e, n) : n;
}
function Vo(e, n) {
  return e ? de(e) && de(n) ? [.../* @__PURE__ */ new Set([...e, ...n])] : ot(
    /* @__PURE__ */ Object.create(null),
    Ho(e),
    Ho(n ?? {})
  ) : n;
}
function yc(e, n) {
  if (!e) return n;
  if (!n) return e;
  const t = ot(/* @__PURE__ */ Object.create(null), e);
  for (const i in n)
    t[i] = Ct(e[i], n[i]);
  return t;
}
function ws() {
  return {
    app: null,
    config: {
      isNativeTag: Ra,
      performance: !1,
      globalProperties: {},
      optionMergeStrategies: {},
      errorHandler: void 0,
      warnHandler: void 0,
      compilerOptions: {}
    },
    mixins: [],
    components: {},
    directives: {},
    provides: /* @__PURE__ */ Object.create(null),
    optionsCache: /* @__PURE__ */ new WeakMap(),
    propsCache: /* @__PURE__ */ new WeakMap(),
    emitsCache: /* @__PURE__ */ new WeakMap()
  };
}
let wc = 0;
function xc(e, n) {
  return function(i, r = null) {
    be(i) || (i = ot({}, i)), r != null && !Oe(r) && (r = null);
    const a = ws(), s = /* @__PURE__ */ new WeakSet(), c = [];
    let u = !1;
    const b = a.app = {
      _uid: wc++,
      _component: i,
      _props: r,
      _container: null,
      _context: a,
      _instance: null,
      version: eu,
      get config() {
        return a.config;
      },
      set config(m) {
      },
      use(m, ...d) {
        return s.has(m) || (m && be(m.install) ? (s.add(m), m.install(b, ...d)) : be(m) && (s.add(m), m(b, ...d))), b;
      },
      mixin(m) {
        return a.mixins.includes(m) || a.mixins.push(m), b;
      },
      component(m, d) {
        return d ? (a.components[m] = d, b) : a.components[m];
      },
      directive(m, d) {
        return d ? (a.directives[m] = d, b) : a.directives[m];
      },
      mount(m, d, C) {
        if (!u) {
          const E = b._ceVNode || Ke(i, r);
          return E.appContext = a, C === !0 ? C = "svg" : C === !1 && (C = void 0), e(E, m, C), u = !0, b._container = m, m.__vue_app__ = b, yr(E.component);
        }
      },
      onUnmount(m) {
        c.push(m);
      },
      unmount() {
        u && (Kt(
          c,
          b._instance,
          16
        ), e(null, b._container), delete b._container.__vue_app__);
      },
      provide(m, d) {
        return a.provides[m] = d, b;
      },
      runWithContext(m) {
        const d = Qn;
        Qn = b;
        try {
          return m();
        } finally {
          Qn = d;
        }
      }
    };
    return b;
  };
}
let Qn = null;
const _c = (e, n) => n === "modelValue" || n === "model-value" ? e.modelModifiers : e[`${n}Modifiers`] || e[`${Ut(n)}Modifiers`] || e[`${Vn(n)}Modifiers`];
function Cc(e, n, ...t) {
  if (e.isUnmounted) return;
  const i = e.vnode.props || Fe;
  let r = t;
  const a = n.startsWith("update:"), s = a && _c(i, n.slice(7));
  s && (s.trim && (r = t.map((m) => Ge(m) ? m.trim() : m)), s.number && (r = r.map(uo)));
  let c, u = i[c = Cr(n)] || // also try camelCase event handler (#2249)
  i[c = Cr(Ut(n))];
  !u && a && (u = i[c = Cr(Vn(n))]), u && Kt(
    u,
    e,
    6,
    r
  );
  const b = i[c + "Once"];
  if (b) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[c])
      return;
    e.emitted[c] = !0, Kt(
      b,
      e,
      6,
      r
    );
  }
}
const kc = /* @__PURE__ */ new WeakMap();
function xs(e, n, t = !1) {
  const i = t ? kc : n.emitsCache, r = i.get(e);
  if (r !== void 0)
    return r;
  const a = e.emits;
  let s = {}, c = !1;
  if (!be(e)) {
    const u = (b) => {
      const m = xs(b, n, !0);
      m && (c = !0, ot(s, m));
    };
    !t && n.mixins.length && n.mixins.forEach(u), e.extends && u(e.extends), e.mixins && e.mixins.forEach(u);
  }
  return !a && !c ? (Oe(e) && i.set(e, null), null) : (de(a) ? a.forEach((u) => s[u] = null) : ot(s, a), Oe(e) && i.set(e, s), s);
}
function vr(e, n) {
  return !e || !cr(n) ? !1 : (n = n.slice(2), n = n === "Once" ? n : n.replace(/Once$/, ""), Ae(e, n[0].toLowerCase() + n.slice(1)) || Ae(e, Vn(n)) || Ae(e, n));
}
function Wo(e) {
  const {
    type: n,
    vnode: t,
    proxy: i,
    withProxy: r,
    propsOptions: [a],
    slots: s,
    attrs: c,
    emit: u,
    render: b,
    renderCache: m,
    props: d,
    data: C,
    setupState: E,
    ctx: z,
    inheritAttrs: O
  } = e, ie = er(e);
  let ee, H;
  try {
    if (t.shapeFlag & 4) {
      const j = r || i, le = j;
      ee = rn(
        b.call(
          le,
          j,
          m,
          d,
          E,
          C,
          z
        )
      ), H = c;
    } else {
      const j = n;
      ee = rn(
        j.length > 1 ? j(
          d,
          { attrs: c, slots: s, emit: u }
        ) : j(
          d,
          null
        )
      ), H = n.props ? c : Dc(c);
    }
  } catch (j) {
    Bn.length = 0, hr(j, e, 1), ee = Ke(Gt);
  }
  let $ = ee;
  if (H && O !== !1) {
    const j = Object.keys(H), { shapeFlag: le } = $;
    j.length && le & 7 && (a && j.some(ur) && (H = Ec(
      H,
      a
    )), $ = ti($, H, !1, !0));
  }
  if (t.dirs && ($ = ti($, null, !1, !0), $.dirs = $.dirs ? $.dirs.concat(t.dirs) : t.dirs), t.transition) {
    const j = gr($.type) && ps($) || $;
    bi(j, t.transition);
  }
  return ee = $, er(ie), ee;
}
function _s(e, n = !0) {
  let t;
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    if (Ai(r)) {
      if (r.type !== Gt || r.children === "v-if") {
        if (t)
          return;
        t = r;
      }
    } else
      return;
  }
  return t;
}
const Dc = (e) => {
  let n;
  for (const t in e)
    (t === "class" || t === "style" || cr(t)) && ((n || (n = {}))[t] = e[t]);
  return n;
}, Ec = (e, n) => {
  const t = {};
  for (const i in e)
    (!ur(i) || !(i.slice(9) in n)) && (t[i] = e[i]);
  return t;
};
function Sc(e, n, t) {
  const { props: i, children: r, component: a } = e, { props: s, children: c, patchFlag: u } = n, b = a.emitsOptions;
  if (n.dirs || n.transition)
    return !0;
  if (t && u >= 0) {
    if (u & 1024)
      return !0;
    if (u & 16)
      return i ? Uo(i, s, b) : !!s;
    if (u & 8) {
      const m = n.dynamicProps;
      for (let d = 0; d < m.length; d++) {
        const C = m[d];
        if (Cs(s, i, C) && !vr(b, C))
          return !0;
      }
    }
  } else
    return (r || c) && (!c || !c.$stable) ? !0 : i === s ? !1 : i ? s ? Uo(i, s, b) : !0 : !!s;
  return !1;
}
function Uo(e, n, t) {
  const i = Object.keys(n);
  if (i.length !== Object.keys(e).length)
    return !0;
  for (let r = 0; r < i.length; r++) {
    const a = i[r];
    if (!Ae(e, a) || Cs(n, e, a) && !vr(t, a))
      return !0;
  }
  return !1;
}
function Cs(e, n, t) {
  const i = e[t], r = n[t];
  return t === "style" && Oe(i) && Oe(r) ? !oi(i, r) : i !== r;
}
function Mc({ vnode: e, parent: n, suspense: t }, i) {
  for (; n; ) {
    const r = n.subTree;
    if (r.suspense && r.suspense.activeBranch === e && (r.suspense.vnode.el = r.el = i, e = r), r === e)
      (e = n.vnode).el = i, n = n.parent;
    else
      break;
  }
  t && t.activeBranch === e && (t.vnode.el = i);
}
const ks = {}, Ds = () => Object.create(ks), Es = (e) => Object.getPrototypeOf(e) === ks;
function Tc(e, n, t, i = !1) {
  const r = {}, a = Ds();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Ss(e, n, r, a);
  for (const s in e.propsOptions[0])
    s in r || (r[s] = void 0);
  t ? e.props = i ? r : /* @__PURE__ */ ns(r) : e.type.props ? e.props = r : e.props = a, e.attrs = a;
}
function Ac(e, n, t, i) {
  const {
    props: r,
    attrs: a,
    vnode: { patchFlag: s }
  } = e, c = /* @__PURE__ */ Ie(r), [u] = e.propsOptions;
  let b = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (i || s > 0) && !(s & 16)
  ) {
    if (s & 8) {
      const m = e.vnode.dynamicProps;
      for (let d = 0; d < m.length; d++) {
        let C = m[d];
        if (vr(e.emitsOptions, C))
          continue;
        const E = n[C];
        if (u)
          if (Ae(a, C))
            E !== a[C] && (a[C] = E, b = !0);
          else {
            const z = Ut(C);
            r[z] = eo(
              u,
              c,
              z,
              E,
              e,
              !1
            );
          }
        else
          E !== a[C] && (a[C] = E, b = !0);
      }
    }
  } else {
    Ss(e, n, r, a) && (b = !0);
    let m;
    for (const d in c)
      (!n || // for camelCase
      !Ae(n, d) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((m = Vn(d)) === d || !Ae(n, m))) && (u ? t && // for camelCase
      (t[d] !== void 0 || // for kebab-case
      t[m] !== void 0) && (r[d] = eo(
        u,
        c,
        d,
        void 0,
        e,
        !0
      )) : delete r[d]);
    if (a !== c)
      for (const d in a)
        (!n || !Ae(n, d)) && (delete a[d], b = !0);
  }
  b && vn(e.attrs, "set", "");
}
function Ss(e, n, t, i) {
  const [r, a] = e.propsOptions;
  let s = !1, c;
  if (n)
    for (let u in n) {
      if (mi(u))
        continue;
      const b = n[u];
      let m;
      r && Ae(r, m = Ut(u)) ? !a || !a.includes(m) ? t[m] = b : (c || (c = {}))[m] = b : vr(e.emitsOptions, u) || (!(u in i) || b !== i[u]) && (i[u] = b, s = !0);
    }
  if (a) {
    const u = /* @__PURE__ */ Ie(t), b = c || Fe;
    for (let m = 0; m < a.length; m++) {
      const d = a[m];
      t[d] = eo(
        r,
        u,
        d,
        b[d],
        e,
        !Ae(b, d)
      );
    }
  }
  return s;
}
function eo(e, n, t, i, r, a) {
  const s = e[t];
  if (s != null) {
    const c = Ae(s, "default");
    if (c && i === void 0) {
      const u = s.default;
      if (s.type !== Function && !s.skipFactory && be(u)) {
        const { propsDefaults: b } = r;
        if (t in b)
          i = b[t];
        else {
          const m = Li(r);
          i = b[t] = u.call(
            null,
            n
          ), m();
        }
      } else
        i = u;
      r.ce && r.ce._setProp(t, i);
    }
    s[
      0
      /* shouldCast */
    ] && (a && !c ? i = !1 : s[
      1
      /* shouldCastTrue */
    ] && (i === "" || i === Vn(t)) && (i = !0));
  }
  return i;
}
const Rc = /* @__PURE__ */ new WeakMap();
function Ms(e, n, t = !1) {
  const i = t ? Rc : n.propsCache, r = i.get(e);
  if (r)
    return r;
  const a = e.props, s = {}, c = [];
  let u = !1;
  if (!be(e)) {
    const m = (d) => {
      u = !0;
      const [C, E] = Ms(d, n, !0);
      ot(s, C), E && c.push(...E);
    };
    !t && n.mixins.length && n.mixins.forEach(m), e.extends && m(e.extends), e.mixins && e.mixins.forEach(m);
  }
  if (!a && !u)
    return Oe(e) && i.set(e, qn), qn;
  if (de(a))
    for (let m = 0; m < a.length; m++) {
      const d = Ut(a[m]);
      Yo(d) && (s[d] = Fe);
    }
  else if (a)
    for (const m in a) {
      const d = Ut(m);
      if (Yo(d)) {
        const C = a[m], E = s[d] = de(C) || be(C) ? { type: C } : ot({}, C), z = E.type;
        let O = !1, ie = !0;
        if (de(z))
          for (let ee = 0; ee < z.length; ++ee) {
            const H = z[ee], $ = be(H) && H.name;
            if ($ === "Boolean") {
              O = !0;
              break;
            } else $ === "String" && (ie = !1);
          }
        else
          O = be(z) && z.name === "Boolean";
        E[
          0
          /* shouldCast */
        ] = O, E[
          1
          /* shouldCastTrue */
        ] = ie, (O || Ae(E, "default")) && c.push(d);
      }
    }
  const b = [s, c];
  return Oe(e) && i.set(e, b), b;
}
function Yo(e) {
  return e[0] !== "$" && !mi(e);
}
const Co = (e) => e === "_" || e === "_ctx" || e === "$stable", ko = (e) => de(e) ? e.map(rn) : [rn(e)], Pc = (e, n, t) => {
  if (n._n)
    return n;
  const i = Jl((...r) => ko(n(...r)), t);
  return i._c = !1, i;
}, Ts = (e, n, t) => {
  const i = e._ctx;
  for (const r in e) {
    if (Co(r)) continue;
    const a = e[r];
    if (be(a))
      n[r] = Pc(r, a, i);
    else if (a != null) {
      const s = ko(a);
      n[r] = () => s;
    }
  }
}, As = (e, n) => {
  const t = ko(n);
  e.slots.default = () => t;
}, Rs = (e, n, t) => {
  for (const i in n)
    (t || !Co(i)) && (e[i] = n[i]);
}, Ic = (e, n, t) => {
  const i = e.slots = Ds();
  if (e.vnode.shapeFlag & 32) {
    const r = n._;
    r ? (Rs(i, n, t), t && Fa(i, "_", r, !0)) : Ts(n, i);
  } else n && As(e, n);
}, Oc = (e, n, t) => {
  const { vnode: i, slots: r } = e;
  let a = !0, s = Fe;
  if (i.shapeFlag & 32) {
    const c = n._;
    c ? t && c === 1 ? a = !1 : Rs(r, n, t) : (a = !n.$stable, Ts(n, r)), s = n;
  } else n && (As(e, n), s = { default: 1 });
  if (a)
    for (const c in r)
      !Co(c) && s[c] == null && delete r[c];
}, kt = Hc;
function Nc(e) {
  return Fc(e);
}
function Fc(e, n) {
  const t = fr();
  t.__VUE__ = !0;
  const {
    insert: i,
    remove: r,
    patchProp: a,
    createElement: s,
    createText: c,
    createComment: u,
    setText: b,
    setElementText: m,
    parentNode: d,
    nextSibling: C,
    setScopeId: E = an,
    insertStaticContent: z
  } = e, O = (h, y, D, A = null, R = null, N = null, q = void 0, U = null, V = !!y.dynamicChildren) => {
    if (h === y)
      return;
    h && !di(h, y) && (A = I(h), We(h, R, N, !0), h = null), y.patchFlag === -2 && (V = !1, y.dynamicChildren = null), y.dynamicChildren && h && h.dynamicChildren && h.dynamicChildren.hasOnce && (y.dynamicChildren === qn && (y.dynamicChildren = []), y.dynamicChildren.hasOnce = !0);
    const { type: L, ref: re, shapeFlag: J } = y;
    switch (L) {
      case br:
        ie(h, y, D, A);
        break;
      case Gt:
        ee(h, y, D, A);
        break;
      case Pr:
        h == null && H(y, D, A, q);
        break;
      case lt:
        ze(
          h,
          y,
          D,
          A,
          R,
          N,
          q,
          U,
          V
        );
        break;
      default:
        J & 1 ? le(
          h,
          y,
          D,
          A,
          R,
          N,
          q,
          U,
          V
        ) : J & 6 ? Ve(
          h,
          y,
          D,
          A,
          R,
          N,
          q,
          U,
          V
        ) : (J & 64 || J & 128) && L.process(
          h,
          y,
          D,
          A,
          R,
          N,
          q,
          U,
          V,
          B
        );
    }
    re != null && R ? yi(re, h && h.ref, N, y || h, !y) : re == null && h && h.ref != null && yi(h.ref, null, N, h, !0);
  }, ie = (h, y, D, A) => {
    if (h == null)
      i(
        y.el = c(y.children),
        D,
        A
      );
    else {
      const R = y.el = h.el;
      y.children !== h.children && b(R, y.children);
    }
  }, ee = (h, y, D, A) => {
    h == null ? i(
      y.el = u(y.children || ""),
      D,
      A
    ) : y.el = h.el;
  }, H = (h, y, D, A) => {
    [h.el, h.anchor] = z(
      h.children,
      y,
      D,
      A,
      h.el,
      h.anchor
    );
  }, $ = ({ el: h, anchor: y }, D, A) => {
    let R;
    for (; h && h !== y; )
      R = C(h), i(h, D, A), h = R;
    i(y, D, A);
  }, j = ({ el: h, anchor: y }) => {
    let D;
    for (; h && h !== y; )
      D = C(h), r(h), h = D;
    r(y);
  }, le = (h, y, D, A, R, N, q, U, V) => {
    if (y.type === "svg" ? q = "svg" : y.type === "math" && (q = "mathml"), h == null)
      ke(
        y,
        D,
        A,
        R,
        N,
        q,
        U,
        V
      );
    else {
      const L = h.el && h.el._isVueCE ? h.el : null;
      try {
        L && L._beginPatch(), at(
          h,
          y,
          R,
          N,
          q,
          U,
          V
        );
      } finally {
        L && L._endPatch();
      }
    }
  }, ke = (h, y, D, A, R, N, q, U) => {
    let V, L;
    const { props: re, shapeFlag: J, transition: _, dirs: se } = h;
    if (V = h.el = s(
      h.type,
      N,
      re && re.is,
      re
    ), J & 8 ? m(V, h.children) : J & 16 && $e(
      h.children,
      V,
      null,
      A,
      R,
      Rr(h, N),
      q,
      U
    ), se && On(h, null, A, "created"), me(V, h, h.scopeId, q, A), re) {
      for (const Me in re)
        Me !== "value" && !mi(Me) && a(V, Me, null, re[Me], N, A);
      "value" in re && a(V, "value", null, re.value, N), (L = re.onVnodeBeforeMount) && Zt(L, A, h);
    }
    se && On(h, null, A, "beforeMount");
    const xe = Lc(R, _);
    xe ? _.beforeEnter(V) : _ && !_.persisted && (V[qc] = !0), i(V, y, D), ((L = re && re.onVnodeMounted) || xe || se) && kt(() => {
      try {
        L && Zt(L, A, h), xe && _.enter(V), se && On(h, null, A, "mounted");
      } finally {
      }
    }, R);
  }, me = (h, y, D, A, R) => {
    if (D && E(h, D), A)
      for (let N = 0; N < A.length; N++)
        E(h, A[N]);
    if (R) {
      let N = R.subTree;
      if (y === N || Os(N.type) && (N.ssContent === y || N.ssFallback === y)) {
        const q = R.vnode;
        me(
          h,
          q,
          q.scopeId,
          q.slotScopeIds,
          R.parent
        );
      }
    }
  }, $e = (h, y, D, A, R, N, q, U, V = 0) => {
    for (let L = V; L < h.length; L++) {
      const re = h[L] = U ? gn(h[L]) : rn(h[L]);
      O(
        null,
        re,
        y,
        D,
        A,
        R,
        N,
        q,
        U
      );
    }
  }, at = (h, y, D, A, R, N, q) => {
    const U = y.el = h.el;
    let { patchFlag: V, dynamicChildren: L, dirs: re } = y;
    V |= h.patchFlag & 16;
    const J = h.props || Fe, _ = y.props || Fe;
    let se;
    if (D && Nn(D, !1), (se = _.onVnodeBeforeUpdate) && Zt(se, D, y, h), re && On(y, h, D, "beforeUpdate"), D && Nn(D, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    L && (!h.dynamicChildren || h.dynamicChildren.length !== L.length) && (V = 0, q = !1, L = null), (J.innerHTML && _.innerHTML == null || J.textContent && _.textContent == null) && m(U, ""), L ? Be(
      h.dynamicChildren,
      L,
      U,
      D,
      A,
      Rr(y, R),
      N
    ) : q || _e(
      h,
      y,
      U,
      null,
      D,
      A,
      Rr(y, R),
      N,
      !1
    ), V > 0) {
      if (V & 16)
        yt(U, J, _, D, R);
      else if (V & 2 && J.class !== _.class && a(U, "class", null, _.class, R), V & 4 && a(U, "style", J.style, _.style, R), V & 8) {
        const xe = y.dynamicProps;
        for (let Me = 0; Me < xe.length; Me++) {
          const Te = xe[Me], He = J[Te], Ue = _[Te];
          (Ue !== He || Te === "value") && a(U, Te, He, Ue, R, D);
        }
      }
      V & 1 && h.children !== y.children && m(U, y.children);
    } else !q && L == null && yt(U, J, _, D, R);
    ((se = _.onVnodeUpdated) || re) && kt(() => {
      se && Zt(se, D, y, h), re && On(y, h, D, "updated");
    }, A);
  }, Be = (h, y, D, A, R, N, q) => {
    for (let U = 0; U < y.length; U++) {
      const V = h[U], L = y[U], re = V.el || _i(V), J = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        re && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (V.type === lt || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !di(V, L) || // - In the case of a component, it could contain anything.
        V.shapeFlag & 198) ? d(re) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          D
        )
      );
      O(
        V,
        L,
        J,
        null,
        A,
        R,
        N,
        q,
        !0
      );
    }
  }, yt = (h, y, D, A, R) => {
    if (y !== D) {
      if (y !== Fe)
        for (const N in y)
          !mi(N) && !(N in D) && a(
            h,
            N,
            y[N],
            null,
            R,
            A
          );
      for (const N in D) {
        if (mi(N)) continue;
        const q = D[N], U = y[N];
        q !== U && N !== "value" && a(h, N, U, q, R, A);
      }
      "value" in D && a(h, "value", y.value, D.value, R);
    }
  }, ze = (h, y, D, A, R, N, q, U, V) => {
    const L = y.el = h ? h.el : c(""), re = y.anchor = h ? h.anchor : c("");
    let { patchFlag: J, dynamicChildren: _, slotScopeIds: se } = y;
    se && (U = U ? U.concat(se) : se), h == null ? (i(L, D, A), i(re, D, A), $e(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      y.children || [],
      D,
      re,
      R,
      N,
      q,
      U,
      V
    )) : J > 0 && J & 64 && _ && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    h.dynamicChildren && h.dynamicChildren.length === _.length ? (Be(
      h.dynamicChildren,
      _,
      D,
      R,
      N,
      q,
      U
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (y.key != null || R && y === R.subTree) && Ps(
      h,
      y,
      !0
      /* shallow */
    )) : _e(
      h,
      y,
      D,
      re,
      R,
      N,
      q,
      U,
      V
    );
  }, Ve = (h, y, D, A, R, N, q, U, V) => {
    y.slotScopeIds = U, h == null ? y.shapeFlag & 512 ? R.ctx.activate(
      y,
      D,
      A,
      q,
      V
    ) : Je(
      y,
      D,
      A,
      R,
      N,
      q,
      V
    ) : Rt(h, y, V);
  }, Je = (h, y, D, A, R, N, q) => {
    const U = h.component = Kc(
      h,
      A,
      R
    );
    if (_o(h) && (U.ctx.renderer = B), zc(U, !1, q), U.asyncDep) {
      if (R && R.registerDep(
        U,
        ne,
        q,
        N
      ), !h.el) {
        const V = U.subTree = Ke(Gt);
        ee(null, V, y, D), h.placeholder = V.el;
      }
    } else
      ne(
        U,
        h,
        y,
        D,
        R,
        N,
        q
      );
  }, Rt = (h, y, D) => {
    const A = y.component = h.component;
    if (Sc(h, y, D))
      if (A.asyncDep && !A.asyncResolved) {
        y.el = h.el, y.placeholder = h.placeholder, Z(A, y, D);
        return;
      } else
        A.next = y, A.update();
    else
      y.el = h.el, y.placeholder = h.placeholder, A.vnode = y;
  }, ne = (h, y, D, A, R, N, q) => {
    const U = () => {
      if (h.isMounted) {
        let { next: J, bu: _, u: se, parent: xe, vnode: Me } = h;
        {
          const pt = Is(h);
          if (pt) {
            J && (J.el = Me.el, Z(h, J, q)), pt.asyncDep.then(() => {
              const ht = () => {
                h.job.flags & 8 || (R && R.pendingBranch ? kt(ht, R) : L());
              };
              ht.flags = 48, kt(ht, R);
            });
            return;
          }
        }
        let Te = J, He;
        Nn(h, !1), J ? (J.el = Me.el, Z(h, J, q)) : J = Me, _ && Gi(_), (He = J.props && J.props.onVnodeBeforeUpdate) && Zt(He, xe, J, Me), Nn(h, !0);
        const Ue = Wo(h), Xe = h.subTree;
        h.subTree = Ue, O(
          Xe,
          Ue,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          d(
            Xe.el || _i(Xe)
          ),
          // anchor may have changed if it's in a fragment
          I(Xe),
          h,
          R,
          N
        ), J.el = Ue.el, Te === null && Mc(h, Ue.el), se && kt(se, R), (He = J.props && J.props.onVnodeUpdated) && kt(
          () => Zt(He, xe, J, Me),
          R
        );
      } else {
        let J;
        const { el: _, props: se } = y, { bm: xe, m: Me, parent: Te, root: He, type: Ue } = h, Xe = wi(y);
        Nn(h, !1), xe && Gi(xe), !Xe && (J = se && se.onVnodeBeforeMount) && Zt(J, Te, y), Nn(h, !0);
        {
          He.ce && He.ce._hasShadowRoot() && He.ce._injectChildStyle(
            Ue,
            h.parent ? h.parent.type : void 0
          );
          const pt = h.subTree = Wo(h);
          O(
            null,
            pt,
            D,
            A,
            h,
            R,
            N
          ), y.el = pt.el;
        }
        if (Me && kt(Me, R), !Xe && (J = se && se.onVnodeMounted)) {
          const pt = y;
          kt(
            () => Zt(J, Te, pt),
            R
          );
        }
        (y.shapeFlag & 256 || Te && wi(Te.vnode) && Te.vnode.shapeFlag & 256) && h.a && kt(h.a, R), h.isMounted = !0, y = D = A = null;
      }
    };
    h.scope.on();
    const V = h.effect = new $a(U);
    h.scope.off();
    const L = h.update = V.run.bind(V), re = h.job = V.runIfDirty.bind(V);
    re.i = h, re.id = h.uid, V.scheduler = () => xo(re), Nn(h, !0), L();
  }, Z = (h, y, D) => {
    y.component = h;
    const A = h.vnode.props;
    h.vnode = y, h.next = null, Ac(h, y.props, A, D), Oc(h, y.children, D), ln(), ss(h), cn();
  }, _e = (h, y, D, A, R, N, q, U, V = !1) => {
    const L = h && h.children, re = h ? h.shapeFlag : 0, J = y.children, { patchFlag: _, shapeFlag: se } = y;
    if (_ > 0) {
      if (_ & 128) {
        Tt(
          L,
          J,
          D,
          A,
          R,
          N,
          q,
          U,
          V
        );
        return;
      } else if (_ & 256) {
        je(
          L,
          J,
          D,
          A,
          R,
          N,
          q,
          U,
          V
        );
        return;
      }
    }
    se & 8 ? (re & 16 && Qe(L, R, N), J !== L && m(D, J)) : re & 16 ? se & 16 ? Tt(
      L,
      J,
      D,
      A,
      R,
      N,
      q,
      U,
      V
    ) : Qe(L, R, N, !0) : (re & 8 && m(D, ""), se & 16 && $e(
      J,
      D,
      A,
      R,
      N,
      q,
      U,
      V
    ));
  }, je = (h, y, D, A, R, N, q, U, V) => {
    h = h || qn, y = y || qn;
    const L = h.length, re = y.length, J = Math.min(L, re);
    let _;
    for (_ = 0; _ < J; _++) {
      const se = y[_] = V ? gn(y[_]) : rn(y[_]);
      O(
        h[_],
        se,
        D,
        null,
        R,
        N,
        q,
        U,
        V
      );
    }
    L > re ? Qe(
      h,
      R,
      N,
      !0,
      !1,
      J
    ) : $e(
      y,
      D,
      A,
      R,
      N,
      q,
      U,
      V,
      J
    );
  }, Tt = (h, y, D, A, R, N, q, U, V) => {
    let L = 0;
    const re = y.length;
    let J = h.length - 1, _ = re - 1;
    for (; L <= J && L <= _; ) {
      const se = h[L], xe = y[L] = V ? gn(y[L]) : rn(y[L]);
      if (di(se, xe))
        O(
          se,
          xe,
          D,
          null,
          R,
          N,
          q,
          U,
          V
        );
      else
        break;
      L++;
    }
    for (; L <= J && L <= _; ) {
      const se = h[J], xe = y[_] = V ? gn(y[_]) : rn(y[_]);
      if (di(se, xe))
        O(
          se,
          xe,
          D,
          null,
          R,
          N,
          q,
          U,
          V
        );
      else
        break;
      J--, _--;
    }
    if (L > J) {
      if (L <= _) {
        const se = _ + 1, xe = se < re ? y[se].el : A;
        for (; L <= _; )
          O(
            null,
            y[L] = V ? gn(y[L]) : rn(y[L]),
            D,
            xe,
            R,
            N,
            q,
            U,
            V
          ), L++;
      }
    } else if (L > _)
      for (; L <= J; )
        We(h[L], R, N, !0), L++;
    else {
      const se = L, xe = L, Me = /* @__PURE__ */ new Map();
      for (L = xe; L <= _; L++) {
        const dt = y[L] = V ? gn(y[L]) : rn(y[L]);
        dt.key != null && Me.set(dt.key, L);
      }
      let Te, He = 0;
      const Ue = _ - xe + 1;
      let Xe = !1, pt = 0;
      const ht = new Array(Ue);
      for (L = 0; L < Ue; L++) ht[L] = 0;
      for (L = se; L <= J; L++) {
        const dt = h[L];
        if (He >= Ue) {
          We(dt, R, N, !0);
          continue;
        }
        let Ce;
        if (dt.key != null)
          Ce = Me.get(dt.key);
        else
          for (Te = xe; Te <= _; Te++)
            if (ht[Te - xe] === 0 && di(dt, y[Te])) {
              Ce = Te;
              break;
            }
        Ce === void 0 ? We(dt, R, N, !0) : (ht[Ce - xe] = L + 1, Ce >= pt ? pt = Ce : Xe = !0, O(
          dt,
          y[Ce],
          D,
          null,
          R,
          N,
          q,
          U,
          V
        ), He++);
      }
      const xn = Xe ? jc(ht) : qn;
      for (Te = xn.length - 1, L = Ue - 1; L >= 0; L--) {
        const dt = xe + L, Ce = y[dt], _n = y[dt + 1], Jt = dt + 1 < re ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          _n.el || _i(_n)
        ) : A;
        ht[L] === 0 ? O(
          null,
          Ce,
          D,
          Jt,
          R,
          N,
          q,
          U,
          V
        ) : Xe && (Te < 0 || L !== xn[Te] ? Ze(Ce, D, Jt, 2) : Te--);
      }
    }
  }, Ze = (h, y, D, A, R = null) => {
    const { el: N, type: q, transition: U, children: V, shapeFlag: L } = h;
    if (L & 6) {
      Ze(h.component.subTree, y, D, A);
      return;
    }
    if (L & 128) {
      h.suspense.move(y, D, A);
      return;
    }
    if (L & 64) {
      q.move(h, y, D, B);
      return;
    }
    if (q === lt) {
      i(N, y, D);
      for (let J = 0; J < V.length; J++)
        Ze(V[J], y, D, A);
      i(h.anchor, y, D);
      return;
    }
    if (q === Pr) {
      $(h, y, D);
      return;
    }
    if (A !== 2 && L & 1 && U)
      if (A === 0)
        U.persisted && !N[Tr] ? i(N, y, D) : (U.beforeEnter(N), i(N, y, D), kt(() => U.enter(N), R));
      else {
        const { leave: J, delayLeave: _, afterLeave: se } = U, xe = () => {
          h.ctx.isUnmounted ? r(N) : i(N, y, D);
        }, Me = () => {
          const Te = N._isLeaving || !!N[Tr];
          N._isLeaving && N[Tr](
            !0
            /* cancelled */
          ), U.persisted && !Te ? xe() : J(N, () => {
            xe(), se && se();
          });
        };
        _ ? _(N, xe, Me) : Me();
      }
    else
      i(N, y, D);
  }, We = (h, y, D, A = !1, R = !1) => {
    const {
      type: N,
      props: q,
      ref: U,
      children: V,
      dynamicChildren: L,
      shapeFlag: re,
      patchFlag: J,
      dirs: _,
      cacheIndex: se,
      memo: xe
    } = h;
    if ((J === -2 || L && L.hasOnce) && (R = !1), U != null && (ln(), yi(U, null, D, h, !0), cn()), se != null && (!h.ctx || h.ctx === y) && (y.renderCache[se] = void 0), re & 256 && y.ctx.deactivate(h))
      return;
    const Me = re & 1 && _, Te = !wi(h);
    let He;
    if (Te && (He = q && q.onVnodeBeforeUnmount) && Zt(He, y, h), re & 6)
      ut(h.component, D, A);
    else {
      if (re & 128) {
        h.suspense.unmount(D, A);
        return;
      }
      Me && On(h, null, y, "beforeUnmount"), re & 64 ? h.type.remove(
        h,
        y,
        D,
        B,
        A
      ) : L && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !L.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (N !== lt || J > 0 && J & 64) ? Qe(
        L,
        y,
        D,
        !1,
        !0
      ) : (N === lt && J & 384 || !R && re & 16) && Qe(V, y, D), A && wt(h);
    }
    const Ue = xe != null && se == null;
    (Te && (He = q && q.onVnodeUnmounted) || Me || Ue) && kt(() => {
      He && Zt(He, y, h), Me && On(h, null, y, "unmounted"), Ue && (h.el = null);
    }, D);
  }, wt = (h) => {
    const { type: y, el: D, anchor: A, transition: R } = h, N = y === lt;
    if (N && !R) {
      ct(D, A);
      return;
    }
    if (y === Pr) {
      j(h), R && !R.persisted && R.afterLeave && R.afterLeave();
      return;
    }
    const q = N ? Jr(h) : h, U = () => {
      N ? d(D) && ct(D, A) : r(D), R && !R.persisted && R.afterLeave && R.afterLeave();
    };
    if (q && q.shapeFlag & 1 && R && !R.persisted) {
      const { leave: V, delayLeave: L } = R, re = q.el, J = () => V(re, U);
      L ? L(re, U, J) : J();
    } else
      U();
  }, ct = (h, y) => {
    let D;
    for (; h !== y; )
      D = C(h), r(h), h = D;
    r(y);
  }, ut = (h, y, D) => {
    const { bum: A, scope: R, job: N, subTree: q, um: U, m: V, a: L } = h;
    Ko(V), Ko(L), A && Gi(A), R.stop(), N ? (N.flags |= 8, We(q, h, y, D)) : q && (q.transition = h.vnode.transition, We(q, h, y, D)), U && kt(U, y);
    const re = () => {
      h.isUnmounted = !0;
    };
    re.flags = 16, kt(re, y);
  }, Qe = (h, y, D, A = !1, R = !1, N = 0) => {
    for (let q = N; q < h.length; q++)
      We(h[q], y, D, A, R);
  }, I = (h) => {
    if (h.shapeFlag & 6)
      return I(h.component.subTree);
    if (h.shapeFlag & 128)
      return h.suspense.next();
    const y = C(h.anchor || h.el), D = y && y[ec];
    return D ? C(D) : y;
  }, Q = (h, y, D) => {
    const A = h && y._vnode ? void 0 : h && h.component ? h.component.uid : Yc();
    zl(() => {
      h == null ? y._vnode && We(y._vnode, null, null, !0) : O(
        y._vnode || null,
        h,
        y,
        null,
        null,
        null,
        D
      ), y._vnode = h;
    }, A);
  }, B = {
    p: O,
    um: We,
    m: Ze,
    r: wt,
    mt: Je,
    mc: $e,
    pc: _e,
    pbc: Be,
    n: I,
    o: e
  };
  return {
    render: Q,
    hydrate: void 0,
    createApp: xc(Q)
  };
}
function Rr({ type: e, props: n }, t) {
  return t === "svg" && e === "foreignObject" || t === "mathml" && e === "annotation-xml" && n && n.encoding && n.encoding.includes("html") ? void 0 : t;
}
function Nn({ effect: e, job: n }, t) {
  t ? (e.flags |= 32, n.flags |= 4) : (e.flags &= -33, n.flags &= -5);
}
function Lc(e, n) {
  return (!e || e && !e.pendingBranch) && n && !n.persisted;
}
function Ps(e, n, t = !1) {
  const i = e.children, r = n.children;
  if (de(i) && de(r))
    for (let a = 0; a < i.length; a++) {
      const s = i[a];
      let c = r[a];
      c.shapeFlag & 1 && !c.dynamicChildren && ((c.patchFlag <= 0 || c.patchFlag === 32) && (c = r[a] = gn(r[a]), c.el = s.el), !t && c.patchFlag !== -2 && Ps(s, c)), c.type === br && (c.patchFlag === -1 && (c = r[a] = gn(c)), c.el = s.el), c.type === Gt && !c.el && (c.el = s.el);
    }
}
function jc(e) {
  const n = e.slice(), t = [0];
  let i, r, a, s, c;
  const u = e.length;
  for (i = 0; i < u; i++) {
    const b = e[i];
    if (b !== 0) {
      if (r = t[t.length - 1], e[r] < b) {
        n[i] = r, t.push(i);
        continue;
      }
      for (a = 0, s = t.length - 1; a < s; )
        c = a + s >> 1, e[t[c]] < b ? a = c + 1 : s = c;
      b < e[t[a]] && (a > 0 && (n[i] = t[a - 1]), t[a] = i);
    }
  }
  for (a = t.length, s = t[a - 1]; a-- > 0; )
    t[a] = s, s = n[s];
  return t;
}
function Is(e) {
  const n = e.subTree.component;
  if (n)
    return n.asyncDep && !n.asyncResolved ? n : Is(n);
}
function Ko(e) {
  if (e)
    for (let n = 0; n < e.length; n++)
      e[n].flags |= 8;
}
function _i(e) {
  if (e.placeholder)
    return e.placeholder;
  const n = e.component;
  if (n)
    return _i(n.subTree);
  const t = e.suspense;
  return t && t.activeBranch ? _i(t.activeBranch) : null;
}
const Os = (e) => e.__isSuspense, qc = /* @__PURE__ */ Symbol("_deferredEnter");
function Hc(e, n) {
  n && n.pendingBranch ? de(e) ? n.effects.push(...e) : n.effects.push(e) : Gl(e);
}
const lt = /* @__PURE__ */ Symbol.for("v-fgt"), br = /* @__PURE__ */ Symbol.for("v-txt"), Gt = /* @__PURE__ */ Symbol.for("v-cmt"), Pr = /* @__PURE__ */ Symbol.for("v-stc"), Bn = [];
let Lt = null;
function et(e = !1) {
  Bn.push(Lt = e ? null : []);
}
function Ns() {
  Bn.pop(), Lt = Bn[Bn.length - 1] || null;
}
let Ti = 1;
function ir(e, n = !1) {
  Ti += e, e < 0 && Lt && n && (Lt.hasOnce = !0);
}
function Fs(e) {
  return e.dynamicChildren = Ti > 0 ? Lt || qn : null, Ns(), Ti > 0 && Lt && Lt.push(e), e;
}
function rt(e, n, t, i, r, a) {
  return Fs(
    v(
      e,
      n,
      t,
      i,
      r,
      a,
      !0
    )
  );
}
function $c(e, n, t, i, r) {
  return Fs(
    Ke(
      e,
      n,
      t,
      i,
      r,
      !0
    )
  );
}
function Ai(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function di(e, n) {
  return e.type === n.type && e.key === n.key;
}
const Ls = ({ key: e }) => e ?? null, Qi = ({
  ref: e,
  ref_key: n,
  ref_for: t
}) => (typeof e == "number" && (e = "" + e), e != null ? Ge(e) || /* @__PURE__ */ bt(e) || be(e) ? { i: $t, r: e, k: n, f: !!t } : e : null);
function v(e, n = null, t = null, i = 0, r = null, a = e === lt ? 0 : 1, s = !1, c = !1) {
  const u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: n,
    key: n && Ls(n),
    ref: n && Qi(n),
    scopeId: us,
    slotScopeIds: null,
    children: t,
    component: null,
    suspense: null,
    ssContent: null,
    ssFallback: null,
    dirs: null,
    transition: null,
    el: null,
    anchor: null,
    target: null,
    targetStart: null,
    targetAnchor: null,
    staticCount: 0,
    shapeFlag: a,
    patchFlag: i,
    dynamicProps: r,
    dynamicChildren: null,
    appContext: null,
    ctx: $t
  };
  return c ? (rr(u, t), a & 128 && e.normalize(u)) : t && (u.shapeFlag |= Ge(t) ? 8 : 16), Ti > 0 && // avoid a block node from tracking itself
  !s && // has current parent block
  Lt && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (u.patchFlag > 0 || a & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  u.patchFlag !== 32 && Lt.push(u), u;
}
const Ke = Bc;
function Bc(e, n = null, t = null, i = 0, r = null, a = !1) {
  if ((!e || e === pc) && (e = Gt), Ai(e)) {
    const c = ti(
      e,
      n,
      !0
      /* mergeRef: true */
    );
    return t && rr(c, t), Ti > 0 && !a && Lt && (c.shapeFlag & 6 ? Lt[Lt.indexOf(e)] = c : Lt.push(c)), c.patchFlag = -2, c;
  }
  if (Zc(e) && (e = e.__vccOpts), n) {
    n = Vc(n);
    let { class: c, style: u } = n;
    c && !Ge(c) && (n.class = po(c)), Oe(u) && (/* @__PURE__ */ wo(u) && !de(u) && (u = ot({}, u)), n.style = fo(u));
  }
  const s = Ge(e) ? 1 : Os(e) ? 128 : gr(e) ? 64 : Oe(e) ? 4 : be(e) ? 2 : 0;
  return v(
    e,
    n,
    t,
    i,
    r,
    s,
    a,
    !0
  );
}
function Vc(e) {
  return e ? /* @__PURE__ */ wo(e) ? ot({}, e) : Es(e) ? ot({}, e[$s] || e) : e : null;
}
function ti(e, n, t = !1, i = !1) {
  const { props: r, ref: a, patchFlag: s, children: c, transition: u } = e, b = n ? Wc(r || {}, n) : r, m = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: b,
    key: b && Ls(b),
    ref: n && n.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      t && a ? de(a) ? a.concat(Qi(n)) : [a, Qi(n)] : Qi(n)
    ) : a,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: c,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: n && e.type !== lt ? s === -1 ? 16 : s | 16 : s,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: u,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && ti(e.ssContent),
    ssFallback: e.ssFallback && ti(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return u && i && bi(
    m,
    u.clone(m)
  ), m;
}
function we(e = " ", n = 0) {
  return Ke(br, null, e, n);
}
function Do(e = "", n = !1) {
  return n ? (et(), $c(Gt, null, e)) : Ke(Gt, null, e);
}
function rn(e) {
  return e == null || typeof e == "boolean" ? Ke(Gt) : de(e) ? Ke(
    lt,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Ai(e) ? gn(e) : Ke(br, null, String(e));
}
function gn(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : ti(e);
}
function rr(e, n) {
  let t = 0;
  const { shapeFlag: i } = e;
  if (n == null)
    n = null;
  else if (de(n))
    t = 16;
  else if (typeof n == "object")
    if (i & 65) {
      const r = n.default;
      r && (r._c && (r._d = !1), rr(e, r()), r._c && (r._d = !0));
      return;
    } else {
      t = 32;
      const r = n._;
      !r && !Es(n) ? n._ctx = $t : r === 3 && $t && ($t.slots._ === 1 ? n._ = 1 : (n._ = 2, e.patchFlag |= 1024));
    }
  else if (be(n)) {
    if (i & 65) {
      rr(e, { default: n });
      return;
    }
    n = { default: n, _ctx: $t }, t = 32;
  } else
    n = String(n), i & 64 ? (t = 16, n = [we(n)]) : t = 8;
  e.children = n, e.shapeFlag |= t;
}
function Wc(...e) {
  const n = {};
  for (let t = 0; t < e.length; t++) {
    const i = e[t];
    for (const r in i)
      if (r === "class")
        n.class !== i.class && (n.class = po([n.class, i.class]));
      else if (r === "style")
        n.style = fo([n.style, i.style]);
      else if (cr(r)) {
        const a = n[r], s = i[r];
        s && a !== s && !(de(a) && a.includes(s)) ? n[r] = a ? [].concat(a, s) : s : s == null && a == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !ur(r) && (n[r] = s);
      } else r !== "" && (n[r] = i[r]);
  }
  return n;
}
function Zt(e, n, t, i = null) {
  Kt(e, n, 7, [
    t,
    i
  ]);
}
const Uc = /* @__PURE__ */ ws();
let js = 0;
function Yc() {
  return js;
}
function Kc(e, n, t) {
  const i = e.type, r = (n ? n.appContext : e.appContext) || Uc, a = {
    uid: js++,
    vnode: e,
    type: i,
    parent: n,
    appContext: r,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new wl(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: n ? n.provides : Object.create(r.provides),
    ids: n ? n.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: Ms(i, r),
    emitsOptions: xs(i, r),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: Fe,
    // inheritAttrs
    inheritAttrs: i.inheritAttrs,
    // state
    ctx: Fe,
    data: Fe,
    props: Fe,
    attrs: Fe,
    slots: Fe,
    refs: Fe,
    setupState: Fe,
    setupContext: null,
    // suspense related
    suspense: t,
    suspenseId: t ? t.pendingId : 0,
    asyncDep: null,
    asyncResolved: !1,
    // lifecycle hooks
    // not using enums here because it results in computed properties
    isMounted: !1,
    isUnmounted: !1,
    isDeactivated: !1,
    bc: null,
    c: null,
    bm: null,
    m: null,
    bu: null,
    u: null,
    um: null,
    bum: null,
    da: null,
    a: null,
    rtg: null,
    rtc: null,
    ec: null,
    sp: null
  };
  return a.ctx = { _: a }, a.root = n ? n.root : a, a.emit = Cc.bind(null, a), e.ce && e.ce(a), a;
}
let St = null;
const Gc = () => St || $t;
let or, Ri;
{
  const e = fr(), n = (t, i) => {
    let r;
    return (r = e[t]) || (r = e[t] = []), r.push(i), (a) => {
      r.length > 1 ? r.forEach((s) => s(a)) : r[0](a);
    };
  };
  or = n(
    "__VUE_INSTANCE_SETTERS__",
    (t) => St = t
  ), Ri = n(
    "__VUE_SSR_SETTERS__",
    (t) => Pi = t
  );
}
const Li = (e) => {
  const n = St;
  return or(e), e.scope.on(), () => {
    e.scope.off(), or(n);
  };
}, Go = () => {
  St && St.scope.off(), or(null);
};
function qs(e) {
  return e.vnode.shapeFlag & 4;
}
let Pi = !1;
function zc(e, n = !1, t = !1) {
  n && Ri(n);
  const { props: i, children: r } = e.vnode, a = qs(e);
  Tc(e, i, a, n), Ic(e, r, t || n);
  const s = a ? Jc(e, n) : void 0;
  return n && Ri(!1), s;
}
function Jc(e, n) {
  const t = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, hc);
  const { setup: i } = t;
  if (i) {
    ln();
    const r = e.setupContext = i.length > 1 ? Xc(e) : null, a = Li(e), s = Fi(
      i,
      e,
      0,
      [
        e.props,
        r
      ]
    ), c = Pa(s);
    if (cn(), a(), (c || e.sp) && !wi(e) && hs(e), c) {
      if (s.then(Go, Go), n)
        return s.then((u) => {
          Ri(!0);
          try {
            zo(e, u, n);
          } finally {
            Ri(!1);
          }
        }).catch((u) => {
          hr(u, e, 0, void 0, !0), e.ssrRender = (b, m) => m("<!---->");
        });
      e.asyncDep = s;
    } else
      zo(e, s);
  } else
    Hs(e);
}
function zo(e, n, t) {
  be(n) ? e.type.__ssrInlineRender ? e.ssrRender = n : e.render = n : Oe(n) && (e.setupState = rs(n)), Hs(e);
}
function Hs(e, n, t) {
  const i = e.type;
  e.render || (e.render = i.render || an);
  {
    const r = Li(e);
    ln();
    try {
      mc(e);
    } finally {
      cn(), r();
    }
  }
}
const $s = /* @__PURE__ */ Symbol(), Qc = {
  get(e, n) {
    return vt(e, "get", ""), n === $s ? e : e[n];
  }
};
function Xc(e) {
  const n = (t) => {
    e.exposed = t || {};
  };
  return {
    attrs: new Proxy(e.attrs, Qc),
    slots: e.slots,
    emit: e.emit,
    expose: n
  };
}
function yr(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(rs(jl(e.exposed)), {
    get(n, t) {
      if (t in n)
        return n[t];
      if (t in xi)
        return xi[t](e);
    },
    has(n, t) {
      return t in n || t in xi;
    }
  })) : e.proxy;
}
function Zc(e) {
  return be(e) && "__vccOpts" in e;
}
const Ht = (e, n) => /* @__PURE__ */ Vl(e, n, Pi);
function Nt(e, n, t) {
  try {
    ir(-1);
    const i = arguments.length;
    return i === 2 ? Oe(n) && !de(n) ? Ai(n) ? Ke(e, null, [n]) : Ke(e, n) : Ke(e, null, n) : (i > 3 ? t = Array.prototype.slice.call(arguments, 2) : i === 3 && Ai(t) && (t = [t]), Ke(e, n, t));
  } finally {
    ir(1);
  }
}
const eu = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let to;
const Jo = typeof window < "u" && window.trustedTypes;
if (Jo)
  try {
    to = /* @__PURE__ */ Jo.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Bs = to ? (e) => to.createHTML(e) : (e) => e, tu = "http://www.w3.org/2000/svg", nu = "http://www.w3.org/1998/Math/MathML", mn = typeof document < "u" ? document : null, Qo = mn && /* @__PURE__ */ mn.createElement("template"), iu = {
  insert: (e, n, t) => {
    n.insertBefore(e, t || null);
  },
  remove: (e) => {
    const n = e.parentNode;
    n && n.removeChild(e);
  },
  createElement: (e, n, t, i) => {
    const r = n === "svg" ? mn.createElementNS(tu, e) : n === "mathml" ? mn.createElementNS(nu, e) : t ? mn.createElement(e, { is: t }) : mn.createElement(e);
    return e === "select" && i && i.multiple != null && r.setAttribute("multiple", i.multiple), r;
  },
  createText: (e) => mn.createTextNode(e),
  createComment: (e) => mn.createComment(e),
  setText: (e, n) => {
    e.nodeValue = n;
  },
  setElementText: (e, n) => {
    e.textContent = n;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => mn.querySelector(e),
  setScopeId(e, n) {
    e.setAttribute(n, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, n, t, i, r, a) {
    const s = t ? t.previousSibling : n.lastChild;
    if (r && (r === a || r.nextSibling))
      for (; n.insertBefore(r.cloneNode(!0), t), !(r === a || !(r = r.nextSibling)); )
        ;
    else {
      Qo.innerHTML = Bs(
        i === "svg" ? `<svg>${e}</svg>` : i === "mathml" ? `<math>${e}</math>` : e
      );
      const c = Qo.content;
      if (i === "svg" || i === "mathml") {
        const u = c.firstChild;
        for (; u.firstChild; )
          c.appendChild(u.firstChild);
        c.removeChild(u);
      }
      n.insertBefore(c, t);
    }
    return [
      // first
      s ? s.nextSibling : n.firstChild,
      // last
      t ? t.previousSibling : n.lastChild
    ];
  }
}, ru = /* @__PURE__ */ Symbol("_vtc");
function ou(e, n, t) {
  const i = e[ru];
  i && (n = (n ? [n, ...i] : [...i]).join(" ")), n == null ? e.removeAttribute("class") : t ? e.setAttribute("class", n) : e.className = n;
}
const Xo = /* @__PURE__ */ Symbol("_vod"), au = /* @__PURE__ */ Symbol("_vsh"), su = /* @__PURE__ */ Symbol(""), lu = /(?:^|;)\s*display\s*:/;
function cu(e, n, t) {
  const i = e.style, r = Ge(t);
  let a = !1;
  if (t && !r) {
    if (n)
      if (Ge(n))
        for (const s of n.split(";")) {
          const c = s.slice(0, s.indexOf(":")).trim();
          t[c] == null && hi(i, c, "");
        }
      else
        for (const s in n)
          t[s] == null && hi(i, s, "");
    for (const s in t) {
      s === "display" && (a = !0);
      const c = t[s];
      c != null ? du(
        e,
        s,
        !Ge(n) && n ? n[s] : void 0,
        c
      ) || hi(i, s, c) : hi(i, s, "");
    }
  } else if (r) {
    if (n !== t) {
      const s = i[su];
      s && (t += ";" + s), i.cssText = t, a = lu.test(t);
    }
  } else n && e.removeAttribute("style");
  Xo in e && ((!r || n !== t) && (e[Xo] = a ? i.display : ""), e[au] && (i.display = "none"));
}
const Wi = /\s*!important$/;
function hi(e, n, t) {
  if (de(t))
    t.forEach((i) => hi(e, n, i));
  else if (t == null && (t = ""), n.startsWith("--"))
    Wi.test(t) ? e.setProperty(n, t.replace(Wi, ""), "important") : e.setProperty(n, t);
  else {
    const i = uu(e, n);
    Wi.test(t) ? e.setProperty(
      Vn(i),
      t.replace(Wi, ""),
      "important"
    ) : e[i] = t;
  }
}
const Zo = ["Webkit", "Moz", "ms"], Ir = {};
function uu(e, n) {
  const t = Ir[n];
  if (t)
    return t;
  let i = Ut(n);
  if (i !== "filter" && i in e)
    return Ir[n] = i;
  i = Na(i);
  for (let r = 0; r < Zo.length; r++) {
    const a = Zo[r] + i;
    if (a in e)
      return Ir[n] = a;
  }
  return n;
}
function du(e, n, t, i) {
  return e.tagName === "TEXTAREA" && (n === "width" || n === "height") && Ge(i) && t === i;
}
const ea = "http://www.w3.org/1999/xlink";
function ta(e, n, t, i, r, a = vl(n)) {
  i && n.startsWith("xlink:") ? t == null ? e.removeAttributeNS(ea, n.slice(6, n.length)) : e.setAttributeNS(ea, n, t) : t == null || a && !La(t) ? e.removeAttribute(n) : e.setAttribute(
    n,
    a ? "" : sn(t) ? String(t) : t
  );
}
function na(e, n, t, i, r) {
  if (n === "innerHTML" || n === "textContent") {
    t != null && (e[n] = n === "innerHTML" ? Bs(t) : t);
    return;
  }
  const a = e.tagName;
  if (n === "value" && a !== "PROGRESS" && // custom elements may use _value internally
  !a.includes("-")) {
    const c = a === "OPTION" ? e.getAttribute("value") || "" : e.value, u = t == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(t);
    (c !== u || !("_value" in e)) && (e.value = u), t == null && e.removeAttribute(n), e._value = t;
    return;
  }
  let s = !1;
  if (t === "" || t == null) {
    const c = typeof e[n];
    c === "boolean" ? t = La(t) : t == null && c === "string" ? (t = "", s = !0) : c === "number" && (t = 0, s = !0);
  }
  try {
    e[n] = t;
  } catch {
  }
  s && e.removeAttribute(r || n);
}
function Ln(e, n, t, i) {
  e.addEventListener(n, t, i);
}
function fu(e, n, t, i) {
  e.removeEventListener(n, t, i);
}
const ia = /* @__PURE__ */ Symbol("_vei");
function pu(e, n, t, i, r = null) {
  const a = e[ia] || (e[ia] = {}), s = a[n];
  if (i && s)
    s.value = i;
  else {
    const [c, u] = gu(n);
    if (i) {
      const b = a[n] = yu(
        i,
        r
      );
      Ln(e, c, b, u);
    } else s && (fu(e, c, s, u), a[n] = void 0);
  }
}
const hu = /(Once|Passive|Capture)$/, mu = /^on:?(?:Once|Passive|Capture)$/;
function gu(e) {
  let n, t;
  for (; (t = e.match(hu)) && !mu.test(e); )
    n || (n = {}), e = e.slice(0, e.length - t[1].length), n[t[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Vn(e.slice(2)), n];
}
let Or = 0;
const vu = /* @__PURE__ */ Promise.resolve(), bu = () => Or || (vu.then(() => Or = 0), Or = Date.now());
function yu(e, n) {
  const t = (i) => {
    if (!i._vts)
      i._vts = Date.now();
    else if (i._vts <= t.attached)
      return;
    const r = t.value;
    if (de(r)) {
      const a = i.stopImmediatePropagation;
      i.stopImmediatePropagation = () => {
        a.call(i), i._stopped = !0;
      };
      const s = r.slice(), c = [i];
      for (let u = 0; u < s.length && !i._stopped; u++) {
        const b = s[u];
        b && Kt(
          b,
          n,
          5,
          c
        );
      }
    } else
      Kt(
        r,
        n,
        5,
        [i]
      );
  };
  return t.value = e, t.attached = bu(), t;
}
const ra = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, wu = (e, n, t, i, r, a) => {
  const s = r === "svg";
  n === "class" ? ou(e, i, s) : n === "style" ? cu(e, t, i) : cr(n) ? ur(n) || pu(e, n, t, i, a) : (n[0] === "." ? (n = n.slice(1), !0) : n[0] === "^" ? (n = n.slice(1), !1) : xu(e, n, i, s)) ? (na(e, n, i), !e.tagName.includes("-") && (n === "value" || n === "checked" || n === "selected") && ta(e, n, i, s, a, n !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (_u(e, n) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(n) || !Ge(i))) ? na(e, Ut(n), i, a, n) : (n === "true-value" ? e._trueValue = i : n === "false-value" && (e._falseValue = i), ta(e, n, i, s));
};
function xu(e, n, t, i) {
  if (i)
    return !!(n === "innerHTML" || n === "textContent" || n in e && ra(n) && be(t));
  if (n === "spellcheck" || n === "draggable" || n === "translate" || n === "autocorrect" || n === "sandbox" && e.tagName === "IFRAME" || n === "form" || n === "list" && e.tagName === "INPUT" || n === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (n === "width" || n === "height") {
    const r = e.tagName;
    if (r === "IMG" || r === "VIDEO" || r === "CANVAS" || r === "SOURCE")
      return !1;
  }
  return ra(n) && Ge(t) ? !1 : n in e;
}
function _u(e, n) {
  const t = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!t)
    return !1;
  const i = Ut(n);
  return Array.isArray(t) ? t.some((r) => Ut(r) === i) : Object.keys(t).some((r) => Ut(r) === i);
}
const ar = (e) => {
  const n = e.props["onUpdate:modelValue"] || !1;
  return de(n) ? (t) => Gi(n, t) : n;
};
function Cu(e) {
  e.target.composing = !0;
}
function oa(e) {
  const n = e.target;
  n.composing && (n.composing = !1, n.dispatchEvent(new Event("input")));
}
const Hn = /* @__PURE__ */ Symbol("_assign"), Ui = /* @__PURE__ */ Symbol("_initialValue");
function Nr(e, n, t) {
  return n && (e = e.trim()), t && (e = uo(e)), e;
}
const ku = {
  created(e, { modifiers: { lazy: n, trim: t, number: i } }, r) {
    e.parentNode && (e.type === "text" ? e[Ui] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Ui] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Hn] = ar(r);
    const a = i || r.props && r.props.type === "number";
    Ln(e, n ? "change" : "input", (s) => {
      s.target.composing || e[Hn](Nr(e.value, t, a));
    }), (t || a) && Ln(e, "change", () => {
      e.value = Nr(e.value, t, a);
    }), n || (Ln(e, "compositionstart", Cu), Ln(e, "compositionend", oa), Ln(e, "change", oa));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: n, modifiers: { trim: t, number: i } }) {
    const r = n ?? "", a = e[Ui];
    delete e[Ui], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[Hn](Nr(e.value, t, i)) : e.value = r;
  },
  beforeUpdate(e, { value: n, oldValue: t, modifiers: { lazy: i, trim: r, number: a } }, s) {
    if (e[Hn] = ar(s), e.composing) return;
    const c = (a || e.type === "number") && !/^0\d/.test(e.value) ? uo(e.value) : e.value, u = n ?? "";
    if (c === u)
      return;
    const b = e.getRootNode();
    (b instanceof Document || b instanceof ShadowRoot) && b.activeElement === e && e.type !== "range" && (i && n === t || r && e.value.trim() === u) || (e.value = u);
  }
}, Du = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, n, t) {
    e[Hn] = ar(t), Ln(e, "change", () => {
      const i = e._modelValue, r = Eu(e), a = e.checked, s = e[Hn];
      if (de(i)) {
        const c = ja(i, r), u = c !== -1;
        if (a && !u)
          s(i.concat(r));
        else if (!a && u) {
          const b = [...i];
          b.splice(c, 1), s(b);
        }
      } else if (ei(i)) {
        const c = new Set(i);
        a ? c.add(r) : c.delete(r), s(c);
      } else
        s(Vs(e, a));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: aa,
  beforeUpdate(e, n, t) {
    e[Hn] = ar(t), aa(e, n, t);
  }
};
function aa(e, { value: n, oldValue: t }, i) {
  e._modelValue = n;
  let r;
  if (de(n))
    r = ja(n, i.props.value) > -1;
  else if (ei(n))
    r = n.has(i.props.value);
  else {
    if (n === t) return;
    r = oi(n, Vs(e, !0));
  }
  e.checked !== r && (e.checked = r);
}
function Eu(e) {
  return "_value" in e ? e._value : e.value;
}
function Vs(e, n) {
  const t = n ? "_trueValue" : "_falseValue";
  return t in e ? e[t] : n;
}
const Su = /* @__PURE__ */ ot({ patchProp: wu }, iu);
let sa;
function Mu() {
  return sa || (sa = Nc(Su));
}
const ji = ((...e) => {
  const n = Mu().createApp(...e), { mount: t } = n;
  return n.mount = (i) => {
    const r = Au(i);
    if (!r) return;
    const a = n._component;
    !be(a) && !a.render && !a.template && (a.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
    const s = t(r, !1, Tu(r));
    return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), s;
  }, n;
});
function Tu(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Au(e) {
  return Ge(e) ? document.querySelector(e) : e;
}
/*!
 * vue-router v4.6.5
 * (c) 2026 Eduardo San Martin Morote
 * @license MIT
 */
const Jn = typeof document < "u";
function Ws(e) {
  return typeof e == "object" || "displayName" in e || "props" in e || "__vccOpts" in e;
}
function Ru(e) {
  return e.__esModule || e[Symbol.toStringTag] === "Module" || e.default && Ws(e.default);
}
const Pe = Object.assign;
function Fr(e, n) {
  const t = {};
  for (const i in n) {
    const r = n[i];
    t[i] = zt(r) ? r.map(e) : e(r);
  }
  return t;
}
const Ci = () => {
}, zt = Array.isArray;
function la(e, n) {
  const t = {};
  for (const i in e) t[i] = i in n ? n[i] : e[i];
  return t;
}
const Us = /#/g, Pu = /&/g, Iu = /\//g, Ou = /=/g, Nu = /\?/g, Ys = /\+/g, Fu = /%5B/g, Lu = /%5D/g, Ks = /%5E/g, ju = /%60/g, Gs = /%7B/g, qu = /%7C/g, zs = /%7D/g, Hu = /%20/g;
function Eo(e) {
  return e == null ? "" : encodeURI("" + e).replace(qu, "|").replace(Fu, "[").replace(Lu, "]");
}
function $u(e) {
  return Eo(e).replace(Gs, "{").replace(zs, "}").replace(Ks, "^");
}
function no(e) {
  return Eo(e).replace(Ys, "%2B").replace(Hu, "+").replace(Us, "%23").replace(Pu, "%26").replace(ju, "`").replace(Gs, "{").replace(zs, "}").replace(Ks, "^");
}
function Bu(e) {
  return no(e).replace(Ou, "%3D");
}
function Vu(e) {
  return Eo(e).replace(Us, "%23").replace(Nu, "%3F");
}
function Wu(e) {
  return Vu(e).replace(Iu, "%2F");
}
function Ii(e) {
  if (e == null) return null;
  try {
    return decodeURIComponent("" + e);
  } catch {
  }
  return "" + e;
}
const Uu = /\/$/, Yu = (e) => e.replace(Uu, "");
function Lr(e, n, t = "/") {
  let i, r = {}, a = "", s = "";
  const c = n.indexOf("#");
  let u = n.indexOf("?");
  return u = c >= 0 && u > c ? -1 : u, u >= 0 && (i = n.slice(0, u), a = n.slice(u, c > 0 ? c : n.length), r = e(a.slice(1))), c >= 0 && (i = i || n.slice(0, c), s = n.slice(c, n.length)), i = Ju(i ?? n, t), {
    fullPath: i + a + s,
    path: i,
    query: r,
    hash: Ii(s)
  };
}
function Ku(e, n) {
  const t = n.query ? e(n.query) : "";
  return n.path + (t && "?") + t + (n.hash || "");
}
function ca(e, n) {
  return !n || !e.toLowerCase().startsWith(n.toLowerCase()) ? e : e.slice(n.length) || "/";
}
function Gu(e, n, t) {
  const i = n.matched.length - 1, r = t.matched.length - 1;
  return i > -1 && i === r && ni(n.matched[i], t.matched[r]) && Js(n.params, t.params) && e(n.query) === e(t.query) && n.hash === t.hash;
}
function ni(e, n) {
  return (e.aliasOf || e) === (n.aliasOf || n);
}
function Js(e, n) {
  if (Object.keys(e).length !== Object.keys(n).length) return !1;
  for (var t in e) if (!zu(e[t], n[t])) return !1;
  return !0;
}
function zu(e, n) {
  return zt(e) ? ua(e, n) : zt(n) ? ua(n, e) : (e == null ? void 0 : e.valueOf()) === (n == null ? void 0 : n.valueOf());
}
function ua(e, n) {
  return zt(n) ? e.length === n.length && e.every((t, i) => t === n[i]) : e.length === 1 && e[0] === n;
}
function Ju(e, n) {
  if (e.startsWith("/")) return e;
  if (!e) return n;
  const t = n.split("/"), i = e.split("/"), r = i[i.length - 1];
  (r === ".." || r === ".") && i.push("");
  let a = t.length - 1, s, c;
  for (s = 0; s < i.length; s++)
    if (c = i[s], c !== ".")
      if (c === "..")
        a > 1 && a--;
      else break;
  return t.slice(0, a).join("/") + "/" + i.slice(s).join("/");
}
const Cn = {
  path: "/",
  name: void 0,
  params: {},
  query: {},
  hash: "",
  fullPath: "/",
  matched: [],
  meta: {},
  redirectedFrom: void 0
};
let io = /* @__PURE__ */ (function(e) {
  return e.pop = "pop", e.push = "push", e;
})({}), jr = /* @__PURE__ */ (function(e) {
  return e.back = "back", e.forward = "forward", e.unknown = "", e;
})({});
function Qu(e) {
  if (!e) if (Jn) {
    const n = document.querySelector("base");
    e = n && n.getAttribute("href") || "/", e = e.replace(/^\w+:\/\/[^\/]+/, "");
  } else e = "/";
  return e[0] !== "/" && e[0] !== "#" && (e = "/" + e), Yu(e);
}
const Xu = /^[^#]+#/;
function Zu(e, n) {
  return e.replace(Xu, "#") + n;
}
function ed(e, n) {
  const t = document.documentElement.getBoundingClientRect(), i = e.getBoundingClientRect();
  return {
    behavior: n.behavior,
    left: i.left - t.left - (n.left || 0),
    top: i.top - t.top - (n.top || 0)
  };
}
const wr = () => ({
  left: window.scrollX,
  top: window.scrollY
});
function td(e) {
  let n;
  if ("el" in e) {
    const t = e.el, i = typeof t == "string" && t.startsWith("#"), r = typeof t == "string" ? i ? document.getElementById(t.slice(1)) : document.querySelector(t) : t;
    if (!r)
      return;
    n = ed(r, e);
  } else n = e;
  "scrollBehavior" in document.documentElement.style ? window.scrollTo(n) : window.scrollTo(n.left != null ? n.left : window.scrollX, n.top != null ? n.top : window.scrollY);
}
function da(e, n) {
  return (history.state ? history.state.position - n : -1) + e;
}
const ro = /* @__PURE__ */ new Map();
function nd(e, n) {
  ro.set(e, n);
}
function id(e) {
  const n = ro.get(e);
  return ro.delete(e), n;
}
function rd(e) {
  return typeof e == "string" || e && typeof e == "object";
}
function Qs(e) {
  return typeof e == "string" || typeof e == "symbol";
}
let Ye = /* @__PURE__ */ (function(e) {
  return e[e.MATCHER_NOT_FOUND = 1] = "MATCHER_NOT_FOUND", e[e.NAVIGATION_GUARD_REDIRECT = 2] = "NAVIGATION_GUARD_REDIRECT", e[e.NAVIGATION_ABORTED = 4] = "NAVIGATION_ABORTED", e[e.NAVIGATION_CANCELLED = 8] = "NAVIGATION_CANCELLED", e[e.NAVIGATION_DUPLICATED = 16] = "NAVIGATION_DUPLICATED", e;
})({});
const Xs = Symbol("");
Ye.MATCHER_NOT_FOUND + "", Ye.NAVIGATION_GUARD_REDIRECT + "", Ye.NAVIGATION_ABORTED + "", Ye.NAVIGATION_CANCELLED + "", Ye.NAVIGATION_DUPLICATED + "";
function ii(e, n) {
  return Pe(/* @__PURE__ */ new Error(), {
    type: e,
    [Xs]: !0
  }, n);
}
function hn(e, n) {
  return e instanceof Error && Xs in e && (n == null || !!(e.type & n));
}
const od = [
  "params",
  "query",
  "hash"
];
function ad(e) {
  if (typeof e == "string") return e;
  if (e.path != null) return e.path;
  const n = {};
  for (const t of od) t in e && (n[t] = e[t]);
  return JSON.stringify(n, null, 2);
}
function sd(e) {
  const n = {};
  if (e === "" || e === "?") return n;
  const t = (e[0] === "?" ? e.slice(1) : e).split("&");
  for (let i = 0; i < t.length; ++i) {
    const r = t[i].replace(Ys, " "), a = r.indexOf("="), s = Ii(a < 0 ? r : r.slice(0, a)), c = a < 0 ? null : Ii(r.slice(a + 1));
    if (s in n) {
      let u = n[s];
      zt(u) || (u = n[s] = [u]), u.push(c);
    } else n[s] = c;
  }
  return n;
}
function fa(e) {
  let n = "";
  for (let t in e) {
    const i = e[t];
    if (t = Bu(t), i == null) {
      i !== void 0 && (n += (n.length ? "&" : "") + t);
      continue;
    }
    (zt(i) ? i.map((r) => r && no(r)) : [i && no(i)]).forEach((r) => {
      r !== void 0 && (n += (n.length ? "&" : "") + t, r != null && (n += "=" + r));
    });
  }
  return n;
}
function ld(e) {
  const n = {};
  for (const t in e) {
    const i = e[t];
    i !== void 0 && (n[t] = zt(i) ? i.map((r) => r == null ? null : "" + r) : i == null ? i : "" + i);
  }
  return n;
}
const cd = Symbol(""), pa = Symbol(""), So = Symbol(""), Zs = Symbol(""), oo = Symbol("");
function fi() {
  let e = [];
  function n(i) {
    return e.push(i), () => {
      const r = e.indexOf(i);
      r > -1 && e.splice(r, 1);
    };
  }
  function t() {
    e = [];
  }
  return {
    add: n,
    list: () => e.slice(),
    reset: t
  };
}
function Dn(e, n, t, i, r, a = (s) => s()) {
  const s = i && (i.enterCallbacks[r] = i.enterCallbacks[r] || []);
  return () => new Promise((c, u) => {
    const b = (C) => {
      C === !1 ? u(ii(Ye.NAVIGATION_ABORTED, {
        from: t,
        to: n
      })) : C instanceof Error ? u(C) : rd(C) ? u(ii(Ye.NAVIGATION_GUARD_REDIRECT, {
        from: n,
        to: C
      })) : (s && i.enterCallbacks[r] === s && typeof C == "function" && s.push(C), c());
    }, m = a(() => e.call(i && i.instances[r], n, t, b));
    let d = Promise.resolve(m);
    e.length < 3 && (d = d.then(b)), d.catch((C) => u(C));
  });
}
function qr(e, n, t, i, r = (a) => a()) {
  const a = [];
  for (const s of e)
    for (const c in s.components) {
      let u = s.components[c];
      if (!(n !== "beforeRouteEnter" && !s.instances[c]))
        if (Ws(u)) {
          const b = (u.__vccOpts || u)[n];
          b && a.push(Dn(b, t, i, s, c, r));
        } else {
          let b = u();
          a.push(() => b.then((m) => {
            if (!m) throw new Error(`Couldn't resolve component "${c}" at "${s.path}"`);
            const d = Ru(m) ? m.default : m;
            s.mods[c] = m, s.components[c] = d;
            const C = (d.__vccOpts || d)[n];
            return C && Dn(C, t, i, s, c, r)();
          }));
        }
    }
  return a;
}
function ud(e, n) {
  const t = [], i = [], r = [], a = Math.max(n.matched.length, e.matched.length);
  for (let s = 0; s < a; s++) {
    const c = n.matched[s];
    c && (e.matched.find((b) => ni(b, c)) ? i.push(c) : t.push(c));
    const u = e.matched[s];
    u && (n.matched.find((b) => ni(b, u)) || r.push(u));
  }
  return [
    t,
    i,
    r
  ];
}
/*!
 * vue-router v4.6.5
 * (c) 2026 Eduardo San Martin Morote
 * @license MIT
 */
let dd = () => location.protocol + "//" + location.host;
function el(e, n) {
  const { pathname: t, search: i, hash: r } = n, a = e.indexOf("#");
  if (a > -1) {
    let s = r.includes(e.slice(a)) ? e.slice(a).length : 1, c = r.slice(s);
    return c[0] !== "/" && (c = "/" + c), ca(c, "");
  }
  return ca(t, e) + i + r;
}
function fd(e, n, t, i) {
  let r = [], a = [], s = null;
  const c = ({ state: C }) => {
    const E = el(e, location), z = t.value, O = n.value;
    let ie = 0;
    if (C) {
      if (t.value = E, n.value = C, s && s === z) {
        s = null;
        return;
      }
      ie = O ? C.position - O.position : 0;
    } else i(E);
    r.forEach((ee) => {
      ee(t.value, z, {
        delta: ie,
        type: io.pop,
        direction: ie ? ie > 0 ? jr.forward : jr.back : jr.unknown
      });
    });
  };
  function u() {
    s = t.value;
  }
  function b(C) {
    r.push(C);
    const E = () => {
      const z = r.indexOf(C);
      z > -1 && r.splice(z, 1);
    };
    return a.push(E), E;
  }
  function m() {
    if (document.visibilityState === "hidden") {
      const { history: C } = window;
      if (!C.state) return;
      C.replaceState(Pe({}, C.state, { scroll: wr() }), "");
    }
  }
  function d() {
    for (const C of a) C();
    a = [], window.removeEventListener("popstate", c), window.removeEventListener("pagehide", m), document.removeEventListener("visibilitychange", m);
  }
  return window.addEventListener("popstate", c), window.addEventListener("pagehide", m), document.addEventListener("visibilitychange", m), {
    pauseListeners: u,
    listen: b,
    destroy: d
  };
}
function ha(e, n, t, i = !1, r = !1) {
  return {
    back: e,
    current: n,
    forward: t,
    replaced: i,
    position: window.history.length,
    scroll: r ? wr() : null
  };
}
function pd(e) {
  const { history: n, location: t } = window, i = { value: el(e, t) }, r = { value: n.state };
  r.value || a(i.value, {
    back: null,
    current: i.value,
    forward: null,
    position: n.length - 1,
    replaced: !0,
    scroll: null
  }, !0);
  function a(u, b, m) {
    const d = e.indexOf("#"), C = d > -1 ? (t.host && document.querySelector("base") ? e : e.slice(d)) + u : dd() + e + u;
    try {
      n[m ? "replaceState" : "pushState"](b, "", C), r.value = b;
    } catch (E) {
      console.error(E), t[m ? "replace" : "assign"](C);
    }
  }
  function s(u, b) {
    a(u, Pe({}, n.state, ha(r.value.back, u, r.value.forward, !0), b, { position: r.value.position }), !0), i.value = u;
  }
  function c(u, b) {
    const m = Pe({}, r.value, n.state, {
      forward: u,
      scroll: wr()
    });
    a(m.current, m, !0), a(u, Pe({}, ha(i.value, u, null), { position: m.position + 1 }, b), !1), i.value = u;
  }
  return {
    location: i,
    state: r,
    push: c,
    replace: s
  };
}
function hd(e) {
  e = Qu(e);
  const n = pd(e), t = fd(e, n.state, n.location, n.replace);
  function i(a, s = !0) {
    s || t.pauseListeners(), history.go(a);
  }
  const r = Pe({
    location: "",
    base: e,
    go: i,
    createHref: Zu.bind(null, e)
  }, n, t);
  return Object.defineProperty(r, "location", {
    enumerable: !0,
    get: () => n.location.value
  }), Object.defineProperty(r, "state", {
    enumerable: !0,
    get: () => n.state.value
  }), r;
}
let en = /* @__PURE__ */ (function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.Group = 2] = "Group", e;
})({});
var it = /* @__PURE__ */ (function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.ParamRegExp = 2] = "ParamRegExp", e[e.ParamRegExpEnd = 3] = "ParamRegExpEnd", e[e.EscapeNext = 4] = "EscapeNext", e;
})(it || {});
const md = {
  type: en.Static,
  value: ""
}, gd = /[a-zA-Z0-9_]/;
function vd(e) {
  if (!e) return [[]];
  if (e === "/") return [[md]];
  if (!e.startsWith("/")) throw new Error(`Invalid path "${e}"`);
  function n(E) {
    throw new Error(`ERR (${t})/"${b}": ${E}`);
  }
  let t = it.Static, i = t;
  const r = [];
  let a;
  function s() {
    a && r.push(a), a = [];
  }
  let c = 0, u, b = "", m = "";
  function d() {
    b && (t === it.Static ? a.push({
      type: en.Static,
      value: b
    }) : t === it.Param || t === it.ParamRegExp || t === it.ParamRegExpEnd ? (a.length > 1 && (u === "*" || u === "+") && n(`A repeatable param (${b}) must be alone in its segment. eg: '/:ids+.`), a.push({
      type: en.Param,
      value: b,
      regexp: m,
      repeatable: u === "*" || u === "+",
      optional: u === "*" || u === "?"
    })) : n("Invalid state to consume buffer"), b = "");
  }
  function C() {
    b += u;
  }
  for (; c < e.length; ) {
    if (u = e[c++], u === "\\" && t !== it.ParamRegExp) {
      i = t, t = it.EscapeNext;
      continue;
    }
    switch (t) {
      case it.Static:
        u === "/" ? (b && d(), s()) : u === ":" ? (d(), t = it.Param) : C();
        break;
      case it.EscapeNext:
        C(), t = i;
        break;
      case it.Param:
        u === "(" ? t = it.ParamRegExp : gd.test(u) ? C() : (d(), t = it.Static, u !== "*" && u !== "?" && u !== "+" && c--);
        break;
      case it.ParamRegExp:
        u === ")" ? m[m.length - 1] == "\\" ? m = m.slice(0, -1) + u : t = it.ParamRegExpEnd : m += u;
        break;
      case it.ParamRegExpEnd:
        d(), t = it.Static, u !== "*" && u !== "?" && u !== "+" && c--, m = "";
        break;
      default:
        n("Unknown state");
        break;
    }
  }
  return t === it.ParamRegExp && n(`Unfinished custom RegExp for param "${b}"`), d(), s(), r;
}
const ma = "[^/]+?", bd = {
  sensitive: !1,
  strict: !1,
  start: !0,
  end: !0
};
var Dt = /* @__PURE__ */ (function(e) {
  return e[e._multiplier = 10] = "_multiplier", e[e.Root = 90] = "Root", e[e.Segment = 40] = "Segment", e[e.SubSegment = 30] = "SubSegment", e[e.Static = 40] = "Static", e[e.Dynamic = 20] = "Dynamic", e[e.BonusCustomRegExp = 10] = "BonusCustomRegExp", e[e.BonusWildcard = -50] = "BonusWildcard", e[e.BonusRepeatable = -20] = "BonusRepeatable", e[e.BonusOptional = -8] = "BonusOptional", e[e.BonusStrict = 0.7000000000000001] = "BonusStrict", e[e.BonusCaseSensitive = 0.25] = "BonusCaseSensitive", e;
})(Dt || {});
const ga = /[.+*?^${}()[\]/\\|]/g;
function yd(e, n) {
  const t = Pe({}, bd, n), i = [];
  let r = t.start ? "^" : "";
  const a = [], s = e.some((m) => m.some((d) => d.type === en.Param && /\\[1-9k]/.test(d.regexp || "")));
  for (const m of e) {
    const d = m.length ? [] : [Dt.Root];
    t.strict && !m.length && (r += "/");
    for (let C = 0; C < m.length; C++) {
      const E = m[C];
      let z = Dt.Segment + (t.sensitive ? Dt.BonusCaseSensitive : 0);
      if (E.type === en.Static)
        C || (r += "/"), r += E.value.replace(ga, "\\$&"), z += Dt.Static;
      else if (E.type === en.Param) {
        const { value: O, repeatable: ie, optional: ee, regexp: H } = E;
        a.push({
          name: O,
          repeatable: ie,
          optional: ee
        });
        const $ = H || ma;
        if ($ !== ma) {
          z += Dt.BonusCustomRegExp;
          try {
            `${$}`;
          } catch (me) {
            throw new Error(`Invalid custom RegExp for param "${O}" (${$}): ` + me.message);
          }
        }
        let j = ie ? `((?:${$})(?:/(?:${$}))*)` : `(${$})`;
        const le = m[C + 1], ke = m[C + 2];
        !s && !H && !ie && ke && ke.type === en.Param && !ke.regexp && le.type === en.Static && (j = `([^/](?:(?!${le.value.replace(ga, "\\$&")})[^/])*)`), C || (j = ee && m.length < 2 ? `(?:/${j})` : "/" + j), ee && (j += "?"), r += j, z += Dt.Dynamic, ee && (z += Dt.BonusOptional), ie && (z += Dt.BonusRepeatable), $ === ".*" && (z += Dt.BonusWildcard);
      }
      d.push(z);
    }
    i.push(d);
  }
  if (t.strict && t.end) {
    const m = i.length - 1;
    i[m][i[m].length - 1] += Dt.BonusStrict;
  }
  t.strict || (r += "/?"), t.end ? r += "$" : t.strict && !r.endsWith("/") && (r += "(?:/|$)");
  const c = new RegExp(r, t.sensitive ? "" : "i");
  function u(m) {
    const d = m.match(c), C = {};
    if (!d) return null;
    for (let E = 1; E < d.length; E++) {
      const z = d[E] || "", O = a[E - 1];
      C[O.name] = z && O.repeatable ? z.split("/") : z;
    }
    return C;
  }
  function b(m) {
    let d = "", C = !1;
    for (const E of e) {
      (!C || !d.endsWith("/")) && (d += "/"), C = !1;
      for (const z of E) if (z.type === en.Static) d += z.value;
      else if (z.type === en.Param) {
        const { value: O, repeatable: ie, optional: ee } = z, H = O in m ? m[O] : "";
        if (zt(H) && !ie) throw new Error(`Provided param "${O}" is an array but it is not repeatable (* or + modifiers)`);
        const $ = zt(H) ? H.join("/") : H;
        if (!$) if (ee)
          E.length < 2 && (d.endsWith("/") ? d = d.slice(0, -1) : C = !0);
        else throw new Error(`Missing required param "${O}"`);
        d += $;
      }
    }
    return d || "/";
  }
  return {
    re: c,
    score: i,
    keys: a,
    parse: u,
    stringify: b
  };
}
function wd(e, n) {
  let t = 0;
  for (; t < e.length && t < n.length; ) {
    const i = n[t] - e[t];
    if (i) return i;
    t++;
  }
  return e.length < n.length ? e.length === 1 && e[0] === Dt.Static + Dt.Segment ? -1 : 1 : e.length > n.length ? n.length === 1 && n[0] === Dt.Static + Dt.Segment ? 1 : -1 : 0;
}
function tl(e, n) {
  let t = 0;
  const i = e.score, r = n.score;
  for (; t < i.length && t < r.length; ) {
    const a = wd(i[t], r[t]);
    if (a) return a;
    t++;
  }
  if (Math.abs(r.length - i.length) === 1) {
    if (va(i)) return 1;
    if (va(r)) return -1;
  }
  return r.length - i.length;
}
function va(e) {
  const n = e[e.length - 1];
  return e.length > 0 && n[n.length - 1] < 0;
}
const xd = {
  strict: !1,
  end: !0,
  sensitive: !1
};
function _d(e, n, t) {
  const i = yd(vd(e.path), t), r = Pe(i, {
    record: e,
    parent: n,
    children: [],
    alias: []
  });
  return n && !r.record.aliasOf == !n.record.aliasOf && n.children.push(r), r;
}
function Cd(e, n) {
  const t = [], i = /* @__PURE__ */ new Map();
  n = la(xd, n);
  function r(d) {
    return i.get(d);
  }
  function a(d, C, E) {
    const z = !E, O = ya(d);
    O.aliasOf = E && E.record;
    const ie = la(n, d), ee = [O];
    if ("alias" in d) {
      const j = typeof d.alias == "string" ? [d.alias] : d.alias;
      for (const le of j) ee.push(ya(Pe({}, O, {
        components: E ? E.record.components : O.components,
        path: le,
        aliasOf: E ? E.record : O
      })));
    }
    let H, $;
    for (const j of ee) {
      const { path: le } = j;
      if (C && le[0] !== "/") {
        const ke = C.record.path, me = ke[ke.length - 1] === "/" ? "" : "/";
        j.path = C.record.path + (le && me + le);
      }
      if (H = _d(j, C, ie), E ? E.alias.push(H) : ($ = $ || H, $ !== H && $.alias.push(H), z && d.name && !wa(H) && s(d.name)), nl(H) && u(H), O.children) {
        const ke = O.children;
        for (let me = 0; me < ke.length; me++) a(ke[me], H, E && E.children[me]);
      }
      E = E || H;
    }
    return $ ? () => {
      s($);
    } : Ci;
  }
  function s(d) {
    if (Qs(d)) {
      const C = i.get(d);
      C && (i.delete(d), t.splice(t.indexOf(C), 1), C.children.forEach(s), C.alias.forEach(s));
    } else {
      const C = t.indexOf(d);
      C > -1 && (t.splice(C, 1), d.record.name && i.delete(d.record.name), d.children.forEach(s), d.alias.forEach(s));
    }
  }
  function c() {
    return t;
  }
  function u(d) {
    const C = Ed(d, t);
    t.splice(C, 0, d), d.record.name && !wa(d) && i.set(d.record.name, d);
  }
  function b(d, C) {
    let E, z = {}, O, ie;
    if ("name" in d && d.name) {
      if (E = i.get(d.name), !E) throw ii(Ye.MATCHER_NOT_FOUND, { location: d });
      ie = E.record.name, z = Pe(ba(C.params, E.keys.filter(($) => !$.optional).concat(E.parent ? E.parent.keys.filter(($) => $.optional) : []).map(($) => $.name)), d.params && ba(d.params, E.keys.map(($) => $.name))), O = E.stringify(z);
    } else if (d.path != null)
      O = d.path, E = t.find(($) => $.re.test(O)), E && (z = E.parse(O), ie = E.record.name);
    else {
      if (E = C.name ? i.get(C.name) : t.find(($) => $.re.test(C.path)), !E) throw ii(Ye.MATCHER_NOT_FOUND, {
        location: d,
        currentLocation: C
      });
      ie = E.record.name, z = Pe({}, C.params, d.params), O = E.stringify(z);
    }
    const ee = [];
    let H = E;
    for (; H; )
      ee.unshift(H.record), H = H.parent;
    return {
      name: ie,
      path: O,
      params: z,
      matched: ee,
      meta: Dd(ee)
    };
  }
  e.forEach((d) => a(d));
  function m() {
    t.length = 0, i.clear();
  }
  return {
    addRoute: a,
    resolve: b,
    removeRoute: s,
    clearRoutes: m,
    getRoutes: c,
    getRecordMatcher: r
  };
}
function ba(e, n) {
  const t = {};
  for (const i of n) i in e && (t[i] = e[i]);
  return t;
}
function ya(e) {
  const n = {
    path: e.path,
    redirect: e.redirect,
    name: e.name,
    meta: e.meta || {},
    aliasOf: e.aliasOf,
    beforeEnter: e.beforeEnter,
    props: kd(e),
    children: e.children || [],
    instances: {},
    leaveGuards: /* @__PURE__ */ new Set(),
    updateGuards: /* @__PURE__ */ new Set(),
    enterCallbacks: {},
    components: "components" in e ? e.components || null : e.component && { default: e.component }
  };
  return Object.defineProperty(n, "mods", { value: {} }), n;
}
function kd(e) {
  const n = {}, t = e.props || !1;
  if ("component" in e) n.default = t;
  else for (const i in e.components) n[i] = typeof t == "object" ? t[i] : t;
  return n;
}
function wa(e) {
  for (; e; ) {
    if (e.record.aliasOf) return !0;
    e = e.parent;
  }
  return !1;
}
function Dd(e) {
  return e.reduce((n, t) => Pe(n, t.meta), {});
}
function Ed(e, n) {
  let t = 0, i = n.length;
  for (; t !== i; ) {
    const a = t + i >> 1;
    tl(e, n[a]) < 0 ? i = a : t = a + 1;
  }
  const r = Sd(e);
  return r && (i = n.lastIndexOf(r, i - 1)), i;
}
function Sd(e) {
  let n = e;
  for (; n = n.parent; ) if (nl(n) && tl(e, n) === 0) return n;
}
function nl({ record: e }) {
  return !!(e.name || e.components && Object.keys(e.components).length || e.redirect);
}
function xa(e) {
  const n = yn(So), t = yn(Zs), i = Ht(() => {
    const u = S(e.to);
    return n.resolve(u);
  }), r = Ht(() => {
    const { matched: u } = i.value, { length: b } = u, m = u[b - 1], d = t.matched;
    if (!m || !d.length) return -1;
    const C = d.findIndex(ni.bind(null, m));
    if (C > -1) return C;
    const E = _a(u[b - 2]);
    return b > 1 && _a(m) === E && d[d.length - 1].path !== E ? d.findIndex(ni.bind(null, u[b - 2])) : C;
  }), a = Ht(() => r.value > -1 && Pd(t.params, i.value.params)), s = Ht(() => r.value > -1 && r.value === t.matched.length - 1 && Js(t.params, i.value.params));
  function c(u = {}) {
    if (Rd(u)) {
      const b = n[S(e.replace) ? "replace" : "push"](S(e.to)).catch(Ci);
      return e.viewTransition && typeof document < "u" && "startViewTransition" in document && document.startViewTransition(() => b), b;
    }
    return Promise.resolve();
  }
  return {
    route: i,
    href: Ht(() => i.value.href),
    isActive: a,
    isExactActive: s,
    navigate: c
  };
}
function Md(e) {
  return e.length === 1 ? e[0] : e;
}
const Td = /* @__PURE__ */ Mt({
  name: "RouterLink",
  compatConfig: { MODE: 3 },
  props: {
    to: {
      type: [String, Object],
      required: !0
    },
    replace: Boolean,
    activeClass: String,
    exactActiveClass: String,
    custom: Boolean,
    ariaCurrentValue: {
      type: String,
      default: "page"
    },
    viewTransition: Boolean
  },
  useLink: xa,
  setup(e, { slots: n }) {
    const t = /* @__PURE__ */ Ni(xa(e)), { options: i } = yn(So), r = Ht(() => ({
      [Ca(e.activeClass, i.linkActiveClass, "router-link-active")]: t.isActive,
      [Ca(e.exactActiveClass, i.linkExactActiveClass, "router-link-exact-active")]: t.isExactActive
    }));
    return () => {
      const a = n.default && Md(n.default(t));
      return e.custom ? a : Nt("a", {
        "aria-current": t.isExactActive ? e.ariaCurrentValue : null,
        href: t.href,
        onClick: t.navigate,
        class: r.value
      }, a);
    };
  }
}), Ad = Td;
function Rd(e) {
  if (!(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) && !e.defaultPrevented && !(e.button !== void 0 && e.button !== 0)) {
    if (e.currentTarget && e.currentTarget.getAttribute) {
      const n = e.currentTarget.getAttribute("target");
      if (/\b_blank\b/i.test(n)) return;
    }
    return e.preventDefault && e.preventDefault(), !0;
  }
}
function Pd(e, n) {
  for (const t in n) {
    const i = n[t], r = e[t];
    if (typeof i == "string") {
      if (i !== r) return !1;
    } else if (!zt(r) || r.length !== i.length || i.some((a, s) => a.valueOf() !== r[s].valueOf())) return !1;
  }
  return !0;
}
function _a(e) {
  return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
const Ca = (e, n, t) => e ?? n ?? t, Id = /* @__PURE__ */ Mt({
  name: "RouterView",
  inheritAttrs: !1,
  props: {
    name: {
      type: String,
      default: "default"
    },
    route: Object
  },
  compatConfig: { MODE: 3 },
  setup(e, { attrs: n, slots: t }) {
    const i = yn(oo), r = Ht(() => e.route || i.value), a = yn(pa, 0), s = Ht(() => {
      let b = S(a);
      const { matched: m } = r.value;
      let d;
      for (; (d = m[b]) && !d.components; ) b++;
      return b;
    }), c = Ht(() => r.value.matched[s.value]);
    zi(pa, Ht(() => s.value + 1)), zi(cd, c), zi(oo, r);
    const u = /* @__PURE__ */ st();
    return Ji(() => [
      u.value,
      c.value,
      e.name
    ], ([b, m, d], [C, E, z]) => {
      m && (m.instances[d] = b, E && E !== m && b && b === C && (m.leaveGuards.size || (m.leaveGuards = E.leaveGuards), m.updateGuards.size || (m.updateGuards = E.updateGuards))), b && m && (!E || !ni(m, E) || !C) && (m.enterCallbacks[d] || []).forEach((O) => O(b));
    }, { flush: "post" }), () => {
      const b = r.value, m = e.name, d = c.value, C = d && d.components[m];
      if (!C) return ka(t.default, {
        Component: C,
        route: b
      });
      const E = d.props[m], z = E ? E === !0 ? b.params : typeof E == "function" ? E(b) : E : null, ie = Nt(C, Pe({}, z, n, {
        onVnodeUnmounted: (ee) => {
          ee.component.isUnmounted && (d.instances[m] = null);
        },
        ref: u
      }));
      return ka(t.default, {
        Component: ie,
        route: b
      }) || ie;
    };
  }
});
function ka(e, n) {
  if (!e) return null;
  const t = e(n);
  return t.length === 1 ? t[0] : t;
}
const il = Id;
function Od(e) {
  const n = Cd(e.routes, e), t = e.parseQuery || sd, i = e.stringifyQuery || fa, r = e.history, a = fi(), s = fi(), c = fi(), u = /* @__PURE__ */ ql(Cn);
  let b = Cn;
  Jn && e.scrollBehavior && "scrollRestoration" in history && (history.scrollRestoration = "manual");
  const m = Fr.bind(null, (I) => "" + I), d = Fr.bind(null, Wu), C = Fr.bind(null, Ii);
  function E(I, Q) {
    let B, ue;
    return Qs(I) ? (B = n.getRecordMatcher(I), ue = Q) : ue = I, n.addRoute(ue, B);
  }
  function z(I) {
    const Q = n.getRecordMatcher(I);
    Q && n.removeRoute(Q);
  }
  function O() {
    return n.getRoutes().map((I) => I.record);
  }
  function ie(I) {
    return !!n.getRecordMatcher(I);
  }
  function ee(I, Q) {
    if (Q = Pe({}, Q || u.value), typeof I == "string") {
      const A = Lr(t, I, Q.path), R = n.resolve({ path: A.path }, Q), N = r.createHref(A.fullPath);
      return Pe(A, R, {
        params: C(R.params),
        hash: Ii(A.hash),
        redirectedFrom: void 0,
        href: N
      });
    }
    let B;
    if (I.path != null)
      B = Pe({}, I, { path: Lr(t, I.path, Q.path).path });
    else {
      const A = Pe({}, I.params);
      for (const R in A) A[R] == null && delete A[R];
      B = Pe({}, I, { params: d(A) }), Q.params = d(Q.params);
    }
    const ue = n.resolve(B, Q), h = I.hash || "";
    ue.params = m(C(ue.params));
    const y = Ku(i, Pe({}, I, {
      hash: $u(h),
      path: ue.path
    })), D = r.createHref(y);
    return Pe({
      fullPath: y,
      hash: h,
      query: i === fa ? ld(I.query) : I.query || {}
    }, ue, {
      redirectedFrom: void 0,
      href: D
    });
  }
  function H(I) {
    return typeof I == "string" ? Lr(t, I, u.value.path) : Pe({}, I);
  }
  function $(I, Q) {
    if (b !== I) return ii(Ye.NAVIGATION_CANCELLED, {
      from: Q,
      to: I
    });
  }
  function j(I) {
    return me(I);
  }
  function le(I) {
    return j(Pe(H(I), { replace: !0 }));
  }
  function ke(I, Q) {
    const B = I.matched[I.matched.length - 1];
    if (B && B.redirect) {
      const { redirect: ue } = B;
      let h = typeof ue == "function" ? ue(I, Q) : ue;
      return typeof h == "string" && (h = h.includes("?") || h.includes("#") ? h = H(h) : { path: h }, h.params = {}), Pe({
        query: I.query,
        hash: I.hash,
        params: h.path != null ? {} : I.params
      }, h);
    }
  }
  function me(I, Q) {
    const B = b = ee(I), ue = u.value, h = I.state, y = I.force, D = I.replace === !0, A = ke(B, ue);
    if (A) return me(Pe(H(A), {
      state: typeof A == "object" ? Pe({}, h, A.state) : h,
      force: y,
      replace: D
    }), Q || B);
    const R = B;
    R.redirectedFrom = Q;
    let N;
    return !y && Gu(i, ue, B) && (N = ii(Ye.NAVIGATION_DUPLICATED, {
      to: R,
      from: ue
    }), Ze(ue, ue, !0, !1)), (N ? Promise.resolve(N) : Be(R, ue)).catch((q) => hn(q) ? hn(q, Ye.NAVIGATION_GUARD_REDIRECT) ? q : Tt(q) : _e(q, R, ue)).then((q) => {
      if (q) {
        if (hn(q, Ye.NAVIGATION_GUARD_REDIRECT))
          return me(Pe({ replace: D }, H(q.to), {
            state: typeof q.to == "object" ? Pe({}, h, q.to.state) : h,
            force: y
          }), Q || R);
      } else q = ze(R, ue, !0, D, h);
      return yt(R, ue, q), q;
    });
  }
  function $e(I, Q) {
    const B = $(I, Q);
    return B ? Promise.reject(B) : Promise.resolve();
  }
  function at(I) {
    const Q = ct.values().next().value;
    return Q && typeof Q.runWithContext == "function" ? Q.runWithContext(I) : I();
  }
  function Be(I, Q) {
    let B;
    const [ue, h, y] = ud(I, Q);
    B = qr(ue.reverse(), "beforeRouteLeave", I, Q);
    for (const A of ue) A.leaveGuards.forEach((R) => {
      B.push(Dn(R, I, Q));
    });
    const D = $e.bind(null, I, Q);
    return B.push(D), Qe(B).then(() => {
      B = [];
      for (const A of a.list()) B.push(Dn(A, I, Q));
      return B.push(D), Qe(B);
    }).then(() => {
      B = qr(h, "beforeRouteUpdate", I, Q);
      for (const A of h) A.updateGuards.forEach((R) => {
        B.push(Dn(R, I, Q));
      });
      return B.push(D), Qe(B);
    }).then(() => {
      B = [];
      for (const A of y) if (A.beforeEnter) if (zt(A.beforeEnter)) for (const R of A.beforeEnter) B.push(Dn(R, I, Q));
      else B.push(Dn(A.beforeEnter, I, Q));
      return B.push(D), Qe(B);
    }).then(() => (I.matched.forEach((A) => A.enterCallbacks = {}), B = qr(y, "beforeRouteEnter", I, Q, at), B.push(D), Qe(B))).then(() => {
      B = [];
      for (const A of s.list()) B.push(Dn(A, I, Q));
      return B.push(D), Qe(B);
    }).catch((A) => hn(A, Ye.NAVIGATION_CANCELLED) ? A : Promise.reject(A));
  }
  function yt(I, Q, B) {
    c.list().forEach((ue) => at(() => ue(I, Q, B)));
  }
  function ze(I, Q, B, ue, h) {
    const y = $(I, Q);
    if (y) return y;
    const D = Q === Cn, A = Jn ? history.state : {};
    B && (ue || D ? r.replace(I.fullPath, Pe({ scroll: D && A && A.scroll }, h)) : r.push(I.fullPath, h)), u.value = I, Ze(I, Q, B, D), Tt();
  }
  let Ve;
  function Je() {
    Ve || (Ve = r.listen((I, Q, B) => {
      if (!ut.listening) return;
      const ue = ee(I), h = ke(ue, ut.currentRoute.value);
      if (h) {
        me(Pe(h, {
          replace: !0,
          force: !0
        }), ue).catch(Ci);
        return;
      }
      b = ue;
      const y = u.value;
      Jn && nd(da(y.fullPath, B.delta), wr()), Be(ue, y).catch((D) => hn(D, Ye.NAVIGATION_ABORTED | Ye.NAVIGATION_CANCELLED) ? D : hn(D, Ye.NAVIGATION_GUARD_REDIRECT) ? (me(Pe(H(D.to), { force: !0 }), ue).then((A) => {
        hn(A, Ye.NAVIGATION_ABORTED | Ye.NAVIGATION_DUPLICATED) && !B.delta && B.type === io.pop && r.go(-1, !1);
      }).catch(Ci), Promise.reject()) : (B.delta && r.go(-B.delta, !1), _e(D, ue, y))).then((D) => {
        D = D || ze(ue, y, !1), D && (B.delta && !hn(D, Ye.NAVIGATION_CANCELLED) ? r.go(-B.delta, !1) : B.type === io.pop && hn(D, Ye.NAVIGATION_ABORTED | Ye.NAVIGATION_DUPLICATED) && r.go(-1, !1)), yt(ue, y, D);
      }).catch(Ci);
    }));
  }
  let Rt = fi(), ne = fi(), Z;
  function _e(I, Q, B) {
    Tt(I);
    const ue = ne.list();
    return ue.length ? ue.forEach((h) => h(I, Q, B)) : console.error(I), Promise.reject(I);
  }
  function je() {
    return Z && u.value !== Cn ? Promise.resolve() : new Promise((I, Q) => {
      Rt.add([I, Q]);
    });
  }
  function Tt(I) {
    return Z || (Z = !I, Je(), Rt.list().forEach(([Q, B]) => I ? B(I) : Q()), Rt.reset()), I;
  }
  function Ze(I, Q, B, ue) {
    const { scrollBehavior: h } = e;
    if (!Jn || !h) return Promise.resolve();
    const y = !B && id(da(I.fullPath, 0)) || (ue || !B) && history.state && history.state.scroll || null;
    return mr().then(() => h(I, Q, y)).then((D) => D && td(D)).catch((D) => _e(D, I, Q));
  }
  const We = (I) => r.go(I);
  let wt;
  const ct = /* @__PURE__ */ new Set(), ut = {
    currentRoute: u,
    listening: !0,
    addRoute: E,
    removeRoute: z,
    clearRoutes: n.clearRoutes,
    hasRoute: ie,
    getRoutes: O,
    resolve: ee,
    options: e,
    push: j,
    replace: le,
    go: We,
    back: () => We(-1),
    forward: () => We(1),
    beforeEach: a.add,
    beforeResolve: s.add,
    afterEach: c.add,
    onError: ne.add,
    isReady: je,
    install(I) {
      I.component("RouterLink", Ad), I.component("RouterView", il), I.config.globalProperties.$router = ut, Object.defineProperty(I.config.globalProperties, "$route", {
        enumerable: !0,
        get: () => S(u)
      }), Jn && !wt && u.value === Cn && (wt = !0, j(r.location).catch((ue) => {
      }));
      const Q = {};
      for (const ue in Cn) Object.defineProperty(Q, ue, {
        get: () => u.value[ue],
        enumerable: !0
      });
      I.provide(So, ut), I.provide(Zs, /* @__PURE__ */ ns(Q)), I.provide(oo, u);
      const B = I.unmount;
      ct.add(I), I.unmount = function() {
        ct.delete(I), ct.size < 1 && (b = Cn, Ve && Ve(), Ve = null, u.value = Cn, wt = !1, Z = !1), B();
      };
    }
  };
  function Qe(I) {
    return I.reduce((Q, B) => Q.then(() => at(B)), Promise.resolve());
  }
  return ut;
}
const Nd = {
  返回登录: "Back to sign in",
  "请选择交付时间。": "Choose a delivery date and time.",
  返回论文列表: "Back to papers",
  过程反馈与动作选择: "Process feedback and action selection",
  跟踪过程评分实际参与多步动作选择的论文: "Track papers that use process scores to select actions in multi-step tasks",
  "过程评分是否实际参与多步动作选择？": "Do process scores influence action selection in multi-step tasks?",
  论文研究多步任务中的过程反馈与决策机制: "The paper studies process feedback and decision-making in multi-step tasks",
  过程反馈参与动作选择: "Process feedback informs action selection",
  "浏览器未能暂存草稿，请在刷新前保存课题。": "Your browser could not store the draft. Save the topic before refreshing.",
  "请先修正高级 JSON": "Fix the advanced JSON",
  生成草案并检查配置: "Generate a draft and review the configuration",
  检查配置: "Review configuration",
  "名称 · ": "Name · ",
  "（未填）": "(missing)",
  "分类 · ": "Categories · ",
  "全部 arXiv": "All arXiv",
  "  决定性条件 · ": "  Required criteria · ",
  无: "None",
  "  优先项 · ": "  Preferences · ",
  " · 中心概念 · ": " · Core concepts · ",
  未填: "Missing",
  "  相邻家族 · ": "  Related families · ",
  " · 排除家族 · ": " · Excluded families · ",
  旧查询: "Previous queries",
  "待确认 · ": "Needs confirmation · ",
  请输入配置对象: "Enter a configuration object",
  会话已过期: "Your session has expired",
  查看简报: "View brief",
  新课题: "New topic",
  选择资料: "Choose material",
  研究笔记: "Research note",
  推荐阅读: "Recommended",
  待复核: "Needs review",
  未推荐: "Not recommended",
  排队中: "Queued",
  待匹配全文: "Awaiting full text",
  已保存: "Saved",
  网页快照: "Web snapshot",
  论文全文: "Full paper",
  阅读清单条目: "Reading list entry",
  保存备注: "Save note",
  确认删除: "Confirm deletion",
  "删除资料？": "Delete material?",
  "这份资料及其分析结果将被永久删除。": "This material and its analysis will be permanently deleted.",
  资料已删除: "Material deleted",
  下载原件: "Download original",
  查看关联论文: "View linked paper",
  停止分析: "Stop analysis",
  "已保存，等待手动启动分析": "Saved. Ready for manual analysis.",
  重新分析: "Analyze again",
  开始分析: "Start analysis",
  "其他任务正在运行，请稍后再分析": "Another task is running. Try again later.",
  笔记: "Notes",
  "分析 · ": "Analysis · ",
  "研究判断 · ": "Research assessment · ",
  "核查未完成 · ": "Verification incomplete · ",
  "第 ": "Page ",
  " 页 · ": " · ",
  "查看原文第 ": "View source at line ",
  " 行": "",
  摘要: "Abstract",
  "说法有分歧 · ": "Conflicting claims · ",
  来源: "Source",
  说法: "Claim",
  原文: "Original text",
  需留意: "Caveats",
  "可选追问（": "Follow-up questions (",
  "固定候选运行需要 fixture_versions（评估模式）": "A fixed-candidate run requires fixture_versions (evaluation mode)",
  选择运行: "Select a run",
  运行开始: "Run started",
  冻结历史快照: "History snapshot frozen",
  草案生成: "Draft generation",
  重启对账: "Restart reconciliation",
  初筛候选: "Candidate screening",
  论文发现: "Paper discovery",
  发现汇总: "Discovery summary",
  查询扩展: "Query expansion",
  获取全文: "Retrieve full text",
  "PDF 解析": "Parse PDF",
  全文检索: "Full-text search",
  卡片检索: "Search reading cards",
  修复补查: "Retrieve missing evidence",
  事实核查: "Fact checking",
  阅读卡片: "Reading card",
  横向比较: "Cross-paper comparison",
  横向比较核查: "Verify cross-paper comparison",
  横向比较结果: "Cross-paper results",
  横向比较不可用: "Cross-paper comparison unavailable",
  横向比较丢弃: "Cross-paper comparison discarded",
  横向比较裁决对齐: "Align cross-paper verdicts",
  横向比较简化重试: "Retry simplified comparison",
  候选队列: "Candidate queue",
  本轮终止: "Run terminated",
  调查周期: "Research cycle",
  调查规划: "Research planning",
  规划不可用: "Plan unavailable",
  规划查询拒绝: "Planned query rejected",
  规划查询降权: "Planned query downweighted",
  深读排序: "Rank for close reading",
  深读调查: "Close reading",
  缺口核查: "Verify research gaps",
  缺口状态: "Gap status",
  查询收益: "Query yield",
  调查波次: "Research wave",
  研究状态: "Research state",
  状态摘要不可用: "State summary unavailable",
  状态校验丢弃: "Invalid state discarded",
  认识修正: "Assessment revised",
  修正记录失败: "Could not record correction",
  跨轮任务: "Cross-run task",
  任务更新失败: "Task update failed",
  检查点命中: "Checkpoint reused",
  旧事实声明丢弃: "Superseded claim discarded",
  规划任务丢弃: "Planned task discarded",
  事实分析: "Fact analysis",
  摘要初筛: "Abstract screening",
  历史比较: "Historical comparison",
  比较核查: "Verify comparison",
  比较结果: "Comparison results",
  比较草案: "Draft comparison",
  比较裁决: "Comparison verdict",
  建议丢弃: "Recommendation discarded",
  建议重核: "Recheck recommendation",
  比较简化重试: "Retry simplified comparison",
  比较裁决对齐: "Align comparison verdicts",
  核查重试: "Retry verification",
  裁决降级: "Verdict downgraded",
  格式拒绝: "Format rejected",
  格式重试: "Retry formatting",
  传输重试: "Retry connection",
  额度限制: "Budget limit",
  运行错误: "Run error",
  已请求停止: "Stop requested",
  已停止: "Stopped",
  事实复用: "Facts reused",
  种子延期: "Seed deferred",
  种子来源不可用: "Seed source unavailable",
  无候选: "No candidates",
  固定候选: "Fixed candidates",
  "模型 ": "Model ",
  "模式 ": "Mode ",
  扩展查询: "Expanded query",
  固定查询: "Fixed query",
  窗口完整: "Full window",
  窗口部分: "Partial window",
  "原因 ": "Reason ",
  " 篇": " papers",
  " 条证据": " evidence items",
  "快照 ": "Snapshot ",
  " 条": " items",
  历史侧: "Historical",
  当前侧: "Current",
  " 轮": " rounds",
  "保留差异 ": "Retained differences ",
  "差异 ": "Differences ",
  "差异裁决 ": "Difference verdict ",
  "建议 ": "Suggestion ",
  "建议裁决 ": "Suggestion verdict ",
  "字段 ": "Field ",
  "已确认 $": "Confirmed $",
  "估算 $": "Estimated $",
  "请求 ": "Requests: ",
  请先保存课题: "Save the topic first",
  采用: "Apply",
  "名称建议 · ": "Suggested name · ",
  "分类建议 · ": "Suggested categories · ",
  "回看建议 · ": "Suggested lookback · ",
  " 天": " days",
  无额外建议: "No additional suggestions",
  "草案花费 · $": "Draft cost · $",
  " · 请求 ": " · Requests: ",
  " 次": "",
  " · 契约警告 ": " · Evidence contract warning ",
  "监测间隔应为 30 至 43200 的整数分钟": "Enter a whole number of minutes between 30 and 43,200.",
  请填写课题名称: "Enter a topic name",
  "契约警告：": "Evidence contract warning: ",
  收起简报: "Hide brief",
  "删除课题？": "Delete topic?",
  "删除课题「": "Delete “",
  "」及其论文、笔记、运行记录和配置版本？此操作不可撤销。": "” and its papers, notes, run history and configuration versions? This cannot be undone.",
  满足: "Met",
  支持: "Supported",
  明确未命中: "Explicitly ruled out",
  高价值: "High value",
  未满足: "Unmet",
  相反: "Contradicted",
  命中排除: "Exclusion matched",
  失败: "Failed",
  证据不足: "Insufficient evidence",
  待确认: "Needs confirmation",
  延期: "Deferred",
  中断: "Interrupted",
  部分完成: "Partially complete",
  已核实: "Verified",
  "未核实（未获支持）": "Unverified (unsupported)",
  "未核实（未引用）": "Unverified (uncited)",
  摘要级未核实: "Unverified at abstract level",
  方法: "Method",
  贡献: "Contribution",
  基线: "Baseline",
  指标: "Metric",
  局限: "Limitations",
  "阅读卡片 · ": "Reading card · ",
  全文: "Full text",
  摘要级: "Abstract level",
  未全部核实: "Partially verified",
  " · 未提供": " · Not provided",
  " 页": "",
  " · 关联 ": " · Relevance ",
  " · 推荐深度 ": " · Reading depth ",
  "（仅摘要）": " (Abstract only)",
  " · 优先级 ": " · Priority ",
  " · 证据 ": " · Evidence ",
  " · 历史比较 ": " · Historical comparison ",
  "阅读理由 · ": "Why read this · ",
  "关联（": "Relevance (",
  "关联判断（": "Relevance assessment (",
  不适用: "Not applicable",
  "决定性条件（": "Required criteria (",
  "排除规则（": "Exclusion rule (",
  "原文事实 · ": "Source fact · ",
  " 第 ": " · Page ",
  "研究差异 · ": "Research difference · ",
  "建议 · ": "Suggestion · ",
  " · 条件 ": " · Conditions ",
  " · 未知 ": " · Unknown ",
  "历史事实 · ": "Historical fact · ",
  "人工复核 · ": "Manual review · ",
  确认: "Confirm",
  排除: "Exclude",
  备注: "Note",
  恢复: "Restore",
  重试: "Retry",
  论文备注: "Paper note",
  已保存人工复核: "Review saved",
  "延期队列 · ": "Deferred queue · ",
  再跑一轮: "Start another run",
  无延期条目: "No deferred items",
  重试这篇: "Retry this paper",
  "单次运行 · 本轮结束后需手动启动下一轮": "Single run · Start the next run manually",
  正在安排: "Scheduling",
  "持续监测 · 每 ": "Continuous monitoring · Every ",
  " 分钟 · 下次自动运行：": " minutes · Next scheduled run: ",
  "预计再跑一轮 ≈ ": "Estimated next run ≈ ",
  "（上限 $": " (Limit $",
  "）· 延期 ": ") · Deferred: ",
  "历史运行 · ": "Run history · ",
  暂无历史运行: "No past runs",
  "(未命名)": "(Untitled)",
  " · 核查 ": " · Verification ",
  " / 延期 ": " / Deferred ",
  " / 失败 ": " / Failed ",
  按此配置再跑一轮: "Run again with this configuration",
  删除本轮记录: "Delete run record",
  "删除本轮记录？": "Delete run record?",
  "删除该运行及其条目、事件、请求？不可撤销。": "Permanently delete this run and its entries, events and requests?",
  "定时运行已开始：": "Scheduled run started: ",
  "满足|未满足|证据不足|相反|支持|命中排除|明确未命中|待确认|推荐阅读|待复核|未推荐|高价值|延期|失败|部分完成|已停止|中断": "Met|Unmet|Insufficient evidence|Contradicted|Supported|Exclusion matched|Explicitly ruled out|Needs confirmation|Recommended|Needs review|Not recommended|High value|Deferred|Failed|Partially complete|Stopped|Interrupted",
  目录: "Contents",
  课题详情: "Topic details",
  设置: "Settings",
  首页: "Home",
  课题配置: "Topic configuration",
  资料库: "Library",
  课题资料库: "Topic library",
  运行监控: "Run monitor",
  修改课题配置: "Edit topic configuration",
  创建课题: "Create topic",
  "工作台　/　": "Workspace / ",
  修改配置: "Edit configuration",
  研究背景: "Research background",
  研究问题: "Research questions",
  研究设置: "Research settings",
  分类范围: "Categories",
  全部: "All",
  种子版本: "Seed versions",
  回看天数: "Lookback in days",
  每轮预算: "Budget per run",
  监测进展: "Monitoring progress",
  查看运行: "View run",
  "最近一轮 · ": "Latest run · ",
  "论文（": "Papers (",
  "资料（": "Materials (",
  课题问答: "Topic Q&A",
  组会简报: "Meeting briefs",
  最近研究简报: "Latest research brief",
  尚未生成研究简报: "No research brief yet",
  "暂无课题，请先在首页创建课题。": "No topics yet. Create one on the home page.",
  "查看详情：": "View details: ",
  "查看资料库：": "View library: ",
  更多操作: "More actions",
  删除课题: "Delete topic",
  已交付: "Delivered",
  待交付: "Scheduled",
  "最多推荐 ": "Recommendation limit ",
  取消计划: "Cancel schedule",
  " 生成于 ": " Generated ",
  "研究问题 · ": "Research questions · ",
  "入选依据 · ": "Selection rationale · ",
  查看资料原文: "View source material",
  先读摘要: "Read the abstract first",
  "先读第 ": "Start on page ",
  查看原文摘录: "View source excerpt",
  "尚未安排组会简报。": "No meeting brief scheduled.",
  "已安排交付。": "Delivery scheduled.",
  正在作答: "Answering",
  作答失败: "Answer failed",
  已取消: "Cancelled",
  运行中断: "Run interrupted",
  有证据支持: "Supported by evidence",
  来源结论有分歧: "Sources disagree",
  资料原文: "Source material",
  标题: "Title",
  打开论文原文: "Open original paper",
  "模型请求 ": "Model requests ",
  " 次 · 估算费用 $": " · Estimated cost $",
  "当前课题配置还没有问答记录。": "No questions yet for this topic configuration.",
  "正在检索论文并核对引用…": "Searching papers and checking citations…",
  "问答已保存。": "Answer saved.",
  填写回答: "Enter an answer",
  其他回答: "Other answer",
  否认: "Reject",
  "当前配置没有待确认项。": "No items need confirmation.",
  "持续监测：每 ": "Continuous monitoring: Every ",
  " 分钟运行一轮，保存后生效。": " minutes. The schedule takes effect after saving. ",
  "单次运行。": "Single run. ",
  "每轮费用上限 $": "Cost limit per run: $",
  两次输入的新密码不一致: "The new passwords do not match",
  密码已更新: "Password updated",
  资料已保存: "Saved",
  注册: "Register",
  登录: "Sign in",
  "注册后可管理本机已有的课题与资料。": "Register to manage this device’s topics and materials.",
  "首次使用？请选择注册创建工作区账号。": "First time here? Register to create a workspace account.",
  注册并进入: "Register and continue",
  "工作台加载失败：": "Could not load the workspace: ",
  搜索当前课题资料: "Search materials in this topic",
  暂无匹配资料: "No matching materials",
  暂无匹配论文: "No matching papers",
  已完成: "Completed",
  处理中: "Processing",
  已中断: "Interrupted",
  已核查: "Checked",
  准备中: "Preparing",
  发现论文: "Discover papers",
  初筛: "Screening",
  核查: "Verification",
  整理简报: "Preparing brief",
  本轮阶段进度: "Run progress",
  退出登录: "Sign out",
  研究首页: "Research home",
  开始一个研究课题: "Start a research topic",
  "设定研究问题和预算，持续跟踪新论文。": "Set your research questions and budget to track new papers over time.",
  "＋ 创建课题": "+ Create topic",
  从示例开始: "Start with an example",
  我的课题: "My topics",
  选择课题: "Select a topic",
  当前课题: "Current topic",
  切换课题: "Switch topic",
  论文: "Papers",
  资料: "Materials",
  "＋ 导入资料": "+ Import materials",
  确认课题配置: "Confirm topic configuration",
  返回修改: "Back to editing",
  仅保存配置: "Save configuration only",
  确认并开始实时运行: "Confirm and start a live run",
  备注内容: "Note text",
  取消: "Cancel",
  原文证据: "Source evidence",
  关闭: "Close",
  打开来源: "Open source",
  "保存中…": "Saving…",
  确认导入所选条目: "Import selected entries",
  导入并分析: "Import and analyze",
  导入资料: "Import materials",
  "选择文件（PDF 最大 20 MB，UTF-8 文本最大 256 KiB）": "Choose a file (PDF up to 20 MB, UTF-8 text up to 256 KiB)",
  "本次导入总分析预算（美元）": "Total analysis budget for this import (USD)",
  "分析时会将正文与课题研究问题发送给已配置的模型。": "Analysis sends the document text and research questions to your configured model.",
  不支持此格式: "Unsupported file format",
  "PDF 最大 20 MB": "PDFs must be 20 MB or smaller",
  "文本文件最大 256 KiB": "Text file limit 256 KiB",
  "PDF 读取失败": "Could not read the PDF",
  文件必须包含有效文本: "The file must contain readable text",
  "已保存 ": "Saved ",
  " 个条目": " entries",
  资料已存在: "Material already exists",
  "已保存，正在排队": "Saved and queued",
  留空时显示邮箱: "Leave blank to use your email",
  登录邮箱: "Sign-in email",
  昵称: "Display name",
  学校或机构: "School or institution",
  研究兴趣: "Research interests",
  保存资料: "Save profile",
  修改密码: "Change password",
  当前密码: "Current password",
  "新密码（至少 6 个字符）": "New password (at least 6 characters)",
  确认新密码: "Confirm new password",
  "保存后，其他登录会话需要重新登录。": "After saving, other sessions must sign in again.",
  保存新密码: "Save new password",
  注销账号: "Delete account",
  "此操作将永久删除此工作区的账号、课题、论文记录、笔记、简报和运行历史，并退出所有会话。": "This permanently deletes the workspace account, topics, paper records, notes, briefs and run history. All sessions will be signed out.",
  输入当前密码确认: "Enter your current password to confirm",
  永久注销账号: "Permanently delete account",
  账号入口: "Account access",
  "至少 6 个字符": "At least 6 characters",
  研究工作台: "Research workspace",
  邮箱: "Email",
  密码: "Password",
  "哪些来源最值得先读，依据是什么？": "Which sources should I read first, and why?",
  组会阅读简报: "Meeting reading brief",
  "交付时间（本地时间）": "Delivery time (local time)",
  最多推荐篇数: "Maximum recommendations",
  "交付时，从已核查并获推荐的论文和导入资料中选读。": "At delivery, PaperWatch selects verified recommendations from papers and imported materials.",
  安排交付: "Schedule delivery",
  向课题中的论文和资料提问: "Ask a question about the papers and materials in this topic",
  "本次问答费用上限（美元）": "Cost limit for this question (USD)",
  提问: "Ask question",
  "取消当前运行；定时监测按配置继续": "Cancel the current run; Scheduled monitoring will continue",
  实时运行: "Live run",
  固定候选运行: "Fixed-candidate run",
  停止本轮: "Stop this run",
  历史运行: "Run history",
  阅读简报: "Reading brief",
  "下载 Markdown": "Download Markdown",
  "例如 cs.AI, cs.CL；留空 = 全 arXiv": "e.g. cs.AI, cs.CL; leave blank = all arXiv",
  "例如 2305.20050v1": "e.g. 2305.20050v1",
  课题确认摘要: "Configuration summary",
  课题名称: "Topic name",
  "研究意图（必填）": "Research intent (required)",
  "研究背景（可选）": "Research background (optional)",
  研究模式: "Research mode",
  目标明确型: "Focused",
  方向探索型: "Exploratory",
  "草案费用上限（美元）": "Draft cost limit (USD)",
  生成草案: "Generate draft",
  监测范围与预算: "Monitoring scope and budget",
  "分类范围（逗号分隔，留空 = 全部 arXiv）": "Categories (comma-separated, leave blank to search all of arXiv)",
  "种子版本（逗号分隔）": "Seed versions (comma-separated)",
  "回看天数（1–30）": "Lookback in days (1–30)",
  监测方式: "Monitoring mode",
  单次运行: "Single run",
  "持续监测（按周期运行）": "Continuous monitoring (recurring)",
  "监测间隔（分钟，至少 30）": "Monitoring interval (minutes, minimum 30)",
  "运行费用上限（美元）": "Run cost limit (USD)",
  "放宽到全 arXiv": "Search all of arXiv",
  "高级配置（JSON：问题 / 查询 / 额度等）": "Advanced configuration (JSON: questions / queries / limits)",
  模型待确认项: "Items to confirm",
  关键词: "Keywords",
  课题论文: "Topic papers",
  "搜索（标题 / 摘要 / 事实 / 阅读卡片）": "Search (Title / Abstract / Facts / Reading card)",
  推荐: "Recommendation",
  优先级: "Priority",
  高: "High",
  普通: "Normal",
  排序: "Sort by",
  最近优先: "Newest first",
  结论: "Decision",
  版本: "Version",
  显示已排除: "Show excluded",
  刷新文献库: "Refresh library",
  加载更多: "Load more",
  课题资料: "Topic materials",
  已保存资料: "Saved materials",
  关闭详情: "Close details",
  "重新分析预算（美元）": "Reanalysis budget (USD)",
  查看提取文本与引用位置: "View extracted text and citation locations",
  删除资料: "Delete material",
  语言: "Language",
  "语言设置保存失败，请重试。": "Could not save the language setting. Try again.",
  "第 {0} 轮": "Round {0}",
  "、": ", ",
  "；": "; ",
  "）": ")",
  "）· ": ") · ",
  "〔": "[",
  "〕": "]"
};
var Aa;
const Da = (Aa = document.cookie.split("; ").find((e) => e.startsWith("paperwatch_lang="))) == null ? void 0 : Aa.split("=")[1], Sn = Da === "en" || !Da && document.documentElement.lang === "en" ? "en" : "zh-CN";
document.documentElement.lang = Sn;
const Fd = Nd;
function o(e) {
  return Sn === "en" ? Fd[e] ?? e : e;
}
const Ld = ["aria-label"], jd = ["href"], qd = /* @__PURE__ */ Mt({
  __name: "EvidencePanel",
  setup(e, { expose: n }) {
    const t = /* @__PURE__ */ st(), i = /* @__PURE__ */ st({ title: "", quote: "", url: "" });
    async function r(a, s, c = "") {
      var u, b;
      i.value = { title: a, quote: s, url: c }, await mr(), (u = t.value) != null && u.open || (b = t.value) == null || b.showModal();
    }
    return n({ show: r }), (a, s) => (et(), rt("dialog", {
      ref_key: "panel",
      ref: t,
      class: "evidence-panel",
      "aria-label": S(o)("原文证据")
    }, [
      v("header", null, [
        v("h2", null, P(i.value.title), 1),
        v("button", {
          onClick: s[0] || (s[0] = (c) => {
            var u;
            return (u = t.value) == null ? void 0 : u.close();
          })
        }, P(S(o)("关闭")), 1)
      ]),
      v("blockquote", null, P(i.value.quote), 1),
      i.value.url ? (et(), rt("a", {
        key: 0,
        href: i.value.url,
        target: "_blank",
        rel: "noopener"
      }, P(S(o)("打开来源")), 9, jd)) : Do("", !0)
    ], 8, Ld));
  }
}), Hd = ["value", "disabled"], $d = {
  key: 0,
  role: "alert"
}, rl = /* @__PURE__ */ Mt({
  __name: "LanguagePicker",
  setup(e) {
    const n = /* @__PURE__ */ st(!1), t = /* @__PURE__ */ st("");
    async function i(r) {
      const a = r.target;
      n.value = !0, t.value = "";
      try {
        if (!(await fetch("/api/account/language", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language: a.value })
        })).ok) throw new Error();
        location.reload();
      } catch {
        a.value = Sn, t.value = o("语言设置保存失败，请重试。"), n.value = !1;
      }
    }
    return (r, a) => (et(), rt(lt, null, [
      v("label", null, [
        we(P(S(o)("语言")) + " ", 1),
        v("select", {
          value: S(Sn),
          disabled: n.value,
          onChange: i
        }, [...a[0] || (a[0] = [
          v("option", {
            value: "zh-CN",
            lang: "zh-CN"
          }, "简体中文", -1),
          v("option", {
            value: "en",
            lang: "en"
          }, "English", -1)
        ])], 40, Hd)
      ]),
      t.value ? (et(), rt("p", $d, P(t.value), 1)) : Do("", !0)
    ], 64));
  }
}), Bd = {
  class: "auth",
  id: "auth",
  hidden: ""
}, Vd = { class: "cover" }, Wd = { class: "hero" }, Ud = {
  class: "login",
  id: "accountForm",
  method: "post",
  autocomplete: "on"
}, Yd = { id: "accountTitle" }, Kd = ["placeholder"], Gd = { class: "login-actions" }, zd = {
  type: "submit",
  class: "primary",
  id: "accountSubmit"
}, Jd = {
  type: "button",
  id: "accountSwitch"
}, Qd = { class: "login-language" }, Xd = /* @__PURE__ */ Mt({
  __name: "AuthPage",
  setup(e) {
    return (n, t) => (et(), rt("div", Bd, [
      v("div", Vd, [
        t[0] || (t[0] = v("div", { class: "brand" }, "PaperWatch", -1)),
        v("div", Wd, P(S(o)("研究工作台")), 1)
      ]),
      v("form", Ud, [
        v("h1", Yd, P(S(o)("登录")), 1),
        t[2] || (t[2] = v("p", { id: "accountHint" }, null, -1)),
        v("label", null, [
          we(P(S(o)("邮箱")), 1),
          t[1] || (t[1] = v("input", {
            type: "email",
            id: "email",
            name: "username",
            required: "",
            autocomplete: "username"
          }, null, -1))
        ]),
        v("label", null, [
          we(P(S(o)("密码")), 1),
          v("input", {
            type: "password",
            id: "password",
            name: "password",
            autocomplete: "current-password",
            minlength: "6",
            placeholder: S(o)("至少 6 个字符"),
            maxlength: "256",
            required: ""
          }, null, 8, Kd)
        ]),
        v("div", Gd, [
          v("button", zd, P(S(o)("登录")), 1),
          v("button", Jd, P(S(o)("注册")), 1)
        ]),
        t[3] || (t[3] = v("p", {
          id: "accountError",
          role: "alert"
        }, null, -1)),
        v("div", Qd, [
          Ke(rl)
        ])
      ])
    ]));
  }
}), Zd = {
  id: "settings",
  hidden: ""
}, ef = { id: "profileForm" }, tf = ["placeholder"], nf = { class: "primary" }, rf = {
  type: "button",
  id: "openPassword",
  "aria-haspopup": "dialog"
}, of = {
  id: "passwordDialog",
  "aria-labelledby": "passwordTitle"
}, af = { id: "passwordTitle" }, sf = {
  id: "passwordForm",
  method: "post"
}, lf = {
  type: "button",
  id: "cancelPassword"
}, cf = { class: "primary" }, uf = {
  class: "danger",
  id: "deleteAccount"
}, df = { id: "deletionDialog" }, ff = { id: "deletionForm" }, pf = {
  type: "button",
  id: "cancelDeletion"
}, hf = { class: "danger" }, mf = /* @__PURE__ */ Mt({
  __name: "AccountSettings",
  setup(e) {
    return (n, t) => (et(), rt(lt, null, [
      v("section", Zd, [
        v("h1", null, P(S(o)("设置")), 1),
        Ke(rl),
        v("form", ef, [
          v("label", null, [
            we(P(S(o)("登录邮箱")), 1),
            t[0] || (t[0] = v("input", {
              id: "profileEmail",
              type: "email",
              readonly: ""
            }, null, -1))
          ]),
          v("label", null, [
            we(P(S(o)("昵称")), 1),
            v("input", {
              id: "nickname",
              maxlength: "60",
              placeholder: S(o)("留空时显示邮箱")
            }, null, 8, tf)
          ]),
          v("label", null, [
            we(P(S(o)("学校或机构")), 1),
            t[1] || (t[1] = v("input", {
              id: "affiliation",
              maxlength: "120"
            }, null, -1))
          ]),
          v("label", null, [
            we(P(S(o)("研究兴趣")), 1),
            t[2] || (t[2] = v("textarea", {
              id: "interests",
              maxlength: "300"
            }, null, -1))
          ]),
          v("button", nf, P(S(o)("保存资料")), 1)
        ]),
        t[7] || (t[7] = v("hr", null, null, -1)),
        v("button", rf, P(S(o)("修改密码")), 1),
        v("dialog", of, [
          v("h2", af, P(S(o)("修改密码")), 1),
          v("form", sf, [
            v("label", null, [
              we(P(S(o)("当前密码")), 1),
              t[3] || (t[3] = v("input", {
                name: "current_password",
                type: "password",
                autocomplete: "current-password",
                required: "",
                minlength: "6",
                maxlength: "256"
              }, null, -1))
            ]),
            v("label", null, [
              we(P(S(o)("新密码（至少 6 个字符）")), 1),
              t[4] || (t[4] = v("input", {
                name: "new_password",
                type: "password",
                autocomplete: "new-password",
                required: "",
                minlength: "6",
                maxlength: "256"
              }, null, -1))
            ]),
            v("label", null, [
              we(P(S(o)("确认新密码")), 1),
              t[5] || (t[5] = v("input", {
                name: "confirmation",
                type: "password",
                autocomplete: "new-password",
                required: "",
                minlength: "6",
                maxlength: "256"
              }, null, -1))
            ]),
            v("p", null, P(S(o)("保存后，其他登录会话需要重新登录。")), 1),
            v("button", lf, P(S(o)("取消")), 1),
            v("button", cf, P(S(o)("保存新密码")), 1),
            t[6] || (t[6] = v("p", {
              id: "passwordStatus",
              role: "status"
            }, null, -1))
          ])
        ]),
        t[8] || (t[8] = v("hr", null, null, -1)),
        v("button", uf, P(S(o)("注销账号")), 1)
      ]),
      v("dialog", df, [
        v("form", ff, [
          v("h2", null, P(S(o)("注销账号")), 1),
          v("p", null, P(S(o)("此操作将永久删除此工作区的账号、课题、论文记录、笔记、简报和运行历史，并退出所有会话。")), 1),
          v("label", null, [
            we(P(S(o)("输入当前密码确认")), 1),
            t[9] || (t[9] = v("input", {
              id: "deletionPassword",
              type: "password",
              autocomplete: "current-password",
              required: ""
            }, null, -1))
          ]),
          t[10] || (t[10] = v("p", {
            role: "alert",
            id: "deletionError"
          }, null, -1)),
          v("button", pf, P(S(o)("取消")), 1),
          v("button", hf, P(S(o)("永久注销账号")), 1)
        ])
      ])
    ], 64));
  }
}), gf = {
  id: "editor",
  hidden: ""
}, vf = { id: "editorTitle" }, bf = { id: "mode" }, yf = { value: "focused" }, wf = { value: "exploratory" }, xf = { id: "draft" }, _f = { class: "grid" }, Cf = ["placeholder"], kf = ["placeholder"], Df = { id: "scheduleMode" }, Ef = { value: "once" }, Sf = { value: "repeat" }, Mf = {
  id: "intervalLabel",
  hidden: ""
}, Tf = {
  id: "broaden",
  type: "button"
}, Af = {
  id: "pendingWrap",
  hidden: ""
}, Rf = ["aria-label"], Pf = { id: "save" }, If = /* @__PURE__ */ Mt({
  __name: "TopicEditor",
  setup(e) {
    return (n, t) => (et(), rt("section", gf, [
      v("h2", vf, P(S(o)("课题配置")), 1),
      v("label", null, [
        we(P(S(o)("课题名称")) + " ", 1),
        t[0] || (t[0] = v("input", {
          id: "name",
          maxlength: "300"
        }, null, -1))
      ]),
      v("label", null, [
        we(P(S(o)("研究意图（必填）")), 1),
        t[1] || (t[1] = v("textarea", {
          id: "intent",
          maxlength: "300"
        }, null, -1))
      ]),
      v("label", null, [
        we(P(S(o)("研究背景（可选）")), 1),
        t[2] || (t[2] = v("textarea", {
          id: "background",
          maxlength: "1000"
        }, null, -1))
      ]),
      v("label", null, [
        we(P(S(o)("研究模式")) + " ", 1),
        v("select", bf, [
          v("option", yf, P(S(o)("目标明确型")), 1),
          v("option", wf, P(S(o)("方向探索型")), 1)
        ])
      ]),
      v("label", null, [
        we(P(S(o)("草案费用上限（美元）")) + " ", 1),
        t[3] || (t[3] = v("input", {
          id: "draftBudget",
          value: "0.10",
          inputmode: "decimal",
          size: "5"
        }, null, -1))
      ]),
      v("button", xf, P(S(o)("生成草案")), 1),
      t[9] || (t[9] = v("div", {
        id: "suggestions",
        "aria-live": "polite"
      }, null, -1)),
      v("h3", null, P(S(o)("监测范围与预算")), 1),
      v("div", _f, [
        v("label", null, [
          we(P(S(o)("分类范围（逗号分隔，留空 = 全部 arXiv）")), 1),
          v("input", {
            id: "categories",
            placeholder: S(o)("例如 cs.AI, cs.CL；留空 = 全 arXiv")
          }, null, 8, Cf)
        ]),
        v("label", null, [
          we(P(S(o)("种子版本（逗号分隔）")), 1),
          v("input", {
            id: "seeds",
            placeholder: S(o)("例如 2305.20050v1")
          }, null, 8, kf)
        ]),
        v("label", null, [
          we(P(S(o)("回看天数（1–30）")), 1),
          t[4] || (t[4] = v("input", {
            id: "lookback",
            type: "number",
            min: "1",
            max: "30"
          }, null, -1))
        ]),
        v("label", null, [
          we(P(S(o)("监测方式")), 1),
          v("select", Df, [
            v("option", Ef, P(S(o)("单次运行")), 1),
            v("option", Sf, P(S(o)("持续监测（按周期运行）")), 1)
          ])
        ]),
        v("label", Mf, [
          we(P(S(o)("监测间隔（分钟，至少 30）")), 1),
          t[5] || (t[5] = v("input", {
            id: "interval",
            type: "number",
            min: "30",
            max: "43200"
          }, null, -1))
        ]),
        v("label", null, [
          we(P(S(o)("运行费用上限（美元）")), 1),
          t[6] || (t[6] = v("input", {
            id: "maxCost",
            inputmode: "decimal"
          }, null, -1))
        ])
      ]),
      v("button", Tf, P(S(o)("放宽到全 arXiv")), 1),
      v("details", null, [
        v("summary", null, P(S(o)("高级配置（JSON：问题 / 查询 / 额度等）")), 1),
        t[7] || (t[7] = v("textarea", {
          id: "config",
          spellcheck: "false"
        }, null, -1))
      ]),
      v("label", Af, [
        we(P(S(o)("模型待确认项")) + " ", 1),
        t[8] || (t[8] = v("ul", {
          id: "pending",
          style: { margin: "4px 0 4px 18px", padding: "0" }
        }, null, -1))
      ]),
      v("pre", {
        id: "reviewConfig",
        "aria-label": S(o)("课题确认摘要")
      }, null, 8, Rf),
      v("button", Pf, P(S(o)("检查配置")), 1)
    ]));
  }
}), Of = {
  id: "monitor",
  hidden: ""
}, Nf = { id: "live" }, Ff = { id: "fixture" }, Lf = ["title"], jf = {
  id: "viewBrief",
  hidden: ""
}, qf = {
  id: "brief",
  hidden: "",
  download: ""
}, Hf = /* @__PURE__ */ Mt({
  __name: "RunMonitor",
  setup(e) {
    return (n, t) => (et(), rt("section", Of, [
      v("h2", null, P(S(o)("运行监控")), 1),
      v("button", Nf, P(S(o)("实时运行")), 1),
      v("button", Ff, P(S(o)("固定候选运行")), 1),
      v("button", {
        id: "stop",
        title: S(o)("取消当前运行；定时监测按配置继续")
      }, P(S(o)("停止本轮")), 9, Lf),
      t[1] || (t[1] = v("div", {
        id: "estimate",
        class: "note"
      }, null, -1)),
      t[2] || (t[2] = v("div", {
        id: "schedule",
        class: "note"
      }, null, -1)),
      v("label", null, [
        we(P(S(o)("历史运行")) + " ", 1),
        t[0] || (t[0] = v("select", { id: "runs" }, null, -1))
      ]),
      t[3] || (t[3] = v("div", { id: "runProgress" }, null, -1)),
      t[4] || (t[4] = v("div", {
        id: "status",
        "aria-live": "polite"
      }, null, -1)),
      t[5] || (t[5] = v("pre", { id: "events" }, null, -1)),
      v("button", jf, P(S(o)("阅读简报")), 1),
      t[6] || (t[6] = we()),
      v("a", qf, P(S(o)("下载 Markdown")), 1),
      t[7] || (t[7] = v("div", { id: "deferredPanel" }, null, -1)),
      t[8] || (t[8] = v("div", { id: "historyPanel" }, null, -1)),
      t[9] || (t[9] = v("div", { id: "report" }, null, -1))
    ]));
  }
}), $f = {
  id: "paperPanel",
  hidden: ""
}, Bf = ["placeholder"], Vf = ["placeholder"], Wf = { id: "decision" }, Uf = { value: "" }, Yf = { value: "include" }, Kf = { value: "review" }, Gf = { value: "skip" }, zf = { id: "priority" }, Jf = { value: "" }, Qf = { value: "high" }, Xf = { value: "normal" }, Zf = { id: "sort" }, ep = { value: "" }, tp = { value: "priority" }, np = { value: "decision" }, ip = { value: "version" }, rp = { id: "library" }, op = {
  id: "more",
  hidden: ""
}, ap = {
  id: "notesSection",
  hidden: ""
}, sp = { hidden: "" }, lp = {
  id: "notePanel",
  hidden: ""
}, cp = { id: "closeNote" }, up = { id: "sourceDetails" }, dp = {
  id: "deleteDocument",
  class: "danger",
  type: "button"
}, fp = /* @__PURE__ */ Mt({
  __name: "TopicLibrary",
  setup(e) {
    return (n, t) => (et(), rt(lt, null, [
      v("section", $f, [
        v("h2", null, P(S(o)("课题论文")), 1),
        v("label", null, [
          we(P(S(o)("搜索（标题 / 摘要 / 事实 / 阅读卡片）")), 1),
          v("input", {
            id: "search",
            placeholder: S(o)("关键词")
          }, null, 8, Bf)
        ]),
        v("label", null, [
          t[0] || (t[0] = we("RQ ID ", -1)),
          v("input", {
            id: "rq",
            placeholder: S(o)("全部")
          }, null, 8, Vf)
        ]),
        v("label", null, [
          we(P(S(o)("推荐")) + " ", 1),
          v("select", Wf, [
            v("option", Uf, P(S(o)("全部")), 1),
            v("option", Yf, P(S(o)("推荐阅读")), 1),
            v("option", Kf, P(S(o)("待复核")), 1),
            v("option", Gf, P(S(o)("未推荐")), 1)
          ])
        ]),
        v("label", null, [
          we(P(S(o)("优先级")) + " ", 1),
          v("select", zf, [
            v("option", Jf, P(S(o)("全部")), 1),
            v("option", Qf, P(S(o)("高")), 1),
            v("option", Xf, P(S(o)("普通")), 1)
          ])
        ]),
        v("label", null, [
          we(P(S(o)("排序")) + " ", 1),
          v("select", Zf, [
            v("option", ep, P(S(o)("最近优先")), 1),
            v("option", tp, P(S(o)("优先级")), 1),
            v("option", np, P(S(o)("结论")), 1),
            v("option", ip, P(S(o)("版本")), 1)
          ])
        ]),
        v("label", null, [
          t[1] || (t[1] = v("input", {
            id: "excluded",
            type: "checkbox"
          }, null, -1)),
          we(" " + P(S(o)("显示已排除")), 1)
        ]),
        v("button", rp, P(S(o)("刷新文献库")), 1),
        v("button", op, P(S(o)("加载更多")), 1),
        t[2] || (t[2] = v("div", { id: "paperCards" }, null, -1)),
        t[3] || (t[3] = v("div", { id: "papers" }, null, -1)),
        t[4] || (t[4] = v("div", { id: "uploadedPapers" }, null, -1))
      ]),
      v("section", ap, [
        v("h2", null, P(S(o)("课题资料")), 1),
        t[9] || (t[9] = v("div", { id: "docCards" }, null, -1)),
        t[10] || (t[10] = v("div", { id: "importMount" }, null, -1)),
        v("label", sp, [
          we(P(S(o)("已保存资料")) + " ", 1),
          t[5] || (t[5] = v("select", { id: "noteList" }, null, -1))
        ]),
        v("div", lp, [
          v("button", cp, P(S(o)("关闭详情")), 1),
          v("div", null, [
            v("label", null, [
              we(P(S(o)("重新分析预算（美元）")), 1),
              t[6] || (t[6] = v("input", {
                id: "noteBudget",
                inputmode: "decimal"
              }, null, -1))
            ]),
            t[8] || (t[8] = v("div", {
              id: "noteResult",
              "aria-live": "polite"
            }, null, -1)),
            v("details", up, [
              v("summary", null, P(S(o)("查看提取文本与引用位置")), 1),
              t[7] || (t[7] = v("pre", {
                id: "noteSource",
                style: { "max-height": "24rem", overflow: "auto" }
              }, null, -1))
            ])
          ]),
          v("button", dp, P(S(o)("删除资料")), 1)
        ])
      ])
    ], 64));
  }
});
var Hr = [
  "onChange",
  "onClose",
  "onDayCreate",
  "onDestroy",
  "onKeyDown",
  "onMonthChange",
  "onOpen",
  "onParseConfig",
  "onReady",
  "onValueUpdate",
  "onYearChange",
  "onPreCalendarPosition"
], Xn = {
  _disable: [],
  allowInput: !1,
  allowInvalidPreload: !1,
  altFormat: "F j, Y",
  altInput: !1,
  altInputClass: "form-control input",
  animate: typeof window == "object" && window.navigator.userAgent.indexOf("MSIE") === -1,
  ariaDateFormat: "F j, Y",
  autoFillDefaultTime: !0,
  clickOpens: !0,
  closeOnSelect: !0,
  conjunction: ", ",
  dateFormat: "Y-m-d",
  defaultHour: 12,
  defaultMinute: 0,
  defaultSeconds: 0,
  disable: [],
  disableMobile: !1,
  enableSeconds: !1,
  enableTime: !1,
  errorHandler: function(e) {
    return typeof console < "u" && console.warn(e);
  },
  getWeek: function(e) {
    var n = new Date(e.getTime());
    n.setHours(0, 0, 0, 0), n.setDate(n.getDate() + 3 - (n.getDay() + 6) % 7);
    var t = new Date(n.getFullYear(), 0, 4);
    return 1 + Math.round(((n.getTime() - t.getTime()) / 864e5 - 3 + (t.getDay() + 6) % 7) / 7);
  },
  hourIncrement: 1,
  ignoredFocusElements: [],
  inline: !1,
  locale: "default",
  minuteIncrement: 5,
  mode: "single",
  monthSelectorType: "dropdown",
  nextArrow: "<svg version='1.1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' viewBox='0 0 17 17'><g></g><path d='M13.207 8.472l-7.854 7.854-0.707-0.707 7.146-7.146-7.146-7.148 0.707-0.707 7.854 7.854z' /></svg>",
  noCalendar: !1,
  now: /* @__PURE__ */ new Date(),
  onChange: [],
  onClose: [],
  onDayCreate: [],
  onDestroy: [],
  onKeyDown: [],
  onMonthChange: [],
  onOpen: [],
  onParseConfig: [],
  onReady: [],
  onValueUpdate: [],
  onYearChange: [],
  onPreCalendarPosition: [],
  plugins: [],
  position: "auto",
  positionElement: void 0,
  prevArrow: "<svg version='1.1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' viewBox='0 0 17 17'><g></g><path d='M5.207 8.471l7.146 7.147-0.707 0.707-7.853-7.854 7.854-7.853 0.707 0.707-7.147 7.146z' /></svg>",
  shorthandCurrentMonth: !1,
  showMonths: 1,
  static: !1,
  time_24hr: !1,
  weekNumbers: !1,
  wrap: !1
}, Oi = {
  weekdays: {
    shorthand: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    longhand: [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday"
    ]
  },
  months: {
    shorthand: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec"
    ],
    longhand: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December"
    ]
  },
  daysInMonth: [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
  firstDayOfWeek: 0,
  ordinal: function(e) {
    var n = e % 100;
    if (n > 3 && n < 21)
      return "th";
    switch (n % 10) {
      case 1:
        return "st";
      case 2:
        return "nd";
      case 3:
        return "rd";
      default:
        return "th";
    }
  },
  rangeSeparator: " to ",
  weekAbbreviation: "Wk",
  scrollTitle: "Scroll to increment",
  toggleTitle: "Click to toggle",
  amPM: ["AM", "PM"],
  yearAriaLabel: "Year",
  monthAriaLabel: "Month",
  hourAriaLabel: "Hour",
  minuteAriaLabel: "Minute",
  time_24hr: !1
}, At = function(e, n) {
  return n === void 0 && (n = 2), ("000" + e).slice(n * -1);
}, qt = function(e) {
  return e === !0 ? 1 : 0;
};
function Ea(e, n) {
  var t;
  return function() {
    var i = this, r = arguments;
    clearTimeout(t), t = setTimeout(function() {
      return e.apply(i, r);
    }, n);
  };
}
var $r = function(e) {
  return e instanceof Array ? e : [e];
};
function _t(e, n, t) {
  if (t === !0)
    return e.classList.add(n);
  e.classList.remove(n);
}
function Re(e, n, t) {
  var i = window.document.createElement(e);
  return n = n || "", t = t || "", i.className = n, t !== void 0 && (i.textContent = t), i;
}
function Yi(e) {
  for (; e.firstChild; )
    e.removeChild(e.firstChild);
}
function ol(e, n) {
  if (n(e))
    return e;
  if (e.parentNode)
    return ol(e.parentNode, n);
}
function Ki(e, n) {
  var t = Re("div", "numInputWrapper"), i = Re("input", "numInput " + e), r = Re("span", "arrowUp"), a = Re("span", "arrowDown");
  if (navigator.userAgent.indexOf("MSIE 9.0") === -1 ? i.type = "number" : (i.type = "text", i.pattern = "\\d*"), n !== void 0)
    for (var s in n)
      i.setAttribute(s, n[s]);
  return t.appendChild(i), t.appendChild(r), t.appendChild(a), t;
}
function It(e) {
  try {
    if (typeof e.composedPath == "function") {
      var n = e.composedPath();
      return n[0];
    }
    return e.target;
  } catch {
    return e.target;
  }
}
var Br = function() {
}, sr = function(e, n, t) {
  return t.months[n ? "shorthand" : "longhand"][e];
}, pp = {
  D: Br,
  F: function(e, n, t) {
    e.setMonth(t.months.longhand.indexOf(n));
  },
  G: function(e, n) {
    e.setHours((e.getHours() >= 12 ? 12 : 0) + parseFloat(n));
  },
  H: function(e, n) {
    e.setHours(parseFloat(n));
  },
  J: function(e, n) {
    e.setDate(parseFloat(n));
  },
  K: function(e, n, t) {
    e.setHours(e.getHours() % 12 + 12 * qt(new RegExp(t.amPM[1], "i").test(n)));
  },
  M: function(e, n, t) {
    e.setMonth(t.months.shorthand.indexOf(n));
  },
  S: function(e, n) {
    e.setSeconds(parseFloat(n));
  },
  U: function(e, n) {
    return new Date(parseFloat(n) * 1e3);
  },
  W: function(e, n, t) {
    var i = parseInt(n), r = new Date(e.getFullYear(), 0, 2 + (i - 1) * 7, 0, 0, 0, 0);
    return r.setDate(r.getDate() - r.getDay() + t.firstDayOfWeek), r;
  },
  Y: function(e, n) {
    e.setFullYear(parseFloat(n));
  },
  Z: function(e, n) {
    return new Date(n);
  },
  d: function(e, n) {
    e.setDate(parseFloat(n));
  },
  h: function(e, n) {
    e.setHours((e.getHours() >= 12 ? 12 : 0) + parseFloat(n));
  },
  i: function(e, n) {
    e.setMinutes(parseFloat(n));
  },
  j: function(e, n) {
    e.setDate(parseFloat(n));
  },
  l: Br,
  m: function(e, n) {
    e.setMonth(parseFloat(n) - 1);
  },
  n: function(e, n) {
    e.setMonth(parseFloat(n) - 1);
  },
  s: function(e, n) {
    e.setSeconds(parseFloat(n));
  },
  u: function(e, n) {
    return new Date(parseFloat(n));
  },
  w: Br,
  y: function(e, n) {
    e.setFullYear(2e3 + parseFloat(n));
  }
}, jn = {
  D: "",
  F: "",
  G: "(\\d\\d|\\d)",
  H: "(\\d\\d|\\d)",
  J: "(\\d\\d|\\d)\\w+",
  K: "",
  M: "",
  S: "(\\d\\d|\\d)",
  U: "(.+)",
  W: "(\\d\\d|\\d)",
  Y: "(\\d{4})",
  Z: "(.+)",
  d: "(\\d\\d|\\d)",
  h: "(\\d\\d|\\d)",
  i: "(\\d\\d|\\d)",
  j: "(\\d\\d|\\d)",
  l: "",
  m: "(\\d\\d|\\d)",
  n: "(\\d\\d|\\d)",
  s: "(\\d\\d|\\d)",
  u: "(.+)",
  w: "(\\d\\d|\\d)",
  y: "(\\d{2})"
}, ki = {
  Z: function(e) {
    return e.toISOString();
  },
  D: function(e, n, t) {
    return n.weekdays.shorthand[ki.w(e, n, t)];
  },
  F: function(e, n, t) {
    return sr(ki.n(e, n, t) - 1, !1, n);
  },
  G: function(e, n, t) {
    return At(ki.h(e, n, t));
  },
  H: function(e) {
    return At(e.getHours());
  },
  J: function(e, n) {
    return n.ordinal !== void 0 ? e.getDate() + n.ordinal(e.getDate()) : e.getDate();
  },
  K: function(e, n) {
    return n.amPM[qt(e.getHours() > 11)];
  },
  M: function(e, n) {
    return sr(e.getMonth(), !0, n);
  },
  S: function(e) {
    return At(e.getSeconds());
  },
  U: function(e) {
    return e.getTime() / 1e3;
  },
  W: function(e, n, t) {
    return t.getWeek(e);
  },
  Y: function(e) {
    return At(e.getFullYear(), 4);
  },
  d: function(e) {
    return At(e.getDate());
  },
  h: function(e) {
    return e.getHours() % 12 ? e.getHours() % 12 : 12;
  },
  i: function(e) {
    return At(e.getMinutes());
  },
  j: function(e) {
    return e.getDate();
  },
  l: function(e, n) {
    return n.weekdays.longhand[e.getDay()];
  },
  m: function(e) {
    return At(e.getMonth() + 1);
  },
  n: function(e) {
    return e.getMonth() + 1;
  },
  s: function(e) {
    return e.getSeconds();
  },
  u: function(e) {
    return e.getTime();
  },
  w: function(e) {
    return e.getDay();
  },
  y: function(e) {
    return String(e.getFullYear()).substring(2);
  }
}, al = function(e) {
  var n = e.config, t = n === void 0 ? Xn : n, i = e.l10n, r = i === void 0 ? Oi : i, a = e.isMobile, s = a === void 0 ? !1 : a;
  return function(c, u, b) {
    var m = b || r;
    return t.formatDate !== void 0 && !s ? t.formatDate(c, u, m) : u.split("").map(function(d, C, E) {
      return ki[d] && E[C - 1] !== "\\" ? ki[d](c, m, t) : d !== "\\" ? d : "";
    }).join("");
  };
}, ao = function(e) {
  var n = e.config, t = n === void 0 ? Xn : n, i = e.l10n, r = i === void 0 ? Oi : i;
  return function(a, s, c, u) {
    if (!(a !== 0 && !a)) {
      var b = u || r, m, d = a;
      if (a instanceof Date)
        m = new Date(a.getTime());
      else if (typeof a != "string" && a.toFixed !== void 0)
        m = new Date(a);
      else if (typeof a == "string") {
        var C = s || (t || Xn).dateFormat, E = String(a).trim();
        if (E === "today")
          m = /* @__PURE__ */ new Date(), c = !0;
        else if (t && t.parseDate)
          m = t.parseDate(a, C);
        else if (/Z$/.test(E) || /GMT$/.test(E))
          m = new Date(a);
        else {
          for (var z = void 0, O = [], ie = 0, ee = 0, H = ""; ie < C.length; ie++) {
            var $ = C[ie], j = $ === "\\", le = C[ie - 1] === "\\" || j;
            if (jn[$] && !le) {
              H += jn[$];
              var ke = new RegExp(H).exec(a);
              ke && (z = !0) && O[$ !== "Y" ? "push" : "unshift"]({
                fn: pp[$],
                val: ke[++ee]
              });
            } else j || (H += ".");
          }
          m = !t || !t.noCalendar ? new Date((/* @__PURE__ */ new Date()).getFullYear(), 0, 1, 0, 0, 0, 0) : new Date((/* @__PURE__ */ new Date()).setHours(0, 0, 0, 0)), O.forEach(function(me) {
            var $e = me.fn, at = me.val;
            return m = $e(m, at, b) || m;
          }), m = z ? m : void 0;
        }
      }
      if (!(m instanceof Date && !isNaN(m.getTime()))) {
        t.errorHandler(new Error("Invalid date provided: " + d));
        return;
      }
      return c === !0 && m.setHours(0, 0, 0, 0), m;
    }
  };
};
function Ot(e, n, t) {
  return t === void 0 && (t = !0), t !== !1 ? new Date(e.getTime()).setHours(0, 0, 0, 0) - new Date(n.getTime()).setHours(0, 0, 0, 0) : e.getTime() - n.getTime();
}
var hp = function(e, n, t) {
  return e > Math.min(n, t) && e < Math.max(n, t);
}, Vr = function(e, n, t) {
  return e * 3600 + n * 60 + t;
}, mp = function(e) {
  var n = Math.floor(e / 3600), t = (e - n * 3600) / 60;
  return [n, t, e - n * 3600 - t * 60];
}, gp = {
  DAY: 864e5
};
function Wr(e) {
  var n = e.defaultHour, t = e.defaultMinute, i = e.defaultSeconds;
  if (e.minDate !== void 0) {
    var r = e.minDate.getHours(), a = e.minDate.getMinutes(), s = e.minDate.getSeconds();
    n < r && (n = r), n === r && t < a && (t = a), n === r && t === a && i < s && (i = e.minDate.getSeconds());
  }
  if (e.maxDate !== void 0) {
    var c = e.maxDate.getHours(), u = e.maxDate.getMinutes();
    n = Math.min(n, c), n === c && (t = Math.min(u, t)), n === c && t === u && (i = e.maxDate.getSeconds());
  }
  return { hours: n, minutes: t, seconds: i };
}
typeof Object.assign != "function" && (Object.assign = function(e) {
  for (var n = [], t = 1; t < arguments.length; t++)
    n[t - 1] = arguments[t];
  if (!e)
    throw TypeError("Cannot convert undefined or null to object");
  for (var i = function(c) {
    c && Object.keys(c).forEach(function(u) {
      return e[u] = c[u];
    });
  }, r = 0, a = n; r < a.length; r++) {
    var s = a[r];
    i(s);
  }
  return e;
});
var gt = function() {
  return gt = Object.assign || function(e) {
    for (var n, t = 1, i = arguments.length; t < i; t++) {
      n = arguments[t];
      for (var r in n) Object.prototype.hasOwnProperty.call(n, r) && (e[r] = n[r]);
    }
    return e;
  }, gt.apply(this, arguments);
}, Sa = function() {
  for (var e = 0, n = 0, t = arguments.length; n < t; n++) e += arguments[n].length;
  for (var i = Array(e), r = 0, n = 0; n < t; n++)
    for (var a = arguments[n], s = 0, c = a.length; s < c; s++, r++)
      i[r] = a[s];
  return i;
}, vp = 300;
function bp(e, n) {
  var t = {
    config: gt(gt({}, Xn), tt.defaultConfig),
    l10n: Oi
  };
  t.parseDate = ao({ config: t.config, l10n: t.l10n }), t._handlers = [], t.pluginElements = [], t.loadedPlugins = [], t._bind = O, t._setHoursFromDate = C, t._positionCalendar = V, t.changeMonth = Ze, t.changeYear = I, t.clear = We, t.close = wt, t.onMouseOver = y, t._createElement = Re, t.createDay = ke, t.destroy = ct, t.isEnabled = Q, t.jumpToDate = H, t.updateValue = Pt, t.open = A, t.redraw = J, t.set = Me, t.setDate = He, t.toggle = dt;
  function i() {
    t.utils = {
      getDaysInMonth: function(p, g) {
        return p === void 0 && (p = t.currentMonth), g === void 0 && (g = t.currentYear), p === 1 && (g % 4 === 0 && g % 100 !== 0 || g % 400 === 0) ? 29 : t.l10n.daysInMonth[p];
      }
    };
  }
  function r() {
    t.element = t.input = e, t.isOpen = !1, N(), U(), pt(), Xe(), i(), t.isMobile || le(), ee(), (t.selectedDates.length || t.config.noCalendar) && (t.config.enableTime && C(t.config.noCalendar ? t.latestSelectedDateObj : void 0), Pt(!1)), c();
    var p = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    !t.isMobile && p && V(), Ce("onReady");
  }
  function a() {
    var p;
    return ((p = t.calendarContainer) === null || p === void 0 ? void 0 : p.getRootNode()).activeElement || document.activeElement;
  }
  function s(p) {
    return p.bind(t);
  }
  function c() {
    var p = t.config;
    p.weekNumbers === !1 && p.showMonths === 1 || p.noCalendar !== !0 && window.requestAnimationFrame(function() {
      if (t.calendarContainer !== void 0 && (t.calendarContainer.style.visibility = "hidden", t.calendarContainer.style.display = "block"), t.daysContainer !== void 0) {
        var g = (t.days.offsetWidth + 1) * p.showMonths;
        t.daysContainer.style.width = g + "px", t.calendarContainer.style.width = g + (t.weekWrapper !== void 0 ? t.weekWrapper.offsetWidth : 0) + "px", t.calendarContainer.style.removeProperty("visibility"), t.calendarContainer.style.removeProperty("display");
      }
    });
  }
  function u(p) {
    if (t.selectedDates.length === 0) {
      var g = t.config.minDate === void 0 || Ot(/* @__PURE__ */ new Date(), t.config.minDate) >= 0 ? /* @__PURE__ */ new Date() : new Date(t.config.minDate.getTime()), k = Wr(t.config);
      g.setHours(k.hours, k.minutes, k.seconds, g.getMilliseconds()), t.selectedDates = [g], t.latestSelectedDateObj = g;
    }
    p !== void 0 && p.type !== "blur" && nt(p);
    var M = t._input.value;
    d(), Pt(), t._input.value !== M && t._debouncedChange();
  }
  function b(p, g) {
    return p % 12 + 12 * qt(g === t.l10n.amPM[1]);
  }
  function m(p) {
    switch (p % 24) {
      case 0:
      case 12:
        return 12;
      default:
        return p % 12;
    }
  }
  function d() {
    if (!(t.hourElement === void 0 || t.minuteElement === void 0)) {
      var p = (parseInt(t.hourElement.value.slice(-2), 10) || 0) % 24, g = (parseInt(t.minuteElement.value, 10) || 0) % 60, k = t.secondElement !== void 0 ? (parseInt(t.secondElement.value, 10) || 0) % 60 : 0;
      t.amPM !== void 0 && (p = b(p, t.amPM.textContent));
      var M = t.config.minTime !== void 0 || t.config.minDate && t.minDateHasTime && t.latestSelectedDateObj && Ot(t.latestSelectedDateObj, t.config.minDate, !0) === 0, Y = t.config.maxTime !== void 0 || t.config.maxDate && t.maxDateHasTime && t.latestSelectedDateObj && Ot(t.latestSelectedDateObj, t.config.maxDate, !0) === 0;
      if (t.config.maxTime !== void 0 && t.config.minTime !== void 0 && t.config.minTime > t.config.maxTime) {
        var K = Vr(t.config.minTime.getHours(), t.config.minTime.getMinutes(), t.config.minTime.getSeconds()), ge = Vr(t.config.maxTime.getHours(), t.config.maxTime.getMinutes(), t.config.maxTime.getSeconds()), oe = Vr(p, g, k);
        if (oe > ge && oe < K) {
          var ve = mp(K);
          p = ve[0], g = ve[1], k = ve[2];
        }
      } else {
        if (Y) {
          var te = t.config.maxTime !== void 0 ? t.config.maxTime : t.config.maxDate;
          p = Math.min(p, te.getHours()), p === te.getHours() && (g = Math.min(g, te.getMinutes())), g === te.getMinutes() && (k = Math.min(k, te.getSeconds()));
        }
        if (M) {
          var fe = t.config.minTime !== void 0 ? t.config.minTime : t.config.minDate;
          p = Math.max(p, fe.getHours()), p === fe.getHours() && g < fe.getMinutes() && (g = fe.getMinutes()), g === fe.getMinutes() && (k = Math.max(k, fe.getSeconds()));
        }
      }
      E(p, g, k);
    }
  }
  function C(p) {
    var g = p || t.latestSelectedDateObj;
    g && g instanceof Date && E(g.getHours(), g.getMinutes(), g.getSeconds());
  }
  function E(p, g, k) {
    t.latestSelectedDateObj !== void 0 && t.latestSelectedDateObj.setHours(p % 24, g, k || 0, 0), !(!t.hourElement || !t.minuteElement || t.isMobile) && (t.hourElement.value = At(t.config.time_24hr ? p : (12 + p) % 12 + 12 * qt(p % 12 === 0)), t.minuteElement.value = At(g), t.amPM !== void 0 && (t.amPM.textContent = t.l10n.amPM[qt(p >= 12)]), t.secondElement !== void 0 && (t.secondElement.value = At(k)));
  }
  function z(p) {
    var g = It(p), k = parseInt(g.value) + (p.delta || 0);
    (k / 1e3 > 1 || p.key === "Enter" && !/[^\d]/.test(k.toString())) && I(k);
  }
  function O(p, g, k, M) {
    if (g instanceof Array)
      return g.forEach(function(Y) {
        return O(p, Y, k, M);
      });
    if (p instanceof Array)
      return p.forEach(function(Y) {
        return O(Y, g, k, M);
      });
    p.addEventListener(g, k, M), t._handlers.push({
      remove: function() {
        return p.removeEventListener(g, k, M);
      }
    });
  }
  function ie() {
    Ce("onChange");
  }
  function ee() {
    if (t.config.wrap && ["open", "close", "toggle", "clear"].forEach(function(k) {
      Array.prototype.forEach.call(t.element.querySelectorAll("[data-" + k + "]"), function(M) {
        return O(M, "click", t[k]);
      });
    }), t.isMobile) {
      xn();
      return;
    }
    var p = Ea(D, 50);
    if (t._debouncedChange = Ea(ie, vp), t.daysContainer && !/iPhone|iPad|iPod/i.test(navigator.userAgent) && O(t.daysContainer, "mouseover", function(k) {
      t.config.mode === "range" && y(It(k));
    }), O(t._input, "keydown", h), t.calendarContainer !== void 0 && O(t.calendarContainer, "keydown", h), !t.config.inline && !t.config.static && O(window, "resize", p), window.ontouchstart !== void 0 ? O(window.document, "touchstart", Qe) : O(window.document, "mousedown", Qe), O(window.document, "focus", Qe, { capture: !0 }), t.config.clickOpens === !0 && (O(t._input, "focus", t.open), O(t._input, "click", t.open)), t.daysContainer !== void 0 && (O(t.monthNav, "click", Qt), O(t.monthNav, ["keyup", "increment"], z), O(t.daysContainer, "click", se)), t.timeContainer !== void 0 && t.minuteElement !== void 0 && t.hourElement !== void 0) {
      var g = function(k) {
        return It(k).select();
      };
      O(t.timeContainer, ["increment"], u), O(t.timeContainer, "blur", u, { capture: !0 }), O(t.timeContainer, "click", $), O([t.hourElement, t.minuteElement], ["focus", "click"], g), t.secondElement !== void 0 && O(t.secondElement, "focus", function() {
        return t.secondElement && t.secondElement.select();
      }), t.amPM !== void 0 && O(t.amPM, "click", function(k) {
        u(k);
      });
    }
    t.config.allowInput && O(t._input, "blur", ue);
  }
  function H(p, g) {
    var k = p !== void 0 ? t.parseDate(p) : t.latestSelectedDateObj || (t.config.minDate && t.config.minDate > t.now ? t.config.minDate : t.config.maxDate && t.config.maxDate < t.now ? t.config.maxDate : t.now), M = t.currentYear, Y = t.currentMonth;
    try {
      k !== void 0 && (t.currentYear = k.getFullYear(), t.currentMonth = k.getMonth());
    } catch (K) {
      K.message = "Invalid date supplied: " + k, t.config.errorHandler(K);
    }
    g && t.currentYear !== M && (Ce("onYearChange"), Ve()), g && (t.currentYear !== M || t.currentMonth !== Y) && Ce("onMonthChange"), t.redraw();
  }
  function $(p) {
    var g = It(p);
    ~g.className.indexOf("arrow") && j(p, g.classList.contains("arrowUp") ? 1 : -1);
  }
  function j(p, g, k) {
    var M = p && It(p), Y = k || M && M.parentNode && M.parentNode.firstChild, K = _n("increment");
    K.delta = g, Y && Y.dispatchEvent(K);
  }
  function le() {
    var p = window.document.createDocumentFragment();
    if (t.calendarContainer = Re("div", "flatpickr-calendar"), t.calendarContainer.tabIndex = -1, !t.config.noCalendar) {
      if (p.appendChild(ne()), t.innerContainer = Re("div", "flatpickr-innerContainer"), t.config.weekNumbers) {
        var g = Tt(), k = g.weekWrapper, M = g.weekNumbers;
        t.innerContainer.appendChild(k), t.weekNumbers = M, t.weekWrapper = k;
      }
      t.rContainer = Re("div", "flatpickr-rContainer"), t.rContainer.appendChild(_e()), t.daysContainer || (t.daysContainer = Re("div", "flatpickr-days"), t.daysContainer.tabIndex = -1), ze(), t.rContainer.appendChild(t.daysContainer), t.innerContainer.appendChild(t.rContainer), p.appendChild(t.innerContainer);
    }
    t.config.enableTime && p.appendChild(Z()), _t(t.calendarContainer, "rangeMode", t.config.mode === "range"), _t(t.calendarContainer, "animate", t.config.animate === !0), _t(t.calendarContainer, "multiMonth", t.config.showMonths > 1), t.calendarContainer.appendChild(p);
    var Y = t.config.appendTo !== void 0 && t.config.appendTo.nodeType !== void 0;
    if ((t.config.inline || t.config.static) && (t.calendarContainer.classList.add(t.config.inline ? "inline" : "static"), t.config.inline && (!Y && t.element.parentNode ? t.element.parentNode.insertBefore(t.calendarContainer, t._input.nextSibling) : t.config.appendTo !== void 0 && t.config.appendTo.appendChild(t.calendarContainer)), t.config.static)) {
      var K = Re("div", "flatpickr-wrapper");
      t.element.parentNode && t.element.parentNode.insertBefore(K, t.element), K.appendChild(t.element), t.altInput && K.appendChild(t.altInput), K.appendChild(t.calendarContainer);
    }
    !t.config.static && !t.config.inline && (t.config.appendTo !== void 0 ? t.config.appendTo : window.document.body).appendChild(t.calendarContainer);
  }
  function ke(p, g, k, M) {
    var Y = Q(g, !0), K = Re("span", p, g.getDate().toString());
    return K.dateObj = g, K.$i = M, K.setAttribute("aria-label", t.formatDate(g, t.config.ariaDateFormat)), p.indexOf("hidden") === -1 && Ot(g, t.now) === 0 && (t.todayDateElem = K, K.classList.add("today"), K.setAttribute("aria-current", "date")), Y ? (K.tabIndex = -1, Jt(g) && (K.classList.add("selected"), t.selectedDateElem = K, t.config.mode === "range" && (_t(K, "startRange", t.selectedDates[0] && Ot(g, t.selectedDates[0], !0) === 0), _t(K, "endRange", t.selectedDates[1] && Ot(g, t.selectedDates[1], !0) === 0), p === "nextMonthDay" && K.classList.add("inRange")))) : K.classList.add("flatpickr-disabled"), t.config.mode === "range" && dn(g) && !Jt(g) && K.classList.add("inRange"), t.weekNumbers && t.config.showMonths === 1 && p !== "prevMonthDay" && M % 7 === 6 && t.weekNumbers.insertAdjacentHTML("beforeend", "<span class='flatpickr-day'>" + t.config.getWeek(g) + "</span>"), Ce("onDayCreate", K), K;
  }
  function me(p) {
    p.focus(), t.config.mode === "range" && y(p);
  }
  function $e(p) {
    for (var g = p > 0 ? 0 : t.config.showMonths - 1, k = p > 0 ? t.config.showMonths : -1, M = g; M != k; M += p)
      for (var Y = t.daysContainer.children[M], K = p > 0 ? 0 : Y.children.length - 1, ge = p > 0 ? Y.children.length : -1, oe = K; oe != ge; oe += p) {
        var ve = Y.children[oe];
        if (ve.className.indexOf("hidden") === -1 && Q(ve.dateObj))
          return ve;
      }
  }
  function at(p, g) {
    for (var k = p.className.indexOf("Month") === -1 ? p.dateObj.getMonth() : t.currentMonth, M = g > 0 ? t.config.showMonths : -1, Y = g > 0 ? 1 : -1, K = k - t.currentMonth; K != M; K += Y)
      for (var ge = t.daysContainer.children[K], oe = k - t.currentMonth === K ? p.$i + g : g < 0 ? ge.children.length - 1 : 0, ve = ge.children.length, te = oe; te >= 0 && te < ve && te != (g > 0 ? ve : -1); te += Y) {
        var fe = ge.children[te];
        if (fe.className.indexOf("hidden") === -1 && Q(fe.dateObj) && Math.abs(p.$i - te) >= Math.abs(g))
          return me(fe);
      }
    t.changeMonth(Y), Be($e(Y), 0);
  }
  function Be(p, g) {
    var k = a(), M = B(k || document.body), Y = p !== void 0 ? p : M ? k : t.selectedDateElem !== void 0 && B(t.selectedDateElem) ? t.selectedDateElem : t.todayDateElem !== void 0 && B(t.todayDateElem) ? t.todayDateElem : $e(g > 0 ? 1 : -1);
    Y === void 0 ? t._input.focus() : M ? at(Y, g) : me(Y);
  }
  function yt(p, g) {
    for (var k = (new Date(p, g, 1).getDay() - t.l10n.firstDayOfWeek + 7) % 7, M = t.utils.getDaysInMonth((g - 1 + 12) % 12, p), Y = t.utils.getDaysInMonth(g, p), K = window.document.createDocumentFragment(), ge = t.config.showMonths > 1, oe = ge ? "prevMonthDay hidden" : "prevMonthDay", ve = ge ? "nextMonthDay hidden" : "nextMonthDay", te = M + 1 - k, fe = 0; te <= M; te++, fe++)
      K.appendChild(ke("flatpickr-day " + oe, new Date(p, g - 1, te), te, fe));
    for (te = 1; te <= Y; te++, fe++)
      K.appendChild(ke("flatpickr-day", new Date(p, g, te), te, fe));
    for (var Ee = Y + 1; Ee <= 42 - k && (t.config.showMonths === 1 || fe % 7 !== 0); Ee++, fe++)
      K.appendChild(ke("flatpickr-day " + ve, new Date(p, g + 1, Ee % Y), Ee, fe));
    var xt = Re("div", "dayContainer");
    return xt.appendChild(K), xt;
  }
  function ze() {
    if (t.daysContainer !== void 0) {
      Yi(t.daysContainer), t.weekNumbers && Yi(t.weekNumbers);
      for (var p = document.createDocumentFragment(), g = 0; g < t.config.showMonths; g++) {
        var k = new Date(t.currentYear, t.currentMonth, 1);
        k.setMonth(t.currentMonth + g), p.appendChild(yt(k.getFullYear(), k.getMonth()));
      }
      t.daysContainer.appendChild(p), t.days = t.daysContainer.firstChild, t.config.mode === "range" && t.selectedDates.length === 1 && y();
    }
  }
  function Ve() {
    if (!(t.config.showMonths > 1 || t.config.monthSelectorType !== "dropdown")) {
      var p = function(M) {
        return t.config.minDate !== void 0 && t.currentYear === t.config.minDate.getFullYear() && M < t.config.minDate.getMonth() ? !1 : !(t.config.maxDate !== void 0 && t.currentYear === t.config.maxDate.getFullYear() && M > t.config.maxDate.getMonth());
      };
      t.monthsDropdownContainer.tabIndex = -1, t.monthsDropdownContainer.innerHTML = "";
      for (var g = 0; g < 12; g++)
        if (p(g)) {
          var k = Re("option", "flatpickr-monthDropdown-month");
          k.value = new Date(t.currentYear, g).getMonth().toString(), k.textContent = sr(g, t.config.shorthandCurrentMonth, t.l10n), k.tabIndex = -1, t.currentMonth === g && (k.selected = !0), t.monthsDropdownContainer.appendChild(k);
        }
    }
  }
  function Je() {
    var p = Re("div", "flatpickr-month"), g = window.document.createDocumentFragment(), k;
    t.config.showMonths > 1 || t.config.monthSelectorType === "static" ? k = Re("span", "cur-month") : (t.monthsDropdownContainer = Re("select", "flatpickr-monthDropdown-months"), t.monthsDropdownContainer.setAttribute("aria-label", t.l10n.monthAriaLabel), O(t.monthsDropdownContainer, "change", function(ge) {
      var oe = It(ge), ve = parseInt(oe.value, 10);
      t.changeMonth(ve - t.currentMonth), Ce("onMonthChange");
    }), Ve(), k = t.monthsDropdownContainer);
    var M = Ki("cur-year", { tabindex: "-1" }), Y = M.getElementsByTagName("input")[0];
    Y.setAttribute("aria-label", t.l10n.yearAriaLabel), t.config.minDate && Y.setAttribute("min", t.config.minDate.getFullYear().toString()), t.config.maxDate && (Y.setAttribute("max", t.config.maxDate.getFullYear().toString()), Y.disabled = !!t.config.minDate && t.config.minDate.getFullYear() === t.config.maxDate.getFullYear());
    var K = Re("div", "flatpickr-current-month");
    return K.appendChild(k), K.appendChild(M), g.appendChild(K), p.appendChild(g), {
      container: p,
      yearElement: Y,
      monthElement: k
    };
  }
  function Rt() {
    Yi(t.monthNav), t.monthNav.appendChild(t.prevMonthNav), t.config.showMonths && (t.yearElements = [], t.monthElements = []);
    for (var p = t.config.showMonths; p--; ) {
      var g = Je();
      t.yearElements.push(g.yearElement), t.monthElements.push(g.monthElement), t.monthNav.appendChild(g.container);
    }
    t.monthNav.appendChild(t.nextMonthNav);
  }
  function ne() {
    return t.monthNav = Re("div", "flatpickr-months"), t.yearElements = [], t.monthElements = [], t.prevMonthNav = Re("span", "flatpickr-prev-month"), t.prevMonthNav.innerHTML = t.config.prevArrow, t.nextMonthNav = Re("span", "flatpickr-next-month"), t.nextMonthNav.innerHTML = t.config.nextArrow, Rt(), Object.defineProperty(t, "_hidePrevMonthArrow", {
      get: function() {
        return t.__hidePrevMonthArrow;
      },
      set: function(p) {
        t.__hidePrevMonthArrow !== p && (_t(t.prevMonthNav, "flatpickr-disabled", p), t.__hidePrevMonthArrow = p);
      }
    }), Object.defineProperty(t, "_hideNextMonthArrow", {
      get: function() {
        return t.__hideNextMonthArrow;
      },
      set: function(p) {
        t.__hideNextMonthArrow !== p && (_t(t.nextMonthNav, "flatpickr-disabled", p), t.__hideNextMonthArrow = p);
      }
    }), t.currentYearElement = t.yearElements[0], Wn(), t.monthNav;
  }
  function Z() {
    t.calendarContainer.classList.add("hasTime"), t.config.noCalendar && t.calendarContainer.classList.add("noCalendar");
    var p = Wr(t.config);
    t.timeContainer = Re("div", "flatpickr-time"), t.timeContainer.tabIndex = -1;
    var g = Re("span", "flatpickr-time-separator", ":"), k = Ki("flatpickr-hour", {
      "aria-label": t.l10n.hourAriaLabel
    });
    t.hourElement = k.getElementsByTagName("input")[0];
    var M = Ki("flatpickr-minute", {
      "aria-label": t.l10n.minuteAriaLabel
    });
    if (t.minuteElement = M.getElementsByTagName("input")[0], t.hourElement.tabIndex = t.minuteElement.tabIndex = -1, t.hourElement.value = At(t.latestSelectedDateObj ? t.latestSelectedDateObj.getHours() : t.config.time_24hr ? p.hours : m(p.hours)), t.minuteElement.value = At(t.latestSelectedDateObj ? t.latestSelectedDateObj.getMinutes() : p.minutes), t.hourElement.setAttribute("step", t.config.hourIncrement.toString()), t.minuteElement.setAttribute("step", t.config.minuteIncrement.toString()), t.hourElement.setAttribute("min", t.config.time_24hr ? "0" : "1"), t.hourElement.setAttribute("max", t.config.time_24hr ? "23" : "12"), t.hourElement.setAttribute("maxlength", "2"), t.minuteElement.setAttribute("min", "0"), t.minuteElement.setAttribute("max", "59"), t.minuteElement.setAttribute("maxlength", "2"), t.timeContainer.appendChild(k), t.timeContainer.appendChild(g), t.timeContainer.appendChild(M), t.config.time_24hr && t.timeContainer.classList.add("time24hr"), t.config.enableSeconds) {
      t.timeContainer.classList.add("hasSeconds");
      var Y = Ki("flatpickr-second");
      t.secondElement = Y.getElementsByTagName("input")[0], t.secondElement.value = At(t.latestSelectedDateObj ? t.latestSelectedDateObj.getSeconds() : p.seconds), t.secondElement.setAttribute("step", t.minuteElement.getAttribute("step")), t.secondElement.setAttribute("min", "0"), t.secondElement.setAttribute("max", "59"), t.secondElement.setAttribute("maxlength", "2"), t.timeContainer.appendChild(Re("span", "flatpickr-time-separator", ":")), t.timeContainer.appendChild(Y);
    }
    return t.config.time_24hr || (t.amPM = Re("span", "flatpickr-am-pm", t.l10n.amPM[qt((t.latestSelectedDateObj ? t.hourElement.value : t.config.defaultHour) > 11)]), t.amPM.title = t.l10n.toggleTitle, t.amPM.tabIndex = -1, t.timeContainer.appendChild(t.amPM)), t.timeContainer;
  }
  function _e() {
    t.weekdayContainer ? Yi(t.weekdayContainer) : t.weekdayContainer = Re("div", "flatpickr-weekdays");
    for (var p = t.config.showMonths; p--; ) {
      var g = Re("div", "flatpickr-weekdaycontainer");
      t.weekdayContainer.appendChild(g);
    }
    return je(), t.weekdayContainer;
  }
  function je() {
    if (t.weekdayContainer) {
      var p = t.l10n.firstDayOfWeek, g = Sa(t.l10n.weekdays.shorthand);
      p > 0 && p < g.length && (g = Sa(g.splice(p, g.length), g.splice(0, p)));
      for (var k = t.config.showMonths; k--; )
        t.weekdayContainer.children[k].innerHTML = `
      <span class='flatpickr-weekday'>
        ` + g.join("</span><span class='flatpickr-weekday'>") + `
      </span>
      `;
    }
  }
  function Tt() {
    t.calendarContainer.classList.add("hasWeeks");
    var p = Re("div", "flatpickr-weekwrapper");
    p.appendChild(Re("span", "flatpickr-weekday", t.l10n.weekAbbreviation));
    var g = Re("div", "flatpickr-weeks");
    return p.appendChild(g), {
      weekWrapper: p,
      weekNumbers: g
    };
  }
  function Ze(p, g) {
    g === void 0 && (g = !0);
    var k = g ? p : p - t.currentMonth;
    k < 0 && t._hidePrevMonthArrow === !0 || k > 0 && t._hideNextMonthArrow === !0 || (t.currentMonth += k, (t.currentMonth < 0 || t.currentMonth > 11) && (t.currentYear += t.currentMonth > 11 ? 1 : -1, t.currentMonth = (t.currentMonth + 12) % 12, Ce("onYearChange"), Ve()), ze(), Ce("onMonthChange"), Wn());
  }
  function We(p, g) {
    if (p === void 0 && (p = !0), g === void 0 && (g = !0), t.input.value = "", t.altInput !== void 0 && (t.altInput.value = ""), t.mobileInput !== void 0 && (t.mobileInput.value = ""), t.selectedDates = [], t.latestSelectedDateObj = void 0, g === !0 && (t.currentYear = t._initialDate.getFullYear(), t.currentMonth = t._initialDate.getMonth()), t.config.enableTime === !0) {
      var k = Wr(t.config), M = k.hours, Y = k.minutes, K = k.seconds;
      E(M, Y, K);
    }
    t.redraw(), p && Ce("onChange");
  }
  function wt() {
    t.isOpen = !1, t.isMobile || (t.calendarContainer !== void 0 && t.calendarContainer.classList.remove("open"), t._input !== void 0 && t._input.classList.remove("active")), Ce("onClose");
  }
  function ct() {
    t.config !== void 0 && Ce("onDestroy");
    for (var p = t._handlers.length; p--; )
      t._handlers[p].remove();
    if (t._handlers = [], t.mobileInput)
      t.mobileInput.parentNode && t.mobileInput.parentNode.removeChild(t.mobileInput), t.mobileInput = void 0;
    else if (t.calendarContainer && t.calendarContainer.parentNode)
      if (t.config.static && t.calendarContainer.parentNode) {
        var g = t.calendarContainer.parentNode;
        if (g.lastChild && g.removeChild(g.lastChild), g.parentNode) {
          for (; g.firstChild; )
            g.parentNode.insertBefore(g.firstChild, g);
          g.parentNode.removeChild(g);
        }
      } else
        t.calendarContainer.parentNode.removeChild(t.calendarContainer);
    t.altInput && (t.input.type = "text", t.altInput.parentNode && t.altInput.parentNode.removeChild(t.altInput), delete t.altInput), t.input && (t.input.type = t.input._type, t.input.classList.remove("flatpickr-input"), t.input.removeAttribute("readonly")), [
      "_showTimeInput",
      "latestSelectedDateObj",
      "_hideNextMonthArrow",
      "_hidePrevMonthArrow",
      "__hideNextMonthArrow",
      "__hidePrevMonthArrow",
      "isMobile",
      "isOpen",
      "selectedDateElem",
      "minDateHasTime",
      "maxDateHasTime",
      "days",
      "daysContainer",
      "_input",
      "_positionElement",
      "innerContainer",
      "rContainer",
      "monthNav",
      "todayDateElem",
      "calendarContainer",
      "weekdayContainer",
      "prevMonthNav",
      "nextMonthNav",
      "monthsDropdownContainer",
      "currentMonthElement",
      "currentYearElement",
      "navigationCurrentMonth",
      "selectedDateElem",
      "config"
    ].forEach(function(k) {
      try {
        delete t[k];
      } catch {
      }
    });
  }
  function ut(p) {
    return t.calendarContainer.contains(p);
  }
  function Qe(p) {
    if (t.isOpen && !t.config.inline) {
      var g = It(p), k = ut(g), M = g === t.input || g === t.altInput || t.element.contains(g) || p.path && p.path.indexOf && (~p.path.indexOf(t.input) || ~p.path.indexOf(t.altInput)), Y = !M && !k && !ut(p.relatedTarget), K = !t.config.ignoredFocusElements.some(function(ge) {
        return ge.contains(g);
      });
      Y && K && (t.config.allowInput && t.setDate(t._input.value, !1, t.config.altInput ? t.config.altFormat : t.config.dateFormat), t.timeContainer !== void 0 && t.minuteElement !== void 0 && t.hourElement !== void 0 && t.input.value !== "" && t.input.value !== void 0 && u(), t.close(), t.config && t.config.mode === "range" && t.selectedDates.length === 1 && t.clear(!1));
    }
  }
  function I(p) {
    if (!(!p || t.config.minDate && p < t.config.minDate.getFullYear() || t.config.maxDate && p > t.config.maxDate.getFullYear())) {
      var g = p, k = t.currentYear !== g;
      t.currentYear = g || t.currentYear, t.config.maxDate && t.currentYear === t.config.maxDate.getFullYear() ? t.currentMonth = Math.min(t.config.maxDate.getMonth(), t.currentMonth) : t.config.minDate && t.currentYear === t.config.minDate.getFullYear() && (t.currentMonth = Math.max(t.config.minDate.getMonth(), t.currentMonth)), k && (t.redraw(), Ce("onYearChange"), Ve());
    }
  }
  function Q(p, g) {
    var k;
    g === void 0 && (g = !0);
    var M = t.parseDate(p, void 0, g);
    if (t.config.minDate && M && Ot(M, t.config.minDate, g !== void 0 ? g : !t.minDateHasTime) < 0 || t.config.maxDate && M && Ot(M, t.config.maxDate, g !== void 0 ? g : !t.maxDateHasTime) > 0)
      return !1;
    if (!t.config.enable && t.config.disable.length === 0)
      return !0;
    if (M === void 0)
      return !1;
    for (var Y = !!t.config.enable, K = (k = t.config.enable) !== null && k !== void 0 ? k : t.config.disable, ge = 0, oe = void 0; ge < K.length; ge++) {
      if (oe = K[ge], typeof oe == "function" && oe(M))
        return Y;
      if (oe instanceof Date && M !== void 0 && oe.getTime() === M.getTime())
        return Y;
      if (typeof oe == "string") {
        var ve = t.parseDate(oe, void 0, !0);
        return ve && ve.getTime() === M.getTime() ? Y : !Y;
      } else if (typeof oe == "object" && M !== void 0 && oe.from && oe.to && M.getTime() >= oe.from.getTime() && M.getTime() <= oe.to.getTime())
        return Y;
    }
    return !Y;
  }
  function B(p) {
    return t.daysContainer !== void 0 ? p.className.indexOf("hidden") === -1 && p.className.indexOf("flatpickr-disabled") === -1 && t.daysContainer.contains(p) : !1;
  }
  function ue(p) {
    var g = p.target === t._input, k = t._input.value.trimEnd() !== Rn();
    g && k && !(p.relatedTarget && ut(p.relatedTarget)) && t.setDate(t._input.value, !0, p.target === t.altInput ? t.config.altFormat : t.config.dateFormat);
  }
  function h(p) {
    var g = It(p), k = t.config.wrap ? e.contains(g) : g === t._input, M = t.config.allowInput, Y = t.isOpen && (!M || !k), K = t.config.inline && k && !M;
    if (p.keyCode === 13 && k) {
      if (M)
        return t.setDate(t._input.value, !0, g === t.altInput ? t.config.altFormat : t.config.dateFormat), t.close(), g.blur();
      t.open();
    } else if (ut(g) || Y || K) {
      var ge = !!t.timeContainer && t.timeContainer.contains(g);
      switch (p.keyCode) {
        case 13:
          ge ? (p.preventDefault(), u(), _()) : se(p);
          break;
        case 27:
          p.preventDefault(), _();
          break;
        case 8:
        case 46:
          k && !t.config.allowInput && (p.preventDefault(), t.clear());
          break;
        case 37:
        case 39:
          if (!ge && !k) {
            p.preventDefault();
            var oe = a();
            if (t.daysContainer !== void 0 && (M === !1 || oe && B(oe))) {
              var ve = p.keyCode === 39 ? 1 : -1;
              p.ctrlKey ? (p.stopPropagation(), Ze(ve), Be($e(1), 0)) : Be(void 0, ve);
            }
          } else t.hourElement && t.hourElement.focus();
          break;
        case 38:
        case 40:
          p.preventDefault();
          var te = p.keyCode === 40 ? 1 : -1;
          t.daysContainer && g.$i !== void 0 || g === t.input || g === t.altInput ? p.ctrlKey ? (p.stopPropagation(), I(t.currentYear - te), Be($e(1), 0)) : ge || Be(void 0, te * 7) : g === t.currentYearElement ? I(t.currentYear - te) : t.config.enableTime && (!ge && t.hourElement && t.hourElement.focus(), u(p), t._debouncedChange());
          break;
        case 9:
          if (ge) {
            var fe = [
              t.hourElement,
              t.minuteElement,
              t.secondElement,
              t.amPM
            ].concat(t.pluginElements).filter(function(mt) {
              return mt;
            }), Ee = fe.indexOf(g);
            if (Ee !== -1) {
              var xt = fe[Ee + (p.shiftKey ? -1 : 1)];
              p.preventDefault(), (xt || t._input).focus();
            }
          } else !t.config.noCalendar && t.daysContainer && t.daysContainer.contains(g) && p.shiftKey && (p.preventDefault(), t._input.focus());
          break;
      }
    }
    if (t.amPM !== void 0 && g === t.amPM)
      switch (p.key) {
        case t.l10n.amPM[0].charAt(0):
        case t.l10n.amPM[0].charAt(0).toLowerCase():
          t.amPM.textContent = t.l10n.amPM[0], d(), Pt();
          break;
        case t.l10n.amPM[1].charAt(0):
        case t.l10n.amPM[1].charAt(0).toLowerCase():
          t.amPM.textContent = t.l10n.amPM[1], d(), Pt();
          break;
      }
    (k || ut(g)) && Ce("onKeyDown", p);
  }
  function y(p, g) {
    if (g === void 0 && (g = "flatpickr-day"), !(t.selectedDates.length !== 1 || p && (!p.classList.contains(g) || p.classList.contains("flatpickr-disabled")))) {
      for (var k = p ? p.dateObj.getTime() : t.days.firstElementChild.dateObj.getTime(), M = t.parseDate(t.selectedDates[0], void 0, !0).getTime(), Y = Math.min(k, t.selectedDates[0].getTime()), K = Math.max(k, t.selectedDates[0].getTime()), ge = !1, oe = 0, ve = 0, te = Y; te < K; te += gp.DAY)
        Q(new Date(te), !0) || (ge = ge || te > Y && te < K, te < M && (!oe || te > oe) ? oe = te : te > M && (!ve || te < ve) && (ve = te));
      var fe = Array.from(t.rContainer.querySelectorAll("*:nth-child(-n+" + t.config.showMonths + ") > ." + g));
      fe.forEach(function(Ee) {
        var xt = Ee.dateObj, mt = xt.getTime(), Pn = oe > 0 && mt < oe || ve > 0 && mt > ve;
        if (Pn) {
          Ee.classList.add("notAllowed"), ["inRange", "startRange", "endRange"].forEach(function(Xt) {
            Ee.classList.remove(Xt);
          });
          return;
        } else if (ge && !Pn)
          return;
        ["startRange", "inRange", "endRange", "notAllowed"].forEach(function(Xt) {
          Ee.classList.remove(Xt);
        }), p !== void 0 && (p.classList.add(k <= t.selectedDates[0].getTime() ? "startRange" : "endRange"), M < k && mt === M ? Ee.classList.add("startRange") : M > k && mt === M && Ee.classList.add("endRange"), mt >= oe && (ve === 0 || mt <= ve) && hp(mt, M, k) && Ee.classList.add("inRange"));
      });
    }
  }
  function D() {
    t.isOpen && !t.config.static && !t.config.inline && V();
  }
  function A(p, g) {
    if (g === void 0 && (g = t._positionElement), t.isMobile === !0) {
      if (p) {
        p.preventDefault();
        var k = It(p);
        k && k.blur();
      }
      t.mobileInput !== void 0 && (t.mobileInput.focus(), t.mobileInput.click()), Ce("onOpen");
      return;
    } else if (t._input.disabled || t.config.inline)
      return;
    var M = t.isOpen;
    t.isOpen = !0, M || (t.calendarContainer.classList.add("open"), t._input.classList.add("active"), Ce("onOpen"), V(g)), t.config.enableTime === !0 && t.config.noCalendar === !0 && t.config.allowInput === !1 && (p === void 0 || !t.timeContainer.contains(p.relatedTarget)) && setTimeout(function() {
      return t.hourElement.select();
    }, 50);
  }
  function R(p) {
    return function(g) {
      var k = t.config["_" + p + "Date"] = t.parseDate(g, t.config.dateFormat), M = t.config["_" + (p === "min" ? "max" : "min") + "Date"];
      k !== void 0 && (t[p === "min" ? "minDateHasTime" : "maxDateHasTime"] = k.getHours() > 0 || k.getMinutes() > 0 || k.getSeconds() > 0), t.selectedDates && (t.selectedDates = t.selectedDates.filter(function(Y) {
        return Q(Y);
      }), !t.selectedDates.length && p === "min" && C(k), Pt()), t.daysContainer && (J(), k !== void 0 ? t.currentYearElement[p] = k.getFullYear().toString() : t.currentYearElement.removeAttribute(p), t.currentYearElement.disabled = !!M && k !== void 0 && M.getFullYear() === k.getFullYear());
    };
  }
  function N() {
    var p = [
      "wrap",
      "weekNumbers",
      "allowInput",
      "allowInvalidPreload",
      "clickOpens",
      "time_24hr",
      "enableTime",
      "noCalendar",
      "altInput",
      "shorthandCurrentMonth",
      "inline",
      "static",
      "enableSeconds",
      "disableMobile"
    ], g = gt(gt({}, JSON.parse(JSON.stringify(e.dataset || {}))), n), k = {};
    t.config.parseDate = g.parseDate, t.config.formatDate = g.formatDate, Object.defineProperty(t.config, "enable", {
      get: function() {
        return t.config._enable;
      },
      set: function(fe) {
        t.config._enable = Ue(fe);
      }
    }), Object.defineProperty(t.config, "disable", {
      get: function() {
        return t.config._disable;
      },
      set: function(fe) {
        t.config._disable = Ue(fe);
      }
    });
    var M = g.mode === "time";
    if (!g.dateFormat && (g.enableTime || M)) {
      var Y = tt.defaultConfig.dateFormat || Xn.dateFormat;
      k.dateFormat = g.noCalendar || M ? "H:i" + (g.enableSeconds ? ":S" : "") : Y + " H:i" + (g.enableSeconds ? ":S" : "");
    }
    if (g.altInput && (g.enableTime || M) && !g.altFormat) {
      var K = tt.defaultConfig.altFormat || Xn.altFormat;
      k.altFormat = g.noCalendar || M ? "h:i" + (g.enableSeconds ? ":S K" : " K") : K + (" h:i" + (g.enableSeconds ? ":S" : "") + " K");
    }
    Object.defineProperty(t.config, "minDate", {
      get: function() {
        return t.config._minDate;
      },
      set: R("min")
    }), Object.defineProperty(t.config, "maxDate", {
      get: function() {
        return t.config._maxDate;
      },
      set: R("max")
    });
    var ge = function(fe) {
      return function(Ee) {
        t.config[fe === "min" ? "_minTime" : "_maxTime"] = t.parseDate(Ee, "H:i:S");
      };
    };
    Object.defineProperty(t.config, "minTime", {
      get: function() {
        return t.config._minTime;
      },
      set: ge("min")
    }), Object.defineProperty(t.config, "maxTime", {
      get: function() {
        return t.config._maxTime;
      },
      set: ge("max")
    }), g.mode === "time" && (t.config.noCalendar = !0, t.config.enableTime = !0), Object.assign(t.config, k, g);
    for (var oe = 0; oe < p.length; oe++)
      t.config[p[oe]] = t.config[p[oe]] === !0 || t.config[p[oe]] === "true";
    Hr.filter(function(fe) {
      return t.config[fe] !== void 0;
    }).forEach(function(fe) {
      t.config[fe] = $r(t.config[fe] || []).map(s);
    }), t.isMobile = !t.config.disableMobile && !t.config.inline && t.config.mode === "single" && !t.config.disable.length && !t.config.enable && !t.config.weekNumbers && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    for (var oe = 0; oe < t.config.plugins.length; oe++) {
      var ve = t.config.plugins[oe](t) || {};
      for (var te in ve)
        Hr.indexOf(te) > -1 ? t.config[te] = $r(ve[te]).map(s).concat(t.config[te]) : typeof g[te] > "u" && (t.config[te] = ve[te]);
    }
    g.altInputClass || (t.config.altInputClass = q().className + " " + t.config.altInputClass), Ce("onParseConfig");
  }
  function q() {
    return t.config.wrap ? e.querySelector("[data-input]") : e;
  }
  function U() {
    typeof t.config.locale != "object" && typeof tt.l10ns[t.config.locale] > "u" && t.config.errorHandler(new Error("flatpickr: invalid locale " + t.config.locale)), t.l10n = gt(gt({}, tt.l10ns.default), typeof t.config.locale == "object" ? t.config.locale : t.config.locale !== "default" ? tt.l10ns[t.config.locale] : void 0), jn.D = "(" + t.l10n.weekdays.shorthand.join("|") + ")", jn.l = "(" + t.l10n.weekdays.longhand.join("|") + ")", jn.M = "(" + t.l10n.months.shorthand.join("|") + ")", jn.F = "(" + t.l10n.months.longhand.join("|") + ")", jn.K = "(" + t.l10n.amPM[0] + "|" + t.l10n.amPM[1] + "|" + t.l10n.amPM[0].toLowerCase() + "|" + t.l10n.amPM[1].toLowerCase() + ")";
    var p = gt(gt({}, n), JSON.parse(JSON.stringify(e.dataset || {})));
    p.time_24hr === void 0 && tt.defaultConfig.time_24hr === void 0 && (t.config.time_24hr = t.l10n.time_24hr), t.formatDate = al(t), t.parseDate = ao({ config: t.config, l10n: t.l10n });
  }
  function V(p) {
    if (typeof t.config.position == "function")
      return void t.config.position(t, p);
    if (t.calendarContainer !== void 0) {
      Ce("onPreCalendarPosition");
      var g = p || t._positionElement, k = Array.prototype.reduce.call(t.calendarContainer.children, (function(ci, Hi) {
        return ci + Hi.offsetHeight;
      }), 0), M = t.calendarContainer.offsetWidth, Y = t.config.position.split(" "), K = Y[0], ge = Y.length > 1 ? Y[1] : null, oe = g.getBoundingClientRect(), ve = window.innerHeight - oe.bottom, te = K === "above" || K !== "below" && ve < k && oe.top > k, fe = window.pageYOffset + oe.top + (te ? -k - 2 : g.offsetHeight + 2);
      if (_t(t.calendarContainer, "arrowTop", !te), _t(t.calendarContainer, "arrowBottom", te), !t.config.inline) {
        var Ee = window.pageXOffset + oe.left, xt = !1, mt = !1;
        ge === "center" ? (Ee -= (M - oe.width) / 2, xt = !0) : ge === "right" && (Ee -= M - oe.width, mt = !0), _t(t.calendarContainer, "arrowLeft", !xt && !mt), _t(t.calendarContainer, "arrowCenter", xt), _t(t.calendarContainer, "arrowRight", mt);
        var Pn = window.document.body.offsetWidth - (window.pageXOffset + oe.right), Xt = Ee + M > window.document.body.offsetWidth, xr = Pn + M > window.document.body.offsetWidth;
        if (_t(t.calendarContainer, "rightMost", Xt), !t.config.static)
          if (t.calendarContainer.style.top = fe + "px", !Xt)
            t.calendarContainer.style.left = Ee + "px", t.calendarContainer.style.right = "auto";
          else if (!xr)
            t.calendarContainer.style.left = "auto", t.calendarContainer.style.right = Pn + "px";
          else {
            var jt = L();
            if (jt === void 0)
              return;
            var ai = window.document.body.offsetWidth, si = Math.max(0, ai / 2 - M / 2), Un = ".flatpickr-calendar.centerMost:before", li = ".flatpickr-calendar.centerMost:after", qi = jt.cssRules.length, _r = "{left:" + oe.left + "px;right:auto;}";
            _t(t.calendarContainer, "rightMost", !1), _t(t.calendarContainer, "centerMost", !0), jt.insertRule(Un + "," + li + _r, qi), t.calendarContainer.style.left = si + "px", t.calendarContainer.style.right = "auto";
          }
      }
    }
  }
  function L() {
    for (var p = null, g = 0; g < document.styleSheets.length; g++) {
      var k = document.styleSheets[g];
      if (k.cssRules) {
        try {
          k.cssRules;
        } catch {
          continue;
        }
        p = k;
        break;
      }
    }
    return p ?? re();
  }
  function re() {
    var p = document.createElement("style");
    return document.head.appendChild(p), p.sheet;
  }
  function J() {
    t.config.noCalendar || t.isMobile || (Ve(), Wn(), ze());
  }
  function _() {
    t._input.focus(), window.navigator.userAgent.indexOf("MSIE") !== -1 || navigator.msMaxTouchPoints !== void 0 ? setTimeout(t.close, 0) : t.close();
  }
  function se(p) {
    p.preventDefault(), p.stopPropagation();
    var g = function(fe) {
      return fe.classList && fe.classList.contains("flatpickr-day") && !fe.classList.contains("flatpickr-disabled") && !fe.classList.contains("notAllowed");
    }, k = ol(It(p), g);
    if (k !== void 0) {
      var M = k, Y = t.latestSelectedDateObj = new Date(M.dateObj.getTime()), K = (Y.getMonth() < t.currentMonth || Y.getMonth() > t.currentMonth + t.config.showMonths - 1) && t.config.mode !== "range";
      if (t.selectedDateElem = M, t.config.mode === "single")
        t.selectedDates = [Y];
      else if (t.config.mode === "multiple") {
        var ge = Jt(Y);
        ge ? t.selectedDates.splice(parseInt(ge), 1) : t.selectedDates.push(Y);
      } else t.config.mode === "range" && (t.selectedDates.length === 2 && t.clear(!1, !1), t.latestSelectedDateObj = Y, t.selectedDates.push(Y), Ot(Y, t.selectedDates[0], !0) !== 0 && t.selectedDates.sort(function(fe, Ee) {
        return fe.getTime() - Ee.getTime();
      }));
      if (d(), K) {
        var oe = t.currentYear !== Y.getFullYear();
        t.currentYear = Y.getFullYear(), t.currentMonth = Y.getMonth(), oe && (Ce("onYearChange"), Ve()), Ce("onMonthChange");
      }
      if (Wn(), ze(), Pt(), !K && t.config.mode !== "range" && t.config.showMonths === 1 ? me(M) : t.selectedDateElem !== void 0 && t.hourElement === void 0 && t.selectedDateElem && t.selectedDateElem.focus(), t.hourElement !== void 0 && t.hourElement !== void 0 && t.hourElement.focus(), t.config.closeOnSelect) {
        var ve = t.config.mode === "single" && !t.config.enableTime, te = t.config.mode === "range" && t.selectedDates.length === 2 && !t.config.enableTime;
        (ve || te) && _();
      }
      ie();
    }
  }
  var xe = {
    locale: [U, je],
    showMonths: [Rt, c, _e],
    minDate: [H],
    maxDate: [H],
    positionElement: [ht],
    clickOpens: [
      function() {
        t.config.clickOpens === !0 ? (O(t._input, "focus", t.open), O(t._input, "click", t.open)) : (t._input.removeEventListener("focus", t.open), t._input.removeEventListener("click", t.open));
      }
    ]
  };
  function Me(p, g) {
    if (p !== null && typeof p == "object") {
      Object.assign(t.config, p);
      for (var k in p)
        xe[k] !== void 0 && xe[k].forEach(function(M) {
          return M();
        });
    } else
      t.config[p] = g, xe[p] !== void 0 ? xe[p].forEach(function(M) {
        return M();
      }) : Hr.indexOf(p) > -1 && (t.config[p] = $r(g));
    t.redraw(), Pt(!0);
  }
  function Te(p, g) {
    var k = [];
    if (p instanceof Array)
      k = p.map(function(M) {
        return t.parseDate(M, g);
      });
    else if (p instanceof Date || typeof p == "number")
      k = [t.parseDate(p, g)];
    else if (typeof p == "string")
      switch (t.config.mode) {
        case "single":
        case "time":
          k = [t.parseDate(p, g)];
          break;
        case "multiple":
          k = p.split(t.config.conjunction).map(function(M) {
            return t.parseDate(M, g);
          });
          break;
        case "range":
          k = p.split(t.l10n.rangeSeparator).map(function(M) {
            return t.parseDate(M, g);
          });
          break;
      }
    else
      t.config.errorHandler(new Error("Invalid date supplied: " + JSON.stringify(p)));
    t.selectedDates = t.config.allowInvalidPreload ? k : k.filter(function(M) {
      return M instanceof Date && Q(M, !1);
    }), t.config.mode === "range" && t.selectedDates.sort(function(M, Y) {
      return M.getTime() - Y.getTime();
    });
  }
  function He(p, g, k) {
    if (g === void 0 && (g = !1), k === void 0 && (k = t.config.dateFormat), p !== 0 && !p || p instanceof Array && p.length === 0)
      return t.clear(g);
    Te(p, k), t.latestSelectedDateObj = t.selectedDates[t.selectedDates.length - 1], t.redraw(), H(void 0, g), C(), t.selectedDates.length === 0 && t.clear(!1), Pt(g), g && Ce("onChange");
  }
  function Ue(p) {
    return p.slice().map(function(g) {
      return typeof g == "string" || typeof g == "number" || g instanceof Date ? t.parseDate(g, void 0, !0) : g && typeof g == "object" && g.from && g.to ? {
        from: t.parseDate(g.from, void 0),
        to: t.parseDate(g.to, void 0)
      } : g;
    }).filter(function(g) {
      return g;
    });
  }
  function Xe() {
    t.selectedDates = [], t.now = t.parseDate(t.config.now) || /* @__PURE__ */ new Date();
    var p = t.config.defaultDate || ((t.input.nodeName === "INPUT" || t.input.nodeName === "TEXTAREA") && t.input.placeholder && t.input.value === t.input.placeholder ? null : t.input.value);
    p && Te(p, t.config.dateFormat), t._initialDate = t.selectedDates.length > 0 ? t.selectedDates[0] : t.config.minDate && t.config.minDate.getTime() > t.now.getTime() ? t.config.minDate : t.config.maxDate && t.config.maxDate.getTime() < t.now.getTime() ? t.config.maxDate : t.now, t.currentYear = t._initialDate.getFullYear(), t.currentMonth = t._initialDate.getMonth(), t.selectedDates.length > 0 && (t.latestSelectedDateObj = t.selectedDates[0]), t.config.minTime !== void 0 && (t.config.minTime = t.parseDate(t.config.minTime, "H:i")), t.config.maxTime !== void 0 && (t.config.maxTime = t.parseDate(t.config.maxTime, "H:i")), t.minDateHasTime = !!t.config.minDate && (t.config.minDate.getHours() > 0 || t.config.minDate.getMinutes() > 0 || t.config.minDate.getSeconds() > 0), t.maxDateHasTime = !!t.config.maxDate && (t.config.maxDate.getHours() > 0 || t.config.maxDate.getMinutes() > 0 || t.config.maxDate.getSeconds() > 0);
  }
  function pt() {
    if (t.input = q(), !t.input) {
      t.config.errorHandler(new Error("Invalid input element specified"));
      return;
    }
    t.input._type = t.input.type, t.input.type = "text", t.input.classList.add("flatpickr-input"), t._input = t.input, t.config.altInput && (t.altInput = Re(t.input.nodeName, t.config.altInputClass), t._input = t.altInput, t.altInput.placeholder = t.input.placeholder, t.altInput.disabled = t.input.disabled, t.altInput.required = t.input.required, t.altInput.tabIndex = t.input.tabIndex, t.altInput.type = "text", t.input.setAttribute("type", "hidden"), !t.config.static && t.input.parentNode && t.input.parentNode.insertBefore(t.altInput, t.input.nextSibling)), t.config.allowInput || t._input.setAttribute("readonly", "readonly"), ht();
  }
  function ht() {
    t._positionElement = t.config.positionElement || t._input;
  }
  function xn() {
    var p = t.config.enableTime ? t.config.noCalendar ? "time" : "datetime-local" : "date";
    t.mobileInput = Re("input", t.input.className + " flatpickr-mobile"), t.mobileInput.tabIndex = 1, t.mobileInput.type = p, t.mobileInput.disabled = t.input.disabled, t.mobileInput.required = t.input.required, t.mobileInput.placeholder = t.input.placeholder, t.mobileFormatStr = p === "datetime-local" ? "Y-m-d\\TH:i:S" : p === "date" ? "Y-m-d" : "H:i:S", t.selectedDates.length > 0 && (t.mobileInput.defaultValue = t.mobileInput.value = t.formatDate(t.selectedDates[0], t.mobileFormatStr)), t.config.minDate && (t.mobileInput.min = t.formatDate(t.config.minDate, "Y-m-d")), t.config.maxDate && (t.mobileInput.max = t.formatDate(t.config.maxDate, "Y-m-d")), t.input.getAttribute("step") && (t.mobileInput.step = String(t.input.getAttribute("step"))), t.input.type = "hidden", t.altInput !== void 0 && (t.altInput.type = "hidden");
    try {
      t.input.parentNode && t.input.parentNode.insertBefore(t.mobileInput, t.input.nextSibling);
    } catch {
    }
    O(t.mobileInput, "change", function(g) {
      t.setDate(It(g).value, !1, t.mobileFormatStr), Ce("onChange"), Ce("onClose");
    });
  }
  function dt(p) {
    if (t.isOpen === !0)
      return t.close();
    t.open(p);
  }
  function Ce(p, g) {
    if (t.config !== void 0) {
      var k = t.config[p];
      if (k !== void 0 && k.length > 0)
        for (var M = 0; k[M] && M < k.length; M++)
          k[M](t.selectedDates, t.input.value, t, g);
      p === "onChange" && (t.input.dispatchEvent(_n("change")), t.input.dispatchEvent(_n("input")));
    }
  }
  function _n(p) {
    var g = document.createEvent("Event");
    return g.initEvent(p, !0, !0), g;
  }
  function Jt(p) {
    for (var g = 0; g < t.selectedDates.length; g++) {
      var k = t.selectedDates[g];
      if (k instanceof Date && Ot(k, p) === 0)
        return "" + g;
    }
    return !1;
  }
  function dn(p) {
    return t.config.mode !== "range" || t.selectedDates.length < 2 ? !1 : Ot(p, t.selectedDates[0]) >= 0 && Ot(p, t.selectedDates[1]) <= 0;
  }
  function Wn() {
    t.config.noCalendar || t.isMobile || !t.monthNav || (t.yearElements.forEach(function(p, g) {
      var k = new Date(t.currentYear, t.currentMonth, 1);
      k.setMonth(t.currentMonth + g), t.config.showMonths > 1 || t.config.monthSelectorType === "static" ? t.monthElements[g].textContent = sr(k.getMonth(), t.config.shorthandCurrentMonth, t.l10n) + " " : t.monthsDropdownContainer.value = k.getMonth().toString(), p.value = k.getFullYear().toString();
    }), t._hidePrevMonthArrow = t.config.minDate !== void 0 && (t.currentYear === t.config.minDate.getFullYear() ? t.currentMonth <= t.config.minDate.getMonth() : t.currentYear < t.config.minDate.getFullYear()), t._hideNextMonthArrow = t.config.maxDate !== void 0 && (t.currentYear === t.config.maxDate.getFullYear() ? t.currentMonth + 1 > t.config.maxDate.getMonth() : t.currentYear > t.config.maxDate.getFullYear()));
  }
  function Rn(p) {
    var g = p || (t.config.altInput ? t.config.altFormat : t.config.dateFormat);
    return t.selectedDates.map(function(k) {
      return t.formatDate(k, g);
    }).filter(function(k, M, Y) {
      return t.config.mode !== "range" || t.config.enableTime || Y.indexOf(k) === M;
    }).join(t.config.mode !== "range" ? t.config.conjunction : t.l10n.rangeSeparator);
  }
  function Pt(p) {
    p === void 0 && (p = !0), t.mobileInput !== void 0 && t.mobileFormatStr && (t.mobileInput.value = t.latestSelectedDateObj !== void 0 ? t.formatDate(t.latestSelectedDateObj, t.mobileFormatStr) : ""), t.input.value = Rn(t.config.dateFormat), t.altInput !== void 0 && (t.altInput.value = Rn(t.config.altFormat)), p !== !1 && Ce("onValueUpdate");
  }
  function Qt(p) {
    var g = It(p), k = t.prevMonthNav.contains(g), M = t.nextMonthNav.contains(g);
    k || M ? Ze(k ? -1 : 1) : t.yearElements.indexOf(g) >= 0 ? g.select() : g.classList.contains("arrowUp") ? t.changeYear(t.currentYear + 1) : g.classList.contains("arrowDown") && t.changeYear(t.currentYear - 1);
  }
  function nt(p) {
    p.preventDefault();
    var g = p.type === "keydown", k = It(p), M = k;
    t.amPM !== void 0 && k === t.amPM && (t.amPM.textContent = t.l10n.amPM[qt(t.amPM.textContent === t.l10n.amPM[0])]);
    var Y = parseFloat(M.getAttribute("min")), K = parseFloat(M.getAttribute("max")), ge = parseFloat(M.getAttribute("step")), oe = parseInt(M.value, 10), ve = p.delta || (g ? p.which === 38 ? 1 : -1 : 0), te = oe + ge * ve;
    if (typeof M.value < "u" && M.value.length === 2) {
      var fe = M === t.hourElement, Ee = M === t.minuteElement;
      te < Y ? (te = K + te + qt(!fe) + (qt(fe) && qt(!t.amPM)), Ee && j(void 0, -1, t.hourElement)) : te > K && (te = M === t.hourElement ? te - K - qt(!t.amPM) : Y, Ee && j(void 0, 1, t.hourElement)), t.amPM && fe && (ge === 1 ? te + oe === 23 : Math.abs(te - oe) > ge) && (t.amPM.textContent = t.l10n.amPM[qt(t.amPM.textContent === t.l10n.amPM[0])]), M.value = At(te);
    }
  }
  return r(), t;
}
function Zn(e, n) {
  for (var t = Array.prototype.slice.call(e).filter(function(s) {
    return s instanceof HTMLElement;
  }), i = [], r = 0; r < t.length; r++) {
    var a = t[r];
    try {
      if (a.getAttribute("data-fp-omit") !== null)
        continue;
      a._flatpickr !== void 0 && (a._flatpickr.destroy(), a._flatpickr = void 0), a._flatpickr = bp(a, n || {}), i.push(a._flatpickr);
    } catch (s) {
      console.error(s);
    }
  }
  return i.length === 1 ? i[0] : i;
}
typeof HTMLElement < "u" && typeof HTMLCollection < "u" && typeof NodeList < "u" && (HTMLCollection.prototype.flatpickr = NodeList.prototype.flatpickr = function(e) {
  return Zn(this, e);
}, HTMLElement.prototype.flatpickr = function(e) {
  return Zn([this], e);
});
var tt = function(e, n) {
  return typeof e == "string" ? Zn(window.document.querySelectorAll(e), n) : e instanceof Node ? Zn([e], n) : Zn(e, n);
};
tt.defaultConfig = {};
tt.l10ns = {
  en: gt({}, Oi),
  default: gt({}, Oi)
};
tt.localize = function(e) {
  tt.l10ns.default = gt(gt({}, tt.l10ns.default), e);
};
tt.setDefaults = function(e) {
  tt.defaultConfig = gt(gt({}, tt.defaultConfig), e);
};
tt.parseDate = ao({});
tt.formatDate = al({});
tt.compareDates = Ot;
typeof jQuery < "u" && typeof jQuery.fn < "u" && (jQuery.fn.flatpickr = function(e) {
  return Zn(this, e);
});
Date.prototype.fp_incr = function(e) {
  return new Date(this.getFullYear(), this.getMonth(), this.getDate() + (typeof e == "string" ? parseInt(e, 10) : e));
};
typeof window < "u" && (window.flatpickr = tt);
const yp = '.flatpickr-calendar{background:transparent;opacity:0;display:none;text-align:center;visibility:hidden;padding:0;-webkit-animation:none;animation:none;direction:ltr;border:0;font-size:14px;line-height:24px;border-radius:5px;position:absolute;width:307.875px;-webkit-box-sizing:border-box;box-sizing:border-box;-ms-touch-action:manipulation;touch-action:manipulation;background:#fff;-webkit-box-shadow:1px 0 0 #e6e6e6,-1px 0 0 #e6e6e6,0 1px 0 #e6e6e6,0 -1px 0 #e6e6e6,0 3px 13px rgba(0,0,0,.08);box-shadow:1px 0 #e6e6e6,-1px 0 #e6e6e6,0 1px #e6e6e6,0 -1px #e6e6e6,0 3px 13px #00000014}.flatpickr-calendar.open,.flatpickr-calendar.inline{opacity:1;max-height:640px;visibility:visible}.flatpickr-calendar.open{display:inline-block;z-index:99999}.flatpickr-calendar.animate.open{-webkit-animation:fpFadeInDown .3s cubic-bezier(.23,1,.32,1);animation:fpFadeInDown .3s cubic-bezier(.23,1,.32,1)}.flatpickr-calendar.inline{display:block;position:relative;top:2px}.flatpickr-calendar.static{position:absolute;top:calc(100% + 2px)}.flatpickr-calendar.static.open{z-index:999;display:block}.flatpickr-calendar.multiMonth .flatpickr-days .dayContainer:nth-child(n+1) .flatpickr-day.inRange:nth-child(7n+7){-webkit-box-shadow:none!important;box-shadow:none!important}.flatpickr-calendar.multiMonth .flatpickr-days .dayContainer:nth-child(n+2) .flatpickr-day.inRange:nth-child(7n+1){-webkit-box-shadow:-2px 0 0 #e6e6e6,5px 0 0 #e6e6e6;box-shadow:-2px 0 #e6e6e6,5px 0 #e6e6e6}.flatpickr-calendar .hasWeeks .dayContainer,.flatpickr-calendar .hasTime .dayContainer{border-bottom:0;border-bottom-right-radius:0;border-bottom-left-radius:0}.flatpickr-calendar .hasWeeks .dayContainer{border-left:0}.flatpickr-calendar.hasTime .flatpickr-time{height:40px;border-top:1px solid #e6e6e6}.flatpickr-calendar.noCalendar.hasTime .flatpickr-time{height:auto}.flatpickr-calendar:before,.flatpickr-calendar:after{position:absolute;display:block;pointer-events:none;border:solid transparent;content:"";height:0;width:0;left:22px}.flatpickr-calendar.rightMost:before,.flatpickr-calendar.arrowRight:before,.flatpickr-calendar.rightMost:after,.flatpickr-calendar.arrowRight:after{left:auto;right:22px}.flatpickr-calendar.arrowCenter:before,.flatpickr-calendar.arrowCenter:after{left:50%;right:50%}.flatpickr-calendar:before{border-width:5px;margin:0 -5px}.flatpickr-calendar:after{border-width:4px;margin:0 -4px}.flatpickr-calendar.arrowTop:before,.flatpickr-calendar.arrowTop:after{bottom:100%}.flatpickr-calendar.arrowTop:before{border-bottom-color:#e6e6e6}.flatpickr-calendar.arrowTop:after{border-bottom-color:#fff}.flatpickr-calendar.arrowBottom:before,.flatpickr-calendar.arrowBottom:after{top:100%}.flatpickr-calendar.arrowBottom:before{border-top-color:#e6e6e6}.flatpickr-calendar.arrowBottom:after{border-top-color:#fff}.flatpickr-calendar:focus{outline:0}.flatpickr-wrapper{position:relative;display:inline-block}.flatpickr-months{display:-webkit-box;display:-webkit-flex;display:-ms-flexbox;display:flex}.flatpickr-months .flatpickr-month{background:transparent;color:#000000e6;fill:#000000e6;height:34px;line-height:1;text-align:center;position:relative;-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;overflow:hidden;-webkit-box-flex:1;-webkit-flex:1;-ms-flex:1;flex:1}.flatpickr-months .flatpickr-prev-month,.flatpickr-months .flatpickr-next-month{-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;text-decoration:none;cursor:pointer;position:absolute;top:0;height:34px;padding:10px;z-index:3;color:#000000e6;fill:#000000e6}.flatpickr-months .flatpickr-prev-month.flatpickr-disabled,.flatpickr-months .flatpickr-next-month.flatpickr-disabled{display:none}.flatpickr-months .flatpickr-prev-month i,.flatpickr-months .flatpickr-next-month i{position:relative}.flatpickr-months .flatpickr-prev-month.flatpickr-prev-month,.flatpickr-months .flatpickr-next-month.flatpickr-prev-month{left:0}.flatpickr-months .flatpickr-prev-month.flatpickr-next-month,.flatpickr-months .flatpickr-next-month.flatpickr-next-month{right:0}.flatpickr-months .flatpickr-prev-month:hover,.flatpickr-months .flatpickr-next-month:hover{color:#959ea9}.flatpickr-months .flatpickr-prev-month:hover svg,.flatpickr-months .flatpickr-next-month:hover svg{fill:#f64747}.flatpickr-months .flatpickr-prev-month svg,.flatpickr-months .flatpickr-next-month svg{width:14px;height:14px}.flatpickr-months .flatpickr-prev-month svg path,.flatpickr-months .flatpickr-next-month svg path{-webkit-transition:fill .1s;transition:fill .1s;fill:inherit}.numInputWrapper{position:relative;height:auto}.numInputWrapper input,.numInputWrapper span{display:inline-block}.numInputWrapper input{width:100%}.numInputWrapper input::-ms-clear{display:none}.numInputWrapper input::-webkit-outer-spin-button,.numInputWrapper input::-webkit-inner-spin-button{margin:0;-webkit-appearance:none}.numInputWrapper span{position:absolute;right:0;width:14px;padding:0 4px 0 2px;height:50%;line-height:50%;opacity:0;cursor:pointer;border:1px solid rgba(57,57,57,.15);-webkit-box-sizing:border-box;box-sizing:border-box}.numInputWrapper span:hover{background:#0000001a}.numInputWrapper span:active{background:#0003}.numInputWrapper span:after{display:block;content:"";position:absolute}.numInputWrapper span.arrowUp{top:0;border-bottom:0}.numInputWrapper span.arrowUp:after{border-left:4px solid transparent;border-right:4px solid transparent;border-bottom:4px solid rgba(57,57,57,.6);top:26%}.numInputWrapper span.arrowDown{top:50%}.numInputWrapper span.arrowDown:after{border-left:4px solid transparent;border-right:4px solid transparent;border-top:4px solid rgba(57,57,57,.6);top:40%}.numInputWrapper span svg{width:inherit;height:auto}.numInputWrapper span svg path{fill:#00000080}.numInputWrapper:hover{background:#0000000d}.numInputWrapper:hover span{opacity:1}.flatpickr-current-month{font-size:135%;line-height:inherit;font-weight:300;color:inherit;position:absolute;width:75%;left:12.5%;padding:7.48px 0 0;line-height:1;height:34px;display:inline-block;text-align:center;-webkit-transform:translate3d(0,0,0);transform:translateZ(0)}.flatpickr-current-month span.cur-month{font-family:inherit;font-weight:700;color:inherit;display:inline-block;margin-left:.5ch;padding:0}.flatpickr-current-month span.cur-month:hover{background:#0000000d}.flatpickr-current-month .numInputWrapper{width:6ch;width:7ch�;display:inline-block}.flatpickr-current-month .numInputWrapper span.arrowUp:after{border-bottom-color:#000000e6}.flatpickr-current-month .numInputWrapper span.arrowDown:after{border-top-color:#000000e6}.flatpickr-current-month input.cur-year{background:transparent;-webkit-box-sizing:border-box;box-sizing:border-box;color:inherit;cursor:text;padding:0 0 0 .5ch;margin:0;display:inline-block;font-size:inherit;font-family:inherit;font-weight:300;line-height:inherit;height:auto;border:0;border-radius:0;vertical-align:initial;-webkit-appearance:textfield;-moz-appearance:textfield;appearance:textfield}.flatpickr-current-month input.cur-year:focus{outline:0}.flatpickr-current-month input.cur-year[disabled],.flatpickr-current-month input.cur-year[disabled]:hover{font-size:100%;color:#00000080;background:transparent;pointer-events:none}.flatpickr-current-month .flatpickr-monthDropdown-months{appearance:menulist;background:transparent;border:none;border-radius:0;box-sizing:border-box;color:inherit;cursor:pointer;font-size:inherit;font-family:inherit;font-weight:300;height:auto;line-height:inherit;margin:-1px 0 0;outline:none;padding:0 0 0 .5ch;position:relative;vertical-align:initial;-webkit-box-sizing:border-box;-webkit-appearance:menulist;-moz-appearance:menulist;width:auto}.flatpickr-current-month .flatpickr-monthDropdown-months:focus,.flatpickr-current-month .flatpickr-monthDropdown-months:active{outline:none}.flatpickr-current-month .flatpickr-monthDropdown-months:hover{background:#0000000d}.flatpickr-current-month .flatpickr-monthDropdown-months .flatpickr-monthDropdown-month{background-color:transparent;outline:none;padding:0}.flatpickr-weekdays{background:transparent;text-align:center;overflow:hidden;width:100%;display:-webkit-box;display:-webkit-flex;display:-ms-flexbox;display:flex;-webkit-box-align:center;-webkit-align-items:center;-ms-flex-align:center;align-items:center;height:28px}.flatpickr-weekdays .flatpickr-weekdaycontainer{display:-webkit-box;display:-webkit-flex;display:-ms-flexbox;display:flex;-webkit-box-flex:1;-webkit-flex:1;-ms-flex:1;flex:1}span.flatpickr-weekday{cursor:default;font-size:90%;background:transparent;color:#0000008a;line-height:1;margin:0;text-align:center;display:block;-webkit-box-flex:1;-webkit-flex:1;-ms-flex:1;flex:1;font-weight:bolder}.dayContainer,.flatpickr-weeks{padding:1px 0 0}.flatpickr-days{position:relative;overflow:hidden;display:-webkit-box;display:-webkit-flex;display:-ms-flexbox;display:flex;-webkit-box-align:start;-webkit-align-items:flex-start;-ms-flex-align:start;align-items:flex-start;width:307.875px}.flatpickr-days:focus{outline:0}.dayContainer{padding:0;outline:0;text-align:left;width:307.875px;min-width:307.875px;max-width:307.875px;-webkit-box-sizing:border-box;box-sizing:border-box;display:inline-block;display:-ms-flexbox;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap;-ms-flex-wrap:wrap;-ms-flex-pack:justify;-webkit-justify-content:space-around;justify-content:space-around;-webkit-transform:translate3d(0,0,0);transform:translateZ(0);opacity:1}.dayContainer+.dayContainer{-webkit-box-shadow:-1px 0 0 #e6e6e6;box-shadow:-1px 0 #e6e6e6}.flatpickr-day{background:none;border:1px solid transparent;border-radius:150px;-webkit-box-sizing:border-box;box-sizing:border-box;color:#393939;cursor:pointer;font-weight:400;width:14.2857143%;-webkit-flex-basis:14.2857143%;-ms-flex-preferred-size:14.2857143%;flex-basis:14.2857143%;max-width:39px;height:39px;line-height:39px;margin:0;display:inline-block;position:relative;-webkit-box-pack:center;-webkit-justify-content:center;-ms-flex-pack:center;justify-content:center;text-align:center}.flatpickr-day.inRange,.flatpickr-day.prevMonthDay.inRange,.flatpickr-day.nextMonthDay.inRange,.flatpickr-day.today.inRange,.flatpickr-day.prevMonthDay.today.inRange,.flatpickr-day.nextMonthDay.today.inRange,.flatpickr-day:hover,.flatpickr-day.prevMonthDay:hover,.flatpickr-day.nextMonthDay:hover,.flatpickr-day:focus,.flatpickr-day.prevMonthDay:focus,.flatpickr-day.nextMonthDay:focus{cursor:pointer;outline:0;background:#e6e6e6;border-color:#e6e6e6}.flatpickr-day.today{border-color:#959ea9}.flatpickr-day.today:hover,.flatpickr-day.today:focus{border-color:#959ea9;background:#959ea9;color:#fff}.flatpickr-day.selected,.flatpickr-day.startRange,.flatpickr-day.endRange,.flatpickr-day.selected.inRange,.flatpickr-day.startRange.inRange,.flatpickr-day.endRange.inRange,.flatpickr-day.selected:focus,.flatpickr-day.startRange:focus,.flatpickr-day.endRange:focus,.flatpickr-day.selected:hover,.flatpickr-day.startRange:hover,.flatpickr-day.endRange:hover,.flatpickr-day.selected.prevMonthDay,.flatpickr-day.startRange.prevMonthDay,.flatpickr-day.endRange.prevMonthDay,.flatpickr-day.selected.nextMonthDay,.flatpickr-day.startRange.nextMonthDay,.flatpickr-day.endRange.nextMonthDay{background:#569ff7;-webkit-box-shadow:none;box-shadow:none;color:#fff;border-color:#569ff7}.flatpickr-day.selected.startRange,.flatpickr-day.startRange.startRange,.flatpickr-day.endRange.startRange{border-radius:50px 0 0 50px}.flatpickr-day.selected.endRange,.flatpickr-day.startRange.endRange,.flatpickr-day.endRange.endRange{border-radius:0 50px 50px 0}.flatpickr-day.selected.startRange+.endRange:not(:nth-child(7n+1)),.flatpickr-day.startRange.startRange+.endRange:not(:nth-child(7n+1)),.flatpickr-day.endRange.startRange+.endRange:not(:nth-child(7n+1)){-webkit-box-shadow:-10px 0 0 #569ff7;box-shadow:-10px 0 #569ff7}.flatpickr-day.selected.startRange.endRange,.flatpickr-day.startRange.startRange.endRange,.flatpickr-day.endRange.startRange.endRange{border-radius:50px}.flatpickr-day.inRange{border-radius:0;-webkit-box-shadow:-5px 0 0 #e6e6e6,5px 0 0 #e6e6e6;box-shadow:-5px 0 #e6e6e6,5px 0 #e6e6e6}.flatpickr-day.flatpickr-disabled,.flatpickr-day.flatpickr-disabled:hover,.flatpickr-day.prevMonthDay,.flatpickr-day.nextMonthDay,.flatpickr-day.notAllowed,.flatpickr-day.notAllowed.prevMonthDay,.flatpickr-day.notAllowed.nextMonthDay{color:#3939394d;background:transparent;border-color:transparent;cursor:default}.flatpickr-day.flatpickr-disabled,.flatpickr-day.flatpickr-disabled:hover{cursor:not-allowed;color:#3939391a}.flatpickr-day.week.selected{border-radius:0;-webkit-box-shadow:-5px 0 0 #569ff7,5px 0 0 #569ff7;box-shadow:-5px 0 #569ff7,5px 0 #569ff7}.flatpickr-day.hidden{visibility:hidden}.rangeMode .flatpickr-day{margin-top:1px}.flatpickr-weekwrapper{float:left}.flatpickr-weekwrapper .flatpickr-weeks{padding:0 12px;-webkit-box-shadow:1px 0 0 #e6e6e6;box-shadow:1px 0 #e6e6e6}.flatpickr-weekwrapper .flatpickr-weekday{float:none;width:100%;line-height:28px}.flatpickr-weekwrapper span.flatpickr-day,.flatpickr-weekwrapper span.flatpickr-day:hover{display:block;width:100%;max-width:none;color:#3939394d;background:transparent;cursor:default;border:none}.flatpickr-innerContainer{display:block;display:-webkit-box;display:-webkit-flex;display:-ms-flexbox;display:flex;-webkit-box-sizing:border-box;box-sizing:border-box;overflow:hidden}.flatpickr-rContainer{display:inline-block;padding:0;-webkit-box-sizing:border-box;box-sizing:border-box}.flatpickr-time{text-align:center;outline:0;display:block;height:0;line-height:40px;max-height:40px;-webkit-box-sizing:border-box;box-sizing:border-box;overflow:hidden;display:-webkit-box;display:-webkit-flex;display:-ms-flexbox;display:flex}.flatpickr-time:after{content:"";display:table;clear:both}.flatpickr-time .numInputWrapper{-webkit-box-flex:1;-webkit-flex:1;-ms-flex:1;flex:1;width:40%;height:40px;float:left}.flatpickr-time .numInputWrapper span.arrowUp:after{border-bottom-color:#393939}.flatpickr-time .numInputWrapper span.arrowDown:after{border-top-color:#393939}.flatpickr-time.hasSeconds .numInputWrapper{width:26%}.flatpickr-time.time24hr .numInputWrapper{width:49%}.flatpickr-time input{background:transparent;-webkit-box-shadow:none;box-shadow:none;border:0;border-radius:0;text-align:center;margin:0;padding:0;height:inherit;line-height:inherit;color:#393939;font-size:14px;position:relative;-webkit-box-sizing:border-box;box-sizing:border-box;-webkit-appearance:textfield;-moz-appearance:textfield;appearance:textfield}.flatpickr-time input.flatpickr-hour{font-weight:700}.flatpickr-time input.flatpickr-minute,.flatpickr-time input.flatpickr-second{font-weight:400}.flatpickr-time input:focus{outline:0;border:0}.flatpickr-time .flatpickr-time-separator,.flatpickr-time .flatpickr-am-pm{height:inherit;float:left;line-height:inherit;color:#393939;font-weight:700;width:2%;-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;-webkit-align-self:center;-ms-flex-item-align:center;align-self:center}.flatpickr-time .flatpickr-am-pm{outline:0;width:18%;cursor:pointer;text-align:center;font-weight:400}.flatpickr-time input:hover,.flatpickr-time .flatpickr-am-pm:hover,.flatpickr-time input:focus,.flatpickr-time .flatpickr-am-pm:focus{background:#eee}.flatpickr-input[readonly]{cursor:pointer}@-webkit-keyframes fpFadeInDown{0%{opacity:0;-webkit-transform:translate3d(0,-20px,0);transform:translate3d(0,-20px,0)}to{opacity:1;-webkit-transform:translate3d(0,0,0);transform:translateZ(0)}}@keyframes fpFadeInDown{0%{opacity:0;-webkit-transform:translate3d(0,-20px,0);transform:translate3d(0,-20px,0)}to{opacity:1;-webkit-transform:translate3d(0,0,0);transform:translateZ(0)}}', wp = ["for"], xp = ["type", "placeholder"], _p = /* @__PURE__ */ Mt({
  __name: "MeetingDateTime",
  setup(e) {
    const n = /* @__PURE__ */ st();
    let t, i;
    function r() {
      t == null || t.clear(!1), t == null || t.close();
    }
    return gs(() => {
      var s;
      const a = n.value;
      Sn !== "en" || !a || (i = document.createElement("style"), i.textContent = yp, document.head.append(i), t = tt(a, {
        locale: "en",
        disableMobile: !0,
        enableTime: !0,
        time_24hr: !0,
        dateFormat: "Y-m-d\\TH:i",
        altInput: !0,
        altFormat: "Y/m/d H:i",
        onReady(c, u, b) {
          const m = b.calendarContainer;
          m.lang = "en";
          const d = b.altInput;
          d.id = "meetingDueDisplay", d.setAttribute("aria-label", "Delivery time (local time)"), d.setAttribute("aria-haspopup", "dialog"), m.setAttribute("role", "dialog"), m.setAttribute("aria-label", "Choose delivery date and time");
          const C = document.createElement("div");
          C.className = "meeting-date-actions";
          function E(O, ie) {
            const ee = document.createElement("button");
            ee.type = "button", ee.textContent = O, ee.addEventListener("click", ie), C.append(ee);
          }
          function z() {
            d.focus(), b.close();
          }
          E("Clear", () => {
            b.clear(), z();
          }), E("Today", () => {
            const O = /* @__PURE__ */ new Date(), ie = b.selectedDates[0];
            ie && O.setHours(ie.getHours(), ie.getMinutes()), b.setDate(O, !0);
          }), E("Done", z), m.append(C);
        }
      }), (s = a.form) == null || s.addEventListener("reset", r));
    }), vs(() => {
      var a, s;
      (s = (a = n.value) == null ? void 0 : a.form) == null || s.removeEventListener("reset", r), t == null || t.destroy(), i == null || i.remove();
    }), (a, s) => (et(), rt("div", null, [
      v("label", {
        for: S(Sn) === "en" ? "meetingDueDisplay" : "meetingDue"
      }, P(S(o)("交付时间（本地时间）")), 9, wp),
      v("input", {
        id: "meetingDue",
        ref_key: "field",
        ref: n,
        type: S(Sn) === "en" ? "text" : "datetime-local",
        placeholder: S(Sn) === "en" ? "yyyy/mm/dd HH:mm" : void 0,
        required: ""
      }, null, 8, xp)
    ]));
  }
}), Cp = {
  id: "meetingsPanel",
  hidden: ""
}, kp = { id: "meetingForm" }, Dp = { class: "grid" }, Ep = { class: "note" }, Sp = {
  id: "meetingSave",
  class: "primary"
}, Mp = {
  id: "qaPanel",
  hidden: ""
}, Tp = { id: "qaForm" }, Ap = ["placeholder"], Rp = {
  class: "primary",
  id: "qaSubmit"
}, Pp = /* @__PURE__ */ Mt({
  __name: "ResearchViews",
  setup(e) {
    return (n, t) => (et(), rt(lt, null, [
      v("section", Cp, [
        v("h2", null, P(S(o)("组会阅读简报")), 1),
        v("form", kp, [
          v("div", Dp, [
            Ke(_p),
            v("label", null, [
              we(P(S(o)("最多推荐篇数")), 1),
              t[0] || (t[0] = v("input", {
                id: "meetingMax",
                type: "number",
                min: "1",
                max: "10",
                value: "2",
                required: ""
              }, null, -1))
            ])
          ]),
          v("p", Ep, P(S(o)("交付时，从已核查并获推荐的论文和导入资料中选读。")), 1),
          v("button", Sp, P(S(o)("安排交付")), 1)
        ]),
        t[1] || (t[1] = v("p", {
          id: "meetingStatus",
          role: "status"
        }, null, -1)),
        t[2] || (t[2] = v("div", { id: "meetingList" }, null, -1))
      ]),
      v("section", Mp, [
        v("h2", null, P(S(o)("课题问答")), 1),
        v("form", Tp, [
          v("label", null, [
            we(P(S(o)("向课题中的论文和资料提问")), 1),
            v("textarea", {
              id: "qaQuestion",
              required: "",
              maxlength: "300",
              placeholder: S(o)("哪些来源最值得先读，依据是什么？")
            }, null, 8, Ap)
          ]),
          v("label", null, [
            we(P(S(o)("本次问答费用上限（美元）")), 1),
            t[3] || (t[3] = v("input", {
              id: "qaBudget",
              type: "number",
              step: "any",
              min: "0.000001",
              max: "2",
              value: "0.03",
              required: ""
            }, null, -1))
          ]),
          v("button", Rp, P(S(o)("提问")), 1)
        ]),
        t[4] || (t[4] = v("p", {
          id: "qaStatus",
          role: "status"
        }, null, -1)),
        t[5] || (t[5] = v("div", { id: "qaAnswers" }, null, -1))
      ])
    ], 64));
  }
}), Ip = {
  class: "shell",
  id: "shell",
  hidden: ""
}, Op = { "data-page": "home" }, Np = { "data-page": "collections" }, Fp = { "data-page": "monitor" }, Lp = { class: "account-box" }, jp = {
  id: "accountMenu",
  hidden: ""
}, qp = { "data-page": "settings" }, Hp = { id: "logout" }, $p = { id: "home" }, Bp = { class: "banner" }, Vp = { id: "newTopic" }, Wp = {
  id: "example",
  type: "button"
}, Up = {
  id: "collections",
  hidden: ""
}, Yp = {
  id: "topicPicker",
  hidden: ""
}, Kp = {
  id: "libraryNav",
  hidden: ""
}, Gp = { "data-page": "collections" }, zp = { class: "tabs" }, Jp = { id: "papersTab" }, Qp = { id: "notesTab" }, Xp = { id: "qaTab" }, Zp = { id: "meetingsTab" }, eh = {
  id: "openImport",
  class: "primary",
  hidden: ""
}, th = { id: "reviewDialog" }, nh = { id: "reviewForm" }, ih = { class: "row" }, rh = {
  type: "button",
  id: "revise"
}, oh = {
  type: "submit",
  value: "save"
}, ah = {
  type: "submit",
  value: "start",
  class: "primary"
}, sh = {
  id: "actionDialog",
  "aria-labelledby": "actionTitle",
  "aria-describedby": "actionText"
}, lh = { method: "dialog" }, ch = {
  id: "actionInputLabel",
  hidden: ""
}, uh = { class: "confirm-actions" }, dh = {
  value: "cancel",
  autofocus: ""
}, fh = /* @__PURE__ */ Mt({
  __name: "WorkspaceShell",
  setup(e) {
    return (n, t) => (et(), rt(lt, null, [
      t[17] || (t[17] = v("div", { id: "evidencePanel" }, null, -1)),
      Ke(Xd),
      v("div", Ip, [
        v("aside", null, [
          t[1] || (t[1] = v("div", { class: "brand" }, "PaperWatch", -1)),
          v("button", Op, P(S(o)("首页")), 1),
          v("button", Np, P(S(o)("资料库")), 1),
          v("button", Fp, P(S(o)("运行监控")), 1),
          t[2] || (t[2] = v("div", { class: "spacer" }, null, -1)),
          v("div", Lp, [
            t[0] || (t[0] = v("button", {
              id: "accountMenuButton",
              "aria-expanded": "false",
              "aria-controls": "accountMenu"
            }, [
              v("span", {
                id: "avatar",
                "aria-hidden": "true"
              }),
              v("span", { id: "displayName" })
            ], -1)),
            v("div", jp, [
              v("button", qp, P(S(o)("设置")), 1),
              v("button", Hp, P(S(o)("退出登录")), 1)
            ])
          ])
        ]),
        v("main", null, [
          t[7] || (t[7] = v("small", { id: "crumb" }, null, -1)),
          t[8] || (t[8] = v("div", {
            id: "message",
            role: "status"
          }, null, -1)),
          t[9] || (t[9] = v("div", {
            id: "notice",
            role: "status",
            hidden: ""
          }, null, -1)),
          Ke(mf),
          v("div", $p, [
            v("header", null, [
              v("h1", null, P(S(o)("研究首页")), 1)
            ]),
            v("div", Bp, [
              v("h2", null, P(S(o)("开始一个研究课题")), 1),
              v("p", null, P(S(o)("设定研究问题和预算，持续跟踪新论文。")), 1),
              v("button", Vp, P(S(o)("＋ 创建课题")), 1),
              v("div", null, [
                v("button", Wp, P(S(o)("从示例开始")), 1)
              ])
            ]),
            v("h2", null, P(S(o)("我的课题")), 1),
            t[3] || (t[3] = v("div", { id: "topicCards" }, null, -1))
          ]),
          v("div", Up, [
            v("header", null, [
              v("h1", null, P(S(o)("资料库")), 1)
            ]),
            v("h2", null, P(S(o)("选择课题")), 1),
            t[4] || (t[4] = v("div", { id: "collectionCards" }, null, -1))
          ]),
          v("label", Yp, [
            we(P(S(o)("当前课题")), 1),
            t[5] || (t[5] = v("select", { id: "topic" }, null, -1))
          ]),
          v("div", Kp, [
            v("header", null, [
              t[6] || (t[6] = v("h1", { id: "libraryName" }, null, -1)),
              v("button", Gp, P(S(o)("切换课题")), 1)
            ]),
            v("div", zp, [
              v("button", Jp, P(S(o)("论文")), 1),
              v("button", Qp, P(S(o)("资料")), 1),
              v("button", Xp, P(S(o)("课题问答")), 1),
              v("button", Zp, P(S(o)("组会简报")), 1),
              v("button", eh, P(S(o)("＋ 导入资料")), 1)
            ])
          ]),
          t[10] || (t[10] = v("section", {
            id: "overview",
            hidden: ""
          }, null, -1)),
          Ke(Pp),
          Ke(If),
          Ke(Hf),
          Ke(fp)
        ])
      ]),
      v("dialog", th, [
        v("form", nh, [
          v("h2", null, P(S(o)("确认课题配置")), 1),
          t[11] || (t[11] = v("div", { id: "reviewItems" }, null, -1)),
          t[12] || (t[12] = v("p", { id: "reviewCost" }, null, -1)),
          v("div", ih, [
            v("button", rh, P(S(o)("返回修改")), 1),
            v("button", oh, P(S(o)("仅保存配置")), 1),
            v("button", ah, P(S(o)("确认并开始实时运行")), 1)
          ])
        ])
      ]),
      v("dialog", sh, [
        v("form", lh, [
          t[15] || (t[15] = v("h2", { id: "actionTitle" }, null, -1)),
          t[16] || (t[16] = v("p", { id: "actionText" }, null, -1)),
          v("label", ch, [
            we(P(S(o)("备注内容")), 1),
            t[13] || (t[13] = v("textarea", {
              id: "actionInput",
              rows: "3"
            }, null, -1))
          ]),
          v("div", uh, [
            v("button", dh, P(S(o)("取消")), 1),
            t[14] || (t[14] = v("button", {
              id: "actionSubmit",
              value: "accept"
            }, null, -1))
          ])
        ])
      ])
    ], 64));
  }
}), ph = [
  "/",
  "/home",
  "/login",
  "/register",
  "/settings",
  "/library",
  "/monitor",
  "/topics/new",
  "/topics/:topic/edit",
  "/topics/:topic/overview",
  "/topics/:topic/monitor",
  "/topics/:topic/library/:tab(papers|notes|qa|meetings)",
  "/:pathMatch(.*)*"
], En = Od({
  history: hd(),
  routes: ph.map((e) => ({ path: e, component: fh }))
});
function Gn(e, n) {
  const t = new URL(location.href);
  return n ? t.searchParams.set(e, n) : (t.searchParams.delete(e), t.searchParams.delete("line")), En.push(t.pathname + t.search);
}
function Ma(e, n) {
  const t = /* @__PURE__ */ st([]), i = /* @__PURE__ */ st("");
  return ji(/* @__PURE__ */ Mt({ setup: () => () => {
    const r = t.value.filter((s) => (s.title + " " + (s.summary || "")).toLowerCase().includes(i.value.toLowerCase())), a = e === "docCards" ? Nt("input", {
      type: "search",
      placeholder: o("搜索当前课题资料"),
      "aria-label": o("搜索当前课题资料"),
      value: i.value,
      onInput: (s) => {
        i.value = s.target.value;
      }
    }) : null;
    return Nt("div", { class: "entry-list" }, [a, ...r.map((s) => Nt("button", { class: "entry-card", key: s.id, onClick: () => n(s.id) }, [
      Nt("strong", s.title),
      Nt("small", s.status),
      s.summary ? Nt("p", s.summary) : null
    ])), r.length ? null : Nt("p", { class: "note" }, o(e === "docCards" ? "暂无匹配资料" : "暂无匹配论文"))]);
  } })).mount("#" + e), (r) => {
    t.value = r;
  };
}
const hh = { completed: o("已完成"), running: o("处理中"), error: o("失败"), cancelled: o("已停止"), interrupted: o("已中断"), partial: o("部分完成"), verified: o("已核查"), queued: o("排队中") };
function lr(e) {
  return hh[e] || e;
}
const Ft = /* @__PURE__ */ Ni({ step: 0, status: "", phase: "", counts: [] }), Ta = [o("准备中"), o("发现论文"), o("初筛"), o("核查"), o("整理简报"), o("已完成")];
function mh(e, n) {
  for (const t of e) {
    let i = 0;
    /matrix|compar|brief/.test(t) ? i = 4 : /verify|pdf|analy|read|fulltext/.test(t) ? i = 3 : /triage|screen/.test(t) ? i = 2 : /arxiv|discovery|expand/.test(t) && (i = 1), Ft.step = Math.max(Ft.step, i);
  }
  n === "completed" && (Ft.step = 5);
}
function gh() {
  ji(/* @__PURE__ */ Mt({ setup: () => () => Ft.status ? Nt("div", { class: "run-progress" }, [
    Nt("progress", { value: Ft.step, max: 5, "aria-label": o("本轮阶段进度"), "aria-valuetext": Ta[Ft.step] }),
    Nt("p", { "aria-live": "polite" }, [
      lr(Ft.status),
      Ft.phase || Ta[Ft.step],
      ...Ft.counts.map((e) => lr(e.status) + " " + e.count)
    ].filter(Boolean).join(" · "))
  ]) : null })).mount("#runProgress");
}
function vh() {
  return ji(qd).mount("#evidencePanel");
}
const bh = { id: "importTitle" }, yh = ["disabled"], wh = {
  key: 0,
  id: "readingPreview"
}, xh = ["value", "disabled"], _h = {
  key: 1,
  id: "notePreview"
}, Ch = { role: "alert" }, kh = ["disabled"], Dh = ["disabled"], Eh = /* @__PURE__ */ Mt({
  __name: "ImportDialog",
  props: {
    request: { type: Function },
    saved: { type: Function }
  },
  setup(e, { expose: n }) {
    const t = e, i = /* @__PURE__ */ st(), r = /* @__PURE__ */ st(), a = /* @__PURE__ */ st(""), s = /* @__PURE__ */ st(""), c = /* @__PURE__ */ st(""), u = /* @__PURE__ */ st(""), b = /* @__PURE__ */ st(), m = /* @__PURE__ */ st([]), d = /* @__PURE__ */ st(), C = /* @__PURE__ */ st(!1), E = Ht(() => d.value && !C.value && (!b.value || m.value.length));
    function z() {
      d.value = void 0, u.value = "", b.value = void 0, m.value = [];
    }
    function O(H, $, j) {
      var le;
      z(), a.value = H, s.value = $, c.value = j, r.value && (r.value.value = ""), (le = i.value) == null || le.showModal();
    }
    async function ie() {
      var $, j, le, ke;
      z();
      const H = (j = ($ = r.value) == null ? void 0 : $.files) == null ? void 0 : j[0];
      if (H)
        try {
          const me = /\.pdf$/i.test(H.name);
          if (!/\.(pdf|html?|json|txt|md)$/i.test(H.name)) throw Error(o("不支持此格式"));
          if (H.size > (me ? 2e7 : 262144)) throw Error(o(me ? "PDF 最大 20 MB" : "文本文件最大 256 KiB"));
          const $e = await H.arrayBuffer(), at = me ? await new Promise((ze, Ve) => {
            const Je = new FileReader();
            Je.onload = () => ze(String(Je.result).split(",")[1]), Je.onerror = () => Ve(Error(o("PDF 读取失败"))), Je.readAsDataURL(H);
          }) : new TextDecoder("utf-8", { fatal: !0, ignoreBOM: !0 }).decode($e);
          if (!at.trim() || at.includes("\0")) throw Error(o("文件必须包含有效文本"));
          const Be = { filename: H.name, content: at }, yt = /\.json$/i.test(H.name) ? await t.request("/api/topics/" + a.value + "/reading-list/preview", "POST", Be) : void 0;
          if (H !== ((ke = (le = r.value) == null ? void 0 : le.files) == null ? void 0 : ke[0])) return;
          b.value = yt, d.value = Be;
        } catch (me) {
          u.value = me instanceof Error ? me.message : String(me);
        }
    }
    async function ee() {
      var H;
      if (E.value) {
        C.value = !0, u.value = "";
        try {
          const $ = !!b.value, j = await t.request(
            "/api/topics/" + a.value + ($ ? "/reading-list" : "/documents"),
            "POST",
            { ...d.value, budget: c.value, ...$ ? { selected: m.value } : {} }
          );
          (H = i.value) == null || H.close(), await t.saved(a.value, $ ? o("已保存 ") + j.ids.length + o(" 个条目") : j.duplicate ? o("资料已存在") : j.busy ? o("已保存，正在排队") : o("资料已保存"));
        } catch ($) {
          u.value = $ instanceof Error ? $.message : String($);
        } finally {
          C.value = !1;
        }
      }
    }
    return n({ open: O }), (H, $) => (et(), rt("dialog", {
      ref_key: "dialog",
      ref: i,
      id: "importDialog",
      "aria-labelledby": "importTitle",
      onCancel: $[3] || ($[3] = (j) => C.value && j.preventDefault())
    }, [
      v("h2", bh, P(S(o)("导入资料")), 1),
      v("p", null, P(s.value), 1),
      v("label", null, [
        we(P(S(o)("选择文件（PDF 最大 20 MB，UTF-8 文本最大 256 KiB）")) + " ", 1),
        v("input", {
          ref_key: "input",
          ref: r,
          id: "noteFile",
          type: "file",
          accept: ".md,.txt,.html,.htm,.pdf,.json",
          disabled: C.value,
          onChange: ie
        }, null, 40, yh)
      ]),
      b.value ? (et(), rt("div", wh, [
        (et(!0), rt(lt, null, qo(b.value.issues, (j) => (et(), rt("p", { key: j }, P(j), 1))), 128)),
        (et(!0), rt(lt, null, qo(b.value.items, (j) => (et(), rt("label", {
          key: j.index
        }, [
          Fo(v("input", {
            type: "checkbox",
            "onUpdate:modelValue": $[0] || ($[0] = (le) => m.value = le),
            value: j.index,
            disabled: C.value || !!j.errors.length
          }, null, 8, xh), [
            [Du, m.value]
          ]),
          we(" " + P([j.record.title, j.record.id, j.record.year, j.record.doi, ...j.errors].filter(Boolean).join(" · ")), 1)
        ]))), 128))
      ])) : d.value ? (et(), rt("pre", _h, P(/\.pdf$/i.test(d.value.filename) ? d.value.filename : d.value.content), 1)) : Do("", !0),
      v("label", null, [
        we(P(S(o)("本次导入总分析预算（美元）")), 1),
        Fo(v("input", {
          "onUpdate:modelValue": $[1] || ($[1] = (j) => c.value = j),
          inputmode: "decimal"
        }, null, 512), [
          [ku, c.value]
        ])
      ]),
      v("p", null, P(S(o)("分析时会将正文与课题研究问题发送给已配置的模型。")), 1),
      v("p", Ch, P(u.value), 1),
      v("button", {
        id: "importNote",
        class: "primary",
        disabled: !E.value,
        onClick: ee
      }, P(C.value ? S(o)("保存中…") : b.value ? S(o)("确认导入所选条目") : S(o)("导入并分析")), 9, kh),
      v("button", {
        disabled: C.value,
        onClick: $[2] || ($[2] = (j) => {
          var le;
          return (le = i.value) == null ? void 0 : le.close();
        })
      }, P(S(o)("关闭")), 9, Dh)
    ], 544));
  }
});
function Sh() {
  const e = (l) => document.getElementById(l);
  gh();
  const n = vh(), t = Ma("docCards", async (l) => {
    await Gn("document", l), e("noteList").value = l, await I();
  });
  let i = [], r = [];
  const a = Ma("paperCards", async (l) => {
    s = window.scrollY, await Gn("paper", l), c();
  });
  let s = 0;
  function c() {
    const l = new URLSearchParams(location.search).get("paper"), f = i.find((x) => x.paper.version === l);
    if (e("paperCards").hidden = !!f, e("papers").replaceChildren(), f) {
      const x = _("button", null, o("返回论文列表"));
      x.onclick = async () => {
        await Gn("paper", null), c(), window.scrollTo(0, s);
      }, e("papers").append(x, Ue(f, r));
    }
  }
  const u = ji(Eh, { request: ne, saved: async (l, f) => {
    (d == null ? void 0 : d.topic_id) === l && (await Gn("document", null), await ct(), e("message").textContent = f);
  } }).mount("#importMount");
  function b() {
    u.open(d.topic_id, d.config.name, String(d.config.max_cost));
  }
  e("openImport").onclick = Z(b);
  let m = [], d = null, C = null, E = 0, z = !1;
  const O = {
    name: o("过程反馈与动作选择"),
    intent: o("跟踪过程评分实际参与多步动作选择的论文"),
    background: "",
    mode: "focused",
    questions: [{ rq_id: "rq1", text: o("过程评分是否实际参与多步动作选择？"), relevance_criteria: o("论文研究多步任务中的过程反馈与决策机制"), requirements: [o("过程反馈参与动作选择")] }],
    queries: [{ rq_ids: ["rq1"], term_groups: [["process reward model", "stepwise feedback"]] }],
    categories: ["cs.AI", "cs.CL", "cs.LG"],
    expansion: !0,
    seeds: [],
    fixture_versions: [],
    lookback_days: 7,
    max_cost: "0.50"
  }, ie = {
    name: "",
    intent: "",
    background: "",
    mode: "focused",
    questions: [],
    queries: [],
    exclusions: [],
    categories: [],
    seeds: [],
    fixture_versions: [],
    lookback_days: 7,
    expansion: !0,
    max_cost: "0.50"
  };
  let ee = [], H = "";
  const $ = [
    "name",
    "intent",
    "background",
    "mode",
    "draftBudget",
    "categories",
    "seeds",
    "lookback",
    "scheduleMode",
    "interval",
    "maxCost",
    "config"
  ];
  let j = {}, le = {};
  function ke() {
    return "paperwatch:new-topic:" + jt.email;
  }
  function me() {
    if (Qt !== "editor" || d || !jt) return;
    const l = Object.fromEntries($.map((f) => [f, e(f).value]));
    try {
      sessionStorage.setItem(ke(), JSON.stringify({ fields: l, confirmations: ee, draftMeta: H, draftSuggestions: j, draftAnswers: le }));
    } catch {
      e("message").textContent = o("浏览器未能暂存草稿，请在刷新前保存课题。");
    }
  }
  function $e() {
    try {
      sessionStorage.removeItem(ke());
    } catch {
    }
  }
  function at() {
    let l;
    try {
      l = JSON.parse(sessionStorage.getItem(ke()));
    } catch {
      return;
    }
    if (!(l != null && l.fields)) return;
    for (const x of $) typeof l.fields[x] == "string" && (e(x).value = l.fields[x]);
    e("intervalLabel").hidden = e("scheduleMode").value !== "repeat", ee = l.confirmations || [], H = l.draftMeta || "", le = l.draftAnswers || {}, j = l.draftSuggestions || {};
    const f = e("pending");
    f.replaceChildren();
    for (const x of ee) f.append(_("li", null, x));
    e("pendingWrap").hidden = !ee.length, Object.keys(j).length && D(j);
    try {
      Je();
    } catch {
      e("save").disabled = !0, e("message").textContent = o("请先修正高级 JSON");
    }
  }
  e("editor").addEventListener("input", me);
  function Be(l) {
    return l.split(",").map((f) => f.trim()).filter(Boolean);
  }
  function yt(l) {
    e("intent").value = l.intent || "", e("background").value = l.background || "", e("name").value = l.name || "", e("mode").value = l.mode || "focused", e("categories").value = (l.categories || []).join(", "), e("seeds").value = (l.seeds || []).join(", "), e("lookback").value = l.lookback_days ?? 7, e("interval").value = l.interval_minutes === null || l.interval_minutes === void 0 ? "" : l.interval_minutes, e("scheduleMode").value = l.interval_minutes ? "repeat" : "once", e("intervalLabel").hidden = !l.interval_minutes, e("maxCost").value = l.max_cost ?? "0.50";
    const f = l.pending_confirmations || [], x = e("pending");
    x.replaceChildren();
    for (const w of f) {
      const T = document.createElement("li");
      T.textContent = w, x.append(T);
    }
    e("pendingWrap").hidden = !f.length;
  }
  e("scheduleMode").onchange = () => {
    const l = e("scheduleMode").value === "repeat";
    e("intervalLabel").hidden = !l, e("interval").value = l ? e("interval").value || "60" : "", e("interval").dispatchEvent(new Event("input"));
  };
  function ze() {
    let l = {};
    l = JSON.parse(e("config").value || "{}"), l.name = e("name").value.trim(), l.intent = e("intent").value.trim(), l.background = e("background").value.trim(), l.mode = e("mode").value, l.categories = Be(e("categories").value), l.seeds = Be(e("seeds").value), l.lookback_days = Number(e("lookback").value) || 7;
    const f = e("interval").value.trim();
    return l.interval_minutes = e("scheduleMode").value === "repeat" ? Number(f) : null, l.max_cost = e("maxCost").value.trim() || "0.50", l;
  }
  function Ve() {
    var x, w;
    const l = ze(), f = !((x = l.questions) != null && x.length) || !((w = l.queries) != null && w.length);
    e("save").disabled = !l.name || !l.intent, e("save").textContent = o(f ? "生成草案并检查配置" : "检查配置");
  }
  function Je() {
    try {
      const l = ze(), f = [];
      f.push(o("名称 · ") + (l.name || o("（未填）"))), f.push(o("分类 · ") + (l.categories && l.categories.length ? l.categories.join(o("、")) : o("全部 arXiv")));
      for (const x of l.questions || [])
        f.push(x.rq_id + " · " + x.text), f.push(o("  决定性条件 · ") + ((x.requirements || []).join(o("、")) || o("无"))), f.push(o("  优先项 · ") + ((x.priority || []).join(o("、")) || o("无")));
      for (const x of l.scope_contracts || [])
        f.push(x.rq_id + o(" · 中心概念 · ") + (x.central_concept || o("未填"))), f.push(o("  相邻家族 · ") + ((x.allowed_adjacent || []).join(o("、")) || o("无")) + o(" · 排除家族 · ") + ((x.excluded_families || []).join(o("、")) || o("无")));
      for (const x of l.queries || []) {
        const w = Array.isArray(x) ? [x] : x.term_groups || [], T = Array.isArray(x) ? o("旧查询") : (x.rq_ids || []).join(o("、"));
        f.push(T + " · " + w.map((F) => "(" + F.join(" OR ") + ")").join(" AND "));
      }
      for (const x of ee) f.push(o("待确认 · ") + x);
      H && f.push(H), e("reviewConfig").textContent = f.join(`
`);
    } catch {
      e("reviewConfig").textContent = "";
    }
    Ve();
  }
  function Rt(l) {
    e("config").value = JSON.stringify(l, null, 2), yt(l), Je();
  }
  for (const l of ["name", "intent", "background", "categories", "seeds", "lookback", "interval", "maxCost", "mode"])
    e(l).oninput = () => {
      try {
        e("config").value = JSON.stringify(ze(), null, 2), Je();
      } catch {
        e("message").textContent = o("请先修正高级 JSON");
      }
    };
  e("config").oninput = () => {
    try {
      const l = JSON.parse(e("config").value);
      if (!l || typeof l != "object" || Array.isArray(l)) throw Error(o("请输入配置对象"));
      yt(l), ee = l.pending_confirmations || [], Je(), e("message").textContent = "";
    } catch (l) {
      e("save").disabled = !0, e("message").textContent = l.message;
    }
  };
  async function ne(l, f = "GET", x) {
    const w = await fetch(l, { method: f, ...x === void 0 ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(x) } });
    if (w.status === 204) return null;
    if (w.status === 401 && !li && !l.startsWith("/api/account/"))
      throw location.reload(), Error(o("会话已过期"));
    const T = await w.json();
    if (!w.ok) throw Error(typeof T.detail == "string" ? T.detail : JSON.stringify(T.detail));
    return T;
  }
  function Z(l) {
    return async (f) => {
      const x = (f == null ? void 0 : f.currentTarget) instanceof HTMLButtonElement ? f.currentTarget : null;
      if ((x == null ? void 0 : x.getAttribute("aria-busy")) !== "true") {
        x == null || x.setAttribute("aria-busy", "true");
        try {
          e("message").textContent = "", await l();
        } catch (w) {
          e("message").textContent = w.message;
        } finally {
          x == null || x.removeAttribute("aria-busy");
        }
      }
    };
  }
  function _e(l, f) {
    return new Option(f, l);
  }
  function je(l) {
    Ft.status = "", l !== C && (Ft.step = 0), C = l || null, E = 0, e("report").replaceChildren(), e("viewBrief").textContent = o("查看简报"), e("viewBrief").hidden = !0, e("events").textContent = "", e("brief").hidden = !0, e("status").textContent = "";
  }
  async function Tt(l) {
    m = await ne("/api/topics"), e("topic").replaceChildren(_e("", o("新课题")), ...m.map((f) => _e(f.topic_id, f.config.name))), e("topic").value = l || "", await Q(), oe();
  }
  let Ze, We = 0;
  function wt() {
    return "/api/topics/" + d.topic_id + "/documents";
  }
  async function ct(l) {
    if (clearTimeout(Ze), ++We, e("notesSection").hidden = !(d && Qt === "collection" && nt === "notes"), e("notePanel").hidden = !0, e("noteList").replaceChildren(_e("", o("选择资料"))), e("noteSource").textContent = "", e("noteResult").replaceChildren(), !d) return;
    e("noteBudget").value = d.config.max_cost;
    const f = wt(), x = await ne(f);
    if (!(!d || wt() !== f)) {
      for (const w of x) e("noteList").append(_e(w.id, (ut[w.kind] || o("研究笔记")) + " · " + w.filename + " · " + w.created));
      t(x.map((w) => ({ id: w.id, title: w.filename, status: [{ include: o("推荐阅读"), review: o("待复核"), skip: o("未推荐") }[w.decision], ut[w.kind] || o("研究笔记"), w.queued ? o("排队中") : lr(w.status) || (w.kind === "reading" ? o("待匹配全文") : o("已保存"))].filter(Boolean).join(" · "), summary: w.summary }))), e("noteList").value = new URLSearchParams(location.search).get("document") || "", x.some((w) => w.queued || w.status === "running") && !e("noteList").value && Qt === "collection" && nt === "notes" && (Ze = setTimeout(Z(() => {
        if (!e("importDialog").open) return ct();
      }), 2500)), e("noteList").value ? await I() : e("docCards").hidden = !1;
    }
  }
  const ut = { html: o("网页快照"), pdf: o("论文全文"), reading: o("阅读清单条目") };
  e("noteList").onchange = Z(I), e("closeNote").onclick = async () => {
    var l;
    await Gn("document", null), await ct(), (l = e("docCards").querySelector("button")) == null || l.focus();
  };
  async function Qe(l, f, x = !1) {
    const w = e("actionDialog");
    e("actionTitle").textContent = l, e("actionText").textContent = f, e("actionInputLabel").hidden = !x, e("actionInput").value = "", e("actionSubmit").textContent = o(x ? "保存备注" : "确认删除"), e("actionSubmit").className = x ? "primary" : "danger", w.returnValue = "";
    const T = new Promise((F) => w.addEventListener("close", F, { once: !0 }));
    return w.showModal(), x && e("actionInput").focus(), await T, w.returnValue !== "accept" ? null : x ? e("actionInput").value.trim() : !0;
  }
  e("deleteDocument").onclick = Z(async () => {
    const l = e("noteList").value;
    if (!l || !d) return;
    const f = wt();
    await Qe(o("删除资料？"), o("这份资料及其分析结果将被永久删除。")) && (!d || wt() !== f || e("noteList").value !== l || (await ne(f + "/" + l, "DELETE", {}), d && wt() === f && e("noteList").value === l && (clearTimeout(Ze), ++We, await Gn("document", null), await ct(), e("message").textContent = o("资料已删除"))));
  });
  async function I() {
    var G;
    clearTimeout(Ze);
    const l = ++We, f = e("noteList").value;
    if (e("docCards").hidden = !!f, e("notePanel").hidden = !f || !d, e("notePanel").hidden) return;
    const x = wt() + "/" + f, w = await ne(x);
    if (l !== We) return;
    const T = ((G = w.analyses.find((X) => {
      var he;
      return (he = X.result) == null ? void 0 : he.source_lines;
    })) == null ? void 0 : G.result.source_lines) || w.content.replace(/\r\n?/g, `
`).split(`
`), F = e("noteSource"), W = e("noteResult");
    e("sourceDetails").open = !1, F.textContent = T.map((X, he) => he + 1 + "  " + X).join(`
`), W.replaceChildren();
    function ae(X, he) {
      const Se = _("button", null, X);
      Se.onclick = Z(he), W.append(Se);
    }
    if (w.kind === "html" || w.kind === "pdf") {
      const X = _("a", null, o("下载原件"));
      X.href = x + "/original", W.append(X), w.arxiv && W.append(" · ", se(w.arxiv, null, o("查看关联论文")));
    }
    const ce = Number(new URLSearchParams(location.search).get("line"));
    ce > 0 && ce <= T.length && (e("sourceDetails").open = !0, F.replaceChildren(T.slice(0, ce - 1).join(`
`) + `
`, _("mark", null, T[ce - 1]), `
` + T.slice(ce).join(`
`))), w.kind === "reading" && W.append(_("pre", null, w.content));
    const ye = w.analyses.find((X) => X.status === "running");
    ye ? (ae(o("停止分析"), async () => {
      await ne("/api/runs/" + ye.run + "/cancel", "POST", {}), await I();
    }), Ze = setTimeout(Z(I), 1500)) : (w.analyses.length || W.append(_("p", null, o("已保存，等待手动启动分析"))), ae(w.analyses.length ? o("重新分析") : o("开始分析"), async () => {
      if ((await ne(x + "/analyses", "POST", { budget: e("noteBudget").value })).busy) throw Error(o("其他任务正在运行，请稍后再分析"));
      await I();
    }));
    for (const X of w.analyses) {
      let he = function(pe) {
        const Ne = pe.start === pe.end ? String(pe.start) : pe.start + "–" + pe.end, qe = _("button", "line-ref", o("〔") + (pe.page ? o("第 ") + pe.page + o(" 页 · ") : "") + Ne + o("〕"));
        return qe.title = o("查看原文第 ") + Ne + o(" 行"), qe.setAttribute("aria-label", qe.title), qe.onclick = () => {
          n.show(qe.title, pe.quote || T.slice(pe.start - 1, pe.end).join(`
`));
        }, qe;
      };
      var De = he;
      if (W.append(_("p", null, (ut[w.kind] || o("笔记")) + o("分析 · ") + X.started + " · " + X.status + (X.error ? " · " + X.error : ""))), !X.result) continue;
      X.result.review && W.append(_("p", null, o("研究判断 · ") + { include: o("推荐阅读"), review: o("待复核"), skip: o("未推荐") }[X.result.review.decision])), X.result.review_error && W.append(_("p", null, o("核查未完成 · ") + X.result.review_error)), X.result.scope && W.append(_("p", "note", X.result.scope)), W.append(_("h3", null, o("摘要")));
      const Se = _("p");
      for (const pe of X.result.summary) Se.append(pe.text, he(pe), " ");
      W.append(Se);
      for (const pe of X.result.conflicts || []) {
        W.append(_("h3", null, o("说法有分歧 · ") + pe.subject));
        const Ne = _("div", "table-wrap"), qe = _("table"), In = qe.insertRow();
        for (const fn of [o("来源"), o("说法"), o("原文")]) In.append(_("th", null, fn));
        for (const fn of pe.statements) {
          const Yn = qe.insertRow();
          Yn.insertCell().textContent = fn.source, Yn.insertCell().textContent = fn.text, Yn.insertCell().append(he(fn));
        }
        Ne.append(qe), W.append(Ne);
      }
      if (X.result.observations.length) {
        W.append(_("h3", null, o("需留意")));
        for (const pe of X.result.observations) {
          const Ne = _("p", null, pe.text);
          Ne.append(he(pe)), W.append(Ne);
        }
      }
      if (X.result.questions.length) {
        const pe = _("details");
        pe.append(_("summary", null, o("可选追问（") + X.result.questions.length + o("）")));
        for (const Ne of X.result.questions) {
          const qe = _("p", null, Ne.text);
          qe.append(he(Ne)), pe.append(qe);
        }
        W.append(pe);
      }
    }
  }
  async function Q() {
    var f;
    clearTimeout(ve), te++, e("meetingForm").reset(), e("meetingList").replaceChildren(), e("meetingStatus").textContent = "", e("qaForm").reset(), e("qaAnswers").replaceChildren(), e("qaStatus").textContent = "", j = {}, le = {}, e("draftBudget").value = "0.10", d = m.find((x) => x.topic_id === e("topic").value) || null, ee = (d == null ? void 0 : d.config.pending_confirmations) || [], H = "", Rt((d == null ? void 0 : d.config) || ie), await ct(), e("suggestions").replaceChildren();
    const l = !!((f = d == null ? void 0 : d.config.fixture_versions) != null && f.length);
    e("fixture").disabled = !l, e("fixture").title = l ? "" : o("固定候选运行需要 fixture_versions（评估模式）"), je(null), e("papers").replaceChildren(), e("report").replaceChildren(), await B(), await pt(), await xn(), await Ce();
  }
  async function B() {
    const l = d ? await ne("/api/topics/" + d.topic_id + "/runs") : [];
    e("runs").replaceChildren(_e("", o("选择运行")), ...l.map((f) => _e(f.id, f.started + " · " + f.mode + " · " + f.status))), C && (e("runs").value = C);
  }
  function ue(l) {
    const f = l.data || {}, x = l.stage, w = (ce) => String(ce ?? "").slice(0, 140), T = {
      run_started: o("运行开始"),
      snapshot: o("冻结历史快照"),
      topic_draft: o("草案生成"),
      startup_reconcile: o("重启对账"),
      screen_candidate: o("初筛候选"),
      discovery: o("论文发现"),
      discovery_totals: o("发现汇总"),
      expand: o("查询扩展"),
      get_fulltext: o("获取全文"),
      parse_pdf: o("PDF 解析"),
      search_fulltext: o("全文检索"),
      card_retrieval: o("卡片检索"),
      repair: o("修复补查"),
      verify: o("事实核查"),
      reading_card: o("阅读卡片"),
      matrix: o("横向比较"),
      verify_matrix: o("横向比较核查"),
      matrix_status: o("横向比较结果"),
      matrix_unavailable: o("横向比较不可用"),
      matrix_dropped: o("横向比较丢弃"),
      matrix_verdict_alignment: o("横向比较裁决对齐"),
      matrix_simplify_retry: o("横向比较简化重试"),
      backlog: o("候选队列"),
      run_terminated: o("本轮终止"),
      cycle: o("调查周期"),
      plan: o("调查规划"),
      plan_unavailable: o("规划不可用"),
      plan_query_rejected: o("规划查询拒绝"),
      plan_query_downweighted: o("规划查询降权"),
      deep_ranking: o("深读排序"),
      deep_read: o("深读调查"),
      plan_probe: o("缺口核查"),
      gap_status: o("缺口状态"),
      query_yield: o("查询收益"),
      wave: o("调查波次"),
      state: o("研究状态"),
      state_unavailable: o("状态摘要不可用"),
      state_rejected: o("状态校验丢弃"),
      correction: o("认识修正"),
      corrections_dropped: o("修正记录失败"),
      task: o("跨轮任务"),
      tasks_dropped: o("任务更新失败"),
      checkpoint_hit: o("检查点命中"),
      supersede_rejected: o("旧事实声明丢弃"),
      plan_task_rejected: o("规划任务丢弃"),
      analyze: o("事实分析"),
      triage: o("摘要初筛"),
      compare: o("历史比较"),
      verify_comparison: o("比较核查"),
      comparison_status: o("比较结果"),
      comparison_draft: o("比较草案"),
      comparison_verdicts: o("比较裁决"),
      comparison_suggestion_dropped: o("建议丢弃"),
      comparison_suggestion_reverify: o("建议重核"),
      comparison_simplify_retry: o("比较简化重试"),
      comparison_verdict_misalignment: o("比较裁决对齐"),
      verification_retry: o("核查重试"),
      verification_downgrade: o("裁决降级"),
      schema_rejected: o("格式拒绝"),
      schema_retry: o("格式重试"),
      transport_retry: o("传输重试"),
      run_limited: o("额度限制"),
      run_error: o("运行错误"),
      cancel_requested: o("已请求停止"),
      stopped: o("已停止"),
      facts_reused: o("事实复用"),
      seeds_deferred: o("种子延期"),
      seed_source_unavailable: o("种子来源不可用"),
      no_candidates: o("无候选"),
      fixture_input: o("固定候选")
    }, F = [];
    f.status && F.push(f.status), f.model && F.push(o("模型 ") + f.model), f.mode && F.push(o("模式 ") + f.mode), f.version && F.push(f.version), f.origin && F.push(f.origin === "expanded" ? o("扩展查询") : o("固定查询")), f.coverage && F.push(f.coverage === "complete" ? o("窗口完整") : o("窗口部分")), f.query && F.push(w(f.query)), f.rationale && F.push(o("原因 ") + w(f.rationale)), Array.isArray(f.versions) && F.push(f.versions.length + o(" 篇")), Array.isArray(f.evidence) && F.push(f.evidence.length + o(" 条证据")), f.members != null && F.push(o("快照 ") + f.members + o(" 条")), f.side && F.push(f.side === "history" ? o("历史侧") : o("当前侧")), f.round != null && F.push(o("第 {0} 轮").replace("{0}", String(f.round))), f.kept != null && F.push(o("保留差异 ") + f.kept), Array.isArray(f.deltas) ? F.push(o("差异 ") + f.deltas.length) : f.deltas && typeof f.deltas == "object" && F.push(o("差异裁决 ") + Object.keys(f.deltas).length), Array.isArray(f.suggestions) ? F.push(o("建议 ") + f.suggestions.length) : typeof f.suggestions == "number" ? F.push(o("建议 ") + f.suggestions) : f.suggestions && typeof f.suggestions == "object" && F.push(o("建议裁决 ") + Object.keys(f.suggestions).length), f.reason && F.push(w(f.reason)), f.fields && F.push(o("字段 ") + w(f.fields)), f.elapsed_ms != null && F.push(f.elapsed_ms + " ms"), f.cost && F.push("$" + f.cost);
    const W = T[x], ae = (W || x) + " · " + F.filter(Boolean).join(" · ");
    return l.time + " · " + ae + (W ? "" : " · " + w(JSON.stringify(f)));
  }
  async function h() {
    if (!C || z) return;
    z = !0;
    const l = C;
    try {
      const [f, x] = await Promise.all([ne("/api/runs/" + l), ne("/api/runs/" + l + "/events?after=" + E)]);
      if (C !== l) return;
      mh([...x.map((T) => T.stage), f.phase], f.status), Object.assign(Ft, { status: f.status, phase: f.phase_label || f.phase, counts: f.counts }), e("status").textContent = ["$" + f.cost, ...f.accounting ? [o("已确认 $") + f.accounting.actual, o("估算 $") + f.accounting.estimated] : [], o("请求 ") + f.requests, ...f.counts.map((T) => T.status + " " + T.count)].filter(Boolean).join(" · ");
      for (const T of x)
        E = T.id, e("events").textContent += ue(T) + `
`;
      const w = ["completed", "partial", "error", "cancelled", "interrupted"].includes(f.status);
      e("viewBrief").hidden = !w, e("brief").hidden = !w, e("brief").href = "/api/runs/" + l + "/brief", w && L !== l + "|" + f.status && (L = l + "|" + f.status, pt().catch(() => {
      }), xn().catch(() => {
      }), Ce().catch(() => {
      }));
    } finally {
      z = !1;
    }
  }
  function y() {
    if (!d) throw Error(o("请先保存课题"));
    return "/api/topics/" + d.topic_id;
  }
  function D(l) {
    const f = e("suggestions");
    f.replaceChildren();
    const x = (w, T, F) => {
      const W = document.createElement("div"), ae = document.createElement("span");
      ae.textContent = T + " ";
      const ce = document.createElement("button");
      ce.type = "button", ce.textContent = o("采用"), ce.onclick = Z(async () => {
        F(), W.remove(), delete j[w], me();
      }), W.append(ae, ce), f.append(W);
    };
    if (l.name && x("name", o("名称建议 · ") + l.name, () => {
      e("name").value = l.name, Je();
    }), l.suggested_categories && l.suggested_categories.length && x("suggested_categories", o("分类建议 · ") + l.suggested_categories.join(o("、")), () => {
      e("categories").value = l.suggested_categories.join(", "), Je();
    }), l.suggested_lookback_days && x("suggested_lookback_days", o("回看建议 · ") + l.suggested_lookback_days + o(" 天"), () => {
      e("lookback").value = l.suggested_lookback_days, Je();
    }), !f.childNodes.length) {
      const w = document.createElement("div");
      w.textContent = o("无额外建议"), f.append(w);
    }
  }
  e("topic").onchange = Z(Q), e("example").onclick = Z(async () => {
    await K("", "editor"), ee = [], H = "", j = {}, le = {}, e("suggestions").replaceChildren(), Rt(O), me();
  }), e("broaden").onclick = Z(async () => {
    e("categories").value = "", Je(), me();
  });
  async function A() {
    const l = await ne("/api/topics/draft", "POST", { intent: e("intent").value, background: e("background").value, budget: e("draftBudget").value }), f = l.draft, x = ze();
    ee = f.pending_confirmations || [], H = o("草案花费 · $") + l.cost + o(" · 请求 ") + l.requests + o(" 次"), l.warnings && l.warnings.length && (H += o(" · 契约警告 ") + l.warnings.length + o(" 条")), Rt({
      ...x,
      mode: f.mode,
      questions: f.questions,
      queries: f.queries,
      scope_contracts: f.scope_contracts || x.scope_contracts,
      exclusions: f.exclusions,
      pending_confirmations: ee
    }), j = { name: f.name, suggested_categories: f.suggested_categories, suggested_lookback_days: f.suggested_lookback_days }, le = {}, D(j), me();
  }
  e("draft").onclick = Z(A), e("save").onclick = Z(async () => {
    let l = ze();
    if (e("scheduleMode").value === "repeat" && (!Number.isInteger(l.interval_minutes) || l.interval_minutes < 30 || l.interval_minutes > 43200)) throw Error(o("监测间隔应为 30 至 43200 的整数分钟"));
    if (!l.name) throw Error(o("请填写课题名称"));
    if (!l.questions || !l.questions.length || !l.queries || !l.queries.length) {
      e("save").disabled = !0;
      try {
        await A(), l = ze();
      } finally {
        Ve();
      }
    }
    xr(l);
  });
  async function R(l, f) {
    const x = d ? await ne(y(), "PUT", { expected_revision: d.revision_id, patch: l }) : await ne("/api/topics", "POST", l);
    if (d || $e(), x.warning && (e("message").textContent = x.warning), x.contract_warnings && x.contract_warnings.length && (e("message").textContent = (x.warning ? x.warning + o("；") : "") + o("契约警告：") + x.contract_warnings.map((T) => T.message).join(o("；"))), await Tt(x.topic_id), !f) {
      M("home");
      return;
    }
    M("monitor");
    const w = await ne(y() + "/runs", "POST", { mode: "live" });
    je(w.run_id), await B(), await h();
  }
  for (const l of ["live", "fixture"])
    e(l).onclick = Z(async () => {
      const f = await ne(y() + "/runs", "POST", { mode: l });
      je(f.run_id), await B(), await h();
    });
  e("stop").onclick = Z(async () => {
    C && await ne("/api/runs/" + C + "/cancel", "POST", {}), await h();
  }), e("runs").onchange = Z(async () => {
    je(e("runs").value), await h();
  }), e("library").onclick = Z(() => Xe(!0)), e("more").onclick = Z(() => Xe(!1));
  for (const l of ["sort", "decision", "priority", "rq"])
    e(l).onchange = Z(() => Xe(!0));
  e("search").addEventListener("keydown", (l) => {
    l.key === "Enter" && Z(() => Xe(!0))();
  }), e("viewBrief").onclick = Z(async () => {
    if (!C) return;
    if (e("report").childElementCount) {
      e("report").replaceChildren(), e("viewBrief").textContent = o("查看简报");
      return;
    }
    const l = await Pt("/api/runs/" + C + "/brief");
    Rn(l), e("viewBrief").textContent = o("收起简报"), e("report").scrollIntoView({ behavior: "smooth" });
  });
  async function N(l) {
    await Qe(o("删除课题？"), o("删除课题「") + l.config.name + o("」及其论文、笔记、运行记录和配置版本？此操作不可撤销。")) && (await ne("/api/topics/" + l.topic_id, "DELETE", {}), await Tt(), M("home"));
  }
  let q = 0, U = 0, V = null, L = null;
  function re(l) {
    const f = [];
    let x = "", w = !1;
    const T = l.trim().replace(/^\|/, "").replace(/\|$/, "");
    for (const F of T) {
      if (w) {
        x += F, w = !1;
        continue;
      }
      if (F === "\\") {
        x += F, w = !0;
        continue;
      }
      if (F === "|") {
        f.push(x.trim()), x = "";
        continue;
      }
      x += F;
    }
    return f.push(x.trim()), f;
  }
  const J = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/;
  function _(l, f, x) {
    const w = document.createElement(l);
    return f && (w.className = f), x !== void 0 && (w.textContent = x), w;
  }
  function se(l, f, x) {
    const w = document.createElement("a");
    return w.href = f == null ? "https://arxiv.org/abs/" + l : "https://arxiv.org/pdf/" + l + "#page=" + (f + 1), w.target = "_blank", w.rel = "noopener", w.textContent = x, w;
  }
  function xe(l) {
    const f = { include: o("推荐阅读"), review: o("待复核"), skip: o("未推荐") }[l] || l || "—";
    return _("span", "badge " + ({ include: "b-include", review: "b-review", skip: "b-skip" }[l] || ""), f);
  }
  function Me(l) {
    return [o("满足"), o("支持"), o("明确未命中"), o("推荐阅读"), o("高价值")].includes(l) ? "v-ok" : [o("未满足"), o("相反"), o("命中排除"), o("未推荐"), o("失败"), o("已停止")].includes(l) ? "v-bad" : [o("证据不足"), o("待确认"), o("待复核"), o("延期"), o("中断"), o("部分完成")].includes(l) ? "v-warn" : "";
  }
  function Te(l) {
    return { verified: o("已核实"), unsupported: o("未核实（未获支持）"), uncited: o("未核实（未引用）"), abstract_only: o("摘要级未核实") }[l] || l || "—";
  }
  function He(l, f) {
    const x = { method: o("方法"), contribution: o("贡献"), baseline: o("基线"), metric: o("指标"), limitation: o("局限") }, w = _("div", "reading");
    w.append(_("div", "reading-head", o("阅读卡片 · ") + (l.level === "fulltext" ? o("全文") : o("摘要级")) + " · " + (l.verified ? o("已核实") : o("未全部核实"))));
    for (const T of Object.keys(x)) {
      const F = (l.fields || {})[T] || {};
      if (!F.text) {
        w.append(_("div", "reading-field missing", x[T] + o(" · 未提供")));
        continue;
      }
      const W = _("div", "reading-field");
      if (W.append(_("span", "reading-label", x[T] + " · ")), W.append(_("span", null, F.text)), W.append(_("span", F.status === "verified" ? "v-ok" : "v-warn", " · " + Te(F.status))), F.status === "verified") for (const ae of F.evidence || [])
        W.append(document.createTextNode(" ")), W.append(se(
          f,
          ae.page_index,
          ae.page_index === null || ae.page_index === void 0 ? o("摘要") : o("第 ") + (ae.page_index + 1) + o(" 页")
        ));
      w.append(W);
    }
    return w;
  }
  function Ue(l, f) {
    const x = l.paper || {}, w = _("article"), T = _("div"), F = l.recommendation || {}, W = Object.values(l.relatedness || {}).filter((G) => G !== "legacy");
    let ae = "";
    W.length && (ae += o(" · 关联 ") + W.join("/")), F.depth && (ae += o(" · 推荐深度 ") + F.depth + (F.abstract_only ? o("（仅摘要）") : "")), T.append(se(x.version, null, x.title || x.version)), T.append(
      document.createTextNode(" "),
      xe(l.decision),
      _("span", null, o(" · 优先级 ") + (l.priority || "—") + o(" · 证据 ") + (l.evidence_status || "—") + o(" · 历史比较 ") + ((l.comparison || {}).status || "—") + ae)
    ), w.append(T), l.reason && w.append(_("div", "plain", o("阅读理由 · ") + l.reason)), l.reading && Object.values(l.reading.fields || {}).some((G) => G && G.text) && w.append(He(l.reading, x.version));
    for (const [G, X] of Object.entries(l.relatedness || {}))
      X !== "core" && X !== "legacy" && w.append(_("div", "plain", o("关联（") + G + " · " + X + o("）")));
    for (const G of l.relevance || []) w.append(_("div", "plain", o("关联判断（") + G.id + " · " + G.verdict + o("）· ") + (G.reason || "")));
    const ce = {};
    for (const G of l.rule_details || []) ce[G.id] = G;
    const ye = { satisfied: o("满足"), violated: o("未满足"), unknown: o("证据不足"), not_triggered: o("不适用") };
    Object.values(l.questions || {}).forEach((G, X) => {
      (G.requirements || []).forEach((he, Se) => {
        const pe = "R" + (X + 1) + "." + (Se + 1), Ne = ce[pe] || {}, qe = ye[Ne.verdict] || Ne.verdict || "—";
        w.append(_("div", "plain " + Me(qe), o("决定性条件（") + pe + " · " + qe + o("）· ") + he + (Ne.reason ? " · " + Ne.reason : "")));
      });
    }), (l.exclusions || []).forEach((G, X) => {
      const he = "X" + (X + 1), Se = ce[he] || {}, pe = { violated: o("命中排除"), not_triggered: o("明确未命中"), unknown: o("待确认") }[Se.verdict] || Se.verdict || "—";
      w.append(_("div", "plain " + Me(pe), o("排除规则（") + he + " · " + pe + o("）· ") + G + (Se.reason ? " · " + Se.reason : "")));
    });
    for (const G of l.unresolved_gaps || []) w.append(_("div", "plain v-warn", o("待确认 · ") + G));
    for (const G of l.facts || []) {
      w.append(_("div", "plain", o("原文事实 · ") + G.statement));
      for (const X of G.evidence || []) {
        const he = (X.field || "") + (X.page_index === null || X.page_index === void 0 ? "" : o(" 第 ") + (X.page_index + 1) + o(" 页")), Se = _("blockquote", null, (X.quote || "").slice(0, 300) + ((X.quote || "").length > 300 ? "…" : "")), pe = _("button", "line-ref", he);
        pe.onclick = () => n.show(x.title, X.quote, se(x.version, X.page_index, "").href), Se.prepend(pe), w.append(Se);
      }
    }
    const De = l.comparison || {};
    for (const G of De.deltas || []) w.append(_("div", "plain", o("研究差异 · ") + G.rationale));
    for (const G of De.suggestions || []) w.append(_("div", "plain", o("建议 · ") + G.text + o(" · 条件 ") + ((G.conditions || []).join(o("；")) || "—") + o(" · 未知 ") + ((G.unknowns || []).join(o("；")) || "—")));
    for (const G of Object.values(l.history || {})) w.append(_("div", "plain", o("历史事实 · ") + G.statement + " · " + G.version));
    for (const G of (f || []).filter((X) => X.version_id === x.version)) w.append(_("div", "plain", o("人工复核 · ") + G.action + (G.note ? " · " + G.note : "")));
    for (const G of ["confirm", "exclude", "note", "restore", "retry"]) {
      const X = _("button", null, { confirm: o("确认"), exclude: o("排除"), note: o("备注"), restore: o("恢复"), retry: o("重试") }[G]);
      X.onclick = Z(async () => {
        if (G === "retry") {
          const he = await ne(y() + "/retry", "POST", { version_id: x.version });
          je(he.run_id), await B(), await h();
        } else {
          const he = G === "note" ? await Qe(o("论文备注"), x.title || x.version, !0) : null;
          if (G === "note" && !he) return;
          await ne(y() + "/reviews", "POST", { revision_id: d.revision_id, version_id: x.version, action: G, note: he }), e("message").textContent = o("已保存人工复核"), await Xe(!0);
        }
      }), w.append(X);
    }
    return w;
  }
  async function Xe(l) {
    const f = y();
    l && (q = 0, e("papers").replaceChildren());
    const x = new URLSearchParams({
      rq_id: e("rq").value,
      decision: e("decision").value,
      priority: e("priority").value,
      include_excluded: e("excluded").checked,
      q: e("search").value.trim(),
      sort: e("sort").value,
      offset: q,
      limit: 20
    });
    for (const F of ["rq_id", "decision", "priority", "q", "sort"]) x.get(F) || x.delete(F);
    const w = await ne(f + "/library?" + x), T = new URLSearchParams(location.search).get("paper");
    if (T && !w.items.some((F) => F.paper.version === T)) {
      const F = await ne(f + "/library?include_excluded=true&version_id=" + encodeURIComponent(T));
      w.items.push(...F.items);
    }
    !d || f !== y() || (U = w.total, q += w.items.length, i = l ? w.items : [...i, ...w.items], r = w.reviews, a(i.map((F) => ({ id: F.paper.version, title: F.paper.title, status: xe(F.decision).textContent, summary: F.reason }))), c(), e("more").hidden = q >= U);
  }
  async function pt() {
    const l = e("deferredPanel");
    if (l.replaceChildren(), !d) return;
    const f = await ne("/api/topics/" + d.topic_id + "/deferred");
    l.append(_("h3", null, o("延期队列 · ") + f.total + o(" 篇")));
    const x = _("button", null, o("再跑一轮"));
    if (x.onclick = Z(async () => {
      const T = await ne(y() + "/runs", "POST", { mode: "live" });
      je(T.run_id), await B(), await h();
    }), l.append(x), !f.items.length) {
      l.append(_("div", "note", o("无延期条目")));
      return;
    }
    const w = _("ul");
    for (const T of f.items) {
      const F = _("li");
      F.append(se(T.version, null, (T.title || T.version) + " ")), F.append(_("span", "note", T.version + " · " + (T.reason || "")));
      const W = _("button", null, o("重试这篇"));
      W.onclick = Z(async () => {
        const ae = await ne(y() + "/retry", "POST", { version_id: T.version });
        je(ae.run_id), await B(), await h();
      }), F.append(W), w.append(F);
    }
    l.append(w);
  }
  function ht(l) {
    if (!l.config.interval_minutes) return o("单次运行 · 本轮结束后需手动启动下一轮");
    const f = l.next_due ? new Date(l.next_due).toLocaleString(document.documentElement.lang) : o("正在安排");
    return o("持续监测 · 每 ") + l.config.interval_minutes + o(" 分钟 · 下次自动运行：") + f;
  }
  async function xn() {
    if (!d) {
      e("estimate").textContent = "", e("schedule").textContent = "";
      return;
    }
    const l = await ne("/api/topics/" + d.topic_id + "/estimate");
    e("estimate").textContent = o("预计再跑一轮 ≈ ") + (l.estimate ? "$" + l.estimate : "—") + o("（上限 $") + l.cap + o("）· 延期 ") + l.deferred_count + o(" 篇"), e("schedule").textContent = ht(d);
  }
  async function dt(l) {
    je(l), await h();
    const f = await Pt("/api/runs/" + l + "/brief");
    Rn(f), e("viewBrief").textContent = o("收起简报"), e("report").scrollIntoView({ behavior: "smooth" });
  }
  async function Ce() {
    const l = e("historyPanel");
    if (l.replaceChildren(), !d) return;
    const f = await ne("/api/topics/" + d.topic_id + "/history?limit=50");
    if (l.append(_("h3", null, o("历史运行 · ") + f.total + o(" 次"))), !f.items.length) {
      l.append(_("div", "note", o("暂无历史运行")));
      return;
    }
    const x = _("ul");
    for (const w of f.items) {
      const T = w.counts || {}, F = _("li");
      F.append(_("div", null, (w.revision_name || o("(未命名)")) + " · " + w.mode + " · " + w.status + " · $" + w.cost + o(" · 请求 ") + w.requests + o(" · 核查 ") + (T.verified || 0) + o(" / 延期 ") + (T.deferred || 0) + (T.error ? o(" / 失败 ") + (T.error || 0) : ""))), F.append(_("div", "note", w.started + " → " + (w.ended || "—") + " · " + w.id));
      const W = _("button", null, o("查看简报"));
      W.onclick = Z(() => dt(w.id)), F.append(W);
      const ae = _("button", null, o("按此配置再跑一轮"));
      ae.onclick = Z(async () => {
        const ye = await ne("/api/runs/" + w.id + "/continue", "POST", {});
        je(ye.run_id), await B(), await h(), await Ce();
      }), F.append(ae);
      const ce = _("button", "danger", o("删除本轮记录"));
      ce.onclick = Z(async () => {
        await Qe(o("删除本轮记录？"), o("删除该运行及其条目、事件、请求？不可撤销。")) && (await ne("/api/runs/" + w.id, "DELETE", {}), C === w.id && je(null), await B(), await Ce(), await pt(), await xn());
      }), F.append(ce), x.append(F);
    }
    l.append(x);
  }
  async function _n() {
    try {
      if (!d) return;
      const f = (await ne("/api/topics")).find((T) => T.topic_id === d.topic_id);
      f && (d.next_due = f.next_due, e("schedule").textContent = ht(f));
      const w = (await ne("/api/topics/" + d.topic_id + "/runs")).find((T) => T.status === "running");
      if (w && w.id !== C && w.id !== V) {
        V = w.id;
        const T = o("定时运行已开始：") + w.id;
        e("notice").hidden = !1, e("notice").textContent = T, "Notification" in window && (Notification.permission === "granted" ? new Notification("PaperWatch", { body: T }) : Notification.permission !== "denied" && Notification.requestPermission()), Qt === "monitor" ? (je(w.id), await B(), await h()) : await B();
      }
    } catch {
    }
  }
  const Jt = /\[([^\]]*)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\\([\\\[\]*_!`|~#])/g;
  function dn(l) {
    const f = document.createDocumentFragment();
    let x = 0, w;
    for (Jt.lastIndex = 0; w = Jt.exec(l); ) {
      if (w.index > x && f.append(document.createTextNode(l.slice(x, w.index))), w[1] !== void 0)
        if (/^https:\/\/arxiv\.org\//.test(w[2])) {
          const T = document.createElement("a");
          T.href = w[2], T.target = "_blank", T.rel = "noopener", T.textContent = w[1], f.append(T);
        } else f.append(document.createTextNode(w[1]));
      else if (w[3] !== void 0) {
        const T = document.createElement("strong");
        T.textContent = w[3], f.append(T);
      } else if (w[4] !== void 0) {
        const T = document.createElement("code");
        T.textContent = w[4], f.append(T);
      } else w[5] !== void 0 && f.append(document.createTextNode(w[5]));
      x = Jt.lastIndex;
    }
    return x < l.length && f.append(document.createTextNode(l.slice(x))), f;
  }
  function Wn(l) {
    const f = o("满足|未满足|证据不足|相反|支持|命中排除|明确未命中|待确认|推荐阅读|待复核|未推荐|高价值|延期|失败|部分完成|已停止|中断"), x = document.createTreeWalker(l, NodeFilter.SHOW_TEXT), w = [];
    let T;
    for (; T = x.nextNode(); ) w.push(T);
    for (const F of w) {
      const W = F.parentNode && F.parentNode.nodeName;
      if (W === "A" || W === "CODE") continue;
      const ae = F.nodeValue || "", ce = new RegExp("(" + f + ")", "g");
      if (!ce.test(ae)) continue;
      const ye = document.createDocumentFragment();
      let De = 0, G;
      for (ce.lastIndex = 0; G = ce.exec(ae); )
        G.index > De && ye.append(document.createTextNode(ae.slice(De, G.index))), ye.append(_("span", Me(G[1]), G[1])), De = ce.lastIndex;
      De < ae.length && ye.append(document.createTextNode(ae.slice(De))), F.parentNode.replaceChild(ye, F);
    }
  }
  function Rn(l, f = e("report")) {
    f.replaceChildren();
    const x = _("nav", "toc");
    x.append(_("strong", null, o("目录"))), f.append(x);
    let w = null, T = [];
    const F = () => {
      T = [];
    }, W = l.split(/\r?\n/);
    for (let ae = 0; ae < W.length; ae++) {
      const ce = W[ae];
      if (ce.trim() === "") {
        F();
        continue;
      }
      if (/^\s*\|.*\|\s*$/.test(ce) && ae + 1 < W.length && J.test(W[ae + 1])) {
        F();
        const G = _("table"), X = _("thead"), he = _("tr"), Se = re(ce);
        for (const qe of Se) {
          const In = _("th");
          In.append(dn(qe)), he.append(In);
        }
        X.append(he), G.append(X);
        const pe = _("tbody");
        for (ae += 2; ae < W.length && /^\s*\|.*\|\s*$/.test(W[ae]); ae++) {
          const qe = re(W[ae]), In = _("tr");
          for (let fn = 0; fn < Se.length; fn++) {
            const Yn = _("td");
            Yn.append(dn(qe[fn] || "")), In.append(Yn);
          }
          pe.append(In);
        }
        ae--, G.append(pe);
        const Ne = _("div", "table-wrap");
        Ne.append(G), (w || f).append(Ne);
        continue;
      }
      let ye;
      if (ye = /^(#{1,3})\s+(.*)$/.exec(ce)) {
        const G = ye[1].length, X = ye[2];
        if (F(), G === 1) {
          const he = _("h2");
          he.append(dn(X)), f.append(he), w = null;
        } else if (G === 2) {
          const he = document.createElement("details");
          he.open = !0;
          const Se = document.createElement("summary");
          Se.append(dn(X));
          const pe = _("div");
          he.append(Se, pe), f.append(he), w = pe;
          const Ne = _("a", null, X);
          Ne.href = "#", Ne.onclick = (qe) => {
            qe.preventDefault(), he.open = !0, he.scrollIntoView({ behavior: "smooth" });
          }, x.append(Ne);
        } else {
          const he = _("h4");
          he.append(dn(X)), (w || f).append(he);
          const Se = _("a", null, "· " + X);
          Se.href = "#", Se.onclick = (pe) => {
            pe.preventDefault(), he.scrollIntoView({ behavior: "smooth" });
          }, x.append(Se);
        }
        continue;
      }
      if (ye = /^(\s*)[-*]\s+(.*)$/.exec(ce)) {
        const G = Math.min(2, Math.floor(ye[1].length / 2)), X = ye[2];
        if (T.length > G + 1 && (T.length = G + 1), !T[G]) {
          const Se = _("ul");
          (G === 0 ? w || f : T[G - 1] && T[G - 1].lastLi || w || f).append(Se), T[G] = { ul: Se, lastLi: null };
        }
        const he = _("li");
        he.append(dn(X)), T[G].ul.append(he), T[G].lastLi = he;
        continue;
      }
      F();
      const De = _("div", "plain");
      De.append(dn(ce)), (w || f).append(De);
    }
    Wn(f);
  }
  async function Pt(l) {
    const f = await fetch(l), x = await f.text();
    if (!f.ok) throw Error(x || "HTTP " + f.status);
    return x;
  }
  setInterval(() => {
    Qt === "monitor" && C && h().catch((l) => {
      e("message").textContent = l.message;
    });
  }, 1e3), setInterval(_n, 15e3);
  let Qt = "home", nt = "papers", p = !1;
  const g = { overview: o("课题详情"), settings: o("设置"), home: o("首页"), editor: o("课题配置"), collections: o("资料库"), collection: o("课题资料库"), monitor: o("运行监控") };
  function k(l) {
    const f = d == null ? void 0 : d.topic_id;
    return l === "overview" ? "/topics/" + f + "/overview" : l === "settings" ? "/settings" : l === "editor" ? f ? "/topics/" + f + "/edit" : "/topics/new" : l === "collection" ? "/topics/" + f + "/library/" + nt : l === "monitor" ? f ? "/topics/" + f + "/monitor" : "/monitor" : l === "collections" ? "/library" : "/home";
  }
  function M(l, f = !0) {
    clearTimeout(ve), te++, f && location.pathname !== k(l) && En.push(k(l)), Qt = l, si(), l === "settings" && ai();
    for (const x of ["home", "collections", "editor", "monitor", "settings", "overview"]) e(x).hidden = x !== l;
    e("topicPicker").hidden = l !== "monitor", e("libraryNav").hidden = l !== "collection", e("openImport").hidden = l !== "collection" || nt !== "notes", e("libraryName").textContent = (d == null ? void 0 : d.config.name) || o("资料库"), e("editorTitle").textContent = o(d ? "修改课题配置" : "创建课题"), e("paperPanel").hidden = l !== "collection" || nt !== "papers", e("notesSection").hidden = l !== "collection" || nt !== "notes", e("qaPanel").hidden = l !== "collection" || nt !== "qa", e("meetingsPanel").hidden = l !== "collection" || nt !== "meetings", e("meetingsTab").classList.toggle("active", nt === "meetings"), e("qaTab").classList.toggle("active", nt === "qa"), e("notesTab").classList.toggle("active", nt === "notes"), e("papersTab").classList.toggle("active", nt === "papers"), document.querySelectorAll("aside [data-page]").forEach((x) => x.classList.toggle("active", x.dataset.page === ({ collection: "collections", editor: "home", overview: "home" }[l] || l))), e("crumb").textContent = o("工作台　/　") + g[l], window.scrollTo(0, 0);
  }
  async function Y() {
    const l = d, f = l.config, x = e("overview"), w = _("header"), T = _("button", null, o("修改配置"));
    T.onclick = Z(() => K(l.topic_id, "editor")), w.append(_("h1", null, f.name), T), x.replaceChildren(w, _("p", null, f.intent)), f.background && x.append(_("h2", null, o("研究背景")), _("p", null, f.background));
    const F = _("ul");
    for (const pe of f.questions) F.append(_("li", null, pe.text));
    x.append(_("h2", null, o("研究问题")), F);
    const W = _("details");
    W.append(_("summary", null, o("研究设置")));
    for (const [pe, Ne] of [[o("分类范围"), f.categories.join(o("、")) || o("全部")], [o("种子版本"), f.seeds.join(o("、")) || o("无")], [o("回看天数"), f.lookback_days], [o("每轮预算"), "$" + f.max_cost]])
      W.append(_("p", null, pe + " · " + Ne));
    x.append(W, _("h2", null, o("监测进展")), _("p", null, ht(l)));
    const ae = _("button", null, o("查看运行"));
    ae.onclick = Z(() => K(l.topic_id, "monitor")), x.append(ae);
    const ce = y(), [ye, De, G] = await Promise.all([ne(ce + "/runs"), ne(ce + "/library?limit=1&include_excluded=true"), ne(ce + "/documents")]);
    if (d !== l || Qt !== "overview") return;
    ye.length && x.append(_("p", null, o("最近一轮 · ") + lr(ye[0].status) + " · " + new Date(ye[0].ended || ye[0].started).toLocaleString(document.documentElement.lang))), x.append(_("h2", null, o("课题资料库")));
    for (const [pe, Ne] of [["papers", o("论文（") + De.total + o("）")], ["notes", o("资料（") + G.length + o("）")], ["qa", o("课题问答")], ["meetings", o("组会简报")]]) {
      const qe = _("a", "overview-tab", Ne);
      qe.href = "/topics/" + l.topic_id + "/library/" + pe, x.append(qe);
    }
    x.append(_("h2", null, o("最近研究简报")));
    const X = ye.find((pe) => ["completed", "partial"].includes(pe.status));
    if (!X) {
      x.append(_("p", "note", o("尚未生成研究简报")));
      return;
    }
    const he = await Pt("/api/runs/" + X.id + "/brief");
    if (d !== l || Qt !== "overview") return;
    const Se = _("div");
    x.append(Se), Rn(he, Se);
  }
  async function K(l, f, x = "papers", w = !0) {
    e("topic").value = l, await Q(), nt = x, M(f, w), f === "editor" && !d && at(), f === "overview" && await Y(), f === "collection" && (x === "notes" ? await ct() : x === "qa" ? await Xt() : x === "meetings" ? await Ee() : await Xe(!0)), f === "monitor" && e("runs").options.length > 1 && (je(e("runs").options[1].value), e("runs").value = C, await h());
  }
  document.addEventListener("click", (l) => {
    for (const f of document.querySelectorAll("#topicCards .topic-more[open]"))
      f.contains(l.target) || (f.open = !1);
  }), document.addEventListener("keydown", (l) => {
    if (l.key !== "Escape") return;
    const f = document.querySelector("#topicCards .topic-more[open]");
    f && (f.open = !1, f.querySelector("summary").focus());
  });
  function ge(l) {
    if (!l.open) return;
    const f = l.querySelector(".topic-menu"), x = l.getBoundingClientRect(), w = x.right + f.offsetWidth + 12 > document.documentElement.clientWidth;
    f.classList.toggle("below", w), f.classList.toggle("above", (w ? x.bottom : x.top) + f.offsetHeight > window.innerHeight && x.top >= f.offsetHeight);
  }
  window.addEventListener("resize", () => document.querySelectorAll(".topic-more[open]").forEach(ge));
  function oe() {
    for (const [f, x] of [["topicCards", "home"], ["collectionCards", "collections"]]) {
      const w = e(f);
      w.replaceChildren(), m.length || w.append(_("p", "card", o("暂无课题，请先在首页创建课题。")));
      for (const T of m) {
        let ce = function(De, G, X, he = ae) {
          const Se = _("button", X, De);
          Se.onclick = Z(G), he.append(Se);
        };
        var l = ce;
        const F = _("article", "card row"), W = _("a"), ae = _("div");
        W.append(_("h3", null, T.config.name), _("small", null, T.config.intent));
        const ye = x === "home";
        if (W.href = "/topics/" + T.topic_id + (ye ? "/overview" : "/library/papers"), W.className = "topic-overview-link", W.setAttribute("aria-label", o(ye ? "查看详情：" : "查看资料库：") + T.config.name), W.onclick = (De) => {
          De.ctrlKey || De.metaKey || De.shiftKey || De.altKey || (De.preventDefault(), Z(() => K(T.topic_id, ye ? "overview" : "collection"))());
        }, F.append(W), ye) {
          ae.className = "topic-actions", ce(o("查看运行"), () => K(T.topic_id, "monitor"), "primary"), F.className = "card home-topic";
          const De = _("details", "topic-more"), G = _("summary", null, "⋯"), X = _("div", "topic-menu");
          G.setAttribute("aria-label", o("更多操作")), G.title = o("更多操作"), De.append(G, X), ae.append(De), De.ontoggle = () => ge(De), X.onclick = () => {
            De.open = !1;
          }, ce(o("组会简报"), () => K(T.topic_id, "collection", "meetings"), null, X), ce(o("课题问答"), () => K(T.topic_id, "collection", "qa"), null, X), ce(o("修改配置"), () => K(T.topic_id, "editor"), null, X), ce(o("删除课题"), () => N(T), "danger", X), F.append(ae);
        }
        w.append(F);
      }
    }
  }
  document.querySelectorAll("[data-page]").forEach((l) => l.onclick = Z(async () => {
    if (l.dataset.page === "monitor" && m.length) {
      await K((d == null ? void 0 : d.topic_id) || m[0].topic_id, "monitor");
      return;
    }
    M(l.dataset.page);
  })), e("newTopic").onclick = Z(() => K("", "editor")), e("topic").onchange = Z(() => K(e("topic").value, "monitor")), e("papersTab").onclick = Z(async () => {
    nt = "papers", M("collection"), await Xe(!0);
  }), e("notesTab").onclick = Z(async () => {
    nt = "notes", M("collection"), await ct();
  }), e("qaTab").onclick = Z(async () => {
    nt = "qa", M("collection"), await Xt();
  }), e("meetingsTab").onclick = Z(async () => {
    nt = "meetings", M("collection"), await Ee();
  });
  let ve, te = 0;
  function fe(l) {
    const f = _("article", "card"), x = new Date(l.due).toLocaleString(document.documentElement.lang);
    if (f.append(_("h3", null, x + " · " + (l.delivered ? o("已交付") : o("待交付")))), !l.delivered) {
      f.append(_("p", null, o("最多推荐 ") + l.max_papers + o(" 篇")));
      const w = _("button", null, o("取消计划")), T = d.topic_id;
      return w.onclick = Z(async () => {
        await ne("/api/topics/" + T + "/meeting-briefs/" + l.id, "DELETE", {}), (d == null ? void 0 : d.topic_id) === T && !e("meetingsPanel").hidden && await Ee();
      }), f.append(w), f;
    }
    f.append(_("p", null, l.content.summary + o(" 生成于 ") + new Date(l.delivered).toLocaleString(document.documentElement.lang)));
    for (const w of l.content.papers) {
      if (f.append(
        _("h4", null, w.title),
        _("p", null, o("研究问题 · ") + w.questions.join(" / ")),
        _("p", null, o("入选依据 · ") + w.reason)
      ), w.source_url) {
        const F = _("a", null, o("查看资料原文"));
        F.href = w.source_url, f.append(F);
      } else f.append(se(w.version, w.page_index, w.page_index == null ? o("先读摘要") : o("先读第 ") + (w.page_index + 1) + o(" 页")));
      const T = _("button", null, o("查看原文摘录"));
      T.onclick = () => n.show(w.title, w.quote, w.source_url || se(w.version, w.page_index, "").href), f.append(T);
    }
    return f;
  }
  async function Ee() {
    const l = d == null ? void 0 : d.topic_id, f = ++te;
    if (clearTimeout(ve), !!l)
      try {
        const x = await ne("/api/topics/" + l + "/meeting-briefs");
        if (f !== te) return;
        e("meetingList").replaceChildren(...x.map(fe)), x.length || e("meetingList").append(_("p", "note", o("尚未安排组会简报。")));
        const w = x.filter((T) => !T.delivered);
        if (w.length) {
          const T = Math.min(...w.map((F) => new Date(F.due).getTime() - Date.now()));
          ve = setTimeout(Ee, Math.max(3e3, Math.min(T, 36e5)));
        }
      } catch (x) {
        if (f !== te) return;
        e("meetingStatus").textContent = x.message, ve = setTimeout(Ee, 1e4);
      }
  }
  e("meetingForm").onsubmit = async (l) => {
    l.preventDefault();
    const f = d == null ? void 0 : d.topic_id;
    if (f) {
      if (!e("meetingDue").value) {
        e("meetingStatus").textContent = o("请选择交付时间。"), (e("meetingDueDisplay") || e("meetingDue")).focus();
        return;
      }
      e("meetingSave").disabled = !0;
      try {
        await ne("/api/topics/" + f + "/meeting-briefs", "POST", {
          due: new Date(e("meetingDue").value).toISOString(),
          max_papers: Number(e("meetingMax").value)
        }), (d == null ? void 0 : d.topic_id) === f && !e("meetingsPanel").hidden && (e("meetingStatus").textContent = o("已安排交付。"), await Ee());
      } catch (x) {
        (d == null ? void 0 : d.topic_id) === f && (e("meetingStatus").textContent = x.message);
      } finally {
        e("meetingSave").disabled = !1;
      }
    }
  };
  const xt = /* @__PURE__ */ new Set();
  let mt = 0;
  function Pn(l) {
    const f = _("article", "card"), x = l.answer;
    if (f.append(_("h3", null, l.question)), !x) {
      const w = { running: o("正在作答"), error: o("作答失败"), cancelled: o("已取消"), interrupted: o("运行中断") };
      return f.append(_("p", null, l.error || w[l.status] || l.status)), f;
    }
    f.append(_("strong", null, { answered: o("有证据支持"), conflict: o("来源结论有分歧"), insufficient: o("证据不足") }[x.status]));
    for (const w of x.points) {
      f.append(_("p", null, w.text));
      for (const T of w.citations) {
        const F = _("details"), W = T.page ? o("第 ") + T.page + o(" 页") : T.source_url.startsWith("/") ? o("资料原文") : T.field === "title" ? o("标题") : o("摘要");
        F.append(_("summary", null, T.title + " · " + W), _("blockquote", null, T.quote));
        const ae = _("a", null, o("打开论文原文"));
        ae.href = T.source_url, ae.target = "_blank", ae.rel = "noopener noreferrer";
        const ce = _("button", null, T.title + " · " + W);
        ce.onclick = () => n.show(ce.textContent, T.quote, T.source_url), f.append(ce);
      }
    }
    return x.gap && f.append(_("p", null, x.gap)), f.append(_("small", null, o("模型请求 ") + l.requests + o(" 次 · 估算费用 $") + l.cost)), f;
  }
  async function Xt() {
    const l = d == null ? void 0 : d.topic_id, f = ++mt;
    if (!l) return;
    e("qaSubmit").disabled = xt.has(l);
    const x = await ne("/api/topics/" + l + "/qa");
    f !== mt || (d == null ? void 0 : d.topic_id) !== l || (e("qaAnswers").replaceChildren(...x.map(Pn)), x.length || e("qaAnswers").append(_("p", "note", o("当前课题配置还没有问答记录。"))));
  }
  e("qaForm").onsubmit = async (l) => {
    l.preventDefault();
    const f = d == null ? void 0 : d.topic_id, x = e("qaQuestion").value.trim();
    if (!(!f || !x || xt.has(f))) {
      xt.add(f), e("qaSubmit").disabled = !0, e("qaStatus").textContent = o("正在检索论文并核对引用…");
      try {
        await ne("/api/topics/" + f + "/qa", "POST", { question: x, budget: e("qaBudget").value }), (d == null ? void 0 : d.topic_id) === f && (e("qaQuestion").value = "", e("qaStatus").textContent = o("问答已保存。"));
      } catch (w) {
        (d == null ? void 0 : d.topic_id) === f && (e("qaStatus").textContent = w.message);
      } finally {
        if (xt.delete(f), (d == null ? void 0 : d.topic_id) === f) {
          e("qaSubmit").disabled = !1;
          try {
            await Xt();
          } catch (w) {
            e("qaStatus").textContent = w.message;
          }
        }
      }
    }
  };
  function xr(l) {
    const f = e("reviewItems");
    f.replaceChildren(_("p", null, l.name));
    for (const T of l.questions) f.append(_("p", null, T.rq_id + " · " + T.text));
    const x = l.pending_confirmations || [], w = [];
    for (const T of x) {
      const F = _("fieldset"), W = _("input"), ae = [];
      F.append(_("legend", null, T)), W.hidden = !0, W.placeholder = o("填写回答"), W.maxLength = 300, W.setAttribute("aria-label", o("其他回答"));
      for (const ye of [o("确认"), o("否认"), o("其他回答")]) {
        const De = _("label", "choice"), G = _("input");
        G.type = "radio", G.name = "answer" + w.length, G.value = ye, G.required = !0, G.onchange = () => {
          W.hidden = ye !== o("其他回答"), W.required = !W.hidden, W.hidden || W.focus();
        }, De.append(G, document.createTextNode(ye)), F.append(De), ae.push(G);
      }
      const ce = Object.hasOwn(le, T) ? le[T] : null;
      if (ce) {
        for (const ye of ae) ye.checked = ye.value === ce.choice;
        W.value = ce.text, W.hidden = ce.choice !== o("其他回答"), W.required = !W.hidden;
      }
      F.oninput = () => {
        var ye;
        le = { ...le, [T]: { choice: (ye = ae.find((De) => De.checked)) == null ? void 0 : ye.value, text: W.value } }, me();
      }, F.append(W), f.append(F), w.push({ question: T, choices: ae, answer: W });
    }
    x.length || f.append(_("p", null, o("当前配置没有待确认项。"))), e("reviewCost").textContent = (l.interval_minutes ? o("持续监测：每 ") + l.interval_minutes + o(" 分钟运行一轮，保存后生效。") : o("单次运行。")) + o("每轮费用上限 $") + l.max_cost, e("reviewDialog").showModal(), e("revise").onclick = () => e("reviewDialog").close(), e("reviewForm").onsubmit = async (T) => {
      T.preventDefault();
      const F = T.submitter;
      F.disabled = !0, w.length && (l.clarifications = w.map(({ question: W, choices: ae, answer: ce }) => {
        const ye = ae.find((De) => De.checked).value;
        return { question: W, answer: ye === o("其他回答") ? ce.value.trim() : ye };
      })), l.pending_confirmations = [];
      try {
        await R(l, F.value === "start");
      } catch (W) {
        e("message").textContent = W.message;
      } finally {
        F.disabled = !1, e("reviewDialog").close();
      }
    };
  }
  let jt;
  function ai() {
    const l = jt.nickname || jt.email;
    e("displayName").textContent = l, e("accountMenuButton").title = l, e("avatar").textContent = Array.from(l)[0].toLocaleUpperCase(), e("profileEmail").value = jt.email;
    for (const f of ["nickname", "affiliation", "interests"]) e(f).value = jt[f];
  }
  function si() {
    e("accountMenu").hidden = !0, e("accountMenuButton").setAttribute("aria-expanded", "false");
  }
  e("accountMenuButton").onclick = () => {
    const l = e("accountMenu");
    l.hidden = !l.hidden, e("accountMenuButton").setAttribute("aria-expanded", String(!l.hidden));
  }, document.addEventListener("click", (l) => {
    l.target.closest(".account-box") || si();
  }), document.addEventListener("keydown", (l) => {
    l.key === "Escape" && !e("accountMenu").hidden && (si(), e("accountMenuButton").focus());
  }), e("openPassword").onclick = () => {
    e("message").textContent = "", e("passwordDialog").showModal();
  }, e("cancelPassword").onclick = () => e("passwordDialog").close(), e("passwordDialog").onclose = () => {
    e("passwordForm").reset(), e("passwordStatus").textContent = "";
  }, e("passwordDialog").oncancel = (l) => {
    e("cancelPassword").disabled && l.preventDefault();
  }, e("passwordForm").onsubmit = async (l) => {
    l.preventDefault();
    const f = l.currentTarget, x = l.submitter, w = e("passwordStatus"), { current_password: T, new_password: F, confirmation: W } = Object.fromEntries(new FormData(f));
    if (F !== W) {
      w.textContent = o("两次输入的新密码不一致"), f.elements.confirmation.focus();
      return;
    }
    x.disabled = !0, e("cancelPassword").disabled = !0;
    try {
      await ne("/api/account/password", "PUT", { current_password: T, new_password: F }), e("passwordDialog").close(), e("message").textContent = o("密码已更新");
    } catch (ae) {
      w.textContent = ae.message;
    } finally {
      x.disabled = !1, e("cancelPassword").disabled = !1;
    }
  }, e("profileForm").onsubmit = async (l) => {
    l.preventDefault();
    try {
      jt = await ne("/api/account/profile", "PUT", { nickname: e("nickname").value, affiliation: e("affiliation").value, interests: e("interests").value }), ai(), e("message").textContent = o("资料已保存");
    } catch (f) {
      e("message").textContent = f.message;
    }
  }, e("deleteAccount").onclick = () => {
    e("deletionForm").reset(), e("deletionError").textContent = "", e("deletionDialog").showModal();
  }, e("cancelDeletion").onclick = () => e("deletionDialog").close(), e("deletionForm").onsubmit = async (l) => {
    l.preventDefault();
    const f = l.submitter;
    f.disabled = !0;
    try {
      await ne("/api/account", "DELETE", { password: e("deletionPassword").value }), $e(), location.replace("/login");
    } catch (x) {
      e("deletionError").textContent = x.message;
    } finally {
      f.disabled = !1;
    }
  };
  let Un = !1, li = !1;
  function qi(l, f = !0) {
    const x = l ? "/register" : "/login";
    f && location.pathname !== x && En.push(x + location.search), p = l, e("accountError").textContent = "", e("accountSwitch").textContent = o(l ? "返回登录" : "注册"), e("accountTitle").textContent = o(l ? "注册" : "登录"), e("accountHint").textContent = l ? Un ? "" : o("注册后可管理本机已有的课题与资料。") : Un ? "" : o("首次使用？请选择注册创建工作区账号。"), e("password").autocomplete = l ? "new-password" : "current-password", e("accountSubmit").textContent = o(l ? "注册并进入" : "登录"), e("accountSubmit").disabled = l && Un;
  }
  e("accountSwitch").onclick = () => qi(!p);
  async function _r() {
    const l = location.pathname, f = l.match(/^\/topics\/([^/]+)\/(edit|overview|monitor|library\/(papers|notes|qa|meetings))$/);
    if (f && m.some((x) => x.topic_id === f[1])) {
      await K(f[1], f[2] === "edit" ? "editor" : f[2] === "overview" ? "overview" : f[2] === "monitor" ? "monitor" : "collection", f[3] || "papers", !1);
      return;
    }
    if (l === "/topics/new") {
      await K("", "editor", "papers", !1);
      return;
    }
    if (l === "/settings") {
      M("settings", !1);
      return;
    }
    if (l === "/library") {
      M("collections", !1);
      return;
    }
    if (l === "/monitor") {
      await K("", "monitor", "papers", !1);
      return;
    }
    l !== "/home" && await En.replace("/home"), M("home", !1);
  }
  async function ci() {
    e("passwordDialog").open && e("passwordDialog").close(), e("deletionDialog").open && e("deletionDialog").close(), e("reviewDialog").open && e("reviewDialog").close();
    const l = await ne("/api/account/status");
    Un = l.registered, e("shell").hidden = !l.authenticated, e("auth").hidden = l.authenticated;
    const f = ["/login", "/register"].includes(location.pathname);
    if (l.authenticated) {
      if (f) {
        const x = new URLSearchParams(location.search).get("next");
        await En.replace(x && /^\/(settings|home|monitor|library|topics\/[a-z0-9/-]+)$/.test(x) ? x : "/home");
      }
      jt = await ne("/api/account/profile"), ai(), await Tt(), await _r();
      return;
    }
    f || await En.replace("/login" + (location.pathname === "/" ? "" : "?next=" + encodeURIComponent(location.pathname))), qi(location.pathname === "/register", !1);
  }
  let Hi = Promise.resolve();
  window.addEventListener("popstate", () => {
    Hi = Hi.then(ci).catch((l) => {
      e("message").textContent = l.message;
    });
  }), e("accountForm").onsubmit = async (l) => {
    l.preventDefault(), e("accountSubmit").disabled = !0;
    try {
      await ne("/api/account/" + (p ? "register" : "login"), "POST", { email: e("email").value, password: e("password").value }), e("password").value = "", await ci();
    } catch (f) {
      e("accountError").textContent = f.message;
    } finally {
      e("accountSubmit").disabled = !1;
    }
  }, e("logout").onclick = Z(async () => {
    li = !0;
    try {
      await ne("/api/account/logout", "POST", {}), $e(), location.replace("/login");
    } catch (l) {
      throw li = !1, l;
    }
  }), ci().catch((l) => {
    document.body.textContent = o("工作台加载失败：") + l.message;
  });
}
async function Mh() {
  const e = ji({ render: () => Nt(il) });
  e.use(En), await En.isReady(), e.mount("#app"), await mr(), Sh();
}
Mh();
