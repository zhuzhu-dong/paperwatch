/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Rs(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const xe = {}, un = [], It = () => {
}, Zo = () => !1, Ti = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Pi = (e) => e.startsWith("onUpdate:"), Le = Object.assign, As = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Dl = Object.prototype.hasOwnProperty, he = (e, t) => Dl.call(e, t), ne = Array.isArray, en = (e) => Tn(e) === "[object Map]", Sn = (e) => Tn(e) === "[object Set]", Xs = (e) => Tn(e) === "[object Date]", le = (e) => typeof e == "function", Te = (e) => typeof e == "string", Mt = (e) => typeof e == "symbol", ye = (e) => e !== null && typeof e == "object", er = (e) => (ye(e) || le(e)) && le(e.then) && le(e.catch), tr = Object.prototype.toString, Tn = (e) => tr.call(e), Il = (e) => Tn(e).slice(8, -1), nr = (e) => Tn(e) === "[object Object]", Ts = (e) => Te(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, qn = /* @__PURE__ */ Rs(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Ml = 1e4, Oi = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((i) => {
    const s = t[i];
    return s !== void 0 ? s : (++n > Ml && (t = /* @__PURE__ */ Object.create(null), n = 1), t[i] = e(i));
  });
}, Ll = /-\w/g, xt = /* @__PURE__ */ Oi((e) => e.replace(Ll, (t) => t.slice(1).toUpperCase())), ql = /\B([A-Z])/g, hn = /* @__PURE__ */ Oi(
  (e) => e.replace(ql, "-$1").toLowerCase()
), ir = /* @__PURE__ */ Oi((e) => e.charAt(0).toUpperCase() + e.slice(1)), Ji = /* @__PURE__ */ Oi((e) => e ? `on${ir(e)}` : ""), Dt = (e, t) => !Object.is(e, t), pi = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, sr = (e, t, n, i = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: i,
    value: n
  });
}, Ps = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let Ys;
const ki = () => Ys || (Ys = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Os(e) {
  if (ne(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const i = e[n], s = Te(i) ? Bl(i) : Os(i);
      if (s)
        for (const r in s)
          t[r] = s[r];
    }
    return t;
  } else if (Te(e) || ye(e))
    return e;
}
const $l = /;(?![^(]*\))/g, Fl = /:([^]+)/, jl = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Bl(e) {
  const t = {};
  return e.replace(jl, (n) => n.startsWith("/*") ? "" : n).split($l).forEach((n) => {
    if (n) {
      const i = n.split(Fl);
      i.length > 1 && (t[i[0].trim()] = i[1].trim());
    }
  }), t;
}
function ks(e) {
  let t = "";
  if (Te(e))
    t = e;
  else if (ne(e))
    for (let n = 0; n < e.length; n++) {
      const i = ks(e[n]);
      i && (t += i + " ");
    }
  else if (ye(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const Vl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Ul = /* @__PURE__ */ Rs(Vl);
function or(e) {
  return !!e || e === "";
}
function Hl(e, t, n) {
  if (e.length !== t.length) return !1;
  let i = !0;
  for (let s = 0; i && s < e.length; s++)
    i = Pn(e[s], t[s], n);
  return i;
}
function Zs(e, t, n) {
  if (e.size !== t.size) return !1;
  const i = Array.from(t), s = new Uint8Array(i.length);
  for (const r of e) {
    let a = -1;
    for (let c = 0; c < i.length; c++)
      if (!s[c] && Pn(r, i[c], n)) {
        a = c;
        break;
      }
    if (a < 0) return !1;
    s[a] = 1;
  }
  return !0;
}
function Kl(e, t, n) {
  let i = en(e), s = en(t);
  if (i || s || (i = Sn(e), s = Sn(t), i || s))
    return i && s ? Zs(e, t, n) : !1;
  const r = Object.keys(e).length, a = Object.keys(t).length;
  if (r !== a)
    return !1;
  for (const c in e) {
    const u = he(e, c), v = he(t, c);
    if (u && !v || !u && v || !Pn(e[c], t[c], n))
      return !1;
  }
  return to(e) === to(t);
}
function eo(e, t, n, i) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, r] = n;
  if (s.has(e) || r.has(t))
    return s.get(e) === t && r.get(t) === e;
  s.set(e, t), r.set(t, e);
  const a = i(e, t, n);
  return s.delete(e), r.delete(t), a;
}
function Pn(e, t, n) {
  if (e === t) return !0;
  let i = Xs(e), s = Xs(t);
  return i || s ? i && s ? e.getTime() === t.getTime() : !1 : (i = Mt(e), s = Mt(t), i || s ? e === t : (i = ne(e), s = ne(t), i || s ? i && s ? eo(e, t, n, Hl) : !1 : (i = ye(e), s = ye(t), i || s ? !i || !s ? !1 : eo(e, t, n, Kl) : String(e) === String(t))));
}
function rr(e, t) {
  return e.findIndex((n) => Pn(n, t));
}
function to(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Tn(e) : String(e);
}
const lr = (e) => !!(e && e.__v_isRef === !0), A = (e) => Te(e) ? e : e == null ? "" : ne(e) || ye(e) && (e.toString === tr || !le(e.toString)) ? lr(e) ? A(e.value) : JSON.stringify(e, ar, 2) : String(e), ar = (e, t) => lr(t) ? ar(e, t.value) : en(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [i, s], r) => (n[zi(i, r) + " =>"] = s, n),
    {}
  )
} : Sn(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => zi(n))
} : Mt(t) ? zi(t) : ye(t) && !ne(t) && !nr(t) ? String(t) : t, zi = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Mt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Be;
class Wl {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && Be && (Be.active ? (this.parent = Be, this.index = (Be.scopes || (Be.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let t, n;
      if (this.scopes) {
        const i = this.scopes.slice();
        for (t = 0, n = i.length; t < n; t++)
          i[t].pause();
      }
      for (t = 0, n = this.effects.length; t < n; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, n;
      if (this.scopes) {
        const s = this.scopes.slice();
        for (t = 0, n = s.length; t < n; t++)
          s[t].resume();
      }
      const i = this.effects.slice();
      for (t = 0, n = i.length; t < n; t++)
        i[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = Be;
      try {
        return Be = this, t();
      } finally {
        Be = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Be, Be = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Be === this)
        Be = this.prevScope;
      else {
        let t = Be;
        for (; t; ) {
          if (t.prevScope === this) {
            t.prevScope = this.prevScope;
            break;
          }
          t = t.prevScope;
        }
      }
      this.prevScope = void 0;
    }
  }
  stop(t) {
    if (this._active) {
      this._active = !1;
      let n, i;
      for (n = 0, i = this.effects.length; n < i; n++)
        this.effects[n].stop();
      for (this.effects.length = 0, n = 0, i = this.cleanups.length; n < i; n++)
        this.cleanups[n]();
      if (this.cleanups.length = 0, this.scopes) {
        const s = this.scopes.slice();
        for (n = 0, i = s.length; n < i; n++)
          s[n].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const s = this.parent.scopes.pop();
        s && s !== this && (this.parent.scopes[this.index] = s, s.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function Gl() {
  return Be;
}
let Ce;
const Qi = /* @__PURE__ */ new WeakSet();
class cr {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Be && (Be.active ? Be.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Qi.has(this) && (Qi.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || dr(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, no(this), fr(this);
    const t = Ce, n = Ct;
    Ce = this, Ct = !0;
    try {
      return this.fn();
    } finally {
      pr(this), Ce = t, Ct = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Is(t);
      this.deps = this.depsTail = void 0, no(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Qi.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    ds(this) && this.run();
  }
  get dirty() {
    return ds(this);
  }
}
let ur = 0, $n, Fn;
function dr(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Fn, Fn = e;
    return;
  }
  e.next = $n, $n = e;
}
function Ns() {
  ur++;
}
function Ds() {
  if (--ur > 0)
    return;
  if (Fn) {
    let t = Fn;
    for (Fn = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; $n; ) {
    let t = $n;
    for ($n = void 0; t; ) {
      const n = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (i) {
          e || (e = i);
        }
      t = n;
    }
  }
  if (e) throw e;
}
function fr(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function pr(e) {
  let t, n = e.depsTail, i = n;
  for (; i; ) {
    const s = i.prevDep;
    i.version === -1 ? (i === n && (n = s), Is(i), Jl(i)) : t = i, i.dep.activeLink = i.prevActiveLink, i.prevActiveLink = void 0, i = s;
  }
  e.deps = t, e.depsTail = n;
}
function ds(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (hr(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function hr(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Wn) || (e.globalVersion = Wn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ds(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = Ce, i = Ct;
  Ce = e, Ct = !0;
  try {
    fr(e);
    const s = e.fn(e._value);
    (t.version === 0 || Dt(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    Ce = n, Ct = i, pr(e), e.flags &= -3;
  }
}
function Is(e, t = !1) {
  const { dep: n, prevSub: i, nextSub: s } = e;
  if (i && (i.nextSub = s, e.prevSub = void 0), s && (s.prevSub = i, e.nextSub = void 0), n.subs === e && (n.subs = i, !i && n.computed)) {
    n.computed.flags &= -5;
    for (let r = n.computed.deps; r; r = r.nextDep)
      Is(r, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Jl(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let Ct = !0;
const mr = [];
function Lt() {
  mr.push(Ct), Ct = !1;
}
function qt() {
  const e = mr.pop();
  Ct = e === void 0 ? !0 : e;
}
function no(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = Ce;
    Ce = void 0;
    try {
      t();
    } finally {
      Ce = n;
    }
  }
}
let Wn = 0;
class zl {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Ms {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!Ce || !Ct || Ce === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== Ce)
      n = this.activeLink = new zl(Ce, this), Ce.deps ? (n.prevDep = Ce.depsTail, Ce.depsTail.nextDep = n, Ce.depsTail = n) : Ce.deps = Ce.depsTail = n, gr(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const i = n.nextDep;
      i.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = i), n.prevDep = Ce.depsTail, n.nextDep = void 0, Ce.depsTail.nextDep = n, Ce.depsTail = n, Ce.deps === n && (Ce.deps = i);
    }
    return n;
  }
  trigger(t) {
    this.version++, Wn++, this.notify(t);
  }
  notify(t) {
    Ns();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Ds();
    }
  }
}
function gr(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let i = t.deps; i; i = i.nextDep)
        gr(i);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const fs = /* @__PURE__ */ new WeakMap(), fn = /* @__PURE__ */ Symbol(
  ""
), ps = /* @__PURE__ */ Symbol(
  ""
), Gn = /* @__PURE__ */ Symbol(
  ""
);
function Ge(e, t, n) {
  if (Ct && Ce) {
    let i = fs.get(e);
    i || fs.set(e, i = /* @__PURE__ */ new Map());
    let s = i.get(n);
    s || (i.set(n, s = new Ms()), s.map = i, s.key = n), s.track();
  }
}
function Ht(e, t, n, i, s, r) {
  const a = fs.get(e);
  if (!a) {
    Wn++;
    return;
  }
  const c = (u) => {
    u && u.trigger();
  };
  if (Ns(), t === "clear")
    a.forEach(c);
  else {
    const u = ne(e), v = u && Ts(n);
    if (u && n === "length") {
      const m = Number(i);
      a.forEach((f, w) => {
        (w === "length" || w === Gn || !Mt(w) && w >= m) && c(f);
      });
    } else
      switch ((n !== void 0 || a.has(void 0)) && c(a.get(n)), v && c(a.get(Gn)), t) {
        case "add":
          u ? v && c(a.get("length")) : (c(a.get(fn)), en(e) && c(a.get(ps)));
          break;
        case "delete":
          u || (c(a.get(fn)), en(e) && c(a.get(ps)));
          break;
        case "set":
          en(e) && c(a.get(fn));
          break;
      }
  }
  Ds();
}
function yn(e) {
  const t = /* @__PURE__ */ _e(e);
  return t === e || (Ge(t, "iterate", Gn), /* @__PURE__ */ _t(e)) ? t : /* @__PURE__ */ $t(e) ? /* @__PURE__ */ tn(e) ? t.map((n) => nn(yt(n))) : t.map(nn) : t.map(yt);
}
function Ni(e) {
  return Ge(e = /* @__PURE__ */ _e(e), "iterate", Gn), e;
}
function Ot(e, t) {
  return /* @__PURE__ */ $t(e) ? nn(/* @__PURE__ */ tn(e) ? yt(t) : t) : yt(t);
}
const Ql = {
  __proto__: null,
  [Symbol.iterator]() {
    return Xi(this, Symbol.iterator, (e) => Ot(this, e));
  },
  concat(...e) {
    return yn(this).concat(
      ...e.map((t) => ne(t) ? yn(t) : t)
    );
  },
  entries() {
    return Xi(this, "entries", (e) => (e[1] = Ot(this, e[1]), e));
  },
  every(e, t) {
    return jt(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return jt(
      this,
      "filter",
      e,
      t,
      (n) => n.map((i) => Ot(this, i)),
      arguments
    );
  },
  find(e, t) {
    return jt(
      this,
      "find",
      e,
      t,
      (n) => Ot(this, n),
      arguments
    );
  },
  findIndex(e, t) {
    return jt(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return jt(
      this,
      "findLast",
      e,
      t,
      (n) => Ot(this, n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return jt(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return jt(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Yi(this, "includes", e);
  },
  indexOf(...e) {
    return Yi(this, "indexOf", e);
  },
  join(e) {
    return yn(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Yi(this, "lastIndexOf", e);
  },
  map(e, t) {
    return jt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Nn(this, "pop");
  },
  push(...e) {
    return Nn(this, "push", e);
  },
  reduce(e, ...t) {
    return so(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return so(this, "reduceRight", e, t);
  },
  shift() {
    return Nn(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return jt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Nn(this, "splice", e);
  },
  toReversed() {
    return yn(this).toReversed();
  },
  toSorted(e) {
    return yn(this).toSorted(e);
  },
  toSpliced(...e) {
    return yn(this).toSpliced(...e);
  },
  unshift(...e) {
    return Nn(this, "unshift", e);
  },
  values() {
    return Xi(this, "values", (e) => Ot(this, e));
  }
};
function Xi(e, t, n) {
  const i = Ni(e), s = i[t], r = s.call(i);
  if (i !== e && !/* @__PURE__ */ _t(e)) {
    if (r[Symbol.toStringTag] === "Array Iterator") {
      const a = Object.create(Object.getPrototypeOf(r));
      return a.next = () => io(r.next(), n), s !== vr[t] && Object.defineProperties(a, {
        return: {
          get() {
            const c = r.return;
            return typeof c == "function" ? c.bind(r) : c;
          }
        },
        throw: {
          get() {
            const c = r.throw;
            return typeof c == "function" ? c.bind(r) : c;
          }
        }
      }), a;
    }
    r._next = r.next, r.next = () => io(r._next(), n);
  }
  return r;
}
function io(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const vr = Array.prototype;
function jt(e, t, n, i, s, r) {
  const a = Ni(e), c = a !== e && !/* @__PURE__ */ _t(e), u = a[t];
  if (u !== vr[t]) {
    const f = u.apply(e, r);
    return c ? yt(f) : f;
  }
  let v = n;
  a !== e && (c ? v = function(f, w) {
    return n.call(this, Ot(e, f), w, e);
  } : n.length > 2 && (v = function(f, w) {
    return n.call(this, f, w, e);
  }));
  const m = u.call(a, v, i);
  return c && s ? s(m) : m;
}
function so(e, t, n, i) {
  const s = Ni(e), r = s !== e && !/* @__PURE__ */ _t(e);
  let a = n, c = !1;
  s !== e && (r ? (c = i.length === 0, a = function(v, m, f) {
    return c && (c = !1, v = Ot(e, v)), n.call(this, v, Ot(e, m), f, e);
  }) : n.length > 3 && (a = function(v, m, f) {
    return n.call(this, v, m, f, e);
  }));
  const u = s[t](a, ...i);
  return c ? Ot(e, u) : u;
}
function Yi(e, t, n) {
  const i = /* @__PURE__ */ _e(e);
  Ge(i, "iterate", Gn);
  const s = i[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ $s(n[0]) ? (n[0] = /* @__PURE__ */ _e(n[0]), i[t](...n)) : s;
}
function Nn(e, t, n = []) {
  Lt(), Ns();
  const i = (/* @__PURE__ */ _e(e))[t].apply(e, n);
  return Ds(), qt(), i;
}
const Xl = /* @__PURE__ */ Rs("__proto__,__v_isRef,__isVue"), _r = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Mt)
);
function Yl(e) {
  Mt(e) || (e = String(e));
  const t = /* @__PURE__ */ _e(this);
  return Ge(t, "has", e), t.hasOwnProperty(e);
}
class yr {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, i) {
    if (n === "__v_skip") return t.__v_skip;
    const s = this._isReadonly, r = this._isShallow;
    if (n === "__v_isReactive")
      return !s;
    if (n === "__v_isReadonly")
      return s;
    if (n === "__v_isShallow")
      return r;
    if (n === "__v_raw")
      return i === (s ? r ? aa : Cr : r ? xr : wr).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(i) ? t : void 0;
    const a = ne(t);
    if (!s) {
      let u;
      if (a && (u = Ql[n]))
        return u;
      if (n === "hasOwnProperty")
        return Yl;
    }
    const c = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Je(t) ? t : i
    );
    if ((Mt(n) ? _r.has(n) : Xl(n)) || (s || Ge(t, "get", n), r))
      return c;
    if (/* @__PURE__ */ Je(c)) {
      const u = a && Ts(n) ? c : c.value;
      return s && ye(u) ? /* @__PURE__ */ ms(u) : u;
    }
    return ye(c) ? s ? /* @__PURE__ */ ms(c) : /* @__PURE__ */ ti(c) : c;
  }
}
class br extends yr {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, i, s) {
    let r = t[n];
    const a = ne(t) && Ts(n);
    if (!this._isShallow) {
      const v = /* @__PURE__ */ $t(r);
      if (!/* @__PURE__ */ _t(i) && !/* @__PURE__ */ $t(i) && (r = /* @__PURE__ */ _e(r), i = /* @__PURE__ */ _e(i)), !a && /* @__PURE__ */ Je(r) && !/* @__PURE__ */ Je(i))
        return v || (r.value = i), !0;
    }
    const c = a ? Number(n) < t.length : he(t, n), u = Reflect.set(
      t,
      n,
      i,
      /* @__PURE__ */ Je(t) ? t : s
    );
    return t === /* @__PURE__ */ _e(s) && u && (c ? Dt(i, r) && Ht(t, "set", n, i) : Ht(t, "add", n, i)), u;
  }
  deleteProperty(t, n) {
    const i = he(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && i && Ht(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const i = Reflect.has(t, n);
    return (!Mt(n) || !_r.has(n)) && Ge(t, "has", n), i;
  }
  ownKeys(t) {
    return Ge(
      t,
      "iterate",
      ne(t) ? "length" : fn
    ), Reflect.ownKeys(t);
  }
}
class Zl extends yr {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, n) {
    return !0;
  }
  deleteProperty(t, n) {
    return !0;
  }
}
const ea = /* @__PURE__ */ new br(), ta = /* @__PURE__ */ new Zl(), na = /* @__PURE__ */ new br(!0);
const hs = (e) => e, ai = (e) => Reflect.getPrototypeOf(e);
function ia(e, t, n) {
  return function(...i) {
    const s = this.__v_raw, r = /* @__PURE__ */ _e(s), a = en(r), c = e === "entries" || e === Symbol.iterator && a, u = e === "keys" && a, v = s[e](...i), m = n ? hs : t ? nn : yt;
    return !t && Ge(
      r,
      "iterate",
      u ? ps : fn
    ), Le(
      // inheriting all iterator properties
      Object.create(v),
      {
        // iterator protocol
        next() {
          const { value: f, done: w } = v.next();
          return w ? { value: f, done: w } : {
            value: c ? [m(f[0]), m(f[1])] : m(f),
            done: w
          };
        }
      }
    );
  };
}
function ci(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function sa(e, t) {
  const n = {
    get(s) {
      const r = this.__v_raw, a = /* @__PURE__ */ _e(r), c = /* @__PURE__ */ _e(s);
      e || (Dt(s, c) && Ge(a, "get", s), Ge(a, "get", c));
      const { has: u } = ai(a), v = t ? hs : e ? nn : yt;
      if (u.call(a, s))
        return v(r.get(s));
      if (u.call(a, c))
        return v(r.get(c));
      r !== a && r.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && Ge(/* @__PURE__ */ _e(s), "iterate", fn), s.size;
    },
    has(s) {
      const r = this.__v_raw, a = /* @__PURE__ */ _e(r), c = /* @__PURE__ */ _e(s);
      return e || (Dt(s, c) && Ge(a, "has", s), Ge(a, "has", c)), s === c ? r.has(s) : r.has(s) || r.has(c);
    },
    forEach(s, r) {
      const a = this, c = a.__v_raw, u = /* @__PURE__ */ _e(c), v = t ? hs : e ? nn : yt;
      return !e && Ge(u, "iterate", fn), c.forEach((m, f) => s.call(r, v(m), v(f), a));
    }
  };
  return Le(
    n,
    e ? {
      add: ci("add"),
      set: ci("set"),
      delete: ci("delete"),
      clear: ci("clear")
    } : {
      add(s) {
        const r = /* @__PURE__ */ _e(this), a = ai(r), c = /* @__PURE__ */ _e(s), u = !t && !/* @__PURE__ */ _t(s) && !/* @__PURE__ */ $t(s) ? c : s;
        return a.has.call(r, u) || Dt(s, u) && a.has.call(r, s) || Dt(c, u) && a.has.call(r, c) || (r.add(u), Ht(r, "add", u, u)), this;
      },
      set(s, r) {
        !t && !/* @__PURE__ */ _t(r) && !/* @__PURE__ */ $t(r) && (r = /* @__PURE__ */ _e(r));
        const a = /* @__PURE__ */ _e(this), { has: c, get: u } = ai(a);
        let v = c.call(a, s);
        v || (s = /* @__PURE__ */ _e(s), v = c.call(a, s));
        const m = u.call(a, s);
        return a.set(s, r), v ? Dt(r, m) && Ht(a, "set", s, r) : Ht(a, "add", s, r), this;
      },
      delete(s) {
        const r = /* @__PURE__ */ _e(this), { has: a, get: c } = ai(r);
        let u = a.call(r, s);
        u || (s = /* @__PURE__ */ _e(s), u = a.call(r, s)), c && c.call(r, s);
        const v = r.delete(s);
        return u && Ht(r, "delete", s, void 0), v;
      },
      clear() {
        const s = /* @__PURE__ */ _e(this), r = s.size !== 0, a = s.clear();
        return r && Ht(
          s,
          "clear",
          void 0,
          void 0
        ), a;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((s) => {
    n[s] = ia(s, e, t);
  }), n;
}
function Ls(e, t) {
  const n = sa(e, t);
  return (i, s, r) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? i : Reflect.get(
    he(n, s) && s in i ? n : i,
    s,
    r
  );
}
const oa = {
  get: /* @__PURE__ */ Ls(!1, !1)
}, ra = {
  get: /* @__PURE__ */ Ls(!1, !0)
}, la = {
  get: /* @__PURE__ */ Ls(!0, !1)
};
const wr = /* @__PURE__ */ new WeakMap(), xr = /* @__PURE__ */ new WeakMap(), Cr = /* @__PURE__ */ new WeakMap(), aa = /* @__PURE__ */ new WeakMap();
function ca(e) {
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
function ti(e) {
  return /* @__PURE__ */ $t(e) ? e : qs(
    e,
    !1,
    ea,
    oa,
    wr
  );
}
// @__NO_SIDE_EFFECTS__
function Sr(e) {
  return qs(
    e,
    !1,
    na,
    ra,
    xr
  );
}
// @__NO_SIDE_EFFECTS__
function ms(e) {
  return qs(
    e,
    !0,
    ta,
    la,
    Cr
  );
}
function qs(e, t, n, i, s) {
  if (!ye(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const r = s.get(e);
  if (r)
    return r;
  const a = ca(Il(e));
  if (a === 0)
    return e;
  const c = new Proxy(
    e,
    a === 2 ? i : n
  );
  return s.set(e, c), c;
}
// @__NO_SIDE_EFFECTS__
function tn(e) {
  return /* @__PURE__ */ $t(e) ? /* @__PURE__ */ tn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function $t(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function _t(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function $s(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function _e(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ _e(t) : e;
}
function ua(e) {
  return !he(e, "__v_skip") && Object.isExtensible(e) && sr(e, "__v_skip", !0), e;
}
const yt = (e) => ye(e) ? /* @__PURE__ */ ti(e) : e, nn = (e) => ye(e) ? /* @__PURE__ */ ms(e) : e;
// @__NO_SIDE_EFFECTS__
function Je(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Ve(e) {
  return Er(e, !1);
}
// @__NO_SIDE_EFFECTS__
function da(e) {
  return Er(e, !0);
}
function Er(e, t) {
  return /* @__PURE__ */ Je(e) ? e : new fa(e, t);
}
class fa {
  constructor(t, n) {
    this.dep = new Ms(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ _e(t), this._value = n ? t : yt(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, i = this.__v_isShallow || /* @__PURE__ */ _t(t) || /* @__PURE__ */ $t(t);
    t = i ? t : /* @__PURE__ */ _e(t), Dt(t, n) && (this._rawValue = t, this._value = i ? t : yt(t), this.dep.trigger());
  }
}
function C(e) {
  return /* @__PURE__ */ Je(e) ? e.value : e;
}
const pa = {
  get: (e, t, n) => t === "__v_raw" ? e : C(Reflect.get(e, t, n)),
  set: (e, t, n, i) => {
    const s = e[t];
    return /* @__PURE__ */ Je(s) && !/* @__PURE__ */ Je(n) ? (s.value = n, !0) : Reflect.set(e, t, n, i);
  }
};
function Rr(e) {
  return /* @__PURE__ */ tn(e) ? e : new Proxy(e, pa);
}
class ha {
  constructor(t, n, i) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Ms(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Wn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = i;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Ce !== this)
      return dr(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return hr(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function ma(e, t, n = !1) {
  let i, s;
  return le(e) ? i = e : (i = e.get, s = e.set), new ha(i, s, n);
}
const ui = {}, vi = /* @__PURE__ */ new WeakMap();
let an;
function ga(e, t = !1, n = an) {
  if (n) {
    let i = vi.get(n);
    i || vi.set(n, i = []), i.push(e);
  }
}
function va(e, t, n = xe) {
  const { immediate: i, deep: s, once: r, scheduler: a, augmentJob: c, call: u } = n, v = (D) => s ? D : /* @__PURE__ */ _t(D) || s === !1 || s === 0 ? Kt(D, 1) : Kt(D);
  let m, f, w, R, K = !1, V = !1;
  if (/* @__PURE__ */ Je(e) ? (f = () => e.value, K = /* @__PURE__ */ _t(e)) : /* @__PURE__ */ tn(e) ? (f = () => v(e), K = !0) : ne(e) ? (V = !0, K = e.some((D) => /* @__PURE__ */ tn(D) || /* @__PURE__ */ _t(D)), f = () => e.map((D) => {
    if (/* @__PURE__ */ Je(D))
      return D.value;
    if (/* @__PURE__ */ tn(D))
      return v(D);
    if (le(D))
      return u ? u(D, 2) : D();
  })) : le(e) ? t ? f = u ? () => u(e, 2) : e : f = () => {
    if (w) {
      Lt();
      try {
        w();
      } finally {
        qt();
      }
    }
    const D = an;
    an = m;
    try {
      return u ? u(e, 3, [R]) : e(R);
    } finally {
      an = D;
    }
  } : f = It, t && s) {
    const D = f, ee = s === !0 ? 1 / 0 : s;
    f = () => Kt(D(), ee);
  }
  const se = Gl(), X = () => {
    m.stop(), se && se.active && As(se.effects, m);
  };
  if (r && t) {
    const D = t;
    t = (...ee) => {
      try {
        return D(...ee);
      } finally {
        X();
      }
    };
  }
  let M = V ? new Array(e.length).fill(ui) : ui;
  const q = (D) => {
    if (!(!(m.flags & 1) || !m.dirty && !D))
      if (t) {
        const ee = m.run();
        if (D || s || K || (V ? ee.some((be, ce) => Dt(be, M[ce])) : Dt(ee, M))) {
          const be = an;
          Lt();
          try {
            w && w(), an = m;
            const ce = [
              ee,
              // pass undefined as the old value when it's changed for the first time
              M === ui ? void 0 : V && M[0] === ui ? [] : M,
              R
            ];
            M = ee, u ? u(t, 3, ce) : (
              // @ts-expect-error
              t(...ce)
            );
          } finally {
            an = be, qt();
          }
        }
      } else
        m.run();
  };
  return c && c(q), m = new cr(f), m.scheduler = a ? () => a(q, !1) : q, R = (D) => ga(D, !1, m), w = m.onStop = () => {
    const D = vi.get(m);
    if (D) {
      if (u)
        u(D, 4);
      else
        for (const ee of D) ee();
      vi.delete(m);
    }
  }, t ? i ? q(!0) : M = m.run() : a ? a(q.bind(null, !0), !0) : m.run(), X.pause = m.pause.bind(m), X.resume = m.resume.bind(m), X.stop = X, X;
}
function Kt(e, t = 1 / 0, n) {
  if (t <= 0 || !ye(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ Je(e))
    Kt(e.value, t, n);
  else if (ne(e))
    for (let i = 0; i < e.length; i++)
      Kt(e[i], t, n);
  else if (Sn(e) || en(e))
    e.forEach((i) => {
      Kt(i, t, n);
    });
  else if (nr(e)) {
    for (const i in e)
      Kt(e[i], t, n);
    for (const i of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, i) && Kt(e[i], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function ni(e, t, n, i) {
  try {
    return i ? e(...i) : e();
  } catch (s) {
    Di(s, t, n);
  }
}
function St(e, t, n, i) {
  if (le(e)) {
    const s = ni(e, t, n, i);
    return s && er(s) && s.catch((r) => {
      Di(r, t, n, void 0, !0);
    }), s;
  }
  if (ne(e)) {
    const s = [];
    for (let r = 0; r < e.length; r++)
      s.push(St(e[r], t, n, i));
    return s;
  }
}
function Di(e, t, n, i = !0, s = !1) {
  const r = t ? t.vnode : null, { errorHandler: a, throwUnhandledErrorInProduction: c } = t && t.appContext.config || xe;
  if (t) {
    let u = t.parent;
    const v = t.proxy, m = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; u; ) {
      const f = u.ec;
      if (f && !u.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || u.scope.active)) {
        for (let w = 0; w < f.length; w++)
          if (f[w](e, v, m) === !1)
            return;
      }
      u = u.parent;
    }
    if (a) {
      Lt(), ni(a, null, 10, [
        e,
        v,
        m
      ]), qt();
      return;
    }
  }
  _a(e, n, r, i, c);
}
function _a(e, t, n, i = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const nt = [];
let wt = -1;
const kt = [];
let Xt = null, wn = 0;
const Ar = /* @__PURE__ */ Promise.resolve();
let _i = null;
function Ii(e) {
  const t = _i || Ar;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function ya(e) {
  let t = wt + 1, n = nt.length;
  for (; t < n; ) {
    const i = t + n >>> 1, s = nt[i], r = Jn(s);
    r < e || r === e && s.flags & 2 ? t = i + 1 : n = i;
  }
  return t;
}
function Fs(e) {
  if (!(e.flags & 1)) {
    const t = Jn(e), n = nt[nt.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Jn(n) ? nt.push(e) : nt.splice(ya(t), 0, e), e.flags |= 1, Tr();
  }
}
function Tr() {
  _i || (_i = Ar.then(kr));
}
function ba(e) {
  if (!ne(e))
    Xt && e.id === -1 ? Xt.splice(wn + 1, 0, e) : e.flags & 1 || (kt.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      kt.push(e[t]);
  Tr();
}
function Pr(e, t, n, i = wt + 1) {
  for (; i < nt.length; i++) {
    const s = nt[i];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      nt.splice(i, 1), i = e ? i - 1 : wt, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function Or(e, t, n = 0) {
  if (kt.length) {
    let i = kt, s = 0;
    if (t) {
      i = [];
      for (let a = 0; a < kt.length; a++) {
        const c = kt[a];
        (c.i !== void 0 ? !c.i || c.i.uid < n : t.has(c)) ? kt[s++] = c : i.push(c);
      }
    }
    const r = [...new Set(i)].sort((a, c) => Jn(a) - Jn(c));
    if (kt.length = s, Xt) {
      for (let a = 0; a < r.length; a++)
        Xt.push(r[a]);
      return;
    }
    for (Xt = r, wn = 0; wn < Xt.length; wn++) {
      const a = Xt[wn];
      a.flags & 4 && (a.flags &= -2), a.flags & 8 || a(), a.flags &= -2;
    }
    Xt = null, wn = 0;
  }
}
let Zi = !1;
function wa(e, t) {
  if (Zi) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(kt);
  e(), Zi = !0;
  try {
    Pr(void 0, t), Or(void 0, n, t);
  } finally {
    Zi = !1;
  }
}
const Jn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function kr(e) {
  try {
    for (wt = 0; wt < nt.length; wt++) {
      const t = nt[wt];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), ni(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; wt < nt.length; wt++) {
      const t = nt[wt];
      t && (t.flags &= -2);
    }
    wt = -1, nt.length = 0, Or(), _i = null, (nt.length || kt.length) && kr();
  }
}
let vt = null, Nr = null;
function yi(e) {
  const t = vt;
  return vt = e, Nr = e && e.type.__scopeId || null, t;
}
function xa(e, t = vt, n) {
  if (!t || e._n)
    return e;
  const i = (...s) => {
    i._d && xi(-1);
    const r = yi(t), a = pn.length;
    let c;
    try {
      c = e(...s);
    } finally {
      for (let u = pn.length; u > a; u--) tl();
      yi(r), i._d && xi(1);
    }
    return c;
  };
  return i._n = !0, i._c = !0, i._d = !0, i;
}
function oo(e, t) {
  if (vt === null)
    return e;
  const n = $i(vt), i = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    let [r, a, c, u = xe] = t[s];
    r && (le(r) && (r = {
      mounted: r,
      updated: r
    }), r.deep && Kt(a), i.push({
      dir: r,
      instance: n,
      value: a,
      oldValue: void 0,
      arg: c,
      modifiers: u
    }));
  }
  return e;
}
function rn(e, t, n, i) {
  let s = e;
  if (i === "beforeMount")
    e._mount = e;
  else if (i === "beforeUpdate") {
    const c = t && t._mount;
    c && (c._latest = e, e._mount = c);
  } else if (i === "mounted") {
    const c = e._latest;
    e._mount = e._latest = void 0, c && (s = c, c._mount = void 0);
  }
  const r = s.dirs, a = t && t.dirs;
  for (let c = 0; c < r.length; c++) {
    let u = r[c];
    a ? u.oldValue = a[c].value : i === "mounted" && u.oldValue !== void 0 && (u = Le({}, u, { oldValue: void 0 }));
    let v = u.dir[i];
    v && (Lt(), St(v, n, 8, [
      e.el,
      u,
      s,
      t
    ]), qt());
  }
}
function hi(e, t) {
  if (it) {
    let n = it.provides;
    const i = it.parent && it.parent.provides;
    i === n && (n = it.provides = Object.create(i)), n[e] = t;
  }
}
function Wt(e, t, n = !1) {
  const i = xc();
  if (i || Cn) {
    let s = Cn ? Cn._context.provides : i ? i.parent == null || i.ce ? i.vnode.appContext && i.vnode.appContext.provides : i.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && le(t) ? t.call(i && i.proxy) : t;
  }
}
const Ca = /* @__PURE__ */ Symbol.for("v-scx"), Sa = () => Wt(Ca);
function mi(e, t, n) {
  return Dr(e, t, n);
}
function Dr(e, t, n = xe) {
  const { immediate: i, deep: s, flush: r, once: a } = n, c = Le({}, n), u = t && i || !t && r !== "post";
  let v;
  if (Zn) {
    if (r === "sync") {
      const R = Sa();
      v = R.__watcherHandles || (R.__watcherHandles = []);
    } else if (!u) {
      const R = () => {
      };
      return R.stop = It, R.resume = It, R.pause = It, R;
    }
  }
  const m = it;
  c.call = (R, K, V) => St(R, m, K, V);
  let f = !1;
  r === "post" ? c.scheduler = (R) => {
    R.i = m, et(R, m && m.suspense);
  } : r !== "sync" && (f = !0, c.scheduler = (R, K) => {
    K ? R() : Fs(R);
  }), c.augmentJob = (R) => {
    t && (R.flags |= 4), f && (R.flags |= 2, m && (R.id = m.uid, R.i = m));
  };
  const w = va(e, t, c);
  return Zn && (v ? v.push(w) : u && w()), w;
}
function Ea(e, t, n) {
  const i = this.proxy, s = Te(e) ? e.includes(".") ? Ir(i, e) : () => i[e] : e.bind(i, i);
  let r;
  le(t) ? r = t : (r = t.handler, n = t);
  const a = ii(this), c = Dr(s, r.bind(i), n);
  return a(), c;
}
function Ir(e, t) {
  const n = t.split(".");
  return () => {
    let i = e;
    for (let s = 0; s < n.length && i; s++)
      i = i[n[s]];
    return i;
  };
}
const Ra = /* @__PURE__ */ Symbol("_vte"), Mi = (e) => e.__isTeleport, es = /* @__PURE__ */ Symbol("_leaveCb");
function Aa(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== Et) {
        t = n;
        break;
      }
  }
  return t;
}
function Mr(e) {
  if (!js(e))
    return Mi(e.type) && e.children ? Aa(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && le(n.default))
      return n.default();
  }
}
function jn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    jn(
      Mi(n.type) && Mr(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const i = n.isHydrating ? n.pendingBranch : n.activeBranch;
      i && jn(i, t.clone(i));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === $e && ne(e.children)) {
    const n = Vr(e.children, !1);
    n && jn(n, t);
  }
}
function gs(e) {
  if (e.component)
    return gs(e.component.subTree);
  if (e.type === $e) {
    const t = ne(e.children) && Vr(e.children, !1);
    return t ? gs(t) : void 0;
  }
  if (e.type !== Et)
    return e;
}
// @__NO_SIDE_EFFECTS__
function lt(e, t) {
  return le(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Le({ name: e.name }, t, { setup: e })
  ) : e;
}
function Lr(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function ro(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const bi = /* @__PURE__ */ new WeakMap();
function Bn(e, t, n, i, s = !1) {
  if (ne(e)) {
    e.forEach(
      (V, se) => Bn(
        V,
        t && (ne(t) ? t[se] : t),
        n,
        i,
        s
      )
    );
    return;
  }
  if (Vn(i) && !s) {
    i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && Bn(e, t, n, i.component.subTree);
    return;
  }
  const r = i.shapeFlag & 4 ? $i(i.component) : i.el, a = s ? null : r, { i: c, r: u } = e, v = t && t.r, m = c.refs === xe ? c.refs = {} : c.refs, f = c.setupState, w = /* @__PURE__ */ _e(f), R = f === xe ? Zo : (V) => ro(m, V) ? !1 : he(w, V), K = (V, se) => !(se && ro(m, se));
  if (v != null && v !== u) {
    if (lo(t), Te(v))
      m[v] = null, R(v) && (f[v] = null);
    else if (/* @__PURE__ */ Je(v)) {
      const V = t;
      K(v, V.k) && (v.value = null), V.k && (m[V.k] = null);
    }
  }
  if (le(u))
    ni(u, c, 12, [a, m]);
  else {
    const V = Te(u), se = /* @__PURE__ */ Je(u);
    if (V || se) {
      const X = () => {
        if (e.f) {
          const M = V ? R(u) ? f[u] : m[u] : K() || !e.k ? u.value : m[e.k];
          if (s)
            ne(M) && As(M, r);
          else if (ne(M))
            M.includes(r) || M.push(r);
          else if (V)
            m[u] = [r], R(u) && (f[u] = m[u]);
          else {
            const q = [r];
            K(u, e.k) && (u.value = q), e.k && (m[e.k] = q);
          }
        } else V ? (m[u] = a, R(u) && (f[u] = a)) : se && (K(u, e.k) && (u.value = a), e.k && (m[e.k] = a));
      };
      if (a) {
        const M = () => {
          X(), bi.delete(e);
        };
        M.id = -1, bi.set(e, M), et(M, n);
      } else
        lo(e), X();
    }
  }
}
function lo(e) {
  const t = bi.get(e);
  t && (t.flags |= 8, bi.delete(e));
}
ki().requestIdleCallback;
ki().cancelIdleCallback;
const Vn = (e) => !!e.type.__asyncLoader, js = (e) => e.type.__isKeepAlive;
function Ta(e, t) {
  qr(e, "a", t);
}
function Pa(e, t) {
  qr(e, "da", t);
}
function qr(e, t, n = it) {
  const i = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (zn(t, i, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      js(s.parent.vnode) && Oa(i, t, n, s), s = s.parent;
  }
}
function Oa(e, t, n, i) {
  const s = zn(
    t,
    e,
    i,
    !0
    /* prepend */
  ), r = zn(
    "um",
    () => As(i[t], s),
    n
  );
  r.flags = 16;
}
function zn(e, t, n = it, i = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), r = t.__weh || (t.__weh = (...a) => {
      Lt();
      const c = ii(n), u = St(t, n, e, a);
      return c(), qt(), u;
    });
    return i ? s.unshift(r) : s.push(r), r;
  }
}
const Gt = (e) => (t, n = it) => {
  (!Zn || e === "sp") && zn(e, (...i) => t(...i), n);
}, ka = Gt("bm"), Na = Gt("m"), Da = Gt(
  "bu"
), Ia = Gt("u"), Ma = Gt(
  "bum"
), La = Gt("um"), qa = Gt(
  "sp"
), $a = Gt("rtg"), Fa = Gt("rtc");
function ja(e, t = it) {
  zn("ec", e, t);
}
const Ba = /* @__PURE__ */ Symbol.for("v-ndc");
function ao(e, t, n, i) {
  let s;
  const r = n, a = ne(e);
  if (a || Te(e)) {
    const c = a && /* @__PURE__ */ tn(e);
    let u = !1, v = !1;
    c && (u = !/* @__PURE__ */ _t(e), v = /* @__PURE__ */ $t(e), e = Ni(e)), s = new Array(e.length);
    for (let m = 0, f = e.length; m < f; m++)
      s[m] = t(
        u ? v ? nn(yt(e[m])) : yt(e[m]) : e[m],
        m,
        void 0,
        r
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      s = [];
    else {
      s = new Array(e);
      for (let c = 0; c < e; c++)
        s[c] = t(c + 1, c, void 0, r);
    }
  else if (ye(e))
    if (e[Symbol.iterator])
      s = Array.from(
        e,
        (c, u) => t(c, u, void 0, r)
      );
    else {
      const c = Object.keys(e);
      s = new Array(c.length);
      for (let u = 0, v = c.length; u < v; u++) {
        const m = c[u];
        s[u] = t(e[m], m, u, r);
      }
    }
  else
    s = [];
  return s;
}
const vs = (e) => e ? ol(e) ? $i(e) : vs(e.parent) : null, Un = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Le(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => vs(e.parent),
    $root: (e) => vs(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Fr(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Fs(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Ii.bind(e.proxy)),
    $watch: (e) => Ea.bind(e)
  })
), ts = (e, t) => e !== xe && !e.__isScriptSetup && he(e, t), Va = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: i, data: s, props: r, accessCache: a, type: c, appContext: u } = e;
    if (t[0] !== "$") {
      const w = a[t];
      if (w !== void 0)
        switch (w) {
          case 1:
            return i[t];
          case 2:
            return s[t];
          case 4:
            return n[t];
          case 3:
            return r[t];
        }
      else {
        if (ts(i, t))
          return a[t] = 1, i[t];
        if (s !== xe && he(s, t))
          return a[t] = 2, s[t];
        if (he(r, t))
          return a[t] = 3, r[t];
        if (n !== xe && he(n, t))
          return a[t] = 4, n[t];
        _s && (a[t] = 0);
      }
    }
    const v = Un[t];
    let m, f;
    if (v)
      return t === "$attrs" && Ge(e.attrs, "get", ""), v(e);
    if (
      // css module (injected by vue-loader)
      (m = c.__cssModules) && (m = m[t])
    )
      return m;
    if (n !== xe && he(n, t))
      return a[t] = 4, n[t];
    if (
      // global properties
      f = u.config.globalProperties, he(f, t)
    )
      return f[t];
  },
  set({ _: e }, t, n) {
    const { data: i, setupState: s, ctx: r } = e;
    return ts(s, t) ? (s[t] = n, !0) : i !== xe && he(i, t) ? (i[t] = n, !0) : he(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (r[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: i, appContext: s, props: r, type: a }
  }, c) {
    let u;
    return !!(n[c] || e !== xe && c[0] !== "$" && he(e, c) || ts(t, c) || he(r, c) || he(i, c) || he(Un, c) || he(s.config.globalProperties, c) || (u = a.__cssModules) && u[c]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : he(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function co(e) {
  return ne(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let _s = !0;
function Ua(e) {
  const t = Fr(e), n = e.proxy, i = e.ctx;
  _s = !1, t.beforeCreate && uo(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: r,
    methods: a,
    watch: c,
    provide: u,
    inject: v,
    // lifecycle
    created: m,
    beforeMount: f,
    mounted: w,
    beforeUpdate: R,
    updated: K,
    activated: V,
    deactivated: se,
    beforeDestroy: X,
    beforeUnmount: M,
    destroyed: q,
    unmounted: D,
    render: ee,
    renderTracked: be,
    renderTriggered: ce,
    errorCaptured: Ue,
    serverPrefetch: st,
    // public API
    expose: He,
    inheritAttrs: at,
    // assets
    components: Ke,
    directives: ze,
    filters: ke
  } = t;
  if (v && Ha(v, i, null), a)
    for (const W in a) {
      const ue = a[W];
      le(ue) && (i[W] = ue.bind(n));
    }
  if (s) {
    const W = s.call(n, n);
    ye(W) && (e.data = /* @__PURE__ */ ti(W));
  }
  if (_s = !0, r)
    for (const W in r) {
      const ue = r[W], Ee = le(ue) ? ue.bind(n, n) : le(ue.get) ? ue.get.bind(n, n) : It, ht = !le(ue) && le(ue.set) ? ue.set.bind(n) : It, We = gt({
        get: Ee,
        set: ht
      });
      Object.defineProperty(i, W, {
        enumerable: !0,
        configurable: !0,
        get: () => We.value,
        set: (Oe) => We.value = Oe
      });
    }
  if (c)
    for (const W in c)
      $r(c[W], i, n, W);
  if (u) {
    const W = le(u) ? u.call(n) : u;
    Reflect.ownKeys(W).forEach((ue) => {
      hi(ue, W[ue]);
    });
  }
  m && uo(m, e, "c");
  function J(W, ue) {
    ne(ue) ? ue.forEach((Ee) => W(Ee.bind(n))) : ue && W(ue.bind(n));
  }
  if (J(ka, f), J(Na, w), J(Da, R), J(Ia, K), J(Ta, V), J(Pa, se), J(ja, Ue), J(Fa, be), J($a, ce), J(Ma, M), J(La, D), J(qa, st), ne(He))
    if (He.length) {
      const W = e.exposed || (e.exposed = {});
      He.forEach((ue) => {
        Object.defineProperty(W, ue, {
          get: () => n[ue],
          set: (Ee) => n[ue] = Ee,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  ee && e.render === It && (e.render = ee), at != null && (e.inheritAttrs = at), Ke && (e.components = Ke), ze && (e.directives = ze), st && Lr(e);
}
function Ha(e, t, n = It) {
  ne(e) && (e = ys(e));
  for (const i in e) {
    const s = e[i];
    let r;
    ye(s) ? "default" in s ? r = Wt(
      s.from || i,
      s.default,
      !0
    ) : r = Wt(s.from || i) : r = Wt(s), /* @__PURE__ */ Je(r) ? Object.defineProperty(t, i, {
      enumerable: !0,
      configurable: !0,
      get: () => r.value,
      set: (a) => r.value = a
    }) : t[i] = r;
  }
}
function uo(e, t, n) {
  St(
    ne(e) ? e.map((i) => i.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function $r(e, t, n, i) {
  let s = i.includes(".") ? Ir(n, i) : () => n[i];
  if (Te(e)) {
    const r = t[e];
    le(r) && mi(s, r);
  } else if (le(e))
    mi(s, e.bind(n));
  else if (ye(e))
    if (ne(e))
      e.forEach((r) => $r(r, t, n, i));
    else {
      const r = le(e.handler) ? e.handler.bind(n) : t[e.handler];
      le(r) && mi(s, r, e);
    }
}
function Fr(e) {
  const t = e.type, { mixins: n, extends: i } = t, {
    mixins: s,
    optionsCache: r,
    config: { optionMergeStrategies: a }
  } = e.appContext, c = r.get(t);
  let u;
  return c ? u = c : !s.length && !n && !i ? u = t : (u = {}, s.length && s.forEach(
    (v) => wi(u, v, a, !0)
  ), wi(u, t, a)), ye(t) && r.set(t, u), u;
}
function wi(e, t, n, i = !1) {
  const { mixins: s, extends: r } = t;
  r && wi(e, r, n, !0), s && s.forEach(
    (a) => wi(e, a, n, !0)
  );
  for (const a in t)
    if (!(i && a === "expose")) {
      const c = Ka[a] || n && n[a];
      e[a] = c ? c(e[a], t[a]) : t[a];
    }
  return e;
}
const Ka = {
  data: fo,
  props: po,
  emits: po,
  // objects
  methods: Mn,
  computed: Mn,
  // lifecycle
  beforeCreate: Ze,
  created: Ze,
  beforeMount: Ze,
  mounted: Ze,
  beforeUpdate: Ze,
  updated: Ze,
  beforeDestroy: Ze,
  beforeUnmount: Ze,
  destroyed: Ze,
  unmounted: Ze,
  activated: Ze,
  deactivated: Ze,
  errorCaptured: Ze,
  serverPrefetch: Ze,
  // assets
  components: Mn,
  directives: Mn,
  // watch
  watch: Ga,
  // provide / inject
  provide: fo,
  inject: Wa
};
function fo(e, t) {
  return t ? e ? function() {
    return Le(
      le(e) ? e.call(this, this) : e,
      le(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Wa(e, t) {
  return Mn(ys(e), ys(t));
}
function ys(e) {
  if (ne(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function Ze(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Mn(e, t) {
  return e ? Le(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function po(e, t) {
  return e ? ne(e) && ne(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Le(
    /* @__PURE__ */ Object.create(null),
    co(e),
    co(t ?? {})
  ) : t;
}
function Ga(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Le(/* @__PURE__ */ Object.create(null), e);
  for (const i in t)
    n[i] = Ze(e[i], t[i]);
  return n;
}
function jr() {
  return {
    app: null,
    config: {
      isNativeTag: Zo,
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
let Ja = 0;
function za(e, t) {
  return function(i, s = null) {
    le(i) || (i = Le({}, i)), s != null && !ye(s) && (s = null);
    const r = jr(), a = /* @__PURE__ */ new WeakSet(), c = [];
    let u = !1;
    const v = r.app = {
      _uid: Ja++,
      _component: i,
      _props: s,
      _container: null,
      _context: r,
      _instance: null,
      version: Tc,
      get config() {
        return r.config;
      },
      set config(m) {
      },
      use(m, ...f) {
        return a.has(m) || (m && le(m.install) ? (a.add(m), m.install(v, ...f)) : le(m) && (a.add(m), m(v, ...f))), v;
      },
      mixin(m) {
        return r.mixins.includes(m) || r.mixins.push(m), v;
      },
      component(m, f) {
        return f ? (r.components[m] = f, v) : r.components[m];
      },
      directive(m, f) {
        return f ? (r.directives[m] = f, v) : r.directives[m];
      },
      mount(m, f, w) {
        if (!u) {
          const R = v._ceVNode || Pe(i, s);
          return R.appContext = r, w === !0 ? w = "svg" : w === !1 && (w = void 0), e(R, m, w), u = !0, v._container = m, m.__vue_app__ = v, $i(R.component);
        }
      },
      onUnmount(m) {
        c.push(m);
      },
      unmount() {
        u && (St(
          c,
          v._instance,
          16
        ), e(null, v._container), delete v._container.__vue_app__);
      },
      provide(m, f) {
        return r.provides[m] = f, v;
      },
      runWithContext(m) {
        const f = Cn;
        Cn = v;
        try {
          return m();
        } finally {
          Cn = f;
        }
      }
    };
    return v;
  };
}
let Cn = null;
const Qa = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${xt(t)}Modifiers`] || e[`${hn(t)}Modifiers`];
function Xa(e, t, ...n) {
  if (e.isUnmounted) return;
  const i = e.vnode.props || xe;
  let s = n;
  const r = t.startsWith("update:"), a = r && Qa(i, t.slice(7));
  a && (a.trim && (s = n.map((m) => Te(m) ? m.trim() : m)), a.number && (s = s.map(Ps)));
  let c, u = i[c = Ji(t)] || // also try camelCase event handler (#2249)
  i[c = Ji(xt(t))];
  !u && r && (u = i[c = Ji(hn(t))]), u && St(
    u,
    e,
    6,
    s
  );
  const v = i[c + "Once"];
  if (v) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[c])
      return;
    e.emitted[c] = !0, St(
      v,
      e,
      6,
      s
    );
  }
}
const Ya = /* @__PURE__ */ new WeakMap();
function Br(e, t, n = !1) {
  const i = n ? Ya : t.emitsCache, s = i.get(e);
  if (s !== void 0)
    return s;
  const r = e.emits;
  let a = {}, c = !1;
  if (!le(e)) {
    const u = (v) => {
      const m = Br(v, t, !0);
      m && (c = !0, Le(a, m));
    };
    !n && t.mixins.length && t.mixins.forEach(u), e.extends && u(e.extends), e.mixins && e.mixins.forEach(u);
  }
  return !r && !c ? (ye(e) && i.set(e, null), null) : (ne(r) ? r.forEach((u) => a[u] = null) : Le(a, r), ye(e) && i.set(e, a), a);
}
function Li(e, t) {
  return !e || !Ti(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), he(e, t[0].toLowerCase() + t.slice(1)) || he(e, hn(t)) || he(e, t));
}
function ho(e) {
  const {
    type: t,
    vnode: n,
    proxy: i,
    withProxy: s,
    propsOptions: [r],
    slots: a,
    attrs: c,
    emit: u,
    render: v,
    renderCache: m,
    props: f,
    data: w,
    setupState: R,
    ctx: K,
    inheritAttrs: V
  } = e, se = yi(e);
  let X, M;
  try {
    if (n.shapeFlag & 4) {
      const D = s || i, ee = D;
      X = Nt(
        v.call(
          ee,
          D,
          m,
          f,
          R,
          w,
          K
        )
      ), M = c;
    } else {
      const D = t;
      X = Nt(
        D.length > 1 ? D(
          f,
          { attrs: c, slots: a, emit: u }
        ) : D(
          f,
          null
        )
      ), M = t.props ? c : Za(c);
    }
  } catch (D) {
    pn.length = 0, Di(D, e, 1), X = Pe(Et);
  }
  let q = X;
  if (M && V !== !1) {
    const D = Object.keys(M), { shapeFlag: ee } = q;
    D.length && ee & 7 && (r && D.some(Pi) && (M = ec(
      M,
      r
    )), q = En(q, M, !1, !0));
  }
  if (n.dirs && (q = En(q, null, !1, !0), q.dirs = q.dirs ? q.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const D = Mi(q.type) && Mr(q) || q;
    jn(D, n.transition);
  }
  return X = q, yi(se), X;
}
function Vr(e, t = !0) {
  let n;
  for (let i = 0; i < e.length; i++) {
    const s = e[i];
    if (Xn(s)) {
      if (s.type !== Et || s.children === "v-if") {
        if (n)
          return;
        n = s;
      }
    } else
      return;
  }
  return n;
}
const Za = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Ti(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, ec = (e, t) => {
  const n = {};
  for (const i in e)
    (!Pi(i) || !(i.slice(9) in t)) && (n[i] = e[i]);
  return n;
};
function tc(e, t, n) {
  const { props: i, children: s, component: r } = e, { props: a, children: c, patchFlag: u } = t, v = r.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && u >= 0) {
    if (u & 1024)
      return !0;
    if (u & 16)
      return i ? mo(i, a, v) : !!a;
    if (u & 8) {
      const m = t.dynamicProps;
      for (let f = 0; f < m.length; f++) {
        const w = m[f];
        if (Ur(a, i, w) && !Li(v, w))
          return !0;
      }
    }
  } else
    return (s || c) && (!c || !c.$stable) ? !0 : i === a ? !1 : i ? a ? mo(i, a, v) : !0 : !!a;
  return !1;
}
function mo(e, t, n) {
  const i = Object.keys(t);
  if (i.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < i.length; s++) {
    const r = i[s];
    if (!he(e, r) || Ur(t, e, r) && !Li(n, r))
      return !0;
  }
  return !1;
}
function Ur(e, t, n) {
  const i = e[n], s = t[n];
  return n === "style" && ye(i) && ye(s) ? !Pn(i, s) : i !== s;
}
function nc({ vnode: e, parent: t, suspense: n }, i) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = i, e = s), s === e)
      (e = t.vnode).el = i, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = i);
}
const Hr = {}, Kr = () => Object.create(Hr), Wr = (e) => Object.getPrototypeOf(e) === Hr;
function ic(e, t, n, i = !1) {
  const s = {}, r = Kr();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Gr(e, t, s, r);
  for (const a in e.propsOptions[0])
    a in s || (s[a] = void 0);
  n ? e.props = i ? s : /* @__PURE__ */ Sr(s) : e.type.props ? e.props = s : e.props = r, e.attrs = r;
}
function sc(e, t, n, i) {
  const {
    props: s,
    attrs: r,
    vnode: { patchFlag: a }
  } = e, c = /* @__PURE__ */ _e(s), [u] = e.propsOptions;
  let v = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (i || a > 0) && !(a & 16)
  ) {
    if (a & 8) {
      const m = e.vnode.dynamicProps;
      for (let f = 0; f < m.length; f++) {
        let w = m[f];
        if (Li(e.emitsOptions, w))
          continue;
        const R = t[w];
        if (u)
          if (he(r, w))
            R !== r[w] && (r[w] = R, v = !0);
          else {
            const K = xt(w);
            s[K] = bs(
              u,
              c,
              K,
              R,
              e,
              !1
            );
          }
        else
          R !== r[w] && (r[w] = R, v = !0);
      }
    }
  } else {
    Gr(e, t, s, r) && (v = !0);
    let m;
    for (const f in c)
      (!t || // for camelCase
      !he(t, f) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((m = hn(f)) === f || !he(t, m))) && (u ? n && // for camelCase
      (n[f] !== void 0 || // for kebab-case
      n[m] !== void 0) && (s[f] = bs(
        u,
        c,
        f,
        void 0,
        e,
        !0
      )) : delete s[f]);
    if (r !== c)
      for (const f in r)
        (!t || !he(t, f)) && (delete r[f], v = !0);
  }
  v && Ht(e.attrs, "set", "");
}
function Gr(e, t, n, i) {
  const [s, r] = e.propsOptions;
  let a = !1, c;
  if (t)
    for (let u in t) {
      if (qn(u))
        continue;
      const v = t[u];
      let m;
      s && he(s, m = xt(u)) ? !r || !r.includes(m) ? n[m] = v : (c || (c = {}))[m] = v : Li(e.emitsOptions, u) || (!(u in i) || v !== i[u]) && (i[u] = v, a = !0);
    }
  if (r) {
    const u = /* @__PURE__ */ _e(n), v = c || xe;
    for (let m = 0; m < r.length; m++) {
      const f = r[m];
      n[f] = bs(
        s,
        u,
        f,
        v[f],
        e,
        !he(v, f)
      );
    }
  }
  return a;
}
function bs(e, t, n, i, s, r) {
  const a = e[n];
  if (a != null) {
    const c = he(a, "default");
    if (c && i === void 0) {
      const u = a.default;
      if (a.type !== Function && !a.skipFactory && le(u)) {
        const { propsDefaults: v } = s;
        if (n in v)
          i = v[n];
        else {
          const m = ii(s);
          i = v[n] = u.call(
            null,
            t
          ), m();
        }
      } else
        i = u;
      s.ce && s.ce._setProp(n, i);
    }
    a[
      0
      /* shouldCast */
    ] && (r && !c ? i = !1 : a[
      1
      /* shouldCastTrue */
    ] && (i === "" || i === hn(n)) && (i = !0));
  }
  return i;
}
const oc = /* @__PURE__ */ new WeakMap();
function Jr(e, t, n = !1) {
  const i = n ? oc : t.propsCache, s = i.get(e);
  if (s)
    return s;
  const r = e.props, a = {}, c = [];
  let u = !1;
  if (!le(e)) {
    const m = (f) => {
      u = !0;
      const [w, R] = Jr(f, t, !0);
      Le(a, w), R && c.push(...R);
    };
    !n && t.mixins.length && t.mixins.forEach(m), e.extends && m(e.extends), e.mixins && e.mixins.forEach(m);
  }
  if (!r && !u)
    return ye(e) && i.set(e, un), un;
  if (ne(r))
    for (let m = 0; m < r.length; m++) {
      const f = xt(r[m]);
      go(f) && (a[f] = xe);
    }
  else if (r)
    for (const m in r) {
      const f = xt(m);
      if (go(f)) {
        const w = r[m], R = a[f] = ne(w) || le(w) ? { type: w } : Le({}, w), K = R.type;
        let V = !1, se = !0;
        if (ne(K))
          for (let X = 0; X < K.length; ++X) {
            const M = K[X], q = le(M) && M.name;
            if (q === "Boolean") {
              V = !0;
              break;
            } else q === "String" && (se = !1);
          }
        else
          V = le(K) && K.name === "Boolean";
        R[
          0
          /* shouldCast */
        ] = V, R[
          1
          /* shouldCastTrue */
        ] = se, (V || he(R, "default")) && c.push(f);
      }
    }
  const v = [a, c];
  return ye(e) && i.set(e, v), v;
}
function go(e) {
  return e[0] !== "$" && !qn(e);
}
const Bs = (e) => e === "_" || e === "_ctx" || e === "$stable", Vs = (e) => ne(e) ? e.map(Nt) : [Nt(e)], rc = (e, t, n) => {
  if (t._n)
    return t;
  const i = xa((...s) => Vs(t(...s)), n);
  return i._c = !1, i;
}, zr = (e, t, n) => {
  const i = e._ctx;
  for (const s in e) {
    if (Bs(s)) continue;
    const r = e[s];
    if (le(r))
      t[s] = rc(s, r, i);
    else if (r != null) {
      const a = Vs(r);
      t[s] = () => a;
    }
  }
}, Qr = (e, t) => {
  const n = Vs(t);
  e.slots.default = () => n;
}, Xr = (e, t, n) => {
  for (const i in t)
    (n || !Bs(i)) && (e[i] = t[i]);
}, lc = (e, t, n) => {
  const i = e.slots = Kr();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (Xr(i, t, n), n && sr(i, "_", s, !0)) : zr(t, i);
  } else t && Qr(e, t);
}, ac = (e, t, n) => {
  const { vnode: i, slots: s } = e;
  let r = !0, a = xe;
  if (i.shapeFlag & 32) {
    const c = t._;
    c ? n && c === 1 ? r = !1 : Xr(s, t, n) : (r = !t.$stable, zr(t, s)), a = t;
  } else t && (Qr(e, t), a = { default: 1 });
  if (r)
    for (const c in s)
      !Bs(c) && a[c] == null && delete s[c];
}, et = hc;
function cc(e) {
  return uc(e);
}
function uc(e, t) {
  const n = ki();
  n.__VUE__ = !0;
  const {
    insert: i,
    remove: s,
    patchProp: r,
    createElement: a,
    createText: c,
    createComment: u,
    setText: v,
    setElementText: m,
    parentNode: f,
    nextSibling: w,
    setScopeId: R = It,
    insertStaticContent: K
  } = e, V = (p, g, x, E = null, T = null, k = null, I = void 0, j = null, F = !!g.dynamicChildren) => {
    if (p === g)
      return;
    p && !Dn(p, g) && (E = P(p), Oe(p, T, k, !0), p = null), g.patchFlag === -2 && (F = !1, g.dynamicChildren = null), g.dynamicChildren && p && p.dynamicChildren && p.dynamicChildren.hasOnce && (g.dynamicChildren === un && (g.dynamicChildren = []), g.dynamicChildren.hasOnce = !0);
    const { type: N, ref: z, shapeFlag: U } = g;
    switch (N) {
      case qi:
        se(p, g, x, E);
        break;
      case Et:
        X(p, g, x, E);
        break;
      case is:
        p == null && M(g, x, E, I);
        break;
      case $e:
        Ke(
          p,
          g,
          x,
          E,
          T,
          k,
          I,
          j,
          F
        );
        break;
      default:
        U & 1 ? ee(
          p,
          g,
          x,
          E,
          T,
          k,
          I,
          j,
          F
        ) : U & 6 ? ze(
          p,
          g,
          x,
          E,
          T,
          k,
          I,
          j,
          F
        ) : (U & 64 || U & 128) && N.process(
          p,
          g,
          x,
          E,
          T,
          k,
          I,
          j,
          F,
          $
        );
    }
    z != null && T ? Bn(z, p && p.ref, k, g || p, !g) : z == null && p && p.ref != null && Bn(p.ref, null, k, p, !0);
  }, se = (p, g, x, E) => {
    if (p == null)
      i(
        g.el = c(g.children),
        x,
        E
      );
    else {
      const T = g.el = p.el;
      g.children !== p.children && v(T, g.children);
    }
  }, X = (p, g, x, E) => {
    p == null ? i(
      g.el = u(g.children || ""),
      x,
      E
    ) : g.el = p.el;
  }, M = (p, g, x, E) => {
    [p.el, p.anchor] = K(
      p.children,
      g,
      x,
      E,
      p.el,
      p.anchor
    );
  }, q = ({ el: p, anchor: g }, x, E) => {
    let T;
    for (; p && p !== g; )
      T = w(p), i(p, x, E), p = T;
    i(g, x, E);
  }, D = ({ el: p, anchor: g }) => {
    let x;
    for (; p && p !== g; )
      x = w(p), s(p), p = x;
    s(g);
  }, ee = (p, g, x, E, T, k, I, j, F) => {
    if (g.type === "svg" ? I = "svg" : g.type === "math" && (I = "mathml"), p == null)
      be(
        g,
        x,
        E,
        T,
        k,
        I,
        j,
        F
      );
    else {
      const N = p.el && p.el._isVueCE ? p.el : null;
      try {
        N && N._beginPatch(), st(
          p,
          g,
          T,
          k,
          I,
          j,
          F
        );
      } finally {
        N && N._endPatch();
      }
    }
  }, be = (p, g, x, E, T, k, I, j) => {
    let F, N;
    const { props: z, shapeFlag: U, transition: b, dirs: Y } = p;
    if (F = p.el = a(
      p.type,
      k,
      z && z.is,
      z
    ), U & 8 ? m(F, p.children) : U & 16 && Ue(
      p.children,
      F,
      null,
      E,
      T,
      ns(p, k),
      I,
      j
    ), Y && rn(p, null, E, "created"), ce(F, p, p.scopeId, I, E), z) {
      for (const me in z)
        me !== "value" && !qn(me) && r(F, me, null, z[me], k, E);
      "value" in z && r(F, "value", null, z.value, k), (N = z.onVnodeBeforeMount) && Tt(N, E, p);
    }
    Y && rn(p, null, E, "beforeMount");
    const de = dc(T, b);
    de ? b.beforeEnter(F) : b && !b.persisted && (F[pc] = !0), i(F, g, x), ((N = z && z.onVnodeMounted) || de || Y) && et(() => {
      try {
        N && Tt(N, E, p), de && b.enter(F), Y && rn(p, null, E, "mounted");
      } finally {
      }
    }, T);
  }, ce = (p, g, x, E, T) => {
    if (x && R(p, x), E)
      for (let k = 0; k < E.length; k++)
        R(p, E[k]);
    if (T) {
      let k = T.subTree;
      if (g === k || el(k.type) && (k.ssContent === g || k.ssFallback === g)) {
        const I = T.vnode;
        ce(
          p,
          I,
          I.scopeId,
          I.slotScopeIds,
          T.parent
        );
      }
    }
  }, Ue = (p, g, x, E, T, k, I, j, F = 0) => {
    for (let N = F; N < p.length; N++) {
      const z = p[N] = j ? Ut(p[N]) : Nt(p[N]);
      V(
        null,
        z,
        g,
        x,
        E,
        T,
        k,
        I,
        j
      );
    }
  }, st = (p, g, x, E, T, k, I) => {
    const j = g.el = p.el;
    let { patchFlag: F, dynamicChildren: N, dirs: z } = g;
    F |= p.patchFlag & 16;
    const U = p.props || xe, b = g.props || xe;
    let Y;
    if (x && ln(x, !1), (Y = b.onVnodeBeforeUpdate) && Tt(Y, x, g, p), z && rn(g, p, x, "beforeUpdate"), x && ln(x, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    N && (!p.dynamicChildren || p.dynamicChildren.length !== N.length) && (F = 0, I = !1, N = null), (U.innerHTML && b.innerHTML == null || U.textContent && b.textContent == null) && m(j, ""), N ? He(
      p.dynamicChildren,
      N,
      j,
      x,
      E,
      ns(g, T),
      k
    ) : I || ue(
      p,
      g,
      j,
      null,
      x,
      E,
      ns(g, T),
      k,
      !1
    ), F > 0) {
      if (F & 16)
        at(j, U, b, x, T);
      else if (F & 2 && U.class !== b.class && r(j, "class", null, b.class, T), F & 4 && r(j, "style", U.style, b.style, T), F & 8) {
        const de = g.dynamicProps;
        for (let me = 0; me < de.length; me++) {
          const ge = de[me], Re = U[ge], Ne = b[ge];
          (Ne !== Re || ge === "value") && r(j, ge, Re, Ne, T, x);
        }
      }
      F & 1 && p.children !== g.children && m(j, g.children);
    } else !I && N == null && at(j, U, b, x, T);
    ((Y = b.onVnodeUpdated) || z) && et(() => {
      Y && Tt(Y, x, g, p), z && rn(g, p, x, "updated");
    }, E);
  }, He = (p, g, x, E, T, k, I) => {
    for (let j = 0; j < g.length; j++) {
      const F = p[j], N = g[j], z = F.el || Hn(F), U = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        z && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (F.type === $e || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Dn(F, N) || // - In the case of a component, it could contain anything.
        F.shapeFlag & 198) ? f(z) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          x
        )
      );
      V(
        F,
        N,
        U,
        null,
        E,
        T,
        k,
        I,
        !0
      );
    }
  }, at = (p, g, x, E, T) => {
    if (g !== x) {
      if (g !== xe)
        for (const k in g)
          !qn(k) && !(k in x) && r(
            p,
            k,
            g[k],
            null,
            T,
            E
          );
      for (const k in x) {
        if (qn(k)) continue;
        const I = x[k], j = g[k];
        I !== j && k !== "value" && r(p, k, j, I, T, E);
      }
      "value" in x && r(p, "value", g.value, x.value, T);
    }
  }, Ke = (p, g, x, E, T, k, I, j, F) => {
    const N = g.el = p ? p.el : c(""), z = g.anchor = p ? p.anchor : c("");
    let { patchFlag: U, dynamicChildren: b, slotScopeIds: Y } = g;
    Y && (j = j ? j.concat(Y) : Y), p == null ? (i(N, x, E), i(z, x, E), Ue(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      g.children || [],
      x,
      z,
      T,
      k,
      I,
      j,
      F
    )) : U > 0 && U & 64 && b && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    p.dynamicChildren && p.dynamicChildren.length === b.length ? (He(
      p.dynamicChildren,
      b,
      x,
      T,
      k,
      I,
      j
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (g.key != null || T && g === T.subTree) && Yr(
      p,
      g,
      !0
      /* shallow */
    )) : ue(
      p,
      g,
      x,
      z,
      T,
      k,
      I,
      j,
      F
    );
  }, ze = (p, g, x, E, T, k, I, j, F) => {
    g.slotScopeIds = j, p == null ? g.shapeFlag & 512 ? T.ctx.activate(
      g,
      x,
      E,
      I,
      F
    ) : ke(
      g,
      x,
      E,
      T,
      k,
      I,
      F
    ) : At(p, g, F);
  }, ke = (p, g, x, E, T, k, I) => {
    const j = p.component = wc(
      p,
      E,
      T
    );
    if (js(p) && (j.ctx.renderer = $), Cc(j, !1, I), j.asyncDep) {
      if (T && T.registerDep(
        j,
        J,
        I,
        k
      ), !p.el) {
        const F = j.subTree = Pe(Et);
        X(null, F, g, x), p.placeholder = F.el;
      }
    } else
      J(
        j,
        p,
        g,
        x,
        T,
        k,
        I
      );
  }, At = (p, g, x) => {
    const E = g.component = p.component;
    if (tc(p, g, x))
      if (E.asyncDep && !E.asyncResolved) {
        g.el = p.el, g.placeholder = p.placeholder, W(E, g, x);
        return;
      } else
        E.next = g, E.update();
    else
      g.el = p.el, g.placeholder = p.placeholder, E.vnode = g;
  }, J = (p, g, x, E, T, k, I) => {
    const j = () => {
      if (p.isMounted) {
        let { next: U, bu: b, u: Y, parent: de, vnode: me } = p;
        {
          const ot = Zr(p);
          if (ot) {
            U && (U.el = me.el, W(p, U, I)), ot.asyncDep.then(() => {
              const ut = () => {
                p.job.flags & 8 || (T && T.pendingBranch ? et(ut, T) : N());
              };
              ut.flags = 48, et(ut, T);
            });
            return;
          }
        }
        let ge = U, Re;
        ln(p, !1), U ? (U.el = me.el, W(p, U, I)) : U = me, b && pi(b), (Re = U.props && U.props.onVnodeBeforeUpdate) && Tt(Re, de, U, me), ln(p, !0);
        const Ne = ho(p), De = p.subTree;
        p.subTree = Ne, V(
          De,
          Ne,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          f(
            De.el || Hn(De)
          ),
          // anchor may have changed if it's in a fragment
          P(De),
          p,
          T,
          k
        ), U.el = Ne.el, ge === null && nc(p, Ne.el), Y && et(Y, T), (Re = U.props && U.props.onVnodeUpdated) && et(
          () => Tt(Re, de, U, me),
          T
        );
      } else {
        let U;
        const { el: b, props: Y } = g, { bm: de, m: me, parent: ge, root: Re, type: Ne } = p, De = Vn(g);
        ln(p, !1), de && pi(de), !De && (U = Y && Y.onVnodeBeforeMount) && Tt(U, ge, g), ln(p, !0);
        {
          Re.ce && Re.ce._hasShadowRoot() && Re.ce._injectChildStyle(
            Ne,
            p.parent ? p.parent.type : void 0
          );
          const ot = p.subTree = ho(p);
          V(
            null,
            ot,
            x,
            E,
            p,
            T,
            k
          ), g.el = ot.el;
        }
        if (me && et(me, T), !De && (U = Y && Y.onVnodeMounted)) {
          const ot = g;
          et(
            () => Tt(U, ge, ot),
            T
          );
        }
        (g.shapeFlag & 256 || ge && Vn(ge.vnode) && ge.vnode.shapeFlag & 256) && p.a && et(p.a, T), p.isMounted = !0, g = x = E = null;
      }
    };
    p.scope.on();
    const F = p.effect = new cr(j);
    p.scope.off();
    const N = p.update = F.run.bind(F), z = p.job = F.runIfDirty.bind(F);
    z.i = p, z.id = p.uid, F.scheduler = () => Fs(z), ln(p, !0), N();
  }, W = (p, g, x) => {
    g.component = p;
    const E = p.vnode.props;
    p.vnode = g, p.next = null, sc(p, g.props, E, x), ac(p, g.children, x), Lt(), Pr(p), qt();
  }, ue = (p, g, x, E, T, k, I, j, F = !1) => {
    const N = p && p.children, z = p ? p.shapeFlag : 0, U = g.children, { patchFlag: b, shapeFlag: Y } = g;
    if (b > 0) {
      if (b & 128) {
        ht(
          N,
          U,
          x,
          E,
          T,
          k,
          I,
          j,
          F
        );
        return;
      } else if (b & 256) {
        Ee(
          N,
          U,
          x,
          E,
          T,
          k,
          I,
          j,
          F
        );
        return;
      }
    }
    Y & 8 ? (z & 16 && Fe(N, T, k), U !== N && m(x, U)) : z & 16 ? Y & 16 ? ht(
      N,
      U,
      x,
      E,
      T,
      k,
      I,
      j,
      F
    ) : Fe(N, T, k, !0) : (z & 8 && m(x, ""), Y & 16 && Ue(
      U,
      x,
      E,
      T,
      k,
      I,
      j,
      F
    ));
  }, Ee = (p, g, x, E, T, k, I, j, F) => {
    p = p || un, g = g || un;
    const N = p.length, z = g.length, U = Math.min(N, z);
    let b;
    for (b = 0; b < U; b++) {
      const Y = g[b] = F ? Ut(g[b]) : Nt(g[b]);
      V(
        p[b],
        Y,
        x,
        null,
        T,
        k,
        I,
        j,
        F
      );
    }
    N > z ? Fe(
      p,
      T,
      k,
      !0,
      !1,
      U
    ) : Ue(
      g,
      x,
      E,
      T,
      k,
      I,
      j,
      F,
      U
    );
  }, ht = (p, g, x, E, T, k, I, j, F) => {
    let N = 0;
    const z = g.length;
    let U = p.length - 1, b = z - 1;
    for (; N <= U && N <= b; ) {
      const Y = p[N], de = g[N] = F ? Ut(g[N]) : Nt(g[N]);
      if (Dn(Y, de))
        V(
          Y,
          de,
          x,
          null,
          T,
          k,
          I,
          j,
          F
        );
      else
        break;
      N++;
    }
    for (; N <= U && N <= b; ) {
      const Y = p[U], de = g[b] = F ? Ut(g[b]) : Nt(g[b]);
      if (Dn(Y, de))
        V(
          Y,
          de,
          x,
          null,
          T,
          k,
          I,
          j,
          F
        );
      else
        break;
      U--, b--;
    }
    if (N > U) {
      if (N <= b) {
        const Y = b + 1, de = Y < z ? g[Y].el : E;
        for (; N <= b; )
          V(
            null,
            g[N] = F ? Ut(g[N]) : Nt(g[N]),
            x,
            de,
            T,
            k,
            I,
            j,
            F
          ), N++;
      }
    } else if (N > b)
      for (; N <= U; )
        Oe(p[N], T, k, !0), N++;
    else {
      const Y = N, de = N, me = /* @__PURE__ */ new Map();
      for (N = de; N <= b; N++) {
        const Xe = g[N] = F ? Ut(g[N]) : Nt(g[N]);
        Xe.key != null && me.set(Xe.key, N);
      }
      let ge, Re = 0;
      const Ne = b - de + 1;
      let De = !1, ot = 0;
      const ut = new Array(Ne);
      for (N = 0; N < Ne; N++) ut[N] = 0;
      for (N = Y; N <= U; N++) {
        const Xe = p[N];
        if (Re >= Ne) {
          Oe(Xe, T, k, !0);
          continue;
        }
        let Ye;
        if (Xe.key != null)
          Ye = me.get(Xe.key);
        else
          for (ge = de; ge <= b; ge++)
            if (ut[ge - de] === 0 && Dn(Xe, g[ge])) {
              Ye = ge;
              break;
            }
        Ye === void 0 ? Oe(Xe, T, k, !0) : (ut[Ye - de] = N + 1, Ye >= ot ? ot = Ye : De = !0, V(
          Xe,
          g[Ye],
          x,
          null,
          T,
          k,
          I,
          j,
          F
        ), Re++);
      }
      const mn = De ? fc(ut) : un;
      for (ge = mn.length - 1, N = Ne - 1; N >= 0; N--) {
        const Xe = de + N, Ye = g[Xe], oi = g[Xe + 1], gn = Xe + 1 < z ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          oi.el || Hn(oi)
        ) : E;
        ut[N] === 0 ? V(
          null,
          Ye,
          x,
          gn,
          T,
          k,
          I,
          j,
          F
        ) : De && (ge < 0 || N !== mn[ge] ? We(Ye, x, gn, 2) : ge--);
      }
    }
  }, We = (p, g, x, E, T = null) => {
    const { el: k, type: I, transition: j, children: F, shapeFlag: N } = p;
    if (N & 6) {
      We(p.component.subTree, g, x, E);
      return;
    }
    if (N & 128) {
      p.suspense.move(g, x, E);
      return;
    }
    if (N & 64) {
      I.move(p, g, x, $);
      return;
    }
    if (I === $e) {
      i(k, g, x);
      for (let U = 0; U < F.length; U++)
        We(F[U], g, x, E);
      i(p.anchor, g, x);
      return;
    }
    if (I === is) {
      q(p, g, x);
      return;
    }
    if (E !== 2 && N & 1 && j)
      if (E === 0)
        j.persisted && !k[es] ? i(k, g, x) : (j.beforeEnter(k), i(k, g, x), et(() => j.enter(k), T));
      else {
        const { leave: U, delayLeave: b, afterLeave: Y } = j, de = () => {
          p.ctx.isUnmounted ? s(k) : i(k, g, x);
        }, me = () => {
          const ge = k._isLeaving || !!k[es];
          k._isLeaving && k[es](
            !0
            /* cancelled */
          ), j.persisted && !ge ? de() : U(k, () => {
            de(), Y && Y();
          });
        };
        b ? b(k, de, me) : me();
      }
    else
      i(k, g, x);
  }, Oe = (p, g, x, E = !1, T = !1) => {
    const {
      type: k,
      props: I,
      ref: j,
      children: F,
      dynamicChildren: N,
      shapeFlag: z,
      patchFlag: U,
      dirs: b,
      cacheIndex: Y,
      memo: de
    } = p;
    if ((U === -2 || N && N.hasOnce) && (T = !1), j != null && (Lt(), Bn(j, null, x, p, !0), qt()), Y != null && (!p.ctx || p.ctx === g) && (g.renderCache[Y] = void 0), z & 256 && g.ctx.deactivate(p))
      return;
    const me = z & 1 && b, ge = !Vn(p);
    let Re;
    if (ge && (Re = I && I.onVnodeBeforeUnmount) && Tt(Re, g, p), z & 6)
      bt(p.component, x, E);
    else {
      if (z & 128) {
        p.suspense.unmount(x, E);
        return;
      }
      me && rn(p, null, g, "beforeUnmount"), z & 64 ? p.type.remove(
        p,
        g,
        x,
        $,
        E
      ) : N && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !N.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (k !== $e || U > 0 && U & 64) ? Fe(
        N,
        g,
        x,
        !1,
        !0
      ) : (k === $e && U & 384 || !T && z & 16) && Fe(F, g, x), E && ct(p);
    }
    const Ne = de != null && Y == null;
    (ge && (Re = I && I.onVnodeUnmounted) || me || Ne) && et(() => {
      Re && Tt(Re, g, p), me && rn(p, null, g, "unmounted"), Ne && (p.el = null);
    }, x);
  }, ct = (p) => {
    const { type: g, el: x, anchor: E, transition: T } = p, k = g === $e;
    if (k && !T) {
      Qe(x, E);
      return;
    }
    if (g === is) {
      D(p), T && !T.persisted && T.afterLeave && T.afterLeave();
      return;
    }
    const I = k ? gs(p) : p, j = () => {
      k ? f(x) && Qe(x, E) : s(x), T && !T.persisted && T.afterLeave && T.afterLeave();
    };
    if (I && I.shapeFlag & 1 && T && !T.persisted) {
      const { leave: F, delayLeave: N } = T, z = I.el, U = () => F(z, j);
      N ? N(z, j, U) : U();
    } else
      j();
  }, Qe = (p, g) => {
    let x;
    for (; p !== g; )
      x = w(p), s(p), p = x;
    s(g);
  }, bt = (p, g, x) => {
    const { bum: E, scope: T, job: k, subTree: I, um: j, m: F, a: N } = p;
    vo(F), vo(N), E && pi(E), T.stop(), k ? (k.flags |= 8, Oe(I, p, g, x)) : I && (I.transition = p.vnode.transition, Oe(I, p, g, x)), j && et(j, g);
    const z = () => {
      p.isUnmounted = !0;
    };
    z.flags = 16, et(z, g);
  }, Fe = (p, g, x, E = !1, T = !1, k = 0) => {
    for (let I = k; I < p.length; I++)
      Oe(p[I], g, x, E, T);
  }, P = (p) => {
    if (p.shapeFlag & 6)
      return P(p.component.subTree);
    if (p.shapeFlag & 128)
      return p.suspense.next();
    const g = w(p.anchor || p.el), x = g && g[Ra];
    return x ? w(x) : g;
  }, G = (p, g, x) => {
    const E = p && g._vnode ? void 0 : p && p.component ? p.component.uid : bc();
    wa(() => {
      p == null ? g._vnode && Oe(g._vnode, null, null, !0) : V(
        g._vnode || null,
        p,
        g,
        null,
        null,
        null,
        x
      ), g._vnode = p;
    }, E);
  }, $ = {
    p: V,
    um: Oe,
    m: We,
    r: ct,
    mt: ke,
    mc: Ue,
    pc: ue,
    pbc: He,
    n: P,
    o: e
  };
  return {
    render: G,
    hydrate: void 0,
    createApp: za(G)
  };
}
function ns({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function ln({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function dc(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Yr(e, t, n = !1) {
  const i = e.children, s = t.children;
  if (ne(i) && ne(s))
    for (let r = 0; r < i.length; r++) {
      const a = i[r];
      let c = s[r];
      c.shapeFlag & 1 && !c.dynamicChildren && ((c.patchFlag <= 0 || c.patchFlag === 32) && (c = s[r] = Ut(s[r]), c.el = a.el), !n && c.patchFlag !== -2 && Yr(a, c)), c.type === qi && (c.patchFlag === -1 && (c = s[r] = Ut(c)), c.el = a.el), c.type === Et && !c.el && (c.el = a.el);
    }
}
function fc(e) {
  const t = e.slice(), n = [0];
  let i, s, r, a, c;
  const u = e.length;
  for (i = 0; i < u; i++) {
    const v = e[i];
    if (v !== 0) {
      if (s = n[n.length - 1], e[s] < v) {
        t[i] = s, n.push(i);
        continue;
      }
      for (r = 0, a = n.length - 1; r < a; )
        c = r + a >> 1, e[n[c]] < v ? r = c + 1 : a = c;
      v < e[n[r]] && (r > 0 && (t[i] = n[r - 1]), n[r] = i);
    }
  }
  for (r = n.length, a = n[r - 1]; r-- > 0; )
    n[r] = a, a = t[a];
  return n;
}
function Zr(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Zr(t);
}
function vo(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Hn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Hn(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Hn(n.activeBranch) : null;
}
const el = (e) => e.__isSuspense, pc = /* @__PURE__ */ Symbol("_deferredEnter");
function hc(e, t) {
  t && t.pendingBranch ? ne(e) ? t.effects.push(...e) : t.effects.push(e) : ba(e);
}
const $e = /* @__PURE__ */ Symbol.for("v-fgt"), qi = /* @__PURE__ */ Symbol.for("v-txt"), Et = /* @__PURE__ */ Symbol.for("v-cmt"), is = /* @__PURE__ */ Symbol.for("v-stc"), pn = [];
let pt = null;
function Me(e = !1) {
  pn.push(pt = e ? null : []);
}
function tl() {
  pn.pop(), pt = pn[pn.length - 1] || null;
}
let Qn = 1;
function xi(e, t = !1) {
  Qn += e, e < 0 && pt && t && (pt.hasOnce = !0);
}
function nl(e) {
  return e.dynamicChildren = Qn > 0 ? pt || un : null, tl(), Qn > 0 && pt && pt.push(e), e;
}
function qe(e, t, n, i, s, r) {
  return nl(
    h(
      e,
      t,
      n,
      i,
      s,
      r,
      !0
    )
  );
}
function mc(e, t, n, i, s) {
  return nl(
    Pe(
      e,
      t,
      n,
      i,
      s,
      !0
    )
  );
}
function Xn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Dn(e, t) {
  return e.type === t.type && e.key === t.key;
}
const il = ({ key: e }) => e ?? null, gi = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? Te(e) || /* @__PURE__ */ Je(e) || le(e) ? { i: vt, r: e, k: t, f: !!n } : e : null);
function h(e, t = null, n = null, i = 0, s = null, r = e === $e ? 0 : 1, a = !1, c = !1) {
  const u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && il(t),
    ref: t && gi(t),
    scopeId: Nr,
    slotScopeIds: null,
    children: n,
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
    shapeFlag: r,
    patchFlag: i,
    dynamicProps: s,
    dynamicChildren: null,
    appContext: null,
    ctx: vt
  };
  return c ? (Ci(u, n), r & 128 && e.normalize(u)) : n && (u.shapeFlag |= Te(n) ? 8 : 16), Qn > 0 && // avoid a block node from tracking itself
  !a && // has current parent block
  pt && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (u.patchFlag > 0 || r & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  u.patchFlag !== 32 && pt.push(u), u;
}
const Pe = gc;
function gc(e, t = null, n = null, i = 0, s = null, r = !1) {
  if ((!e || e === Ba) && (e = Et), Xn(e)) {
    const c = En(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && Ci(c, n), Qn > 0 && !r && pt && (c.shapeFlag & 6 ? pt[pt.indexOf(e)] = c : pt.push(c)), c.patchFlag = -2, c;
  }
  if (Ac(e) && (e = e.__vccOpts), t) {
    t = vc(t);
    let { class: c, style: u } = t;
    c && !Te(c) && (t.class = ks(c)), ye(u) && (/* @__PURE__ */ $s(u) && !ne(u) && (u = Le({}, u)), t.style = Os(u));
  }
  const a = Te(e) ? 1 : el(e) ? 128 : Mi(e) ? 64 : ye(e) ? 4 : le(e) ? 2 : 0;
  return h(
    e,
    t,
    n,
    i,
    s,
    a,
    r,
    !0
  );
}
function vc(e) {
  return e ? /* @__PURE__ */ $s(e) ? Le({}, e) : Wr(e) ? Le({}, e[ll] || e) : e : null;
}
function En(e, t, n = !1, i = !1) {
  const { props: s, ref: r, patchFlag: a, children: c, transition: u } = e, v = t ? _c(s || {}, t) : s, m = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: v,
    key: v && il(v),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && r ? ne(r) ? r.concat(gi(t)) : [r, gi(t)] : gi(t)
    ) : r,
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
    patchFlag: t && e.type !== $e ? a === -1 ? 16 : a | 16 : a,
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
    ssContent: e.ssContent && En(e.ssContent),
    ssFallback: e.ssFallback && En(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return u && i && jn(
    m,
    u.clone(m)
  ), m;
}
function re(e = " ", t = 0) {
  return Pe(qi, null, e, t);
}
function Us(e = "", t = !1) {
  return t ? (Me(), mc(Et, null, e)) : Pe(Et, null, e);
}
function Nt(e) {
  return e == null || typeof e == "boolean" ? Pe(Et) : ne(e) ? Pe(
    $e,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Xn(e) ? Ut(e) : Pe(qi, null, String(e));
}
function Ut(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : En(e);
}
function Ci(e, t) {
  let n = 0;
  const { shapeFlag: i } = e;
  if (t == null)
    t = null;
  else if (ne(t))
    n = 16;
  else if (typeof t == "object")
    if (i & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), Ci(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !Wr(t) ? t._ctx = vt : s === 3 && vt && (vt.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (le(t)) {
    if (i & 65) {
      Ci(e, { default: t });
      return;
    }
    t = { default: t, _ctx: vt }, n = 32;
  } else
    t = String(t), i & 64 ? (n = 16, t = [re(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function _c(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const i = e[n];
    for (const s in i)
      if (s === "class")
        t.class !== i.class && (t.class = ks([t.class, i.class]));
      else if (s === "style")
        t.style = Os([t.style, i.style]);
      else if (Ti(s)) {
        const r = t[s], a = i[s];
        a && r !== a && !(ne(r) && r.includes(a)) ? t[s] = r ? [].concat(r, a) : a : a == null && r == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Pi(s) && (t[s] = a);
      } else s !== "" && (t[s] = i[s]);
  }
  return t;
}
function Tt(e, t, n, i = null) {
  St(e, t, 7, [
    n,
    i
  ]);
}
const yc = /* @__PURE__ */ jr();
let sl = 0;
function bc() {
  return sl;
}
function wc(e, t, n) {
  const i = e.type, s = (t ? t.appContext : e.appContext) || yc, r = {
    uid: sl++,
    vnode: e,
    type: i,
    parent: t,
    appContext: s,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Wl(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(s.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: Jr(i, s),
    emitsOptions: Br(i, s),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: xe,
    // inheritAttrs
    inheritAttrs: i.inheritAttrs,
    // state
    ctx: xe,
    data: xe,
    props: xe,
    attrs: xe,
    slots: xe,
    refs: xe,
    setupState: xe,
    setupContext: null,
    // suspense related
    suspense: n,
    suspenseId: n ? n.pendingId : 0,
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
  return r.ctx = { _: r }, r.root = t ? t.root : r, r.emit = Xa.bind(null, r), e.ce && e.ce(r), r;
}
let it = null;
const xc = () => it || vt;
let Si, Yn;
{
  const e = ki(), t = (n, i) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(i), (r) => {
      s.length > 1 ? s.forEach((a) => a(r)) : s[0](r);
    };
  };
  Si = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => it = n
  ), Yn = t(
    "__VUE_SSR_SETTERS__",
    (n) => Zn = n
  );
}
const ii = (e) => {
  const t = it;
  return Si(e), e.scope.on(), () => {
    e.scope.off(), Si(t);
  };
}, _o = () => {
  it && it.scope.off(), Si(null);
};
function ol(e) {
  return e.vnode.shapeFlag & 4;
}
let Zn = !1;
function Cc(e, t = !1, n = !1) {
  t && Yn(t);
  const { props: i, children: s } = e.vnode, r = ol(e);
  ic(e, i, r, t), lc(e, s, n || t);
  const a = r ? Sc(e, t) : void 0;
  return t && Yn(!1), a;
}
function Sc(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Va);
  const { setup: i } = n;
  if (i) {
    Lt();
    const s = e.setupContext = i.length > 1 ? Rc(e) : null, r = ii(e), a = ni(
      i,
      e,
      0,
      [
        e.props,
        s
      ]
    ), c = er(a);
    if (qt(), r(), (c || e.sp) && !Vn(e) && Lr(e), c) {
      if (a.then(_o, _o), t)
        return a.then((u) => {
          Yn(!0);
          try {
            yo(e, u, t);
          } finally {
            Yn(!1);
          }
        }).catch((u) => {
          Di(u, e, 0, void 0, !0), e.ssrRender = (v, m) => m("<!---->");
        });
      e.asyncDep = a;
    } else
      yo(e, a);
  } else
    rl(e);
}
function yo(e, t, n) {
  le(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : ye(t) && (e.setupState = Rr(t)), rl(e);
}
function rl(e, t, n) {
  const i = e.type;
  e.render || (e.render = i.render || It);
  {
    const s = ii(e);
    Lt();
    try {
      Ua(e);
    } finally {
      qt(), s();
    }
  }
}
const ll = /* @__PURE__ */ Symbol(), Ec = {
  get(e, t) {
    return Ge(e, "get", ""), t === ll ? e : e[t];
  }
};
function Rc(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, Ec),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function $i(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Rr(ua(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Un)
        return Un[n](e);
    },
    has(t, n) {
      return n in t || n in Un;
    }
  })) : e.proxy;
}
function Ac(e) {
  return le(e) && "__vccOpts" in e;
}
const gt = (e, t) => /* @__PURE__ */ ma(e, t, Zn);
function dt(e, t, n) {
  try {
    xi(-1);
    const i = arguments.length;
    return i === 2 ? ye(t) && !ne(t) ? Xn(t) ? Pe(e, null, [t]) : Pe(e, t) : Pe(e, null, t) : (i > 3 ? n = Array.prototype.slice.call(arguments, 2) : i === 3 && Xn(n) && (n = [n]), Pe(e, t, n));
  } finally {
    xi(1);
  }
}
const Tc = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ws;
const bo = typeof window < "u" && window.trustedTypes;
if (bo)
  try {
    ws = /* @__PURE__ */ bo.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const al = ws ? (e) => ws.createHTML(e) : (e) => e, Pc = "http://www.w3.org/2000/svg", Oc = "http://www.w3.org/1998/Math/MathML", Vt = typeof document < "u" ? document : null, wo = Vt && /* @__PURE__ */ Vt.createElement("template"), kc = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, i) => {
    const s = t === "svg" ? Vt.createElementNS(Pc, e) : t === "mathml" ? Vt.createElementNS(Oc, e) : n ? Vt.createElement(e, { is: n }) : Vt.createElement(e);
    return e === "select" && i && i.multiple != null && s.setAttribute("multiple", i.multiple), s;
  },
  createText: (e) => Vt.createTextNode(e),
  createComment: (e) => Vt.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => Vt.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, i, s, r) {
    const a = n ? n.previousSibling : t.lastChild;
    if (s && (s === r || s.nextSibling))
      for (; t.insertBefore(s.cloneNode(!0), n), !(s === r || !(s = s.nextSibling)); )
        ;
    else {
      wo.innerHTML = al(
        i === "svg" ? `<svg>${e}</svg>` : i === "mathml" ? `<math>${e}</math>` : e
      );
      const c = wo.content;
      if (i === "svg" || i === "mathml") {
        const u = c.firstChild;
        for (; u.firstChild; )
          c.appendChild(u.firstChild);
        c.removeChild(u);
      }
      t.insertBefore(c, n);
    }
    return [
      // first
      a ? a.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, Nc = /* @__PURE__ */ Symbol("_vtc");
function Dc(e, t, n) {
  const i = e[Nc];
  i && (t = (t ? [t, ...i] : [...i]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const xo = /* @__PURE__ */ Symbol("_vod"), Ic = /* @__PURE__ */ Symbol("_vsh"), Mc = /* @__PURE__ */ Symbol(""), Lc = /(?:^|;)\s*display\s*:/;
function qc(e, t, n) {
  const i = e.style, s = Te(n);
  let r = !1;
  if (n && !s) {
    if (t)
      if (Te(t))
        for (const a of t.split(";")) {
          const c = a.slice(0, a.indexOf(":")).trim();
          n[c] == null && Ln(i, c, "");
        }
      else
        for (const a in t)
          n[a] == null && Ln(i, a, "");
    for (const a in n) {
      a === "display" && (r = !0);
      const c = n[a];
      c != null ? Fc(
        e,
        a,
        !Te(t) && t ? t[a] : void 0,
        c
      ) || Ln(i, a, c) : Ln(i, a, "");
    }
  } else if (s) {
    if (t !== n) {
      const a = i[Mc];
      a && (n += ";" + a), i.cssText = n, r = Lc.test(n);
    }
  } else t && e.removeAttribute("style");
  xo in e && ((!s || t !== n) && (e[xo] = r ? i.display : ""), e[Ic] && (i.display = "none"));
}
const di = /\s*!important$/;
function Ln(e, t, n) {
  if (ne(n))
    n.forEach((i) => Ln(e, t, i));
  else if (n == null && (n = ""), t.startsWith("--"))
    di.test(n) ? e.setProperty(t, n.replace(di, ""), "important") : e.setProperty(t, n);
  else {
    const i = $c(e, t);
    di.test(n) ? e.setProperty(
      hn(i),
      n.replace(di, ""),
      "important"
    ) : e[i] = n;
  }
}
const Co = ["Webkit", "Moz", "ms"], ss = {};
function $c(e, t) {
  const n = ss[t];
  if (n)
    return n;
  let i = xt(t);
  if (i !== "filter" && i in e)
    return ss[t] = i;
  i = ir(i);
  for (let s = 0; s < Co.length; s++) {
    const r = Co[s] + i;
    if (r in e)
      return ss[t] = r;
  }
  return t;
}
function Fc(e, t, n, i) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && Te(i) && n === i;
}
const So = "http://www.w3.org/1999/xlink";
function Eo(e, t, n, i, s, r = Ul(t)) {
  i && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(So, t.slice(6, t.length)) : e.setAttributeNS(So, t, n) : n == null || r && !or(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    r ? "" : Mt(n) ? String(n) : n
  );
}
function Ro(e, t, n, i, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? al(n) : n);
    return;
  }
  const r = e.tagName;
  if (t === "value" && r !== "PROGRESS" && // custom elements may use _value internally
  !r.includes("-")) {
    const c = r === "OPTION" ? e.getAttribute("value") || "" : e.value, u = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (c !== u || !("_value" in e)) && (e.value = u), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let a = !1;
  if (n === "" || n == null) {
    const c = typeof e[t];
    c === "boolean" ? n = or(n) : n == null && c === "string" ? (n = "", a = !0) : c === "number" && (n = 0, a = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  a && e.removeAttribute(s || t);
}
function cn(e, t, n, i) {
  e.addEventListener(t, n, i);
}
function jc(e, t, n, i) {
  e.removeEventListener(t, n, i);
}
const Ao = /* @__PURE__ */ Symbol("_vei");
function Bc(e, t, n, i, s = null) {
  const r = e[Ao] || (e[Ao] = {}), a = r[t];
  if (i && a)
    a.value = i;
  else {
    const [c, u] = Hc(t);
    if (i) {
      const v = r[t] = Gc(
        i,
        s
      );
      cn(e, c, v, u);
    } else a && (jc(e, c, a, u), r[t] = void 0);
  }
}
const Vc = /(Once|Passive|Capture)$/, Uc = /^on:?(?:Once|Passive|Capture)$/;
function Hc(e) {
  let t, n;
  for (; (n = e.match(Vc)) && !Uc.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : hn(e.slice(2)), t];
}
let os = 0;
const Kc = /* @__PURE__ */ Promise.resolve(), Wc = () => os || (Kc.then(() => os = 0), os = Date.now());
function Gc(e, t) {
  const n = (i) => {
    if (!i._vts)
      i._vts = Date.now();
    else if (i._vts <= n.attached)
      return;
    const s = n.value;
    if (ne(s)) {
      const r = i.stopImmediatePropagation;
      i.stopImmediatePropagation = () => {
        r.call(i), i._stopped = !0;
      };
      const a = s.slice(), c = [i];
      for (let u = 0; u < a.length && !i._stopped; u++) {
        const v = a[u];
        v && St(
          v,
          t,
          5,
          c
        );
      }
    } else
      St(
        s,
        t,
        5,
        [i]
      );
  };
  return n.value = e, n.attached = Wc(), n;
}
const To = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Jc = (e, t, n, i, s, r) => {
  const a = s === "svg";
  t === "class" ? Dc(e, i, a) : t === "style" ? qc(e, n, i) : Ti(t) ? Pi(t) || Bc(e, t, n, i, r) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : zc(e, t, i, a)) ? (Ro(e, t, i), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Eo(e, t, i, a, r, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Qc(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !Te(i))) ? Ro(e, xt(t), i, r, t) : (t === "true-value" ? e._trueValue = i : t === "false-value" && (e._falseValue = i), Eo(e, t, i, a));
};
function zc(e, t, n, i) {
  if (i)
    return !!(t === "innerHTML" || t === "textContent" || t in e && To(t) && le(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return To(t) && Te(n) ? !1 : t in e;
}
function Qc(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const i = xt(t);
  return Array.isArray(n) ? n.some((s) => xt(s) === i) : Object.keys(n).some((s) => xt(s) === i);
}
const Ei = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return ne(t) ? (n) => pi(t, n) : t;
};
function Xc(e) {
  e.target.composing = !0;
}
function Po(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const dn = /* @__PURE__ */ Symbol("_assign"), fi = /* @__PURE__ */ Symbol("_initialValue");
function rs(e, t, n) {
  return t && (e = e.trim()), n && (e = Ps(e)), e;
}
const Yc = {
  created(e, { modifiers: { lazy: t, trim: n, number: i } }, s) {
    e.parentNode && (e.type === "text" ? e[fi] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[fi] = e.defaultValue.replace(/\r\n?/g, `
`))), e[dn] = Ei(s);
    const r = i || s.props && s.props.type === "number";
    cn(e, t ? "change" : "input", (a) => {
      a.target.composing || e[dn](rs(e.value, n, r));
    }), (n || r) && cn(e, "change", () => {
      e.value = rs(e.value, n, r);
    }), t || (cn(e, "compositionstart", Xc), cn(e, "compositionend", Po), cn(e, "change", Po));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: i } }) {
    const s = t ?? "", r = e[fi];
    delete e[fi], r !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== r ? e[dn](rs(e.value, n, i)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: i, trim: s, number: r } }, a) {
    if (e[dn] = Ei(a), e.composing) return;
    const c = (r || e.type === "number") && !/^0\d/.test(e.value) ? Ps(e.value) : e.value, u = t ?? "";
    if (c === u)
      return;
    const v = e.getRootNode();
    (v instanceof Document || v instanceof ShadowRoot) && v.activeElement === e && e.type !== "range" && (i && t === n || s && e.value.trim() === u) || (e.value = u);
  }
}, Zc = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, t, n) {
    e[dn] = Ei(n), cn(e, "change", () => {
      const i = e._modelValue, s = eu(e), r = e.checked, a = e[dn];
      if (ne(i)) {
        const c = rr(i, s), u = c !== -1;
        if (r && !u)
          a(i.concat(s));
        else if (!r && u) {
          const v = [...i];
          v.splice(c, 1), a(v);
        }
      } else if (Sn(i)) {
        const c = new Set(i);
        r ? c.add(s) : c.delete(s), a(c);
      } else
        a(cl(e, r));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: Oo,
  beforeUpdate(e, t, n) {
    e[dn] = Ei(n), Oo(e, t, n);
  }
};
function Oo(e, { value: t, oldValue: n }, i) {
  e._modelValue = t;
  let s;
  if (ne(t))
    s = rr(t, i.props.value) > -1;
  else if (Sn(t))
    s = t.has(i.props.value);
  else {
    if (t === n) return;
    s = Pn(t, cl(e, !0));
  }
  e.checked !== s && (e.checked = s);
}
function eu(e) {
  return "_value" in e ? e._value : e.value;
}
function cl(e, t) {
  const n = t ? "_trueValue" : "_falseValue";
  return n in e ? e[n] : t;
}
const tu = /* @__PURE__ */ Le({ patchProp: Jc }, kc);
let ko;
function nu() {
  return ko || (ko = cc(tu));
}
const si = ((...e) => {
  const t = nu().createApp(...e), { mount: n } = t;
  return t.mount = (i) => {
    const s = su(i);
    if (!s) return;
    const r = t._component;
    !le(r) && !r.render && !r.template && (r.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const a = n(s, !1, iu(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), a;
  }, t;
});
function iu(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function su(e) {
  return Te(e) ? document.querySelector(e) : e;
}
/*!
 * vue-router v4.6.5
 * (c) 2026 Eduardo San Martin Morote
 * @license MIT
 */
const xn = typeof document < "u";
function ul(e) {
  return typeof e == "object" || "displayName" in e || "props" in e || "__vccOpts" in e;
}
function ou(e) {
  return e.__esModule || e[Symbol.toStringTag] === "Module" || e.default && ul(e.default);
}
const ve = Object.assign;
function ls(e, t) {
  const n = {};
  for (const i in t) {
    const s = t[i];
    n[i] = Rt(s) ? s.map(e) : e(s);
  }
  return n;
}
const Kn = () => {
}, Rt = Array.isArray;
function No(e, t) {
  const n = {};
  for (const i in e) n[i] = i in t ? t[i] : e[i];
  return n;
}
const dl = /#/g, ru = /&/g, lu = /\//g, au = /=/g, cu = /\?/g, fl = /\+/g, uu = /%5B/g, du = /%5D/g, pl = /%5E/g, fu = /%60/g, hl = /%7B/g, pu = /%7C/g, ml = /%7D/g, hu = /%20/g;
function Hs(e) {
  return e == null ? "" : encodeURI("" + e).replace(pu, "|").replace(uu, "[").replace(du, "]");
}
function mu(e) {
  return Hs(e).replace(hl, "{").replace(ml, "}").replace(pl, "^");
}
function xs(e) {
  return Hs(e).replace(fl, "%2B").replace(hu, "+").replace(dl, "%23").replace(ru, "%26").replace(fu, "`").replace(hl, "{").replace(ml, "}").replace(pl, "^");
}
function gu(e) {
  return xs(e).replace(au, "%3D");
}
function vu(e) {
  return Hs(e).replace(dl, "%23").replace(cu, "%3F");
}
function _u(e) {
  return vu(e).replace(lu, "%2F");
}
function ei(e) {
  if (e == null) return null;
  try {
    return decodeURIComponent("" + e);
  } catch {
  }
  return "" + e;
}
const yu = /\/$/, bu = (e) => e.replace(yu, "");
function as(e, t, n = "/") {
  let i, s = {}, r = "", a = "";
  const c = t.indexOf("#");
  let u = t.indexOf("?");
  return u = c >= 0 && u > c ? -1 : u, u >= 0 && (i = t.slice(0, u), r = t.slice(u, c > 0 ? c : t.length), s = e(r.slice(1))), c >= 0 && (i = i || t.slice(0, c), a = t.slice(c, t.length)), i = Su(i ?? t, n), {
    fullPath: i + r + a,
    path: i,
    query: s,
    hash: ei(a)
  };
}
function wu(e, t) {
  const n = t.query ? e(t.query) : "";
  return t.path + (n && "?") + n + (t.hash || "");
}
function Do(e, t) {
  return !t || !e.toLowerCase().startsWith(t.toLowerCase()) ? e : e.slice(t.length) || "/";
}
function xu(e, t, n) {
  const i = t.matched.length - 1, s = n.matched.length - 1;
  return i > -1 && i === s && Rn(t.matched[i], n.matched[s]) && gl(t.params, n.params) && e(t.query) === e(n.query) && t.hash === n.hash;
}
function Rn(e, t) {
  return (e.aliasOf || e) === (t.aliasOf || t);
}
function gl(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length) return !1;
  for (var n in e) if (!Cu(e[n], t[n])) return !1;
  return !0;
}
function Cu(e, t) {
  return Rt(e) ? Io(e, t) : Rt(t) ? Io(t, e) : (e == null ? void 0 : e.valueOf()) === (t == null ? void 0 : t.valueOf());
}
function Io(e, t) {
  return Rt(t) ? e.length === t.length && e.every((n, i) => n === t[i]) : e.length === 1 && e[0] === t;
}
function Su(e, t) {
  if (e.startsWith("/")) return e;
  if (!e) return t;
  const n = t.split("/"), i = e.split("/"), s = i[i.length - 1];
  (s === ".." || s === ".") && i.push("");
  let r = n.length - 1, a, c;
  for (a = 0; a < i.length; a++)
    if (c = i[a], c !== ".")
      if (c === "..")
        r > 1 && r--;
      else break;
  return n.slice(0, r).join("/") + "/" + i.slice(a).join("/");
}
const Qt = {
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
let Cs = /* @__PURE__ */ (function(e) {
  return e.pop = "pop", e.push = "push", e;
})({}), cs = /* @__PURE__ */ (function(e) {
  return e.back = "back", e.forward = "forward", e.unknown = "", e;
})({});
function Eu(e) {
  if (!e) if (xn) {
    const t = document.querySelector("base");
    e = t && t.getAttribute("href") || "/", e = e.replace(/^\w+:\/\/[^\/]+/, "");
  } else e = "/";
  return e[0] !== "/" && e[0] !== "#" && (e = "/" + e), bu(e);
}
const Ru = /^[^#]+#/;
function Au(e, t) {
  return e.replace(Ru, "#") + t;
}
function Tu(e, t) {
  const n = document.documentElement.getBoundingClientRect(), i = e.getBoundingClientRect();
  return {
    behavior: t.behavior,
    left: i.left - n.left - (t.left || 0),
    top: i.top - n.top - (t.top || 0)
  };
}
const Fi = () => ({
  left: window.scrollX,
  top: window.scrollY
});
function Pu(e) {
  let t;
  if ("el" in e) {
    const n = e.el, i = typeof n == "string" && n.startsWith("#"), s = typeof n == "string" ? i ? document.getElementById(n.slice(1)) : document.querySelector(n) : n;
    if (!s)
      return;
    t = Tu(s, e);
  } else t = e;
  "scrollBehavior" in document.documentElement.style ? window.scrollTo(t) : window.scrollTo(t.left != null ? t.left : window.scrollX, t.top != null ? t.top : window.scrollY);
}
function Mo(e, t) {
  return (history.state ? history.state.position - t : -1) + e;
}
const Ss = /* @__PURE__ */ new Map();
function Ou(e, t) {
  Ss.set(e, t);
}
function ku(e) {
  const t = Ss.get(e);
  return Ss.delete(e), t;
}
function Nu(e) {
  return typeof e == "string" || e && typeof e == "object";
}
function vl(e) {
  return typeof e == "string" || typeof e == "symbol";
}
let Ae = /* @__PURE__ */ (function(e) {
  return e[e.MATCHER_NOT_FOUND = 1] = "MATCHER_NOT_FOUND", e[e.NAVIGATION_GUARD_REDIRECT = 2] = "NAVIGATION_GUARD_REDIRECT", e[e.NAVIGATION_ABORTED = 4] = "NAVIGATION_ABORTED", e[e.NAVIGATION_CANCELLED = 8] = "NAVIGATION_CANCELLED", e[e.NAVIGATION_DUPLICATED = 16] = "NAVIGATION_DUPLICATED", e;
})({});
const _l = Symbol("");
Ae.MATCHER_NOT_FOUND + "", Ae.NAVIGATION_GUARD_REDIRECT + "", Ae.NAVIGATION_ABORTED + "", Ae.NAVIGATION_CANCELLED + "", Ae.NAVIGATION_DUPLICATED + "";
function An(e, t) {
  return ve(/* @__PURE__ */ new Error(), {
    type: e,
    [_l]: !0
  }, t);
}
function Bt(e, t) {
  return e instanceof Error && _l in e && (t == null || !!(e.type & t));
}
const Du = [
  "params",
  "query",
  "hash"
];
function Iu(e) {
  if (typeof e == "string") return e;
  if (e.path != null) return e.path;
  const t = {};
  for (const n of Du) n in e && (t[n] = e[n]);
  return JSON.stringify(t, null, 2);
}
function Mu(e) {
  const t = {};
  if (e === "" || e === "?") return t;
  const n = (e[0] === "?" ? e.slice(1) : e).split("&");
  for (let i = 0; i < n.length; ++i) {
    const s = n[i].replace(fl, " "), r = s.indexOf("="), a = ei(r < 0 ? s : s.slice(0, r)), c = r < 0 ? null : ei(s.slice(r + 1));
    if (a in t) {
      let u = t[a];
      Rt(u) || (u = t[a] = [u]), u.push(c);
    } else t[a] = c;
  }
  return t;
}
function Lo(e) {
  let t = "";
  for (let n in e) {
    const i = e[n];
    if (n = gu(n), i == null) {
      i !== void 0 && (t += (t.length ? "&" : "") + n);
      continue;
    }
    (Rt(i) ? i.map((s) => s && xs(s)) : [i && xs(i)]).forEach((s) => {
      s !== void 0 && (t += (t.length ? "&" : "") + n, s != null && (t += "=" + s));
    });
  }
  return t;
}
function Lu(e) {
  const t = {};
  for (const n in e) {
    const i = e[n];
    i !== void 0 && (t[n] = Rt(i) ? i.map((s) => s == null ? null : "" + s) : i == null ? i : "" + i);
  }
  return t;
}
const qu = Symbol(""), qo = Symbol(""), Ks = Symbol(""), yl = Symbol(""), Es = Symbol("");
function In() {
  let e = [];
  function t(i) {
    return e.push(i), () => {
      const s = e.indexOf(i);
      s > -1 && e.splice(s, 1);
    };
  }
  function n() {
    e = [];
  }
  return {
    add: t,
    list: () => e.slice(),
    reset: n
  };
}
function Yt(e, t, n, i, s, r = (a) => a()) {
  const a = i && (i.enterCallbacks[s] = i.enterCallbacks[s] || []);
  return () => new Promise((c, u) => {
    const v = (w) => {
      w === !1 ? u(An(Ae.NAVIGATION_ABORTED, {
        from: n,
        to: t
      })) : w instanceof Error ? u(w) : Nu(w) ? u(An(Ae.NAVIGATION_GUARD_REDIRECT, {
        from: t,
        to: w
      })) : (a && i.enterCallbacks[s] === a && typeof w == "function" && a.push(w), c());
    }, m = r(() => e.call(i && i.instances[s], t, n, v));
    let f = Promise.resolve(m);
    e.length < 3 && (f = f.then(v)), f.catch((w) => u(w));
  });
}
function us(e, t, n, i, s = (r) => r()) {
  const r = [];
  for (const a of e)
    for (const c in a.components) {
      let u = a.components[c];
      if (!(t !== "beforeRouteEnter" && !a.instances[c]))
        if (ul(u)) {
          const v = (u.__vccOpts || u)[t];
          v && r.push(Yt(v, n, i, a, c, s));
        } else {
          let v = u();
          r.push(() => v.then((m) => {
            if (!m) throw new Error(`Couldn't resolve component "${c}" at "${a.path}"`);
            const f = ou(m) ? m.default : m;
            a.mods[c] = m, a.components[c] = f;
            const w = (f.__vccOpts || f)[t];
            return w && Yt(w, n, i, a, c, s)();
          }));
        }
    }
  return r;
}
function $u(e, t) {
  const n = [], i = [], s = [], r = Math.max(t.matched.length, e.matched.length);
  for (let a = 0; a < r; a++) {
    const c = t.matched[a];
    c && (e.matched.find((v) => Rn(v, c)) ? i.push(c) : n.push(c));
    const u = e.matched[a];
    u && (t.matched.find((v) => Rn(v, u)) || s.push(u));
  }
  return [
    n,
    i,
    s
  ];
}
/*!
 * vue-router v4.6.5
 * (c) 2026 Eduardo San Martin Morote
 * @license MIT
 */
let Fu = () => location.protocol + "//" + location.host;
function bl(e, t) {
  const { pathname: n, search: i, hash: s } = t, r = e.indexOf("#");
  if (r > -1) {
    let a = s.includes(e.slice(r)) ? e.slice(r).length : 1, c = s.slice(a);
    return c[0] !== "/" && (c = "/" + c), Do(c, "");
  }
  return Do(n, e) + i + s;
}
function ju(e, t, n, i) {
  let s = [], r = [], a = null;
  const c = ({ state: w }) => {
    const R = bl(e, location), K = n.value, V = t.value;
    let se = 0;
    if (w) {
      if (n.value = R, t.value = w, a && a === K) {
        a = null;
        return;
      }
      se = V ? w.position - V.position : 0;
    } else i(R);
    s.forEach((X) => {
      X(n.value, K, {
        delta: se,
        type: Cs.pop,
        direction: se ? se > 0 ? cs.forward : cs.back : cs.unknown
      });
    });
  };
  function u() {
    a = n.value;
  }
  function v(w) {
    s.push(w);
    const R = () => {
      const K = s.indexOf(w);
      K > -1 && s.splice(K, 1);
    };
    return r.push(R), R;
  }
  function m() {
    if (document.visibilityState === "hidden") {
      const { history: w } = window;
      if (!w.state) return;
      w.replaceState(ve({}, w.state, { scroll: Fi() }), "");
    }
  }
  function f() {
    for (const w of r) w();
    r = [], window.removeEventListener("popstate", c), window.removeEventListener("pagehide", m), document.removeEventListener("visibilitychange", m);
  }
  return window.addEventListener("popstate", c), window.addEventListener("pagehide", m), document.addEventListener("visibilitychange", m), {
    pauseListeners: u,
    listen: v,
    destroy: f
  };
}
function $o(e, t, n, i = !1, s = !1) {
  return {
    back: e,
    current: t,
    forward: n,
    replaced: i,
    position: window.history.length,
    scroll: s ? Fi() : null
  };
}
function Bu(e) {
  const { history: t, location: n } = window, i = { value: bl(e, n) }, s = { value: t.state };
  s.value || r(i.value, {
    back: null,
    current: i.value,
    forward: null,
    position: t.length - 1,
    replaced: !0,
    scroll: null
  }, !0);
  function r(u, v, m) {
    const f = e.indexOf("#"), w = f > -1 ? (n.host && document.querySelector("base") ? e : e.slice(f)) + u : Fu() + e + u;
    try {
      t[m ? "replaceState" : "pushState"](v, "", w), s.value = v;
    } catch (R) {
      console.error(R), n[m ? "replace" : "assign"](w);
    }
  }
  function a(u, v) {
    r(u, ve({}, t.state, $o(s.value.back, u, s.value.forward, !0), v, { position: s.value.position }), !0), i.value = u;
  }
  function c(u, v) {
    const m = ve({}, s.value, t.state, {
      forward: u,
      scroll: Fi()
    });
    r(m.current, m, !0), r(u, ve({}, $o(i.value, u, null), { position: m.position + 1 }, v), !1), i.value = u;
  }
  return {
    location: i,
    state: s,
    push: c,
    replace: a
  };
}
function Vu(e) {
  e = Eu(e);
  const t = Bu(e), n = ju(e, t.state, t.location, t.replace);
  function i(r, a = !0) {
    a || n.pauseListeners(), history.go(r);
  }
  const s = ve({
    location: "",
    base: e,
    go: i,
    createHref: Au.bind(null, e)
  }, t, n);
  return Object.defineProperty(s, "location", {
    enumerable: !0,
    get: () => t.location.value
  }), Object.defineProperty(s, "state", {
    enumerable: !0,
    get: () => t.state.value
  }), s;
}
let Pt = /* @__PURE__ */ (function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.Group = 2] = "Group", e;
})({});
var Ie = /* @__PURE__ */ (function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.ParamRegExp = 2] = "ParamRegExp", e[e.ParamRegExpEnd = 3] = "ParamRegExpEnd", e[e.EscapeNext = 4] = "EscapeNext", e;
})(Ie || {});
const Uu = {
  type: Pt.Static,
  value: ""
}, Hu = /[a-zA-Z0-9_]/;
function Ku(e) {
  if (!e) return [[]];
  if (e === "/") return [[Uu]];
  if (!e.startsWith("/")) throw new Error(`Invalid path "${e}"`);
  function t(R) {
    throw new Error(`ERR (${n})/"${v}": ${R}`);
  }
  let n = Ie.Static, i = n;
  const s = [];
  let r;
  function a() {
    r && s.push(r), r = [];
  }
  let c = 0, u, v = "", m = "";
  function f() {
    v && (n === Ie.Static ? r.push({
      type: Pt.Static,
      value: v
    }) : n === Ie.Param || n === Ie.ParamRegExp || n === Ie.ParamRegExpEnd ? (r.length > 1 && (u === "*" || u === "+") && t(`A repeatable param (${v}) must be alone in its segment. eg: '/:ids+.`), r.push({
      type: Pt.Param,
      value: v,
      regexp: m,
      repeatable: u === "*" || u === "+",
      optional: u === "*" || u === "?"
    })) : t("Invalid state to consume buffer"), v = "");
  }
  function w() {
    v += u;
  }
  for (; c < e.length; ) {
    if (u = e[c++], u === "\\" && n !== Ie.ParamRegExp) {
      i = n, n = Ie.EscapeNext;
      continue;
    }
    switch (n) {
      case Ie.Static:
        u === "/" ? (v && f(), a()) : u === ":" ? (f(), n = Ie.Param) : w();
        break;
      case Ie.EscapeNext:
        w(), n = i;
        break;
      case Ie.Param:
        u === "(" ? n = Ie.ParamRegExp : Hu.test(u) ? w() : (f(), n = Ie.Static, u !== "*" && u !== "?" && u !== "+" && c--);
        break;
      case Ie.ParamRegExp:
        u === ")" ? m[m.length - 1] == "\\" ? m = m.slice(0, -1) + u : n = Ie.ParamRegExpEnd : m += u;
        break;
      case Ie.ParamRegExpEnd:
        f(), n = Ie.Static, u !== "*" && u !== "?" && u !== "+" && c--, m = "";
        break;
      default:
        t("Unknown state");
        break;
    }
  }
  return n === Ie.ParamRegExp && t(`Unfinished custom RegExp for param "${v}"`), f(), a(), s;
}
const Fo = "[^/]+?", Wu = {
  sensitive: !1,
  strict: !1,
  start: !0,
  end: !0
};
var tt = /* @__PURE__ */ (function(e) {
  return e[e._multiplier = 10] = "_multiplier", e[e.Root = 90] = "Root", e[e.Segment = 40] = "Segment", e[e.SubSegment = 30] = "SubSegment", e[e.Static = 40] = "Static", e[e.Dynamic = 20] = "Dynamic", e[e.BonusCustomRegExp = 10] = "BonusCustomRegExp", e[e.BonusWildcard = -50] = "BonusWildcard", e[e.BonusRepeatable = -20] = "BonusRepeatable", e[e.BonusOptional = -8] = "BonusOptional", e[e.BonusStrict = 0.7000000000000001] = "BonusStrict", e[e.BonusCaseSensitive = 0.25] = "BonusCaseSensitive", e;
})(tt || {});
const jo = /[.+*?^${}()[\]/\\|]/g;
function Gu(e, t) {
  const n = ve({}, Wu, t), i = [];
  let s = n.start ? "^" : "";
  const r = [], a = e.some((m) => m.some((f) => f.type === Pt.Param && /\\[1-9k]/.test(f.regexp || "")));
  for (const m of e) {
    const f = m.length ? [] : [tt.Root];
    n.strict && !m.length && (s += "/");
    for (let w = 0; w < m.length; w++) {
      const R = m[w];
      let K = tt.Segment + (n.sensitive ? tt.BonusCaseSensitive : 0);
      if (R.type === Pt.Static)
        w || (s += "/"), s += R.value.replace(jo, "\\$&"), K += tt.Static;
      else if (R.type === Pt.Param) {
        const { value: V, repeatable: se, optional: X, regexp: M } = R;
        r.push({
          name: V,
          repeatable: se,
          optional: X
        });
        const q = M || Fo;
        if (q !== Fo) {
          K += tt.BonusCustomRegExp;
          try {
            `${q}`;
          } catch (ce) {
            throw new Error(`Invalid custom RegExp for param "${V}" (${q}): ` + ce.message);
          }
        }
        let D = se ? `((?:${q})(?:/(?:${q}))*)` : `(${q})`;
        const ee = m[w + 1], be = m[w + 2];
        !a && !M && !se && be && be.type === Pt.Param && !be.regexp && ee.type === Pt.Static && (D = `([^/](?:(?!${ee.value.replace(jo, "\\$&")})[^/])*)`), w || (D = X && m.length < 2 ? `(?:/${D})` : "/" + D), X && (D += "?"), s += D, K += tt.Dynamic, X && (K += tt.BonusOptional), se && (K += tt.BonusRepeatable), q === ".*" && (K += tt.BonusWildcard);
      }
      f.push(K);
    }
    i.push(f);
  }
  if (n.strict && n.end) {
    const m = i.length - 1;
    i[m][i[m].length - 1] += tt.BonusStrict;
  }
  n.strict || (s += "/?"), n.end ? s += "$" : n.strict && !s.endsWith("/") && (s += "(?:/|$)");
  const c = new RegExp(s, n.sensitive ? "" : "i");
  function u(m) {
    const f = m.match(c), w = {};
    if (!f) return null;
    for (let R = 1; R < f.length; R++) {
      const K = f[R] || "", V = r[R - 1];
      w[V.name] = K && V.repeatable ? K.split("/") : K;
    }
    return w;
  }
  function v(m) {
    let f = "", w = !1;
    for (const R of e) {
      (!w || !f.endsWith("/")) && (f += "/"), w = !1;
      for (const K of R) if (K.type === Pt.Static) f += K.value;
      else if (K.type === Pt.Param) {
        const { value: V, repeatable: se, optional: X } = K, M = V in m ? m[V] : "";
        if (Rt(M) && !se) throw new Error(`Provided param "${V}" is an array but it is not repeatable (* or + modifiers)`);
        const q = Rt(M) ? M.join("/") : M;
        if (!q) if (X)
          R.length < 2 && (f.endsWith("/") ? f = f.slice(0, -1) : w = !0);
        else throw new Error(`Missing required param "${V}"`);
        f += q;
      }
    }
    return f || "/";
  }
  return {
    re: c,
    score: i,
    keys: r,
    parse: u,
    stringify: v
  };
}
function Ju(e, t) {
  let n = 0;
  for (; n < e.length && n < t.length; ) {
    const i = t[n] - e[n];
    if (i) return i;
    n++;
  }
  return e.length < t.length ? e.length === 1 && e[0] === tt.Static + tt.Segment ? -1 : 1 : e.length > t.length ? t.length === 1 && t[0] === tt.Static + tt.Segment ? 1 : -1 : 0;
}
function wl(e, t) {
  let n = 0;
  const i = e.score, s = t.score;
  for (; n < i.length && n < s.length; ) {
    const r = Ju(i[n], s[n]);
    if (r) return r;
    n++;
  }
  if (Math.abs(s.length - i.length) === 1) {
    if (Bo(i)) return 1;
    if (Bo(s)) return -1;
  }
  return s.length - i.length;
}
function Bo(e) {
  const t = e[e.length - 1];
  return e.length > 0 && t[t.length - 1] < 0;
}
const zu = {
  strict: !1,
  end: !0,
  sensitive: !1
};
function Qu(e, t, n) {
  const i = Gu(Ku(e.path), n), s = ve(i, {
    record: e,
    parent: t,
    children: [],
    alias: []
  });
  return t && !s.record.aliasOf == !t.record.aliasOf && t.children.push(s), s;
}
function Xu(e, t) {
  const n = [], i = /* @__PURE__ */ new Map();
  t = No(zu, t);
  function s(f) {
    return i.get(f);
  }
  function r(f, w, R) {
    const K = !R, V = Uo(f);
    V.aliasOf = R && R.record;
    const se = No(t, f), X = [V];
    if ("alias" in f) {
      const D = typeof f.alias == "string" ? [f.alias] : f.alias;
      for (const ee of D) X.push(Uo(ve({}, V, {
        components: R ? R.record.components : V.components,
        path: ee,
        aliasOf: R ? R.record : V
      })));
    }
    let M, q;
    for (const D of X) {
      const { path: ee } = D;
      if (w && ee[0] !== "/") {
        const be = w.record.path, ce = be[be.length - 1] === "/" ? "" : "/";
        D.path = w.record.path + (ee && ce + ee);
      }
      if (M = Qu(D, w, se), R ? R.alias.push(M) : (q = q || M, q !== M && q.alias.push(M), K && f.name && !Ho(M) && a(f.name)), xl(M) && u(M), V.children) {
        const be = V.children;
        for (let ce = 0; ce < be.length; ce++) r(be[ce], M, R && R.children[ce]);
      }
      R = R || M;
    }
    return q ? () => {
      a(q);
    } : Kn;
  }
  function a(f) {
    if (vl(f)) {
      const w = i.get(f);
      w && (i.delete(f), n.splice(n.indexOf(w), 1), w.children.forEach(a), w.alias.forEach(a));
    } else {
      const w = n.indexOf(f);
      w > -1 && (n.splice(w, 1), f.record.name && i.delete(f.record.name), f.children.forEach(a), f.alias.forEach(a));
    }
  }
  function c() {
    return n;
  }
  function u(f) {
    const w = ed(f, n);
    n.splice(w, 0, f), f.record.name && !Ho(f) && i.set(f.record.name, f);
  }
  function v(f, w) {
    let R, K = {}, V, se;
    if ("name" in f && f.name) {
      if (R = i.get(f.name), !R) throw An(Ae.MATCHER_NOT_FOUND, { location: f });
      se = R.record.name, K = ve(Vo(w.params, R.keys.filter((q) => !q.optional).concat(R.parent ? R.parent.keys.filter((q) => q.optional) : []).map((q) => q.name)), f.params && Vo(f.params, R.keys.map((q) => q.name))), V = R.stringify(K);
    } else if (f.path != null)
      V = f.path, R = n.find((q) => q.re.test(V)), R && (K = R.parse(V), se = R.record.name);
    else {
      if (R = w.name ? i.get(w.name) : n.find((q) => q.re.test(w.path)), !R) throw An(Ae.MATCHER_NOT_FOUND, {
        location: f,
        currentLocation: w
      });
      se = R.record.name, K = ve({}, w.params, f.params), V = R.stringify(K);
    }
    const X = [];
    let M = R;
    for (; M; )
      X.unshift(M.record), M = M.parent;
    return {
      name: se,
      path: V,
      params: K,
      matched: X,
      meta: Zu(X)
    };
  }
  e.forEach((f) => r(f));
  function m() {
    n.length = 0, i.clear();
  }
  return {
    addRoute: r,
    resolve: v,
    removeRoute: a,
    clearRoutes: m,
    getRoutes: c,
    getRecordMatcher: s
  };
}
function Vo(e, t) {
  const n = {};
  for (const i of t) i in e && (n[i] = e[i]);
  return n;
}
function Uo(e) {
  const t = {
    path: e.path,
    redirect: e.redirect,
    name: e.name,
    meta: e.meta || {},
    aliasOf: e.aliasOf,
    beforeEnter: e.beforeEnter,
    props: Yu(e),
    children: e.children || [],
    instances: {},
    leaveGuards: /* @__PURE__ */ new Set(),
    updateGuards: /* @__PURE__ */ new Set(),
    enterCallbacks: {},
    components: "components" in e ? e.components || null : e.component && { default: e.component }
  };
  return Object.defineProperty(t, "mods", { value: {} }), t;
}
function Yu(e) {
  const t = {}, n = e.props || !1;
  if ("component" in e) t.default = n;
  else for (const i in e.components) t[i] = typeof n == "object" ? n[i] : n;
  return t;
}
function Ho(e) {
  for (; e; ) {
    if (e.record.aliasOf) return !0;
    e = e.parent;
  }
  return !1;
}
function Zu(e) {
  return e.reduce((t, n) => ve(t, n.meta), {});
}
function ed(e, t) {
  let n = 0, i = t.length;
  for (; n !== i; ) {
    const r = n + i >> 1;
    wl(e, t[r]) < 0 ? i = r : n = r + 1;
  }
  const s = td(e);
  return s && (i = t.lastIndexOf(s, i - 1)), i;
}
function td(e) {
  let t = e;
  for (; t = t.parent; ) if (xl(t) && wl(e, t) === 0) return t;
}
function xl({ record: e }) {
  return !!(e.name || e.components && Object.keys(e.components).length || e.redirect);
}
function Ko(e) {
  const t = Wt(Ks), n = Wt(yl), i = gt(() => {
    const u = C(e.to);
    return t.resolve(u);
  }), s = gt(() => {
    const { matched: u } = i.value, { length: v } = u, m = u[v - 1], f = n.matched;
    if (!m || !f.length) return -1;
    const w = f.findIndex(Rn.bind(null, m));
    if (w > -1) return w;
    const R = Wo(u[v - 2]);
    return v > 1 && Wo(m) === R && f[f.length - 1].path !== R ? f.findIndex(Rn.bind(null, u[v - 2])) : w;
  }), r = gt(() => s.value > -1 && rd(n.params, i.value.params)), a = gt(() => s.value > -1 && s.value === n.matched.length - 1 && gl(n.params, i.value.params));
  function c(u = {}) {
    if (od(u)) {
      const v = t[C(e.replace) ? "replace" : "push"](C(e.to)).catch(Kn);
      return e.viewTransition && typeof document < "u" && "startViewTransition" in document && document.startViewTransition(() => v), v;
    }
    return Promise.resolve();
  }
  return {
    route: i,
    href: gt(() => i.value.href),
    isActive: r,
    isExactActive: a,
    navigate: c
  };
}
function nd(e) {
  return e.length === 1 ? e[0] : e;
}
const id = /* @__PURE__ */ lt({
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
  useLink: Ko,
  setup(e, { slots: t }) {
    const n = /* @__PURE__ */ ti(Ko(e)), { options: i } = Wt(Ks), s = gt(() => ({
      [Go(e.activeClass, i.linkActiveClass, "router-link-active")]: n.isActive,
      [Go(e.exactActiveClass, i.linkExactActiveClass, "router-link-exact-active")]: n.isExactActive
    }));
    return () => {
      const r = t.default && nd(t.default(n));
      return e.custom ? r : dt("a", {
        "aria-current": n.isExactActive ? e.ariaCurrentValue : null,
        href: n.href,
        onClick: n.navigate,
        class: s.value
      }, r);
    };
  }
}), sd = id;
function od(e) {
  if (!(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) && !e.defaultPrevented && !(e.button !== void 0 && e.button !== 0)) {
    if (e.currentTarget && e.currentTarget.getAttribute) {
      const t = e.currentTarget.getAttribute("target");
      if (/\b_blank\b/i.test(t)) return;
    }
    return e.preventDefault && e.preventDefault(), !0;
  }
}
function rd(e, t) {
  for (const n in t) {
    const i = t[n], s = e[n];
    if (typeof i == "string") {
      if (i !== s) return !1;
    } else if (!Rt(s) || s.length !== i.length || i.some((r, a) => r.valueOf() !== s[a].valueOf())) return !1;
  }
  return !0;
}
function Wo(e) {
  return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
const Go = (e, t, n) => e ?? t ?? n, ld = /* @__PURE__ */ lt({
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
  setup(e, { attrs: t, slots: n }) {
    const i = Wt(Es), s = gt(() => e.route || i.value), r = Wt(qo, 0), a = gt(() => {
      let v = C(r);
      const { matched: m } = s.value;
      let f;
      for (; (f = m[v]) && !f.components; ) v++;
      return v;
    }), c = gt(() => s.value.matched[a.value]);
    hi(qo, gt(() => a.value + 1)), hi(qu, c), hi(Es, s);
    const u = /* @__PURE__ */ Ve();
    return mi(() => [
      u.value,
      c.value,
      e.name
    ], ([v, m, f], [w, R, K]) => {
      m && (m.instances[f] = v, R && R !== m && v && v === w && (m.leaveGuards.size || (m.leaveGuards = R.leaveGuards), m.updateGuards.size || (m.updateGuards = R.updateGuards))), v && m && (!R || !Rn(m, R) || !w) && (m.enterCallbacks[f] || []).forEach((V) => V(v));
    }, { flush: "post" }), () => {
      const v = s.value, m = e.name, f = c.value, w = f && f.components[m];
      if (!w) return Jo(n.default, {
        Component: w,
        route: v
      });
      const R = f.props[m], K = R ? R === !0 ? v.params : typeof R == "function" ? R(v) : R : null, se = dt(w, ve({}, K, t, {
        onVnodeUnmounted: (X) => {
          X.component.isUnmounted && (f.instances[m] = null);
        },
        ref: u
      }));
      return Jo(n.default, {
        Component: se,
        route: v
      }) || se;
    };
  }
});
function Jo(e, t) {
  if (!e) return null;
  const n = e(t);
  return n.length === 1 ? n[0] : n;
}
const Cl = ld;
function ad(e) {
  const t = Xu(e.routes, e), n = e.parseQuery || Mu, i = e.stringifyQuery || Lo, s = e.history, r = In(), a = In(), c = In(), u = /* @__PURE__ */ da(Qt);
  let v = Qt;
  xn && e.scrollBehavior && "scrollRestoration" in history && (history.scrollRestoration = "manual");
  const m = ls.bind(null, (P) => "" + P), f = ls.bind(null, _u), w = ls.bind(null, ei);
  function R(P, G) {
    let $, te;
    return vl(P) ? ($ = t.getRecordMatcher(P), te = G) : te = P, t.addRoute(te, $);
  }
  function K(P) {
    const G = t.getRecordMatcher(P);
    G && t.removeRoute(G);
  }
  function V() {
    return t.getRoutes().map((P) => P.record);
  }
  function se(P) {
    return !!t.getRecordMatcher(P);
  }
  function X(P, G) {
    if (G = ve({}, G || u.value), typeof P == "string") {
      const E = as(n, P, G.path), T = t.resolve({ path: E.path }, G), k = s.createHref(E.fullPath);
      return ve(E, T, {
        params: w(T.params),
        hash: ei(E.hash),
        redirectedFrom: void 0,
        href: k
      });
    }
    let $;
    if (P.path != null)
      $ = ve({}, P, { path: as(n, P.path, G.path).path });
    else {
      const E = ve({}, P.params);
      for (const T in E) E[T] == null && delete E[T];
      $ = ve({}, P, { params: f(E) }), G.params = f(G.params);
    }
    const te = t.resolve($, G), p = P.hash || "";
    te.params = m(w(te.params));
    const g = wu(i, ve({}, P, {
      hash: mu(p),
      path: te.path
    })), x = s.createHref(g);
    return ve({
      fullPath: g,
      hash: p,
      query: i === Lo ? Lu(P.query) : P.query || {}
    }, te, {
      redirectedFrom: void 0,
      href: x
    });
  }
  function M(P) {
    return typeof P == "string" ? as(n, P, u.value.path) : ve({}, P);
  }
  function q(P, G) {
    if (v !== P) return An(Ae.NAVIGATION_CANCELLED, {
      from: G,
      to: P
    });
  }
  function D(P) {
    return ce(P);
  }
  function ee(P) {
    return D(ve(M(P), { replace: !0 }));
  }
  function be(P, G) {
    const $ = P.matched[P.matched.length - 1];
    if ($ && $.redirect) {
      const { redirect: te } = $;
      let p = typeof te == "function" ? te(P, G) : te;
      return typeof p == "string" && (p = p.includes("?") || p.includes("#") ? p = M(p) : { path: p }, p.params = {}), ve({
        query: P.query,
        hash: P.hash,
        params: p.path != null ? {} : P.params
      }, p);
    }
  }
  function ce(P, G) {
    const $ = v = X(P), te = u.value, p = P.state, g = P.force, x = P.replace === !0, E = be($, te);
    if (E) return ce(ve(M(E), {
      state: typeof E == "object" ? ve({}, p, E.state) : p,
      force: g,
      replace: x
    }), G || $);
    const T = $;
    T.redirectedFrom = G;
    let k;
    return !g && xu(i, te, $) && (k = An(Ae.NAVIGATION_DUPLICATED, {
      to: T,
      from: te
    }), We(te, te, !0, !1)), (k ? Promise.resolve(k) : He(T, te)).catch((I) => Bt(I) ? Bt(I, Ae.NAVIGATION_GUARD_REDIRECT) ? I : ht(I) : ue(I, T, te)).then((I) => {
      if (I) {
        if (Bt(I, Ae.NAVIGATION_GUARD_REDIRECT))
          return ce(ve({ replace: x }, M(I.to), {
            state: typeof I.to == "object" ? ve({}, p, I.to.state) : p,
            force: g
          }), G || T);
      } else I = Ke(T, te, !0, x, p);
      return at(T, te, I), I;
    });
  }
  function Ue(P, G) {
    const $ = q(P, G);
    return $ ? Promise.reject($) : Promise.resolve();
  }
  function st(P) {
    const G = Qe.values().next().value;
    return G && typeof G.runWithContext == "function" ? G.runWithContext(P) : P();
  }
  function He(P, G) {
    let $;
    const [te, p, g] = $u(P, G);
    $ = us(te.reverse(), "beforeRouteLeave", P, G);
    for (const E of te) E.leaveGuards.forEach((T) => {
      $.push(Yt(T, P, G));
    });
    const x = Ue.bind(null, P, G);
    return $.push(x), Fe($).then(() => {
      $ = [];
      for (const E of r.list()) $.push(Yt(E, P, G));
      return $.push(x), Fe($);
    }).then(() => {
      $ = us(p, "beforeRouteUpdate", P, G);
      for (const E of p) E.updateGuards.forEach((T) => {
        $.push(Yt(T, P, G));
      });
      return $.push(x), Fe($);
    }).then(() => {
      $ = [];
      for (const E of g) if (E.beforeEnter) if (Rt(E.beforeEnter)) for (const T of E.beforeEnter) $.push(Yt(T, P, G));
      else $.push(Yt(E.beforeEnter, P, G));
      return $.push(x), Fe($);
    }).then(() => (P.matched.forEach((E) => E.enterCallbacks = {}), $ = us(g, "beforeRouteEnter", P, G, st), $.push(x), Fe($))).then(() => {
      $ = [];
      for (const E of a.list()) $.push(Yt(E, P, G));
      return $.push(x), Fe($);
    }).catch((E) => Bt(E, Ae.NAVIGATION_CANCELLED) ? E : Promise.reject(E));
  }
  function at(P, G, $) {
    c.list().forEach((te) => st(() => te(P, G, $)));
  }
  function Ke(P, G, $, te, p) {
    const g = q(P, G);
    if (g) return g;
    const x = G === Qt, E = xn ? history.state : {};
    $ && (te || x ? s.replace(P.fullPath, ve({ scroll: x && E && E.scroll }, p)) : s.push(P.fullPath, p)), u.value = P, We(P, G, $, x), ht();
  }
  let ze;
  function ke() {
    ze || (ze = s.listen((P, G, $) => {
      if (!bt.listening) return;
      const te = X(P), p = be(te, bt.currentRoute.value);
      if (p) {
        ce(ve(p, {
          replace: !0,
          force: !0
        }), te).catch(Kn);
        return;
      }
      v = te;
      const g = u.value;
      xn && Ou(Mo(g.fullPath, $.delta), Fi()), He(te, g).catch((x) => Bt(x, Ae.NAVIGATION_ABORTED | Ae.NAVIGATION_CANCELLED) ? x : Bt(x, Ae.NAVIGATION_GUARD_REDIRECT) ? (ce(ve(M(x.to), { force: !0 }), te).then((E) => {
        Bt(E, Ae.NAVIGATION_ABORTED | Ae.NAVIGATION_DUPLICATED) && !$.delta && $.type === Cs.pop && s.go(-1, !1);
      }).catch(Kn), Promise.reject()) : ($.delta && s.go(-$.delta, !1), ue(x, te, g))).then((x) => {
        x = x || Ke(te, g, !1), x && ($.delta && !Bt(x, Ae.NAVIGATION_CANCELLED) ? s.go(-$.delta, !1) : $.type === Cs.pop && Bt(x, Ae.NAVIGATION_ABORTED | Ae.NAVIGATION_DUPLICATED) && s.go(-1, !1)), at(te, g, x);
      }).catch(Kn);
    }));
  }
  let At = In(), J = In(), W;
  function ue(P, G, $) {
    ht(P);
    const te = J.list();
    return te.length ? te.forEach((p) => p(P, G, $)) : console.error(P), Promise.reject(P);
  }
  function Ee() {
    return W && u.value !== Qt ? Promise.resolve() : new Promise((P, G) => {
      At.add([P, G]);
    });
  }
  function ht(P) {
    return W || (W = !P, ke(), At.list().forEach(([G, $]) => P ? $(P) : G()), At.reset()), P;
  }
  function We(P, G, $, te) {
    const { scrollBehavior: p } = e;
    if (!xn || !p) return Promise.resolve();
    const g = !$ && ku(Mo(P.fullPath, 0)) || (te || !$) && history.state && history.state.scroll || null;
    return Ii().then(() => p(P, G, g)).then((x) => x && Pu(x)).catch((x) => ue(x, P, G));
  }
  const Oe = (P) => s.go(P);
  let ct;
  const Qe = /* @__PURE__ */ new Set(), bt = {
    currentRoute: u,
    listening: !0,
    addRoute: R,
    removeRoute: K,
    clearRoutes: t.clearRoutes,
    hasRoute: se,
    getRoutes: V,
    resolve: X,
    options: e,
    push: D,
    replace: ee,
    go: Oe,
    back: () => Oe(-1),
    forward: () => Oe(1),
    beforeEach: r.add,
    beforeResolve: a.add,
    afterEach: c.add,
    onError: J.add,
    isReady: Ee,
    install(P) {
      P.component("RouterLink", sd), P.component("RouterView", Cl), P.config.globalProperties.$router = bt, Object.defineProperty(P.config.globalProperties, "$route", {
        enumerable: !0,
        get: () => C(u)
      }), xn && !ct && u.value === Qt && (ct = !0, D(s.location).catch((te) => {
      }));
      const G = {};
      for (const te in Qt) Object.defineProperty(G, te, {
        get: () => u.value[te],
        enumerable: !0
      });
      P.provide(Ks, bt), P.provide(yl, /* @__PURE__ */ Sr(G)), P.provide(Es, u);
      const $ = P.unmount;
      Qe.add(P), P.unmount = function() {
        Qe.delete(P), Qe.size < 1 && (v = Qt, ze && ze(), ze = null, u.value = Qt, ct = !1, W = !1), $();
      };
    }
  };
  function Fe(P) {
    return P.reduce((G, $) => G.then(() => st($)), Promise.resolve());
  }
  return bt;
}
const cd = {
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
var Yo;
const zo = (Yo = document.cookie.split("; ").find((e) => e.startsWith("paperwatch_lang="))) == null ? void 0 : Yo.split("=")[1], Ri = zo === "en" || !zo && document.documentElement.lang === "en" ? "en" : "zh-CN";
document.documentElement.lang = Ri;
const ud = cd;
function o(e) {
  return Ri === "en" ? ud[e] ?? e : e;
}
const dd = ["aria-label"], fd = ["href"], pd = /* @__PURE__ */ lt({
  __name: "EvidencePanel",
  setup(e, { expose: t }) {
    const n = /* @__PURE__ */ Ve(), i = /* @__PURE__ */ Ve({ title: "", quote: "", url: "" });
    async function s(r, a, c = "") {
      var u, v;
      i.value = { title: r, quote: a, url: c }, await Ii(), (u = n.value) != null && u.open || (v = n.value) == null || v.showModal();
    }
    return t({ show: s }), (r, a) => (Me(), qe("dialog", {
      ref_key: "panel",
      ref: n,
      class: "evidence-panel",
      "aria-label": C(o)("原文证据")
    }, [
      h("header", null, [
        h("h2", null, A(i.value.title), 1),
        h("button", {
          onClick: a[0] || (a[0] = (c) => {
            var u;
            return (u = n.value) == null ? void 0 : u.close();
          })
        }, A(C(o)("关闭")), 1)
      ]),
      h("blockquote", null, A(i.value.quote), 1),
      i.value.url ? (Me(), qe("a", {
        key: 0,
        href: i.value.url,
        target: "_blank",
        rel: "noopener"
      }, A(C(o)("打开来源")), 9, fd)) : Us("", !0)
    ], 8, dd));
  }
}), hd = ["value", "disabled"], md = {
  key: 0,
  role: "alert"
}, Sl = /* @__PURE__ */ lt({
  __name: "LanguagePicker",
  setup(e) {
    const t = /* @__PURE__ */ Ve(!1), n = /* @__PURE__ */ Ve("");
    async function i(s) {
      const r = s.target;
      t.value = !0, n.value = "";
      try {
        if (!(await fetch("/api/account/language", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language: r.value })
        })).ok) throw new Error();
        location.reload();
      } catch {
        r.value = Ri, n.value = o("语言设置保存失败，请重试。"), t.value = !1;
      }
    }
    return (s, r) => (Me(), qe($e, null, [
      h("label", null, [
        re(A(C(o)("语言")) + " ", 1),
        h("select", {
          value: C(Ri),
          disabled: t.value,
          onChange: i
        }, [...r[0] || (r[0] = [
          h("option", {
            value: "zh-CN",
            lang: "zh-CN"
          }, "简体中文", -1),
          h("option", {
            value: "en",
            lang: "en"
          }, "English", -1)
        ])], 40, hd)
      ]),
      n.value ? (Me(), qe("p", md, A(n.value), 1)) : Us("", !0)
    ], 64));
  }
}), gd = {
  class: "auth",
  id: "auth",
  hidden: ""
}, vd = { class: "cover" }, _d = { class: "hero" }, yd = {
  class: "login",
  id: "accountForm",
  method: "post",
  autocomplete: "on"
}, bd = ["aria-label"], wd = {
  type: "button",
  id: "loginTab"
}, xd = {
  type: "button",
  id: "registerTab"
}, Cd = { id: "accountTitle" }, Sd = ["placeholder"], Ed = {
  class: "primary",
  id: "accountSubmit"
}, Rd = /* @__PURE__ */ lt({
  __name: "AuthPage",
  setup(e) {
    return (t, n) => (Me(), qe("div", gd, [
      h("div", vd, [
        n[0] || (n[0] = h("div", { class: "brand" }, "PaperWatch", -1)),
        h("div", _d, A(C(o)("研究工作台")), 1)
      ]),
      h("form", yd, [
        Pe(Sl),
        h("nav", {
          class: "tabs",
          "aria-label": C(o)("账号入口")
        }, [
          h("button", wd, A(C(o)("登录")), 1),
          h("button", xd, A(C(o)("注册")), 1)
        ], 8, bd),
        h("h1", Cd, A(C(o)("登录")), 1),
        n[2] || (n[2] = h("p", { id: "accountHint" }, null, -1)),
        h("label", null, [
          re(A(C(o)("邮箱")), 1),
          n[1] || (n[1] = h("input", {
            type: "email",
            id: "email",
            name: "username",
            required: "",
            autocomplete: "username"
          }, null, -1))
        ]),
        h("label", null, [
          re(A(C(o)("密码")), 1),
          h("input", {
            type: "password",
            id: "password",
            name: "password",
            autocomplete: "current-password",
            minlength: "6",
            placeholder: C(o)("至少 6 个字符"),
            maxlength: "256",
            required: ""
          }, null, 8, Sd)
        ]),
        h("button", Ed, A(C(o)("登录")), 1),
        n[3] || (n[3] = h("p", {
          id: "accountError",
          role: "alert"
        }, null, -1))
      ])
    ]));
  }
}), Ad = {
  id: "settings",
  hidden: ""
}, Td = { id: "profileForm" }, Pd = ["placeholder"], Od = { class: "primary" }, kd = {
  type: "button",
  id: "openPassword",
  "aria-haspopup": "dialog"
}, Nd = {
  id: "passwordDialog",
  "aria-labelledby": "passwordTitle"
}, Dd = { id: "passwordTitle" }, Id = {
  id: "passwordForm",
  method: "post"
}, Md = {
  type: "button",
  id: "cancelPassword"
}, Ld = { class: "primary" }, qd = {
  class: "danger",
  id: "deleteAccount"
}, $d = { id: "deletionDialog" }, Fd = { id: "deletionForm" }, jd = {
  type: "button",
  id: "cancelDeletion"
}, Bd = { class: "danger" }, Vd = /* @__PURE__ */ lt({
  __name: "AccountSettings",
  setup(e) {
    return (t, n) => (Me(), qe($e, null, [
      h("section", Ad, [
        h("h1", null, A(C(o)("设置")), 1),
        Pe(Sl),
        h("form", Td, [
          h("label", null, [
            re(A(C(o)("登录邮箱")), 1),
            n[0] || (n[0] = h("input", {
              id: "profileEmail",
              type: "email",
              readonly: ""
            }, null, -1))
          ]),
          h("label", null, [
            re(A(C(o)("昵称")), 1),
            h("input", {
              id: "nickname",
              maxlength: "60",
              placeholder: C(o)("留空时显示邮箱")
            }, null, 8, Pd)
          ]),
          h("label", null, [
            re(A(C(o)("学校或机构")), 1),
            n[1] || (n[1] = h("input", {
              id: "affiliation",
              maxlength: "120"
            }, null, -1))
          ]),
          h("label", null, [
            re(A(C(o)("研究兴趣")), 1),
            n[2] || (n[2] = h("textarea", {
              id: "interests",
              maxlength: "300"
            }, null, -1))
          ]),
          h("button", Od, A(C(o)("保存资料")), 1)
        ]),
        n[7] || (n[7] = h("hr", null, null, -1)),
        h("button", kd, A(C(o)("修改密码")), 1),
        h("dialog", Nd, [
          h("h2", Dd, A(C(o)("修改密码")), 1),
          h("form", Id, [
            h("label", null, [
              re(A(C(o)("当前密码")), 1),
              n[3] || (n[3] = h("input", {
                name: "current_password",
                type: "password",
                autocomplete: "current-password",
                required: "",
                minlength: "6",
                maxlength: "256"
              }, null, -1))
            ]),
            h("label", null, [
              re(A(C(o)("新密码（至少 6 个字符）")), 1),
              n[4] || (n[4] = h("input", {
                name: "new_password",
                type: "password",
                autocomplete: "new-password",
                required: "",
                minlength: "6",
                maxlength: "256"
              }, null, -1))
            ]),
            h("label", null, [
              re(A(C(o)("确认新密码")), 1),
              n[5] || (n[5] = h("input", {
                name: "confirmation",
                type: "password",
                autocomplete: "new-password",
                required: "",
                minlength: "6",
                maxlength: "256"
              }, null, -1))
            ]),
            h("p", null, A(C(o)("保存后，其他登录会话需要重新登录。")), 1),
            h("button", Md, A(C(o)("取消")), 1),
            h("button", Ld, A(C(o)("保存新密码")), 1),
            n[6] || (n[6] = h("p", {
              id: "passwordStatus",
              role: "status"
            }, null, -1))
          ])
        ]),
        n[8] || (n[8] = h("hr", null, null, -1)),
        h("button", qd, A(C(o)("注销账号")), 1)
      ]),
      h("dialog", $d, [
        h("form", Fd, [
          h("h2", null, A(C(o)("注销账号")), 1),
          h("p", null, A(C(o)("此操作将永久删除此工作区的账号、课题、论文记录、笔记、简报和运行历史，并退出所有会话。")), 1),
          h("label", null, [
            re(A(C(o)("输入当前密码确认")), 1),
            n[9] || (n[9] = h("input", {
              id: "deletionPassword",
              type: "password",
              autocomplete: "current-password",
              required: ""
            }, null, -1))
          ]),
          n[10] || (n[10] = h("p", {
            role: "alert",
            id: "deletionError"
          }, null, -1)),
          h("button", jd, A(C(o)("取消")), 1),
          h("button", Bd, A(C(o)("永久注销账号")), 1)
        ])
      ])
    ], 64));
  }
}), Ud = {
  id: "editor",
  hidden: ""
}, Hd = { id: "editorTitle" }, Kd = { id: "mode" }, Wd = { value: "focused" }, Gd = { value: "exploratory" }, Jd = { id: "draft" }, zd = { class: "grid" }, Qd = ["placeholder"], Xd = ["placeholder"], Yd = { id: "scheduleMode" }, Zd = { value: "once" }, ef = { value: "repeat" }, tf = {
  id: "intervalLabel",
  hidden: ""
}, nf = {
  id: "broaden",
  type: "button"
}, sf = {
  id: "pendingWrap",
  hidden: ""
}, of = ["aria-label"], rf = { id: "save" }, lf = /* @__PURE__ */ lt({
  __name: "TopicEditor",
  setup(e) {
    return (t, n) => (Me(), qe("section", Ud, [
      h("h2", Hd, A(C(o)("课题配置")), 1),
      h("label", null, [
        re(A(C(o)("课题名称")) + " ", 1),
        n[0] || (n[0] = h("input", {
          id: "name",
          maxlength: "300"
        }, null, -1))
      ]),
      h("label", null, [
        re(A(C(o)("研究意图（必填）")), 1),
        n[1] || (n[1] = h("textarea", {
          id: "intent",
          maxlength: "300"
        }, null, -1))
      ]),
      h("label", null, [
        re(A(C(o)("研究背景（可选）")), 1),
        n[2] || (n[2] = h("textarea", {
          id: "background",
          maxlength: "1000"
        }, null, -1))
      ]),
      h("label", null, [
        re(A(C(o)("研究模式")) + " ", 1),
        h("select", Kd, [
          h("option", Wd, A(C(o)("目标明确型")), 1),
          h("option", Gd, A(C(o)("方向探索型")), 1)
        ])
      ]),
      h("label", null, [
        re(A(C(o)("草案费用上限（美元）")) + " ", 1),
        n[3] || (n[3] = h("input", {
          id: "draftBudget",
          value: "0.10",
          inputmode: "decimal",
          size: "5"
        }, null, -1))
      ]),
      h("button", Jd, A(C(o)("生成草案")), 1),
      n[9] || (n[9] = h("div", {
        id: "suggestions",
        "aria-live": "polite"
      }, null, -1)),
      h("h3", null, A(C(o)("监测范围与预算")), 1),
      h("div", zd, [
        h("label", null, [
          re(A(C(o)("分类范围（逗号分隔，留空 = 全部 arXiv）")), 1),
          h("input", {
            id: "categories",
            placeholder: C(o)("例如 cs.AI, cs.CL；留空 = 全 arXiv")
          }, null, 8, Qd)
        ]),
        h("label", null, [
          re(A(C(o)("种子版本（逗号分隔）")), 1),
          h("input", {
            id: "seeds",
            placeholder: C(o)("例如 2305.20050v1")
          }, null, 8, Xd)
        ]),
        h("label", null, [
          re(A(C(o)("回看天数（1–30）")), 1),
          n[4] || (n[4] = h("input", {
            id: "lookback",
            type: "number",
            min: "1",
            max: "30"
          }, null, -1))
        ]),
        h("label", null, [
          re(A(C(o)("监测方式")), 1),
          h("select", Yd, [
            h("option", Zd, A(C(o)("单次运行")), 1),
            h("option", ef, A(C(o)("持续监测（按周期运行）")), 1)
          ])
        ]),
        h("label", tf, [
          re(A(C(o)("监测间隔（分钟，至少 30）")), 1),
          n[5] || (n[5] = h("input", {
            id: "interval",
            type: "number",
            min: "30",
            max: "43200"
          }, null, -1))
        ]),
        h("label", null, [
          re(A(C(o)("运行费用上限（美元）")), 1),
          n[6] || (n[6] = h("input", {
            id: "maxCost",
            inputmode: "decimal"
          }, null, -1))
        ])
      ]),
      h("button", nf, A(C(o)("放宽到全 arXiv")), 1),
      h("details", null, [
        h("summary", null, A(C(o)("高级配置（JSON：问题 / 查询 / 额度等）")), 1),
        n[7] || (n[7] = h("textarea", {
          id: "config",
          spellcheck: "false"
        }, null, -1))
      ]),
      h("label", sf, [
        re(A(C(o)("模型待确认项")) + " ", 1),
        n[8] || (n[8] = h("ul", {
          id: "pending",
          style: { margin: "4px 0 4px 18px", padding: "0" }
        }, null, -1))
      ]),
      h("pre", {
        id: "reviewConfig",
        "aria-label": C(o)("课题确认摘要")
      }, null, 8, of),
      h("button", rf, A(C(o)("检查配置")), 1)
    ]));
  }
}), af = {
  id: "monitor",
  hidden: ""
}, cf = { id: "live" }, uf = { id: "fixture" }, df = ["title"], ff = {
  id: "viewBrief",
  hidden: ""
}, pf = {
  id: "brief",
  hidden: "",
  download: ""
}, hf = /* @__PURE__ */ lt({
  __name: "RunMonitor",
  setup(e) {
    return (t, n) => (Me(), qe("section", af, [
      h("h2", null, A(C(o)("运行监控")), 1),
      h("button", cf, A(C(o)("实时运行")), 1),
      h("button", uf, A(C(o)("固定候选运行")), 1),
      h("button", {
        id: "stop",
        title: C(o)("取消当前运行；定时监测按配置继续")
      }, A(C(o)("停止本轮")), 9, df),
      n[1] || (n[1] = h("div", {
        id: "estimate",
        class: "note"
      }, null, -1)),
      n[2] || (n[2] = h("div", {
        id: "schedule",
        class: "note"
      }, null, -1)),
      h("label", null, [
        re(A(C(o)("历史运行")) + " ", 1),
        n[0] || (n[0] = h("select", { id: "runs" }, null, -1))
      ]),
      n[3] || (n[3] = h("div", { id: "runProgress" }, null, -1)),
      n[4] || (n[4] = h("div", {
        id: "status",
        "aria-live": "polite"
      }, null, -1)),
      n[5] || (n[5] = h("pre", { id: "events" }, null, -1)),
      h("button", ff, A(C(o)("阅读简报")), 1),
      n[6] || (n[6] = re()),
      h("a", pf, A(C(o)("下载 Markdown")), 1),
      n[7] || (n[7] = h("div", { id: "deferredPanel" }, null, -1)),
      n[8] || (n[8] = h("div", { id: "historyPanel" }, null, -1)),
      n[9] || (n[9] = h("div", { id: "report" }, null, -1))
    ]));
  }
}), mf = {
  id: "paperPanel",
  hidden: ""
}, gf = ["placeholder"], vf = ["placeholder"], _f = { id: "decision" }, yf = { value: "" }, bf = { value: "include" }, wf = { value: "review" }, xf = { value: "skip" }, Cf = { id: "priority" }, Sf = { value: "" }, Ef = { value: "high" }, Rf = { value: "normal" }, Af = { id: "sort" }, Tf = { value: "" }, Pf = { value: "priority" }, Of = { value: "decision" }, kf = { value: "version" }, Nf = { id: "library" }, Df = {
  id: "more",
  hidden: ""
}, If = {
  id: "notesSection",
  hidden: ""
}, Mf = { hidden: "" }, Lf = {
  id: "notePanel",
  hidden: ""
}, qf = { id: "closeNote" }, $f = { id: "sourceDetails" }, Ff = {
  id: "deleteDocument",
  class: "danger",
  type: "button"
}, jf = /* @__PURE__ */ lt({
  __name: "TopicLibrary",
  setup(e) {
    return (t, n) => (Me(), qe($e, null, [
      h("section", mf, [
        h("h2", null, A(C(o)("课题论文")), 1),
        h("label", null, [
          re(A(C(o)("搜索（标题 / 摘要 / 事实 / 阅读卡片）")), 1),
          h("input", {
            id: "search",
            placeholder: C(o)("关键词")
          }, null, 8, gf)
        ]),
        h("label", null, [
          n[0] || (n[0] = re("RQ ID ", -1)),
          h("input", {
            id: "rq",
            placeholder: C(o)("全部")
          }, null, 8, vf)
        ]),
        h("label", null, [
          re(A(C(o)("推荐")) + " ", 1),
          h("select", _f, [
            h("option", yf, A(C(o)("全部")), 1),
            h("option", bf, A(C(o)("推荐阅读")), 1),
            h("option", wf, A(C(o)("待复核")), 1),
            h("option", xf, A(C(o)("未推荐")), 1)
          ])
        ]),
        h("label", null, [
          re(A(C(o)("优先级")) + " ", 1),
          h("select", Cf, [
            h("option", Sf, A(C(o)("全部")), 1),
            h("option", Ef, A(C(o)("高")), 1),
            h("option", Rf, A(C(o)("普通")), 1)
          ])
        ]),
        h("label", null, [
          re(A(C(o)("排序")) + " ", 1),
          h("select", Af, [
            h("option", Tf, A(C(o)("最近优先")), 1),
            h("option", Pf, A(C(o)("优先级")), 1),
            h("option", Of, A(C(o)("结论")), 1),
            h("option", kf, A(C(o)("版本")), 1)
          ])
        ]),
        h("label", null, [
          n[1] || (n[1] = h("input", {
            id: "excluded",
            type: "checkbox"
          }, null, -1)),
          re(" " + A(C(o)("显示已排除")), 1)
        ]),
        h("button", Nf, A(C(o)("刷新文献库")), 1),
        h("button", Df, A(C(o)("加载更多")), 1),
        n[2] || (n[2] = h("div", { id: "paperCards" }, null, -1)),
        n[3] || (n[3] = h("div", { id: "papers" }, null, -1)),
        n[4] || (n[4] = h("div", { id: "uploadedPapers" }, null, -1))
      ]),
      h("section", If, [
        h("h2", null, A(C(o)("课题资料")), 1),
        n[9] || (n[9] = h("div", { id: "docCards" }, null, -1)),
        n[10] || (n[10] = h("div", { id: "importMount" }, null, -1)),
        h("label", Mf, [
          re(A(C(o)("已保存资料")) + " ", 1),
          n[5] || (n[5] = h("select", { id: "noteList" }, null, -1))
        ]),
        h("div", Lf, [
          h("button", qf, A(C(o)("关闭详情")), 1),
          h("div", null, [
            h("label", null, [
              re(A(C(o)("重新分析预算（美元）")), 1),
              n[6] || (n[6] = h("input", {
                id: "noteBudget",
                inputmode: "decimal"
              }, null, -1))
            ]),
            n[8] || (n[8] = h("div", {
              id: "noteResult",
              "aria-live": "polite"
            }, null, -1)),
            h("details", $f, [
              h("summary", null, A(C(o)("查看提取文本与引用位置")), 1),
              n[7] || (n[7] = h("pre", {
                id: "noteSource",
                style: { "max-height": "24rem", overflow: "auto" }
              }, null, -1))
            ])
          ]),
          h("button", Ff, A(C(o)("删除资料")), 1)
        ])
      ])
    ], 64));
  }
}), Bf = {
  id: "meetingsPanel",
  hidden: ""
}, Vf = { id: "meetingForm" }, Uf = { class: "grid" }, Hf = { class: "note" }, Kf = {
  id: "meetingSave",
  class: "primary"
}, Wf = {
  id: "qaPanel",
  hidden: ""
}, Gf = { id: "qaForm" }, Jf = ["placeholder"], zf = {
  class: "primary",
  id: "qaSubmit"
}, Qf = /* @__PURE__ */ lt({
  __name: "ResearchViews",
  setup(e) {
    return (t, n) => (Me(), qe($e, null, [
      h("section", Bf, [
        h("h2", null, A(C(o)("组会阅读简报")), 1),
        h("form", Vf, [
          h("div", Uf, [
            h("label", null, [
              re(A(C(o)("交付时间（本地时间）")), 1),
              n[0] || (n[0] = h("input", {
                id: "meetingDue",
                type: "datetime-local",
                required: ""
              }, null, -1))
            ]),
            h("label", null, [
              re(A(C(o)("最多推荐篇数")), 1),
              n[1] || (n[1] = h("input", {
                id: "meetingMax",
                type: "number",
                min: "1",
                max: "10",
                value: "2",
                required: ""
              }, null, -1))
            ])
          ]),
          h("p", Hf, A(C(o)("交付时，从已核查并获推荐的论文和导入资料中选读。")), 1),
          h("button", Kf, A(C(o)("安排交付")), 1)
        ]),
        n[2] || (n[2] = h("p", {
          id: "meetingStatus",
          role: "status"
        }, null, -1)),
        n[3] || (n[3] = h("div", { id: "meetingList" }, null, -1))
      ]),
      h("section", Wf, [
        h("h2", null, A(C(o)("课题问答")), 1),
        h("form", Gf, [
          h("label", null, [
            re(A(C(o)("向课题中的论文和资料提问")), 1),
            h("textarea", {
              id: "qaQuestion",
              required: "",
              maxlength: "300",
              placeholder: C(o)("哪些来源最值得先读，依据是什么？")
            }, null, 8, Jf)
          ]),
          h("label", null, [
            re(A(C(o)("本次问答费用上限（美元）")), 1),
            n[4] || (n[4] = h("input", {
              id: "qaBudget",
              type: "number",
              step: "any",
              min: "0.000001",
              max: "2",
              value: "0.03",
              required: ""
            }, null, -1))
          ]),
          h("button", zf, A(C(o)("提问")), 1)
        ]),
        n[5] || (n[5] = h("p", {
          id: "qaStatus",
          role: "status"
        }, null, -1)),
        n[6] || (n[6] = h("div", { id: "qaAnswers" }, null, -1))
      ])
    ], 64));
  }
}), Xf = {
  class: "shell",
  id: "shell",
  hidden: ""
}, Yf = { "data-page": "home" }, Zf = { "data-page": "collections" }, ep = { "data-page": "monitor" }, tp = { class: "account-box" }, np = {
  id: "accountMenu",
  hidden: ""
}, ip = { "data-page": "settings" }, sp = { id: "logout" }, op = { id: "home" }, rp = { class: "banner" }, lp = { id: "newTopic" }, ap = {
  id: "example",
  type: "button"
}, cp = {
  id: "collections",
  hidden: ""
}, up = {
  id: "topicPicker",
  hidden: ""
}, dp = {
  id: "libraryNav",
  hidden: ""
}, fp = { "data-page": "collections" }, pp = { class: "tabs" }, hp = { id: "papersTab" }, mp = { id: "notesTab" }, gp = { id: "qaTab" }, vp = { id: "meetingsTab" }, _p = {
  id: "openImport",
  class: "primary",
  hidden: ""
}, yp = { id: "reviewDialog" }, bp = { id: "reviewForm" }, wp = { class: "row" }, xp = {
  type: "button",
  id: "revise"
}, Cp = {
  type: "submit",
  value: "save"
}, Sp = {
  type: "submit",
  value: "start",
  class: "primary"
}, Ep = {
  id: "actionDialog",
  "aria-labelledby": "actionTitle",
  "aria-describedby": "actionText"
}, Rp = { method: "dialog" }, Ap = {
  id: "actionInputLabel",
  hidden: ""
}, Tp = { class: "confirm-actions" }, Pp = {
  value: "cancel",
  autofocus: ""
}, Op = /* @__PURE__ */ lt({
  __name: "WorkspaceShell",
  setup(e) {
    return (t, n) => (Me(), qe($e, null, [
      n[17] || (n[17] = h("div", { id: "evidencePanel" }, null, -1)),
      Pe(Rd),
      h("div", Xf, [
        h("aside", null, [
          n[1] || (n[1] = h("div", { class: "brand" }, "PaperWatch", -1)),
          h("button", Yf, A(C(o)("首页")), 1),
          h("button", Zf, A(C(o)("资料库")), 1),
          h("button", ep, A(C(o)("运行监控")), 1),
          n[2] || (n[2] = h("div", { class: "spacer" }, null, -1)),
          h("div", tp, [
            n[0] || (n[0] = h("button", {
              id: "accountMenuButton",
              "aria-expanded": "false",
              "aria-controls": "accountMenu"
            }, [
              h("span", {
                id: "avatar",
                "aria-hidden": "true"
              }),
              h("span", { id: "displayName" })
            ], -1)),
            h("div", np, [
              h("button", ip, A(C(o)("设置")), 1),
              h("button", sp, A(C(o)("退出登录")), 1)
            ])
          ])
        ]),
        h("main", null, [
          n[7] || (n[7] = h("small", { id: "crumb" }, null, -1)),
          n[8] || (n[8] = h("div", {
            id: "message",
            role: "status"
          }, null, -1)),
          n[9] || (n[9] = h("div", {
            id: "notice",
            role: "status",
            hidden: ""
          }, null, -1)),
          Pe(Vd),
          h("div", op, [
            h("header", null, [
              h("h1", null, A(C(o)("研究首页")), 1)
            ]),
            h("div", rp, [
              h("h2", null, A(C(o)("开始一个研究课题")), 1),
              h("p", null, A(C(o)("设定研究问题和预算，持续跟踪新论文。")), 1),
              h("button", lp, A(C(o)("＋ 创建课题")), 1),
              h("div", null, [
                h("button", ap, A(C(o)("从示例开始")), 1)
              ])
            ]),
            h("h2", null, A(C(o)("我的课题")), 1),
            n[3] || (n[3] = h("div", { id: "topicCards" }, null, -1))
          ]),
          h("div", cp, [
            h("header", null, [
              h("h1", null, A(C(o)("资料库")), 1)
            ]),
            h("h2", null, A(C(o)("选择课题")), 1),
            n[4] || (n[4] = h("div", { id: "collectionCards" }, null, -1))
          ]),
          h("label", up, [
            re(A(C(o)("当前课题")), 1),
            n[5] || (n[5] = h("select", { id: "topic" }, null, -1))
          ]),
          h("div", dp, [
            h("header", null, [
              n[6] || (n[6] = h("h1", { id: "libraryName" }, null, -1)),
              h("button", fp, A(C(o)("切换课题")), 1)
            ]),
            h("div", pp, [
              h("button", hp, A(C(o)("论文")), 1),
              h("button", mp, A(C(o)("资料")), 1),
              h("button", gp, A(C(o)("课题问答")), 1),
              h("button", vp, A(C(o)("组会简报")), 1),
              h("button", _p, A(C(o)("＋ 导入资料")), 1)
            ])
          ]),
          n[10] || (n[10] = h("section", {
            id: "overview",
            hidden: ""
          }, null, -1)),
          Pe(Qf),
          Pe(lf),
          Pe(hf),
          Pe(jf)
        ])
      ]),
      h("dialog", yp, [
        h("form", bp, [
          h("h2", null, A(C(o)("确认课题配置")), 1),
          n[11] || (n[11] = h("div", { id: "reviewItems" }, null, -1)),
          n[12] || (n[12] = h("p", { id: "reviewCost" }, null, -1)),
          h("div", wp, [
            h("button", xp, A(C(o)("返回修改")), 1),
            h("button", Cp, A(C(o)("仅保存配置")), 1),
            h("button", Sp, A(C(o)("确认并开始实时运行")), 1)
          ])
        ])
      ]),
      h("dialog", Ep, [
        h("form", Rp, [
          n[15] || (n[15] = h("h2", { id: "actionTitle" }, null, -1)),
          n[16] || (n[16] = h("p", { id: "actionText" }, null, -1)),
          h("label", Ap, [
            re(A(C(o)("备注内容")), 1),
            n[13] || (n[13] = h("textarea", {
              id: "actionInput",
              rows: "3"
            }, null, -1))
          ]),
          h("div", Tp, [
            h("button", Pp, A(C(o)("取消")), 1),
            n[14] || (n[14] = h("button", {
              id: "actionSubmit",
              value: "accept"
            }, null, -1))
          ])
        ])
      ])
    ], 64));
  }
}), kp = [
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
], Zt = ad({
  history: Vu(),
  routes: kp.map((e) => ({ path: e, component: Op }))
});
function bn(e, t) {
  const n = new URL(location.href);
  return t ? n.searchParams.set(e, t) : (n.searchParams.delete(e), n.searchParams.delete("line")), Zt.push(n.pathname + n.search);
}
function Qo(e, t) {
  const n = /* @__PURE__ */ Ve([]), i = /* @__PURE__ */ Ve("");
  return si(/* @__PURE__ */ lt({ setup: () => () => {
    const s = n.value.filter((a) => (a.title + " " + (a.summary || "")).toLowerCase().includes(i.value.toLowerCase())), r = e === "docCards" ? dt("input", {
      type: "search",
      placeholder: o("搜索当前课题资料"),
      "aria-label": o("搜索当前课题资料"),
      value: i.value,
      onInput: (a) => {
        i.value = a.target.value;
      }
    }) : null;
    return dt("div", { class: "entry-list" }, [r, ...s.map((a) => dt("button", { class: "entry-card", key: a.id, onClick: () => t(a.id) }, [
      dt("strong", a.title),
      dt("small", a.status),
      a.summary ? dt("p", a.summary) : null
    ])), s.length ? null : dt("p", { class: "note" }, o(e === "docCards" ? "暂无匹配资料" : "暂无匹配论文"))]);
  } })).mount("#" + e), (s) => {
    n.value = s;
  };
}
const Np = { completed: o("已完成"), running: o("处理中"), error: o("失败"), cancelled: o("已停止"), interrupted: o("已中断"), partial: o("部分完成"), verified: o("已核查"), queued: o("排队中") };
function Ai(e) {
  return Np[e] || e;
}
const ft = /* @__PURE__ */ ti({ step: 0, status: "", phase: "", counts: [] }), Xo = [o("准备中"), o("发现论文"), o("初筛"), o("核查"), o("整理简报"), o("已完成")];
function Dp(e, t) {
  for (const n of e) {
    let i = 0;
    /matrix|compar|brief/.test(n) ? i = 4 : /verify|pdf|analy|read|fulltext/.test(n) ? i = 3 : /triage|screen/.test(n) ? i = 2 : /arxiv|discovery|expand/.test(n) && (i = 1), ft.step = Math.max(ft.step, i);
  }
  t === "completed" && (ft.step = 5);
}
function Ip() {
  si(/* @__PURE__ */ lt({ setup: () => () => ft.status ? dt("div", { class: "run-progress" }, [
    dt("progress", { value: ft.step, max: 5, "aria-label": o("本轮阶段进度"), "aria-valuetext": Xo[ft.step] }),
    dt("p", { "aria-live": "polite" }, [
      Ai(ft.status),
      ft.phase || Xo[ft.step],
      ...ft.counts.map((e) => Ai(e.status) + " " + e.count)
    ].filter(Boolean).join(" · "))
  ]) : null })).mount("#runProgress");
}
function Mp() {
  return si(pd).mount("#evidencePanel");
}
const Lp = { id: "importTitle" }, qp = ["disabled"], $p = {
  key: 0,
  id: "readingPreview"
}, Fp = ["value", "disabled"], jp = {
  key: 1,
  id: "notePreview"
}, Bp = { role: "alert" }, Vp = ["disabled"], Up = ["disabled"], Hp = /* @__PURE__ */ lt({
  __name: "ImportDialog",
  props: {
    request: { type: Function },
    saved: { type: Function }
  },
  setup(e, { expose: t }) {
    const n = e, i = /* @__PURE__ */ Ve(), s = /* @__PURE__ */ Ve(), r = /* @__PURE__ */ Ve(""), a = /* @__PURE__ */ Ve(""), c = /* @__PURE__ */ Ve(""), u = /* @__PURE__ */ Ve(""), v = /* @__PURE__ */ Ve(), m = /* @__PURE__ */ Ve([]), f = /* @__PURE__ */ Ve(), w = /* @__PURE__ */ Ve(!1), R = gt(() => f.value && !w.value && (!v.value || m.value.length));
    function K() {
      f.value = void 0, u.value = "", v.value = void 0, m.value = [];
    }
    function V(M, q, D) {
      var ee;
      K(), r.value = M, a.value = q, c.value = D, s.value && (s.value.value = ""), (ee = i.value) == null || ee.showModal();
    }
    async function se() {
      var q, D, ee, be;
      K();
      const M = (D = (q = s.value) == null ? void 0 : q.files) == null ? void 0 : D[0];
      if (M)
        try {
          const ce = /\.pdf$/i.test(M.name);
          if (!/\.(pdf|html?|json|txt|md)$/i.test(M.name)) throw Error(o("不支持此格式"));
          if (M.size > (ce ? 2e7 : 262144)) throw Error(o(ce ? "PDF 最大 20 MB" : "文本文件最大 256 KiB"));
          const Ue = await M.arrayBuffer(), st = ce ? await new Promise((Ke, ze) => {
            const ke = new FileReader();
            ke.onload = () => Ke(String(ke.result).split(",")[1]), ke.onerror = () => ze(Error(o("PDF 读取失败"))), ke.readAsDataURL(M);
          }) : new TextDecoder("utf-8", { fatal: !0, ignoreBOM: !0 }).decode(Ue);
          if (!st.trim() || st.includes("\0")) throw Error(o("文件必须包含有效文本"));
          const He = { filename: M.name, content: st }, at = /\.json$/i.test(M.name) ? await n.request("/api/topics/" + r.value + "/reading-list/preview", "POST", He) : void 0;
          if (M !== ((be = (ee = s.value) == null ? void 0 : ee.files) == null ? void 0 : be[0])) return;
          v.value = at, f.value = He;
        } catch (ce) {
          u.value = ce instanceof Error ? ce.message : String(ce);
        }
    }
    async function X() {
      var M;
      if (R.value) {
        w.value = !0, u.value = "";
        try {
          const q = !!v.value, D = await n.request(
            "/api/topics/" + r.value + (q ? "/reading-list" : "/documents"),
            "POST",
            { ...f.value, budget: c.value, ...q ? { selected: m.value } : {} }
          );
          (M = i.value) == null || M.close(), await n.saved(r.value, q ? o("已保存 ") + D.ids.length + o(" 个条目") : D.duplicate ? o("资料已存在") : D.busy ? o("已保存，正在排队") : o("资料已保存"));
        } catch (q) {
          u.value = q instanceof Error ? q.message : String(q);
        } finally {
          w.value = !1;
        }
      }
    }
    return t({ open: V }), (M, q) => (Me(), qe("dialog", {
      ref_key: "dialog",
      ref: i,
      id: "importDialog",
      "aria-labelledby": "importTitle",
      onCancel: q[3] || (q[3] = (D) => w.value && D.preventDefault())
    }, [
      h("h2", Lp, A(C(o)("导入资料")), 1),
      h("p", null, A(a.value), 1),
      h("label", null, [
        re(A(C(o)("选择文件（PDF 最大 20 MB，UTF-8 文本最大 256 KiB）")) + " ", 1),
        h("input", {
          ref_key: "input",
          ref: s,
          id: "noteFile",
          type: "file",
          accept: ".md,.txt,.html,.htm,.pdf,.json",
          disabled: w.value,
          onChange: se
        }, null, 40, qp)
      ]),
      v.value ? (Me(), qe("div", $p, [
        (Me(!0), qe($e, null, ao(v.value.issues, (D) => (Me(), qe("p", { key: D }, A(D), 1))), 128)),
        (Me(!0), qe($e, null, ao(v.value.items, (D) => (Me(), qe("label", {
          key: D.index
        }, [
          oo(h("input", {
            type: "checkbox",
            "onUpdate:modelValue": q[0] || (q[0] = (ee) => m.value = ee),
            value: D.index,
            disabled: w.value || !!D.errors.length
          }, null, 8, Fp), [
            [Zc, m.value]
          ]),
          re(" " + A([D.record.title, D.record.id, D.record.year, D.record.doi, ...D.errors].filter(Boolean).join(" · ")), 1)
        ]))), 128))
      ])) : f.value ? (Me(), qe("pre", jp, A(/\.pdf$/i.test(f.value.filename) ? f.value.filename : f.value.content), 1)) : Us("", !0),
      h("label", null, [
        re(A(C(o)("本次导入总分析预算（美元）")), 1),
        oo(h("input", {
          "onUpdate:modelValue": q[1] || (q[1] = (D) => c.value = D),
          inputmode: "decimal"
        }, null, 512), [
          [Yc, c.value]
        ])
      ]),
      h("p", null, A(C(o)("分析时会将正文与课题研究问题发送给已配置的模型。")), 1),
      h("p", Bp, A(u.value), 1),
      h("button", {
        id: "importNote",
        class: "primary",
        disabled: !R.value,
        onClick: X
      }, A(w.value ? C(o)("保存中…") : v.value ? C(o)("确认导入所选条目") : C(o)("导入并分析")), 9, Vp),
      h("button", {
        disabled: w.value,
        onClick: q[2] || (q[2] = (D) => {
          var ee;
          return (ee = i.value) == null ? void 0 : ee.close();
        })
      }, A(C(o)("关闭")), 9, Up)
    ], 544));
  }
});
function Kp() {
  const e = (l) => document.getElementById(l);
  Ip();
  const t = Mp(), n = Qo("docCards", async (l) => {
    await bn("document", l), e("noteList").value = l, await P();
  });
  let i = [], s = [];
  const r = Qo("paperCards", async (l) => {
    a = window.scrollY, await bn("paper", l), c();
  });
  let a = 0;
  function c() {
    const l = new URLSearchParams(location.search).get("paper"), d = i.find((y) => y.paper.version === l);
    if (e("paperCards").hidden = !!d, e("papers").replaceChildren(), d) {
      const y = b("button", null, o("返回论文列表"));
      y.onclick = async () => {
        await bn("paper", null), c(), window.scrollTo(0, a);
      }, e("papers").append(y, Ne(d, s));
    }
  }
  const u = si(Hp, { request: J, saved: async (l, d) => {
    (f == null ? void 0 : f.topic_id) === l && (await bn("document", null), await Qe(), e("message").textContent = d);
  } }).mount("#importMount");
  function v() {
    u.open(f.topic_id, f.config.name, String(f.config.max_cost));
  }
  e("openImport").onclick = W(v);
  let m = [], f = null, w = null, R = 0, K = !1;
  const V = {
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
  }, se = {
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
  let X = [], M = "";
  const q = [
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
  let D = {}, ee = {};
  function be() {
    return "paperwatch:new-topic:" + zt.email;
  }
  function ce() {
    if (Jt !== "editor" || f || !zt) return;
    const l = Object.fromEntries(q.map((d) => [d, e(d).value]));
    try {
      sessionStorage.setItem(be(), JSON.stringify({ fields: l, confirmations: X, draftMeta: M, draftSuggestions: D, draftAnswers: ee }));
    } catch {
      e("message").textContent = o("浏览器未能暂存草稿，请在刷新前保存课题。");
    }
  }
  function Ue() {
    try {
      sessionStorage.removeItem(be());
    } catch {
    }
  }
  function st() {
    let l;
    try {
      l = JSON.parse(sessionStorage.getItem(be()));
    } catch {
      return;
    }
    if (!(l != null && l.fields)) return;
    for (const y of q) typeof l.fields[y] == "string" && (e(y).value = l.fields[y]);
    e("intervalLabel").hidden = e("scheduleMode").value !== "repeat", X = l.confirmations || [], M = l.draftMeta || "", ee = l.draftAnswers || {}, D = l.draftSuggestions || {};
    const d = e("pending");
    d.replaceChildren();
    for (const y of X) d.append(b("li", null, y));
    e("pendingWrap").hidden = !X.length, Object.keys(D).length && x(D);
    try {
      ke();
    } catch {
      e("save").disabled = !0, e("message").textContent = o("请先修正高级 JSON");
    }
  }
  e("editor").addEventListener("input", ce);
  function He(l) {
    return l.split(",").map((d) => d.trim()).filter(Boolean);
  }
  function at(l) {
    e("intent").value = l.intent || "", e("background").value = l.background || "", e("name").value = l.name || "", e("mode").value = l.mode || "focused", e("categories").value = (l.categories || []).join(", "), e("seeds").value = (l.seeds || []).join(", "), e("lookback").value = l.lookback_days ?? 7, e("interval").value = l.interval_minutes === null || l.interval_minutes === void 0 ? "" : l.interval_minutes, e("scheduleMode").value = l.interval_minutes ? "repeat" : "once", e("intervalLabel").hidden = !l.interval_minutes, e("maxCost").value = l.max_cost ?? "0.50";
    const d = l.pending_confirmations || [], y = e("pending");
    y.replaceChildren();
    for (const _ of d) {
      const S = document.createElement("li");
      S.textContent = _, y.append(S);
    }
    e("pendingWrap").hidden = !d.length;
  }
  e("scheduleMode").onchange = () => {
    const l = e("scheduleMode").value === "repeat";
    e("intervalLabel").hidden = !l, e("interval").value = l ? e("interval").value || "60" : "", e("interval").dispatchEvent(new Event("input"));
  };
  function Ke() {
    let l = {};
    l = JSON.parse(e("config").value || "{}"), l.name = e("name").value.trim(), l.intent = e("intent").value.trim(), l.background = e("background").value.trim(), l.mode = e("mode").value, l.categories = He(e("categories").value), l.seeds = He(e("seeds").value), l.lookback_days = Number(e("lookback").value) || 7;
    const d = e("interval").value.trim();
    return l.interval_minutes = e("scheduleMode").value === "repeat" ? Number(d) : null, l.max_cost = e("maxCost").value.trim() || "0.50", l;
  }
  function ze() {
    var y, _;
    const l = Ke(), d = !((y = l.questions) != null && y.length) || !((_ = l.queries) != null && _.length);
    e("save").disabled = !l.name || !l.intent, e("save").textContent = o(d ? "生成草案并检查配置" : "检查配置");
  }
  function ke() {
    try {
      const l = Ke(), d = [];
      d.push(o("名称 · ") + (l.name || o("（未填）"))), d.push(o("分类 · ") + (l.categories && l.categories.length ? l.categories.join(o("、")) : o("全部 arXiv")));
      for (const y of l.questions || [])
        d.push(y.rq_id + " · " + y.text), d.push(o("  决定性条件 · ") + ((y.requirements || []).join(o("、")) || o("无"))), d.push(o("  优先项 · ") + ((y.priority || []).join(o("、")) || o("无")));
      for (const y of l.scope_contracts || [])
        d.push(y.rq_id + o(" · 中心概念 · ") + (y.central_concept || o("未填"))), d.push(o("  相邻家族 · ") + ((y.allowed_adjacent || []).join(o("、")) || o("无")) + o(" · 排除家族 · ") + ((y.excluded_families || []).join(o("、")) || o("无")));
      for (const y of l.queries || []) {
        const _ = Array.isArray(y) ? [y] : y.term_groups || [], S = Array.isArray(y) ? o("旧查询") : (y.rq_ids || []).join(o("、"));
        d.push(S + " · " + _.map((O) => "(" + O.join(" OR ") + ")").join(" AND "));
      }
      for (const y of X) d.push(o("待确认 · ") + y);
      M && d.push(M), e("reviewConfig").textContent = d.join(`
`);
    } catch {
      e("reviewConfig").textContent = "";
    }
    ze();
  }
  function At(l) {
    e("config").value = JSON.stringify(l, null, 2), at(l), ke();
  }
  for (const l of ["name", "intent", "background", "categories", "seeds", "lookback", "interval", "maxCost", "mode"])
    e(l).oninput = () => {
      try {
        e("config").value = JSON.stringify(Ke(), null, 2), ke();
      } catch {
        e("message").textContent = o("请先修正高级 JSON");
      }
    };
  e("config").oninput = () => {
    try {
      const l = JSON.parse(e("config").value);
      if (!l || typeof l != "object" || Array.isArray(l)) throw Error(o("请输入配置对象"));
      at(l), X = l.pending_confirmations || [], ke(), e("message").textContent = "";
    } catch (l) {
      e("save").disabled = !0, e("message").textContent = l.message;
    }
  };
  async function J(l, d = "GET", y) {
    const _ = await fetch(l, { method: d, ...y === void 0 ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(y) } });
    if (_.status === 204) return null;
    if (_.status === 401 && !Ki && !l.startsWith("/api/account/"))
      throw location.reload(), Error(o("会话已过期"));
    const S = await _.json();
    if (!_.ok) throw Error(typeof S.detail == "string" ? S.detail : JSON.stringify(S.detail));
    return S;
  }
  function W(l) {
    return async (d) => {
      const y = (d == null ? void 0 : d.currentTarget) instanceof HTMLButtonElement ? d.currentTarget : null;
      if ((y == null ? void 0 : y.getAttribute("aria-busy")) !== "true") {
        y == null || y.setAttribute("aria-busy", "true");
        try {
          e("message").textContent = "", await l();
        } catch (_) {
          e("message").textContent = _.message;
        } finally {
          y == null || y.removeAttribute("aria-busy");
        }
      }
    };
  }
  function ue(l, d) {
    return new Option(d, l);
  }
  function Ee(l) {
    ft.status = "", l !== w && (ft.step = 0), w = l || null, R = 0, e("report").replaceChildren(), e("viewBrief").textContent = o("查看简报"), e("viewBrief").hidden = !0, e("events").textContent = "", e("brief").hidden = !0, e("status").textContent = "";
  }
  async function ht(l) {
    m = await J("/api/topics"), e("topic").replaceChildren(ue("", o("新课题")), ...m.map((d) => ue(d.topic_id, d.config.name))), e("topic").value = l || "", await G(), Tl();
  }
  let We, Oe = 0;
  function ct() {
    return "/api/topics/" + f.topic_id + "/documents";
  }
  async function Qe(l) {
    if (clearTimeout(We), ++Oe, e("notesSection").hidden = !(f && Jt === "collection" && je === "notes"), e("notePanel").hidden = !0, e("noteList").replaceChildren(ue("", o("选择资料"))), e("noteSource").textContent = "", e("noteResult").replaceChildren(), !f) return;
    e("noteBudget").value = f.config.max_cost;
    const d = ct(), y = await J(d);
    if (!(!f || ct() !== d)) {
      for (const _ of y) e("noteList").append(ue(_.id, (bt[_.kind] || o("研究笔记")) + " · " + _.filename + " · " + _.created));
      n(y.map((_) => ({ id: _.id, title: _.filename, status: [{ include: o("推荐阅读"), review: o("待复核"), skip: o("未推荐") }[_.decision], bt[_.kind] || o("研究笔记"), _.queued ? o("排队中") : Ai(_.status) || (_.kind === "reading" ? o("待匹配全文") : o("已保存"))].filter(Boolean).join(" · "), summary: _.summary }))), e("noteList").value = new URLSearchParams(location.search).get("document") || "", y.some((_) => _.queued || _.status === "running") && !e("noteList").value && Jt === "collection" && je === "notes" && (We = setTimeout(W(() => {
        if (!e("importDialog").open) return Qe();
      }), 2500)), e("noteList").value ? await P() : e("docCards").hidden = !1;
    }
  }
  const bt = { html: o("网页快照"), pdf: o("论文全文"), reading: o("阅读清单条目") };
  e("noteList").onchange = W(P), e("closeNote").onclick = async () => {
    var l;
    await bn("document", null), await Qe(), (l = e("docCards").querySelector("button")) == null || l.focus();
  };
  async function Fe(l, d, y = !1) {
    const _ = e("actionDialog");
    e("actionTitle").textContent = l, e("actionText").textContent = d, e("actionInputLabel").hidden = !y, e("actionInput").value = "", e("actionSubmit").textContent = o(y ? "保存备注" : "确认删除"), e("actionSubmit").className = y ? "primary" : "danger", _.returnValue = "";
    const S = new Promise((O) => _.addEventListener("close", O, { once: !0 }));
    return _.showModal(), y && e("actionInput").focus(), await S, _.returnValue !== "accept" ? null : y ? e("actionInput").value.trim() : !0;
  }
  e("deleteDocument").onclick = W(async () => {
    const l = e("noteList").value;
    if (!l || !f) return;
    const d = ct();
    await Fe(o("删除资料？"), o("这份资料及其分析结果将被永久删除。")) && (!f || ct() !== d || e("noteList").value !== l || (await J(d + "/" + l, "DELETE", {}), f && ct() === d && e("noteList").value === l && (clearTimeout(We), ++Oe, await bn("document", null), await Qe(), e("message").textContent = o("资料已删除"))));
  });
  async function P() {
    var B;
    clearTimeout(We);
    const l = ++Oe, d = e("noteList").value;
    if (e("docCards").hidden = !!d, e("notePanel").hidden = !d || !f, e("notePanel").hidden) return;
    const y = ct() + "/" + d, _ = await J(y);
    if (l !== Oe) return;
    const S = ((B = _.analyses.find((H) => {
      var oe;
      return (oe = H.result) == null ? void 0 : oe.source_lines;
    })) == null ? void 0 : B.result.source_lines) || _.content.replace(/\r\n?/g, `
`).split(`
`), O = e("noteSource"), L = e("noteResult");
    e("sourceDetails").open = !1, O.textContent = S.map((H, oe) => oe + 1 + "  " + H).join(`
`), L.replaceChildren();
    function Q(H, oe) {
      const pe = b("button", null, H);
      pe.onclick = W(oe), L.append(pe);
    }
    if (_.kind === "html" || _.kind === "pdf") {
      const H = b("a", null, o("下载原件"));
      H.href = y + "/original", L.append(H), _.arxiv && L.append(" · ", Y(_.arxiv, null, o("查看关联论文")));
    }
    const Z = Number(new URLSearchParams(location.search).get("line"));
    Z > 0 && Z <= S.length && (e("sourceDetails").open = !0, O.replaceChildren(S.slice(0, Z - 1).join(`
`) + `
`, b("mark", null, S[Z - 1]), `
` + S.slice(Z).join(`
`))), _.kind === "reading" && L.append(b("pre", null, _.content));
    const ae = _.analyses.find((H) => H.status === "running");
    ae ? (Q(o("停止分析"), async () => {
      await J("/api/runs/" + ae.run + "/cancel", "POST", {}), await P();
    }), We = setTimeout(W(P), 1500)) : (_.analyses.length || L.append(b("p", null, o("已保存，等待手动启动分析"))), Q(_.analyses.length ? o("重新分析") : o("开始分析"), async () => {
      if ((await J(y + "/analyses", "POST", { budget: e("noteBudget").value })).busy) throw Error(o("其他任务正在运行，请稍后再分析"));
      await P();
    }));
    for (const H of _.analyses) {
      let oe = function(ie) {
        const we = ie.start === ie.end ? String(ie.start) : ie.start + "–" + ie.end, Se = b("button", "line-ref", o("〔") + (ie.page ? o("第 ") + ie.page + o(" 页 · ") : "") + we + o("〕"));
        return Se.title = o("查看原文第 ") + we + o(" 行"), Se.setAttribute("aria-label", Se.title), Se.onclick = () => {
          t.show(Se.title, ie.quote || S.slice(ie.start - 1, ie.end).join(`
`));
        }, Se;
      };
      var fe = oe;
      if (L.append(b("p", null, (bt[_.kind] || o("笔记")) + o("分析 · ") + H.started + " · " + H.status + (H.error ? " · " + H.error : ""))), !H.result) continue;
      H.result.review && L.append(b("p", null, o("研究判断 · ") + { include: o("推荐阅读"), review: o("待复核"), skip: o("未推荐") }[H.result.review.decision])), H.result.review_error && L.append(b("p", null, o("核查未完成 · ") + H.result.review_error)), H.result.scope && L.append(b("p", "note", H.result.scope)), L.append(b("h3", null, o("摘要")));
      const pe = b("p");
      for (const ie of H.result.summary) pe.append(ie.text, oe(ie), " ");
      L.append(pe);
      for (const ie of H.result.conflicts || []) {
        L.append(b("h3", null, o("说法有分歧 · ") + ie.subject));
        const we = b("div", "table-wrap"), Se = b("table"), on = Se.insertRow();
        for (const Ft of [o("来源"), o("说法"), o("原文")]) on.append(b("th", null, Ft));
        for (const Ft of ie.statements) {
          const _n = Se.insertRow();
          _n.insertCell().textContent = Ft.source, _n.insertCell().textContent = Ft.text, _n.insertCell().append(oe(Ft));
        }
        we.append(Se), L.append(we);
      }
      if (H.result.observations.length) {
        L.append(b("h3", null, o("需留意")));
        for (const ie of H.result.observations) {
          const we = b("p", null, ie.text);
          we.append(oe(ie)), L.append(we);
        }
      }
      if (H.result.questions.length) {
        const ie = b("details");
        ie.append(b("summary", null, o("可选追问（") + H.result.questions.length + o("）")));
        for (const we of H.result.questions) {
          const Se = b("p", null, we.text);
          Se.append(oe(we)), ie.append(Se);
        }
        L.append(ie);
      }
    }
  }
  async function G() {
    var d;
    clearTimeout(On), kn++, e("meetingForm").reset(), e("meetingList").replaceChildren(), e("meetingStatus").textContent = "", e("qaForm").reset(), e("qaAnswers").replaceChildren(), e("qaStatus").textContent = "", D = {}, ee = {}, e("draftBudget").value = "0.10", f = m.find((y) => y.topic_id === e("topic").value) || null, X = (f == null ? void 0 : f.config.pending_confirmations) || [], M = "", At((f == null ? void 0 : f.config) || se), await Qe(), e("suggestions").replaceChildren();
    const l = !!((d = f == null ? void 0 : f.config.fixture_versions) != null && d.length);
    e("fixture").disabled = !l, e("fixture").title = l ? "" : o("固定候选运行需要 fixture_versions（评估模式）"), Ee(null), e("papers").replaceChildren(), e("report").replaceChildren(), await $(), await ot(), await mn(), await Ye();
  }
  async function $() {
    const l = f ? await J("/api/topics/" + f.topic_id + "/runs") : [];
    e("runs").replaceChildren(ue("", o("选择运行")), ...l.map((d) => ue(d.id, d.started + " · " + d.mode + " · " + d.status))), w && (e("runs").value = w);
  }
  function te(l) {
    const d = l.data || {}, y = l.stage, _ = (Z) => String(Z ?? "").slice(0, 140), S = {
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
    }, O = [];
    d.status && O.push(d.status), d.model && O.push(o("模型 ") + d.model), d.mode && O.push(o("模式 ") + d.mode), d.version && O.push(d.version), d.origin && O.push(d.origin === "expanded" ? o("扩展查询") : o("固定查询")), d.coverage && O.push(d.coverage === "complete" ? o("窗口完整") : o("窗口部分")), d.query && O.push(_(d.query)), d.rationale && O.push(o("原因 ") + _(d.rationale)), Array.isArray(d.versions) && O.push(d.versions.length + o(" 篇")), Array.isArray(d.evidence) && O.push(d.evidence.length + o(" 条证据")), d.members != null && O.push(o("快照 ") + d.members + o(" 条")), d.side && O.push(d.side === "history" ? o("历史侧") : o("当前侧")), d.round != null && O.push(o("第 {0} 轮").replace("{0}", String(d.round))), d.kept != null && O.push(o("保留差异 ") + d.kept), Array.isArray(d.deltas) ? O.push(o("差异 ") + d.deltas.length) : d.deltas && typeof d.deltas == "object" && O.push(o("差异裁决 ") + Object.keys(d.deltas).length), Array.isArray(d.suggestions) ? O.push(o("建议 ") + d.suggestions.length) : typeof d.suggestions == "number" ? O.push(o("建议 ") + d.suggestions) : d.suggestions && typeof d.suggestions == "object" && O.push(o("建议裁决 ") + Object.keys(d.suggestions).length), d.reason && O.push(_(d.reason)), d.fields && O.push(o("字段 ") + _(d.fields)), d.elapsed_ms != null && O.push(d.elapsed_ms + " ms"), d.cost && O.push("$" + d.cost);
    const L = S[y], Q = (L || y) + " · " + O.filter(Boolean).join(" · ");
    return l.time + " · " + Q + (L ? "" : " · " + _(JSON.stringify(d)));
  }
  async function p() {
    if (!w || K) return;
    K = !0;
    const l = w;
    try {
      const [d, y] = await Promise.all([J("/api/runs/" + l), J("/api/runs/" + l + "/events?after=" + R)]);
      if (w !== l) return;
      Dp([...y.map((S) => S.stage), d.phase], d.status), Object.assign(ft, { status: d.status, phase: d.phase_label || d.phase, counts: d.counts }), e("status").textContent = ["$" + d.cost, ...d.accounting ? [o("已确认 $") + d.accounting.actual, o("估算 $") + d.accounting.estimated] : [], o("请求 ") + d.requests, ...d.counts.map((S) => S.status + " " + S.count)].filter(Boolean).join(" · ");
      for (const S of y)
        R = S.id, e("events").textContent += te(S) + `
`;
      const _ = ["completed", "partial", "error", "cancelled", "interrupted"].includes(d.status);
      e("viewBrief").hidden = !_, e("brief").hidden = !_, e("brief").href = "/api/runs/" + l + "/brief", _ && N !== l + "|" + d.status && (N = l + "|" + d.status, ot().catch(() => {
      }), mn().catch(() => {
      }), Ye().catch(() => {
      }));
    } finally {
      K = !1;
    }
  }
  function g() {
    if (!f) throw Error(o("请先保存课题"));
    return "/api/topics/" + f.topic_id;
  }
  function x(l) {
    const d = e("suggestions");
    d.replaceChildren();
    const y = (_, S, O) => {
      const L = document.createElement("div"), Q = document.createElement("span");
      Q.textContent = S + " ";
      const Z = document.createElement("button");
      Z.type = "button", Z.textContent = o("采用"), Z.onclick = W(async () => {
        O(), L.remove(), delete D[_], ce();
      }), L.append(Q, Z), d.append(L);
    };
    if (l.name && y("name", o("名称建议 · ") + l.name, () => {
      e("name").value = l.name, ke();
    }), l.suggested_categories && l.suggested_categories.length && y("suggested_categories", o("分类建议 · ") + l.suggested_categories.join(o("、")), () => {
      e("categories").value = l.suggested_categories.join(", "), ke();
    }), l.suggested_lookback_days && y("suggested_lookback_days", o("回看建议 · ") + l.suggested_lookback_days + o(" 天"), () => {
      e("lookback").value = l.suggested_lookback_days, ke();
    }), !d.childNodes.length) {
      const _ = document.createElement("div");
      _.textContent = o("无额外建议"), d.append(_);
    }
  }
  e("topic").onchange = W(G), e("example").onclick = W(async () => {
    await rt("", "editor"), X = [], M = "", D = {}, ee = {}, e("suggestions").replaceChildren(), At(V), ce();
  }), e("broaden").onclick = W(async () => {
    e("categories").value = "", ke(), ce();
  });
  async function E() {
    const l = await J("/api/topics/draft", "POST", { intent: e("intent").value, background: e("background").value, budget: e("draftBudget").value }), d = l.draft, y = Ke();
    X = d.pending_confirmations || [], M = o("草案花费 · $") + l.cost + o(" · 请求 ") + l.requests + o(" 次"), l.warnings && l.warnings.length && (M += o(" · 契约警告 ") + l.warnings.length + o(" 条")), At({
      ...y,
      mode: d.mode,
      questions: d.questions,
      queries: d.queries,
      scope_contracts: d.scope_contracts || y.scope_contracts,
      exclusions: d.exclusions,
      pending_confirmations: X
    }), D = { name: d.name, suggested_categories: d.suggested_categories, suggested_lookback_days: d.suggested_lookback_days }, ee = {}, x(D), ce();
  }
  e("draft").onclick = W(E), e("save").onclick = W(async () => {
    let l = Ke();
    if (e("scheduleMode").value === "repeat" && (!Number.isInteger(l.interval_minutes) || l.interval_minutes < 30 || l.interval_minutes > 43200)) throw Error(o("监测间隔应为 30 至 43200 的整数分钟"));
    if (!l.name) throw Error(o("请填写课题名称"));
    if (!l.questions || !l.questions.length || !l.queries || !l.queries.length) {
      e("save").disabled = !0;
      try {
        await E(), l = Ke();
      } finally {
        ze();
      }
    }
    kl(l);
  });
  async function T(l, d) {
    const y = f ? await J(g(), "PUT", { expected_revision: f.revision_id, patch: l }) : await J("/api/topics", "POST", l);
    if (f || Ue(), y.warning && (e("message").textContent = y.warning), y.contract_warnings && y.contract_warnings.length && (e("message").textContent = (y.warning ? y.warning + o("；") : "") + o("契约警告：") + y.contract_warnings.map((S) => S.message).join(o("；"))), await ht(y.topic_id), !d) {
      mt("home");
      return;
    }
    mt("monitor");
    const _ = await J(g() + "/runs", "POST", { mode: "live" });
    Ee(_.run_id), await $(), await p();
  }
  for (const l of ["live", "fixture"])
    e(l).onclick = W(async () => {
      const d = await J(g() + "/runs", "POST", { mode: l });
      Ee(d.run_id), await $(), await p();
    });
  e("stop").onclick = W(async () => {
    w && await J("/api/runs/" + w + "/cancel", "POST", {}), await p();
  }), e("runs").onchange = W(async () => {
    Ee(e("runs").value), await p();
  }), e("library").onclick = W(() => De(!0)), e("more").onclick = W(() => De(!1));
  for (const l of ["sort", "decision", "priority", "rq"])
    e(l).onchange = W(() => De(!0));
  e("search").addEventListener("keydown", (l) => {
    l.key === "Enter" && W(() => De(!0))();
  }), e("viewBrief").onclick = W(async () => {
    if (!w) return;
    if (e("report").childElementCount) {
      e("report").replaceChildren(), e("viewBrief").textContent = o("查看简报");
      return;
    }
    const l = await Bi("/api/runs/" + w + "/brief");
    ji(l), e("viewBrief").textContent = o("收起简报"), e("report").scrollIntoView({ behavior: "smooth" });
  });
  async function k(l) {
    await Fe(o("删除课题？"), o("删除课题「") + l.config.name + o("」及其论文、笔记、运行记录和配置版本？此操作不可撤销。")) && (await J("/api/topics/" + l.topic_id, "DELETE", {}), await ht(), mt("home"));
  }
  let I = 0, j = 0, F = null, N = null;
  function z(l) {
    const d = [];
    let y = "", _ = !1;
    const S = l.trim().replace(/^\|/, "").replace(/\|$/, "");
    for (const O of S) {
      if (_) {
        y += O, _ = !1;
        continue;
      }
      if (O === "\\") {
        y += O, _ = !0;
        continue;
      }
      if (O === "|") {
        d.push(y.trim()), y = "";
        continue;
      }
      y += O;
    }
    return d.push(y.trim()), d;
  }
  const U = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/;
  function b(l, d, y) {
    const _ = document.createElement(l);
    return d && (_.className = d), y !== void 0 && (_.textContent = y), _;
  }
  function Y(l, d, y) {
    const _ = document.createElement("a");
    return _.href = d == null ? "https://arxiv.org/abs/" + l : "https://arxiv.org/pdf/" + l + "#page=" + (d + 1), _.target = "_blank", _.rel = "noopener", _.textContent = y, _;
  }
  function de(l) {
    const d = { include: o("推荐阅读"), review: o("待复核"), skip: o("未推荐") }[l] || l || "—";
    return b("span", "badge " + ({ include: "b-include", review: "b-review", skip: "b-skip" }[l] || ""), d);
  }
  function me(l) {
    return [o("满足"), o("支持"), o("明确未命中"), o("推荐阅读"), o("高价值")].includes(l) ? "v-ok" : [o("未满足"), o("相反"), o("命中排除"), o("未推荐"), o("失败"), o("已停止")].includes(l) ? "v-bad" : [o("证据不足"), o("待确认"), o("待复核"), o("延期"), o("中断"), o("部分完成")].includes(l) ? "v-warn" : "";
  }
  function ge(l) {
    return { verified: o("已核实"), unsupported: o("未核实（未获支持）"), uncited: o("未核实（未引用）"), abstract_only: o("摘要级未核实") }[l] || l || "—";
  }
  function Re(l, d) {
    const y = { method: o("方法"), contribution: o("贡献"), baseline: o("基线"), metric: o("指标"), limitation: o("局限") }, _ = b("div", "reading");
    _.append(b("div", "reading-head", o("阅读卡片 · ") + (l.level === "fulltext" ? o("全文") : o("摘要级")) + " · " + (l.verified ? o("已核实") : o("未全部核实"))));
    for (const S of Object.keys(y)) {
      const O = (l.fields || {})[S] || {};
      if (!O.text) {
        _.append(b("div", "reading-field missing", y[S] + o(" · 未提供")));
        continue;
      }
      const L = b("div", "reading-field");
      if (L.append(b("span", "reading-label", y[S] + " · ")), L.append(b("span", null, O.text)), L.append(b("span", O.status === "verified" ? "v-ok" : "v-warn", " · " + ge(O.status))), O.status === "verified") for (const Q of O.evidence || [])
        L.append(document.createTextNode(" ")), L.append(Y(
          d,
          Q.page_index,
          Q.page_index === null || Q.page_index === void 0 ? o("摘要") : o("第 ") + (Q.page_index + 1) + o(" 页")
        ));
      _.append(L);
    }
    return _;
  }
  function Ne(l, d) {
    const y = l.paper || {}, _ = b("article"), S = b("div"), O = l.recommendation || {}, L = Object.values(l.relatedness || {}).filter((B) => B !== "legacy");
    let Q = "";
    L.length && (Q += o(" · 关联 ") + L.join("/")), O.depth && (Q += o(" · 推荐深度 ") + O.depth + (O.abstract_only ? o("（仅摘要）") : "")), S.append(Y(y.version, null, y.title || y.version)), S.append(
      document.createTextNode(" "),
      de(l.decision),
      b("span", null, o(" · 优先级 ") + (l.priority || "—") + o(" · 证据 ") + (l.evidence_status || "—") + o(" · 历史比较 ") + ((l.comparison || {}).status || "—") + Q)
    ), _.append(S), l.reason && _.append(b("div", "plain", o("阅读理由 · ") + l.reason)), l.reading && Object.values(l.reading.fields || {}).some((B) => B && B.text) && _.append(Re(l.reading, y.version));
    for (const [B, H] of Object.entries(l.relatedness || {}))
      H !== "core" && H !== "legacy" && _.append(b("div", "plain", o("关联（") + B + " · " + H + o("）")));
    for (const B of l.relevance || []) _.append(b("div", "plain", o("关联判断（") + B.id + " · " + B.verdict + o("）· ") + (B.reason || "")));
    const Z = {};
    for (const B of l.rule_details || []) Z[B.id] = B;
    const ae = { satisfied: o("满足"), violated: o("未满足"), unknown: o("证据不足"), not_triggered: o("不适用") };
    Object.values(l.questions || {}).forEach((B, H) => {
      (B.requirements || []).forEach((oe, pe) => {
        const ie = "R" + (H + 1) + "." + (pe + 1), we = Z[ie] || {}, Se = ae[we.verdict] || we.verdict || "—";
        _.append(b("div", "plain " + me(Se), o("决定性条件（") + ie + " · " + Se + o("）· ") + oe + (we.reason ? " · " + we.reason : "")));
      });
    }), (l.exclusions || []).forEach((B, H) => {
      const oe = "X" + (H + 1), pe = Z[oe] || {}, ie = { violated: o("命中排除"), not_triggered: o("明确未命中"), unknown: o("待确认") }[pe.verdict] || pe.verdict || "—";
      _.append(b("div", "plain " + me(ie), o("排除规则（") + oe + " · " + ie + o("）· ") + B + (pe.reason ? " · " + pe.reason : "")));
    });
    for (const B of l.unresolved_gaps || []) _.append(b("div", "plain v-warn", o("待确认 · ") + B));
    for (const B of l.facts || []) {
      _.append(b("div", "plain", o("原文事实 · ") + B.statement));
      for (const H of B.evidence || []) {
        const oe = (H.field || "") + (H.page_index === null || H.page_index === void 0 ? "" : o(" 第 ") + (H.page_index + 1) + o(" 页")), pe = b("blockquote", null, (H.quote || "").slice(0, 300) + ((H.quote || "").length > 300 ? "…" : "")), ie = b("button", "line-ref", oe);
        ie.onclick = () => t.show(y.title, H.quote, Y(y.version, H.page_index, "").href), pe.prepend(ie), _.append(pe);
      }
    }
    const fe = l.comparison || {};
    for (const B of fe.deltas || []) _.append(b("div", "plain", o("研究差异 · ") + B.rationale));
    for (const B of fe.suggestions || []) _.append(b("div", "plain", o("建议 · ") + B.text + o(" · 条件 ") + ((B.conditions || []).join(o("；")) || "—") + o(" · 未知 ") + ((B.unknowns || []).join(o("；")) || "—")));
    for (const B of Object.values(l.history || {})) _.append(b("div", "plain", o("历史事实 · ") + B.statement + " · " + B.version));
    for (const B of (d || []).filter((H) => H.version_id === y.version)) _.append(b("div", "plain", o("人工复核 · ") + B.action + (B.note ? " · " + B.note : "")));
    for (const B of ["confirm", "exclude", "note", "restore", "retry"]) {
      const H = b("button", null, { confirm: o("确认"), exclude: o("排除"), note: o("备注"), restore: o("恢复"), retry: o("重试") }[B]);
      H.onclick = W(async () => {
        if (B === "retry") {
          const oe = await J(g() + "/retry", "POST", { version_id: y.version });
          Ee(oe.run_id), await $(), await p();
        } else {
          const oe = B === "note" ? await Fe(o("论文备注"), y.title || y.version, !0) : null;
          if (B === "note" && !oe) return;
          await J(g() + "/reviews", "POST", { revision_id: f.revision_id, version_id: y.version, action: B, note: oe }), e("message").textContent = o("已保存人工复核"), await De(!0);
        }
      }), _.append(H);
    }
    return _;
  }
  async function De(l) {
    const d = g();
    l && (I = 0, e("papers").replaceChildren());
    const y = new URLSearchParams({
      rq_id: e("rq").value,
      decision: e("decision").value,
      priority: e("priority").value,
      include_excluded: e("excluded").checked,
      q: e("search").value.trim(),
      sort: e("sort").value,
      offset: I,
      limit: 20
    });
    for (const O of ["rq_id", "decision", "priority", "q", "sort"]) y.get(O) || y.delete(O);
    const _ = await J(d + "/library?" + y), S = new URLSearchParams(location.search).get("paper");
    if (S && !_.items.some((O) => O.paper.version === S)) {
      const O = await J(d + "/library?include_excluded=true&version_id=" + encodeURIComponent(S));
      _.items.push(...O.items);
    }
    !f || d !== g() || (j = _.total, I += _.items.length, i = l ? _.items : [...i, ..._.items], s = _.reviews, r(i.map((O) => ({ id: O.paper.version, title: O.paper.title, status: de(O.decision).textContent, summary: O.reason }))), c(), e("more").hidden = I >= j);
  }
  async function ot() {
    const l = e("deferredPanel");
    if (l.replaceChildren(), !f) return;
    const d = await J("/api/topics/" + f.topic_id + "/deferred");
    l.append(b("h3", null, o("延期队列 · ") + d.total + o(" 篇")));
    const y = b("button", null, o("再跑一轮"));
    if (y.onclick = W(async () => {
      const S = await J(g() + "/runs", "POST", { mode: "live" });
      Ee(S.run_id), await $(), await p();
    }), l.append(y), !d.items.length) {
      l.append(b("div", "note", o("无延期条目")));
      return;
    }
    const _ = b("ul");
    for (const S of d.items) {
      const O = b("li");
      O.append(Y(S.version, null, (S.title || S.version) + " ")), O.append(b("span", "note", S.version + " · " + (S.reason || "")));
      const L = b("button", null, o("重试这篇"));
      L.onclick = W(async () => {
        const Q = await J(g() + "/retry", "POST", { version_id: S.version });
        Ee(Q.run_id), await $(), await p();
      }), O.append(L), _.append(O);
    }
    l.append(_);
  }
  function ut(l) {
    if (!l.config.interval_minutes) return o("单次运行 · 本轮结束后需手动启动下一轮");
    const d = l.next_due ? new Date(l.next_due).toLocaleString(document.documentElement.lang) : o("正在安排");
    return o("持续监测 · 每 ") + l.config.interval_minutes + o(" 分钟 · 下次自动运行：") + d;
  }
  async function mn() {
    if (!f) {
      e("estimate").textContent = "", e("schedule").textContent = "";
      return;
    }
    const l = await J("/api/topics/" + f.topic_id + "/estimate");
    e("estimate").textContent = o("预计再跑一轮 ≈ ") + (l.estimate ? "$" + l.estimate : "—") + o("（上限 $") + l.cap + o("）· 延期 ") + l.deferred_count + o(" 篇"), e("schedule").textContent = ut(f);
  }
  async function Xe(l) {
    Ee(l), await p();
    const d = await Bi("/api/runs/" + l + "/brief");
    ji(d), e("viewBrief").textContent = o("收起简报"), e("report").scrollIntoView({ behavior: "smooth" });
  }
  async function Ye() {
    const l = e("historyPanel");
    if (l.replaceChildren(), !f) return;
    const d = await J("/api/topics/" + f.topic_id + "/history?limit=50");
    if (l.append(b("h3", null, o("历史运行 · ") + d.total + o(" 次"))), !d.items.length) {
      l.append(b("div", "note", o("暂无历史运行")));
      return;
    }
    const y = b("ul");
    for (const _ of d.items) {
      const S = _.counts || {}, O = b("li");
      O.append(b("div", null, (_.revision_name || o("(未命名)")) + " · " + _.mode + " · " + _.status + " · $" + _.cost + o(" · 请求 ") + _.requests + o(" · 核查 ") + (S.verified || 0) + o(" / 延期 ") + (S.deferred || 0) + (S.error ? o(" / 失败 ") + (S.error || 0) : ""))), O.append(b("div", "note", _.started + " → " + (_.ended || "—") + " · " + _.id));
      const L = b("button", null, o("查看简报"));
      L.onclick = W(() => Xe(_.id)), O.append(L);
      const Q = b("button", null, o("按此配置再跑一轮"));
      Q.onclick = W(async () => {
        const ae = await J("/api/runs/" + _.id + "/continue", "POST", {});
        Ee(ae.run_id), await $(), await p(), await Ye();
      }), O.append(Q);
      const Z = b("button", "danger", o("删除本轮记录"));
      Z.onclick = W(async () => {
        await Fe(o("删除本轮记录？"), o("删除该运行及其条目、事件、请求？不可撤销。")) && (await J("/api/runs/" + _.id, "DELETE", {}), w === _.id && Ee(null), await $(), await Ye(), await ot(), await mn());
      }), O.append(Z), y.append(O);
    }
    l.append(y);
  }
  async function oi() {
    try {
      if (!f) return;
      const d = (await J("/api/topics")).find((S) => S.topic_id === f.topic_id);
      d && (f.next_due = d.next_due, e("schedule").textContent = ut(d));
      const _ = (await J("/api/topics/" + f.topic_id + "/runs")).find((S) => S.status === "running");
      if (_ && _.id !== w && _.id !== F) {
        F = _.id;
        const S = o("定时运行已开始：") + _.id;
        e("notice").hidden = !1, e("notice").textContent = S, "Notification" in window && (Notification.permission === "granted" ? new Notification("PaperWatch", { body: S }) : Notification.permission !== "denied" && Notification.requestPermission()), Jt === "monitor" ? (Ee(_.id), await $(), await p()) : await $();
      }
    } catch {
    }
  }
  const gn = /\[([^\]]*)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\\([\\\[\]*_!`|~#])/g;
  function sn(l) {
    const d = document.createDocumentFragment();
    let y = 0, _;
    for (gn.lastIndex = 0; _ = gn.exec(l); ) {
      if (_.index > y && d.append(document.createTextNode(l.slice(y, _.index))), _[1] !== void 0)
        if (/^https:\/\/arxiv\.org\//.test(_[2])) {
          const S = document.createElement("a");
          S.href = _[2], S.target = "_blank", S.rel = "noopener", S.textContent = _[1], d.append(S);
        } else d.append(document.createTextNode(_[1]));
      else if (_[3] !== void 0) {
        const S = document.createElement("strong");
        S.textContent = _[3], d.append(S);
      } else if (_[4] !== void 0) {
        const S = document.createElement("code");
        S.textContent = _[4], d.append(S);
      } else _[5] !== void 0 && d.append(document.createTextNode(_[5]));
      y = gn.lastIndex;
    }
    return y < l.length && d.append(document.createTextNode(l.slice(y))), d;
  }
  function El(l) {
    const d = o("满足|未满足|证据不足|相反|支持|命中排除|明确未命中|待确认|推荐阅读|待复核|未推荐|高价值|延期|失败|部分完成|已停止|中断"), y = document.createTreeWalker(l, NodeFilter.SHOW_TEXT), _ = [];
    let S;
    for (; S = y.nextNode(); ) _.push(S);
    for (const O of _) {
      const L = O.parentNode && O.parentNode.nodeName;
      if (L === "A" || L === "CODE") continue;
      const Q = O.nodeValue || "", Z = new RegExp("(" + d + ")", "g");
      if (!Z.test(Q)) continue;
      const ae = document.createDocumentFragment();
      let fe = 0, B;
      for (Z.lastIndex = 0; B = Z.exec(Q); )
        B.index > fe && ae.append(document.createTextNode(Q.slice(fe, B.index))), ae.append(b("span", me(B[1]), B[1])), fe = Z.lastIndex;
      fe < Q.length && ae.append(document.createTextNode(Q.slice(fe))), O.parentNode.replaceChild(ae, O);
    }
  }
  function ji(l, d = e("report")) {
    d.replaceChildren();
    const y = b("nav", "toc");
    y.append(b("strong", null, o("目录"))), d.append(y);
    let _ = null, S = [];
    const O = () => {
      S = [];
    }, L = l.split(/\r?\n/);
    for (let Q = 0; Q < L.length; Q++) {
      const Z = L[Q];
      if (Z.trim() === "") {
        O();
        continue;
      }
      if (/^\s*\|.*\|\s*$/.test(Z) && Q + 1 < L.length && U.test(L[Q + 1])) {
        O();
        const B = b("table"), H = b("thead"), oe = b("tr"), pe = z(Z);
        for (const Se of pe) {
          const on = b("th");
          on.append(sn(Se)), oe.append(on);
        }
        H.append(oe), B.append(H);
        const ie = b("tbody");
        for (Q += 2; Q < L.length && /^\s*\|.*\|\s*$/.test(L[Q]); Q++) {
          const Se = z(L[Q]), on = b("tr");
          for (let Ft = 0; Ft < pe.length; Ft++) {
            const _n = b("td");
            _n.append(sn(Se[Ft] || "")), on.append(_n);
          }
          ie.append(on);
        }
        Q--, B.append(ie);
        const we = b("div", "table-wrap");
        we.append(B), (_ || d).append(we);
        continue;
      }
      let ae;
      if (ae = /^(#{1,3})\s+(.*)$/.exec(Z)) {
        const B = ae[1].length, H = ae[2];
        if (O(), B === 1) {
          const oe = b("h2");
          oe.append(sn(H)), d.append(oe), _ = null;
        } else if (B === 2) {
          const oe = document.createElement("details");
          oe.open = !0;
          const pe = document.createElement("summary");
          pe.append(sn(H));
          const ie = b("div");
          oe.append(pe, ie), d.append(oe), _ = ie;
          const we = b("a", null, H);
          we.href = "#", we.onclick = (Se) => {
            Se.preventDefault(), oe.open = !0, oe.scrollIntoView({ behavior: "smooth" });
          }, y.append(we);
        } else {
          const oe = b("h4");
          oe.append(sn(H)), (_ || d).append(oe);
          const pe = b("a", null, "· " + H);
          pe.href = "#", pe.onclick = (ie) => {
            ie.preventDefault(), oe.scrollIntoView({ behavior: "smooth" });
          }, y.append(pe);
        }
        continue;
      }
      if (ae = /^(\s*)[-*]\s+(.*)$/.exec(Z)) {
        const B = Math.min(2, Math.floor(ae[1].length / 2)), H = ae[2];
        if (S.length > B + 1 && (S.length = B + 1), !S[B]) {
          const pe = b("ul");
          (B === 0 ? _ || d : S[B - 1] && S[B - 1].lastLi || _ || d).append(pe), S[B] = { ul: pe, lastLi: null };
        }
        const oe = b("li");
        oe.append(sn(H)), S[B].ul.append(oe), S[B].lastLi = oe;
        continue;
      }
      O();
      const fe = b("div", "plain");
      fe.append(sn(Z)), (_ || d).append(fe);
    }
    El(d);
  }
  async function Bi(l) {
    const d = await fetch(l), y = await d.text();
    if (!d.ok) throw Error(y || "HTTP " + d.status);
    return y;
  }
  setInterval(() => {
    Jt === "monitor" && w && p().catch((l) => {
      e("message").textContent = l.message;
    });
  }, 1e3), setInterval(oi, 15e3);
  let Jt = "home", je = "papers", Ws = !1;
  const Rl = { overview: o("课题详情"), settings: o("设置"), home: o("首页"), editor: o("课题配置"), collections: o("资料库"), collection: o("课题资料库"), monitor: o("运行监控") };
  function Gs(l) {
    const d = f == null ? void 0 : f.topic_id;
    return l === "overview" ? "/topics/" + d + "/overview" : l === "settings" ? "/settings" : l === "editor" ? d ? "/topics/" + d + "/edit" : "/topics/new" : l === "collection" ? "/topics/" + d + "/library/" + je : l === "monitor" ? d ? "/topics/" + d + "/monitor" : "/monitor" : l === "collections" ? "/library" : "/home";
  }
  function mt(l, d = !0) {
    clearTimeout(On), kn++, d && location.pathname !== Gs(l) && Zt.push(Gs(l)), Jt = l, Hi(), l === "settings" && Ui();
    for (const y of ["home", "collections", "editor", "monitor", "settings", "overview"]) e(y).hidden = y !== l;
    e("topicPicker").hidden = l !== "monitor", e("libraryNav").hidden = l !== "collection", e("openImport").hidden = l !== "collection" || je !== "notes", e("libraryName").textContent = (f == null ? void 0 : f.config.name) || o("资料库"), e("editorTitle").textContent = o(f ? "修改课题配置" : "创建课题"), e("paperPanel").hidden = l !== "collection" || je !== "papers", e("notesSection").hidden = l !== "collection" || je !== "notes", e("qaPanel").hidden = l !== "collection" || je !== "qa", e("meetingsPanel").hidden = l !== "collection" || je !== "meetings", e("meetingsTab").classList.toggle("active", je === "meetings"), e("qaTab").classList.toggle("active", je === "qa"), e("notesTab").classList.toggle("active", je === "notes"), e("papersTab").classList.toggle("active", je === "papers"), document.querySelectorAll("aside [data-page]").forEach((y) => y.classList.toggle("active", y.dataset.page === ({ collection: "collections", editor: "home", overview: "home" }[l] || l))), e("crumb").textContent = o("工作台　/　") + Rl[l], window.scrollTo(0, 0);
  }
  async function Al() {
    const l = f, d = l.config, y = e("overview"), _ = b("header"), S = b("button", null, o("修改配置"));
    S.onclick = W(() => rt(l.topic_id, "editor")), _.append(b("h1", null, d.name), S), y.replaceChildren(_, b("p", null, d.intent)), d.background && y.append(b("h2", null, o("研究背景")), b("p", null, d.background));
    const O = b("ul");
    for (const ie of d.questions) O.append(b("li", null, ie.text));
    y.append(b("h2", null, o("研究问题")), O);
    const L = b("details");
    L.append(b("summary", null, o("研究设置")));
    for (const [ie, we] of [[o("分类范围"), d.categories.join(o("、")) || o("全部")], [o("种子版本"), d.seeds.join(o("、")) || o("无")], [o("回看天数"), d.lookback_days], [o("每轮预算"), "$" + d.max_cost]])
      L.append(b("p", null, ie + " · " + we));
    y.append(L, b("h2", null, o("监测进展")), b("p", null, ut(l)));
    const Q = b("button", null, o("查看运行"));
    Q.onclick = W(() => rt(l.topic_id, "monitor")), y.append(Q);
    const Z = g(), [ae, fe, B] = await Promise.all([J(Z + "/runs"), J(Z + "/library?limit=1&include_excluded=true"), J(Z + "/documents")]);
    if (f !== l || Jt !== "overview") return;
    ae.length && y.append(b("p", null, o("最近一轮 · ") + Ai(ae[0].status) + " · " + new Date(ae[0].ended || ae[0].started).toLocaleString(document.documentElement.lang))), y.append(b("h2", null, o("课题资料库")));
    for (const [ie, we] of [["papers", o("论文（") + fe.total + o("）")], ["notes", o("资料（") + B.length + o("）")], ["qa", o("课题问答")], ["meetings", o("组会简报")]]) {
      const Se = b("a", "overview-tab", we);
      Se.href = "/topics/" + l.topic_id + "/library/" + ie, y.append(Se);
    }
    y.append(b("h2", null, o("最近研究简报")));
    const H = ae.find((ie) => ["completed", "partial"].includes(ie.status));
    if (!H) {
      y.append(b("p", "note", o("尚未生成研究简报")));
      return;
    }
    const oe = await Bi("/api/runs/" + H.id + "/brief");
    if (f !== l || Jt !== "overview") return;
    const pe = b("div");
    y.append(pe), ji(oe, pe);
  }
  async function rt(l, d, y = "papers", _ = !0) {
    e("topic").value = l, await G(), je = y, mt(d, _), d === "editor" && !f && st(), d === "overview" && await Al(), d === "collection" && (y === "notes" ? await Qe() : y === "qa" ? await Vi() : y === "meetings" ? await vn() : await De(!0)), d === "monitor" && e("runs").options.length > 1 && (Ee(e("runs").options[1].value), e("runs").value = w, await p());
  }
  document.addEventListener("click", (l) => {
    for (const d of document.querySelectorAll("#topicCards .topic-more[open]"))
      d.contains(l.target) || (d.open = !1);
  }), document.addEventListener("keydown", (l) => {
    if (l.key !== "Escape") return;
    const d = document.querySelector("#topicCards .topic-more[open]");
    d && (d.open = !1, d.querySelector("summary").focus());
  });
  function Js(l) {
    if (!l.open) return;
    const d = l.querySelector(".topic-menu"), y = l.getBoundingClientRect(), _ = y.right + d.offsetWidth + 12 > document.documentElement.clientWidth;
    d.classList.toggle("below", _), d.classList.toggle("above", (_ ? y.bottom : y.top) + d.offsetHeight > window.innerHeight && y.top >= d.offsetHeight);
  }
  window.addEventListener("resize", () => document.querySelectorAll(".topic-more[open]").forEach(Js));
  function Tl() {
    for (const [d, y] of [["topicCards", "home"], ["collectionCards", "collections"]]) {
      const _ = e(d);
      _.replaceChildren(), m.length || _.append(b("p", "card", o("暂无课题，请先在首页创建课题。")));
      for (const S of m) {
        let Z = function(fe, B, H, oe = Q) {
          const pe = b("button", H, fe);
          pe.onclick = W(B), oe.append(pe);
        };
        var l = Z;
        const O = b("article", "card row"), L = b("a"), Q = b("div");
        L.append(b("h3", null, S.config.name), b("small", null, S.config.intent));
        const ae = y === "home";
        if (L.href = "/topics/" + S.topic_id + (ae ? "/overview" : "/library/papers"), L.className = "topic-overview-link", L.setAttribute("aria-label", o(ae ? "查看详情：" : "查看资料库：") + S.config.name), L.onclick = (fe) => {
          fe.ctrlKey || fe.metaKey || fe.shiftKey || fe.altKey || (fe.preventDefault(), W(() => rt(S.topic_id, ae ? "overview" : "collection"))());
        }, O.append(L), ae) {
          Q.className = "topic-actions", Z(o("查看运行"), () => rt(S.topic_id, "monitor"), "primary"), O.className = "card home-topic";
          const fe = b("details", "topic-more"), B = b("summary", null, "⋯"), H = b("div", "topic-menu");
          B.setAttribute("aria-label", o("更多操作")), B.title = o("更多操作"), fe.append(B, H), Q.append(fe), fe.ontoggle = () => Js(fe), H.onclick = () => {
            fe.open = !1;
          }, Z(o("组会简报"), () => rt(S.topic_id, "collection", "meetings"), null, H), Z(o("课题问答"), () => rt(S.topic_id, "collection", "qa"), null, H), Z(o("修改配置"), () => rt(S.topic_id, "editor"), null, H), Z(o("删除课题"), () => k(S), "danger", H), O.append(Q);
        }
        _.append(O);
      }
    }
  }
  document.querySelectorAll("[data-page]").forEach((l) => l.onclick = W(async () => {
    if (l.dataset.page === "monitor" && m.length) {
      await rt((f == null ? void 0 : f.topic_id) || m[0].topic_id, "monitor");
      return;
    }
    mt(l.dataset.page);
  })), e("newTopic").onclick = W(() => rt("", "editor")), e("topic").onchange = W(() => rt(e("topic").value, "monitor")), e("papersTab").onclick = W(async () => {
    je = "papers", mt("collection"), await De(!0);
  }), e("notesTab").onclick = W(async () => {
    je = "notes", mt("collection"), await Qe();
  }), e("qaTab").onclick = W(async () => {
    je = "qa", mt("collection"), await Vi();
  }), e("meetingsTab").onclick = W(async () => {
    je = "meetings", mt("collection"), await vn();
  });
  let On, kn = 0;
  function Pl(l) {
    const d = b("article", "card"), y = new Date(l.due).toLocaleString(document.documentElement.lang);
    if (d.append(b("h3", null, y + " · " + (l.delivered ? o("已交付") : o("待交付")))), !l.delivered) {
      d.append(b("p", null, o("最多推荐 ") + l.max_papers + o(" 篇")));
      const _ = b("button", null, o("取消计划")), S = f.topic_id;
      return _.onclick = W(async () => {
        await J("/api/topics/" + S + "/meeting-briefs/" + l.id, "DELETE", {}), (f == null ? void 0 : f.topic_id) === S && !e("meetingsPanel").hidden && await vn();
      }), d.append(_), d;
    }
    d.append(b("p", null, l.content.summary + o(" 生成于 ") + new Date(l.delivered).toLocaleString(document.documentElement.lang)));
    for (const _ of l.content.papers) {
      if (d.append(
        b("h4", null, _.title),
        b("p", null, o("研究问题 · ") + _.questions.join(" / ")),
        b("p", null, o("入选依据 · ") + _.reason)
      ), _.source_url) {
        const O = b("a", null, o("查看资料原文"));
        O.href = _.source_url, d.append(O);
      } else d.append(Y(_.version, _.page_index, _.page_index == null ? o("先读摘要") : o("先读第 ") + (_.page_index + 1) + o(" 页")));
      const S = b("button", null, o("查看原文摘录"));
      S.onclick = () => t.show(_.title, _.quote, _.source_url || Y(_.version, _.page_index, "").href), d.append(S);
    }
    return d;
  }
  async function vn() {
    const l = f == null ? void 0 : f.topic_id, d = ++kn;
    if (clearTimeout(On), !!l)
      try {
        const y = await J("/api/topics/" + l + "/meeting-briefs");
        if (d !== kn) return;
        e("meetingList").replaceChildren(...y.map(Pl)), y.length || e("meetingList").append(b("p", "note", o("尚未安排组会简报。")));
        const _ = y.filter((S) => !S.delivered);
        if (_.length) {
          const S = Math.min(..._.map((O) => new Date(O.due).getTime() - Date.now()));
          On = setTimeout(vn, Math.max(3e3, Math.min(S, 36e5)));
        }
      } catch (y) {
        if (d !== kn) return;
        e("meetingStatus").textContent = y.message, On = setTimeout(vn, 1e4);
      }
  }
  e("meetingForm").onsubmit = async (l) => {
    l.preventDefault();
    const d = f == null ? void 0 : f.topic_id;
    if (d) {
      e("meetingSave").disabled = !0;
      try {
        await J("/api/topics/" + d + "/meeting-briefs", "POST", {
          due: new Date(e("meetingDue").value).toISOString(),
          max_papers: Number(e("meetingMax").value)
        }), (f == null ? void 0 : f.topic_id) === d && !e("meetingsPanel").hidden && (e("meetingStatus").textContent = o("已安排交付。"), await vn());
      } catch (y) {
        (f == null ? void 0 : f.topic_id) === d && (e("meetingStatus").textContent = y.message);
      } finally {
        e("meetingSave").disabled = !1;
      }
    }
  };
  const ri = /* @__PURE__ */ new Set();
  let zs = 0;
  function Ol(l) {
    const d = b("article", "card"), y = l.answer;
    if (d.append(b("h3", null, l.question)), !y) {
      const _ = { running: o("正在作答"), error: o("作答失败"), cancelled: o("已取消"), interrupted: o("运行中断") };
      return d.append(b("p", null, l.error || _[l.status] || l.status)), d;
    }
    d.append(b("strong", null, { answered: o("有证据支持"), conflict: o("来源结论有分歧"), insufficient: o("证据不足") }[y.status]));
    for (const _ of y.points) {
      d.append(b("p", null, _.text));
      for (const S of _.citations) {
        const O = b("details"), L = S.page ? o("第 ") + S.page + o(" 页") : S.source_url.startsWith("/") ? o("资料原文") : S.field === "title" ? o("标题") : o("摘要");
        O.append(b("summary", null, S.title + " · " + L), b("blockquote", null, S.quote));
        const Q = b("a", null, o("打开论文原文"));
        Q.href = S.source_url, Q.target = "_blank", Q.rel = "noopener noreferrer";
        const Z = b("button", null, S.title + " · " + L);
        Z.onclick = () => t.show(Z.textContent, S.quote, S.source_url), d.append(Z);
      }
    }
    return y.gap && d.append(b("p", null, y.gap)), d.append(b("small", null, o("模型请求 ") + l.requests + o(" 次 · 估算费用 $") + l.cost)), d;
  }
  async function Vi() {
    const l = f == null ? void 0 : f.topic_id, d = ++zs;
    if (!l) return;
    e("qaSubmit").disabled = ri.has(l);
    const y = await J("/api/topics/" + l + "/qa");
    d !== zs || (f == null ? void 0 : f.topic_id) !== l || (e("qaAnswers").replaceChildren(...y.map(Ol)), y.length || e("qaAnswers").append(b("p", "note", o("当前课题配置还没有问答记录。"))));
  }
  e("qaForm").onsubmit = async (l) => {
    l.preventDefault();
    const d = f == null ? void 0 : f.topic_id, y = e("qaQuestion").value.trim();
    if (!(!d || !y || ri.has(d))) {
      ri.add(d), e("qaSubmit").disabled = !0, e("qaStatus").textContent = o("正在检索论文并核对引用…");
      try {
        await J("/api/topics/" + d + "/qa", "POST", { question: y, budget: e("qaBudget").value }), (f == null ? void 0 : f.topic_id) === d && (e("qaQuestion").value = "", e("qaStatus").textContent = o("问答已保存。"));
      } catch (_) {
        (f == null ? void 0 : f.topic_id) === d && (e("qaStatus").textContent = _.message);
      } finally {
        if (ri.delete(d), (f == null ? void 0 : f.topic_id) === d) {
          e("qaSubmit").disabled = !1;
          try {
            await Vi();
          } catch (_) {
            e("qaStatus").textContent = _.message;
          }
        }
      }
    }
  };
  function kl(l) {
    const d = e("reviewItems");
    d.replaceChildren(b("p", null, l.name));
    for (const S of l.questions) d.append(b("p", null, S.rq_id + " · " + S.text));
    const y = l.pending_confirmations || [], _ = [];
    for (const S of y) {
      const O = b("fieldset"), L = b("input"), Q = [];
      O.append(b("legend", null, S)), L.hidden = !0, L.placeholder = o("填写回答"), L.maxLength = 300, L.setAttribute("aria-label", o("其他回答"));
      for (const ae of [o("确认"), o("否认"), o("其他回答")]) {
        const fe = b("label", "choice"), B = b("input");
        B.type = "radio", B.name = "answer" + _.length, B.value = ae, B.required = !0, B.onchange = () => {
          L.hidden = ae !== o("其他回答"), L.required = !L.hidden, L.hidden || L.focus();
        }, fe.append(B, document.createTextNode(ae)), O.append(fe), Q.push(B);
      }
      const Z = Object.hasOwn(ee, S) ? ee[S] : null;
      if (Z) {
        for (const ae of Q) ae.checked = ae.value === Z.choice;
        L.value = Z.text, L.hidden = Z.choice !== o("其他回答"), L.required = !L.hidden;
      }
      O.oninput = () => {
        var ae;
        ee = { ...ee, [S]: { choice: (ae = Q.find((fe) => fe.checked)) == null ? void 0 : ae.value, text: L.value } }, ce();
      }, O.append(L), d.append(O), _.push({ question: S, choices: Q, answer: L });
    }
    y.length || d.append(b("p", null, o("当前配置没有待确认项。"))), e("reviewCost").textContent = (l.interval_minutes ? o("持续监测：每 ") + l.interval_minutes + o(" 分钟运行一轮，保存后生效。") : o("单次运行。")) + o("每轮费用上限 $") + l.max_cost, e("reviewDialog").showModal(), e("revise").onclick = () => e("reviewDialog").close(), e("reviewForm").onsubmit = async (S) => {
      S.preventDefault();
      const O = S.submitter;
      O.disabled = !0, _.length && (l.clarifications = _.map(({ question: L, choices: Q, answer: Z }) => {
        const ae = Q.find((fe) => fe.checked).value;
        return { question: L, answer: ae === o("其他回答") ? Z.value.trim() : ae };
      })), l.pending_confirmations = [];
      try {
        await T(l, O.value === "start");
      } catch (L) {
        e("message").textContent = L.message;
      } finally {
        O.disabled = !1, e("reviewDialog").close();
      }
    };
  }
  let zt;
  function Ui() {
    const l = zt.nickname || zt.email;
    e("displayName").textContent = l, e("accountMenuButton").title = l, e("avatar").textContent = Array.from(l)[0].toLocaleUpperCase(), e("profileEmail").value = zt.email;
    for (const d of ["nickname", "affiliation", "interests"]) e(d).value = zt[d];
  }
  function Hi() {
    e("accountMenu").hidden = !0, e("accountMenuButton").setAttribute("aria-expanded", "false");
  }
  e("accountMenuButton").onclick = () => {
    const l = e("accountMenu");
    l.hidden = !l.hidden, e("accountMenuButton").setAttribute("aria-expanded", String(!l.hidden));
  }, document.addEventListener("click", (l) => {
    l.target.closest(".account-box") || Hi();
  }), document.addEventListener("keydown", (l) => {
    l.key === "Escape" && !e("accountMenu").hidden && (Hi(), e("accountMenuButton").focus());
  }), e("openPassword").onclick = () => {
    e("message").textContent = "", e("passwordDialog").showModal();
  }, e("cancelPassword").onclick = () => e("passwordDialog").close(), e("passwordDialog").onclose = () => {
    e("passwordForm").reset(), e("passwordStatus").textContent = "";
  }, e("passwordDialog").oncancel = (l) => {
    e("cancelPassword").disabled && l.preventDefault();
  }, e("passwordForm").onsubmit = async (l) => {
    l.preventDefault();
    const d = l.currentTarget, y = l.submitter, _ = e("passwordStatus"), { current_password: S, new_password: O, confirmation: L } = Object.fromEntries(new FormData(d));
    if (O !== L) {
      _.textContent = o("两次输入的新密码不一致"), d.elements.confirmation.focus();
      return;
    }
    y.disabled = !0, e("cancelPassword").disabled = !0;
    try {
      await J("/api/account/password", "PUT", { current_password: S, new_password: O }), e("passwordDialog").close(), e("message").textContent = o("密码已更新");
    } catch (Q) {
      _.textContent = Q.message;
    } finally {
      y.disabled = !1, e("cancelPassword").disabled = !1;
    }
  }, e("profileForm").onsubmit = async (l) => {
    l.preventDefault();
    try {
      zt = await J("/api/account/profile", "PUT", { nickname: e("nickname").value, affiliation: e("affiliation").value, interests: e("interests").value }), Ui(), e("message").textContent = o("资料已保存");
    } catch (d) {
      e("message").textContent = d.message;
    }
  }, e("deleteAccount").onclick = () => {
    e("deletionForm").reset(), e("deletionError").textContent = "", e("deletionDialog").showModal();
  }, e("cancelDeletion").onclick = () => e("deletionDialog").close(), e("deletionForm").onsubmit = async (l) => {
    l.preventDefault();
    const d = l.submitter;
    d.disabled = !0;
    try {
      await J("/api/account", "DELETE", { password: e("deletionPassword").value }), Ue(), location.replace("/login");
    } catch (y) {
      e("deletionError").textContent = y.message;
    } finally {
      d.disabled = !1;
    }
  };
  let li = !1, Ki = !1;
  function Wi(l, d = !0) {
    const y = l ? "/register" : "/login";
    d && location.pathname !== y && Zt.push(y + location.search), Ws = l, e("accountError").textContent = "", e("loginTab").classList.toggle("active", !l), e("registerTab").classList.toggle("active", l), e("accountTitle").textContent = o(l ? "注册" : "登录"), e("accountHint").textContent = l ? li ? "" : o("注册后可管理本机已有的课题与资料。") : li ? "" : o("首次使用？请选择注册创建工作区账号。"), e("password").autocomplete = l ? "new-password" : "current-password", e("accountSubmit").textContent = o(l ? "注册并进入" : "登录"), e("accountSubmit").disabled = l && li;
  }
  e("loginTab").onclick = () => Wi(!1), e("registerTab").onclick = () => Wi(!0);
  async function Nl() {
    const l = location.pathname, d = l.match(/^\/topics\/([^/]+)\/(edit|overview|monitor|library\/(papers|notes|qa|meetings))$/);
    if (d && m.some((y) => y.topic_id === d[1])) {
      await rt(d[1], d[2] === "edit" ? "editor" : d[2] === "overview" ? "overview" : d[2] === "monitor" ? "monitor" : "collection", d[3] || "papers", !1);
      return;
    }
    if (l === "/topics/new") {
      await rt("", "editor", "papers", !1);
      return;
    }
    if (l === "/settings") {
      mt("settings", !1);
      return;
    }
    if (l === "/library") {
      mt("collections", !1);
      return;
    }
    if (l === "/monitor") {
      await rt("", "monitor", "papers", !1);
      return;
    }
    l !== "/home" && await Zt.replace("/home"), mt("home", !1);
  }
  async function Gi() {
    e("passwordDialog").open && e("passwordDialog").close(), e("deletionDialog").open && e("deletionDialog").close(), e("reviewDialog").open && e("reviewDialog").close();
    const l = await J("/api/account/status");
    li = l.registered, e("shell").hidden = !l.authenticated, e("auth").hidden = l.authenticated;
    const d = ["/login", "/register"].includes(location.pathname);
    if (l.authenticated) {
      if (d) {
        const y = new URLSearchParams(location.search).get("next");
        await Zt.replace(y && /^\/(settings|home|monitor|library|topics\/[a-z0-9/-]+)$/.test(y) ? y : "/home");
      }
      zt = await J("/api/account/profile"), Ui(), await ht(), await Nl();
      return;
    }
    d || await Zt.replace("/login" + (location.pathname === "/" ? "" : "?next=" + encodeURIComponent(location.pathname))), Wi(location.pathname === "/register", !1);
  }
  let Qs = Promise.resolve();
  window.addEventListener("popstate", () => {
    Qs = Qs.then(Gi).catch((l) => {
      e("message").textContent = l.message;
    });
  }), e("accountForm").onsubmit = async (l) => {
    l.preventDefault(), e("accountSubmit").disabled = !0;
    try {
      await J("/api/account/" + (Ws ? "register" : "login"), "POST", { email: e("email").value, password: e("password").value }), e("password").value = "", await Gi();
    } catch (d) {
      e("accountError").textContent = d.message;
    } finally {
      e("accountSubmit").disabled = !1;
    }
  }, e("logout").onclick = W(async () => {
    Ki = !0;
    try {
      await J("/api/account/logout", "POST", {}), Ue(), location.replace("/login");
    } catch (l) {
      throw Ki = !1, l;
    }
  }), Gi().catch((l) => {
    document.body.textContent = o("工作台加载失败：") + l.message;
  });
}
async function Wp() {
  const e = si({ render: () => dt(Cl) });
  e.use(Zt), await Zt.isReady(), e.mount("#app"), await Ii(), Kp();
}
Wp();
