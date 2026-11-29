/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function As(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ye = {}, ln = [], Ot = () => {
}, Qo = () => !1, Pi = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Oi = (e) => e.startsWith("onUpdate:"), Ie = Object.assign, Ts = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Ol = Object.prototype.hasOwnProperty, ue = (e, t) => Ol.call(e, t), Z = Array.isArray, Xt = (e) => Rn(e) === "[object Map]", En = (e) => Rn(e) === "[object Set]", Qs = (e) => Rn(e) === "[object Date]", ie = (e) => typeof e == "function", Se = (e) => typeof e == "string", kt = (e) => typeof e == "symbol", ge = (e) => e !== null && typeof e == "object", Xo = (e) => (ge(e) || ie(e)) && ie(e.then) && ie(e.catch), Yo = Object.prototype.toString, Rn = (e) => Yo.call(e), kl = (e) => Rn(e).slice(8, -1), Zo = (e) => Rn(e) === "[object Object]", Rs = (e) => Se(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, jn = /* @__PURE__ */ As(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Il = 1e4, ki = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((i) => {
    const s = t[i];
    return s !== void 0 ? s : (++n > Il && (t = /* @__PURE__ */ Object.create(null), n = 1), t[i] = e(i));
  });
}, Nl = /-\w/g, bt = /* @__PURE__ */ ki((e) => e.replace(Nl, (t) => t.slice(1).toUpperCase())), Dl = /\B([A-Z])/g, dn = /* @__PURE__ */ ki(
  (e) => e.replace(Dl, "-$1").toLowerCase()
), er = /* @__PURE__ */ ki((e) => e.charAt(0).toUpperCase() + e.slice(1)), zi = /* @__PURE__ */ ki((e) => e ? `on${er(e)}` : ""), Pt = (e, t) => !Object.is(e, t), hi = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, tr = (e, t, n, i = !1) => {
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
let Xs;
const Ii = () => Xs || (Xs = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Os(e) {
  if (Z(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const i = e[n], s = Se(i) ? jl(i) : Os(i);
      if (s)
        for (const o in s)
          t[o] = s[o];
    }
    return t;
  } else if (Se(e) || ge(e))
    return e;
}
const Ml = /;(?![^(]*\))/g, Ll = /:([^]+)/, ql = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function jl(e) {
  const t = {};
  return e.replace(ql, (n) => n.startsWith("/*") ? "" : n).split(Ml).forEach((n) => {
    if (n) {
      const i = n.split(Ll);
      i.length > 1 && (t[i[0].trim()] = i[1].trim());
    }
  }), t;
}
function ks(e) {
  let t = "";
  if (Se(e))
    t = e;
  else if (Z(e))
    for (let n = 0; n < e.length; n++) {
      const i = ks(e[n]);
      i && (t += i + " ");
    }
  else if (ge(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const Fl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Bl = /* @__PURE__ */ As(Fl);
function nr(e) {
  return !!e || e === "";
}
function Vl(e, t, n) {
  if (e.length !== t.length) return !1;
  let i = !0;
  for (let s = 0; i && s < e.length; s++)
    i = Pn(e[s], t[s], n);
  return i;
}
function Ys(e, t, n) {
  if (e.size !== t.size) return !1;
  const i = Array.from(t), s = new Uint8Array(i.length);
  for (const o of e) {
    let l = -1;
    for (let a = 0; a < i.length; a++)
      if (!s[a] && Pn(o, i[a], n)) {
        l = a;
        break;
      }
    if (l < 0) return !1;
    s[l] = 1;
  }
  return !0;
}
function Hl(e, t, n) {
  let i = Xt(e), s = Xt(t);
  if (i || s || (i = En(e), s = En(t), i || s))
    return i && s ? Ys(e, t, n) : !1;
  const o = Object.keys(e).length, l = Object.keys(t).length;
  if (o !== l)
    return !1;
  for (const a in e) {
    const c = ue(e, a), g = ue(t, a);
    if (c && !g || !c && g || !Pn(e[a], t[a], n))
      return !1;
  }
  return eo(e) === eo(t);
}
function Zs(e, t, n, i) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, o] = n;
  if (s.has(e) || o.has(t))
    return s.get(e) === t && o.get(t) === e;
  s.set(e, t), o.set(t, e);
  const l = i(e, t, n);
  return s.delete(e), o.delete(t), l;
}
function Pn(e, t, n) {
  if (e === t) return !0;
  let i = Qs(e), s = Qs(t);
  return i || s ? i && s ? e.getTime() === t.getTime() : !1 : (i = kt(e), s = kt(t), i || s ? e === t : (i = Z(e), s = Z(t), i || s ? i && s ? Zs(e, t, n, Vl) : !1 : (i = ge(e), s = ge(t), i || s ? !i || !s ? !1 : Zs(e, t, n, Hl) : String(e) === String(t))));
}
function ir(e, t) {
  return e.findIndex((n) => Pn(n, t));
}
function eo(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Rn(e) : String(e);
}
const sr = (e) => !!(e && e.__v_isRef === !0), Ft = (e) => Se(e) ? e : e == null ? "" : Z(e) || ge(e) && (e.toString === Yo || !ie(e.toString)) ? sr(e) ? Ft(e.value) : JSON.stringify(e, or, 2) : String(e), or = (e, t) => sr(t) ? or(e, t.value) : Xt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [i, s], o) => (n[Qi(i, o) + " =>"] = s, n),
    {}
  )
} : En(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => Qi(n))
} : kt(t) ? Qi(t) : ge(t) && !Z(t) && !Zo(t) ? String(t) : t, Qi = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    kt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Me;
class Ul {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && Me && (Me.active ? (this.parent = Me, this.index = (Me.scopes || (Me.scopes = [])).push(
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
      const n = Me;
      try {
        return Me = this, t();
      } finally {
        Me = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Me, Me = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Me === this)
        Me = this.prevScope;
      else {
        let t = Me;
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
function $l() {
  return Me;
}
let _e;
const Xi = /* @__PURE__ */ new WeakSet();
class rr {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Me && (Me.active ? Me.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Xi.has(this) && (Xi.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || ar(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, to(this), cr(this);
    const t = _e, n = yt;
    _e = this, yt = !0;
    try {
      return this.fn();
    } finally {
      ur(this), _e = t, yt = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Ds(t);
      this.deps = this.depsTail = void 0, to(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Xi.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    fs(this) && this.run();
  }
  get dirty() {
    return fs(this);
  }
}
let lr = 0, Fn, Bn;
function ar(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Bn, Bn = e;
    return;
  }
  e.next = Fn, Fn = e;
}
function Is() {
  lr++;
}
function Ns() {
  if (--lr > 0)
    return;
  if (Bn) {
    let t = Bn;
    for (Bn = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Fn; ) {
    let t = Fn;
    for (Fn = void 0; t; ) {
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
function cr(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function ur(e) {
  let t, n = e.depsTail, i = n;
  for (; i; ) {
    const s = i.prevDep;
    i.version === -1 ? (i === n && (n = s), Ds(i), Kl(i)) : t = i, i.dep.activeLink = i.prevActiveLink, i.prevActiveLink = void 0, i = s;
  }
  e.deps = t, e.depsTail = n;
}
function fs(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (fr(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function fr(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Gn) || (e.globalVersion = Gn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !fs(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = _e, i = yt;
  _e = e, yt = !0;
  try {
    cr(e);
    const s = e.fn(e._value);
    (t.version === 0 || Pt(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    _e = n, yt = i, ur(e), e.flags &= -3;
  }
}
function Ds(e, t = !1) {
  const { dep: n, prevSub: i, nextSub: s } = e;
  if (i && (i.nextSub = s, e.prevSub = void 0), s && (s.prevSub = i, e.nextSub = void 0), n.subs === e && (n.subs = i, !i && n.computed)) {
    n.computed.flags &= -5;
    for (let o = n.computed.deps; o; o = o.nextDep)
      Ds(o, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Kl(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let yt = !0;
const dr = [];
function It() {
  dr.push(yt), yt = !1;
}
function Nt() {
  const e = dr.pop();
  yt = e === void 0 ? !0 : e;
}
function to(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = _e;
    _e = void 0;
    try {
      t();
    } finally {
      _e = n;
    }
  }
}
let Gn = 0;
class Wl {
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
    if (!_e || !yt || _e === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== _e)
      n = this.activeLink = new Wl(_e, this), _e.deps ? (n.prevDep = _e.depsTail, _e.depsTail.nextDep = n, _e.depsTail = n) : _e.deps = _e.depsTail = n, pr(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const i = n.nextDep;
      i.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = i), n.prevDep = _e.depsTail, n.nextDep = void 0, _e.depsTail.nextDep = n, _e.depsTail = n, _e.deps === n && (_e.deps = i);
    }
    return n;
  }
  trigger(t) {
    this.version++, Gn++, this.notify(t);
  }
  notify(t) {
    Is();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Ns();
    }
  }
}
function pr(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let i = t.deps; i; i = i.nextDep)
        pr(i);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const ds = /* @__PURE__ */ new WeakMap(), cn = /* @__PURE__ */ Symbol(
  ""
), ps = /* @__PURE__ */ Symbol(
  ""
), Jn = /* @__PURE__ */ Symbol(
  ""
);
function Ue(e, t, n) {
  if (yt && _e) {
    let i = ds.get(e);
    i || ds.set(e, i = /* @__PURE__ */ new Map());
    let s = i.get(n);
    s || (i.set(n, s = new Ms()), s.map = i, s.key = n), s.track();
  }
}
function Vt(e, t, n, i, s, o) {
  const l = ds.get(e);
  if (!l) {
    Gn++;
    return;
  }
  const a = (c) => {
    c && c.trigger();
  };
  if (Is(), t === "clear")
    l.forEach(a);
  else {
    const c = Z(e), g = c && Rs(n);
    if (c && n === "length") {
      const p = Number(i);
      l.forEach((f, y) => {
        (y === "length" || y === Jn || !kt(y) && y >= p) && a(f);
      });
    } else
      switch ((n !== void 0 || l.has(void 0)) && a(l.get(n)), g && a(l.get(Jn)), t) {
        case "add":
          c ? g && a(l.get("length")) : (a(l.get(cn)), Xt(e) && a(l.get(ps)));
          break;
        case "delete":
          c || (a(l.get(cn)), Xt(e) && a(l.get(ps)));
          break;
        case "set":
          Xt(e) && a(l.get(cn));
          break;
      }
  }
  Ns();
}
function bn(e) {
  const t = /* @__PURE__ */ he(e);
  return t === e || (Ue(t, "iterate", Jn), /* @__PURE__ */ ht(e)) ? t : /* @__PURE__ */ Dt(e) ? /* @__PURE__ */ Yt(e) ? t.map((n) => Zt(gt(n))) : t.map(Zt) : t.map(gt);
}
function Ni(e) {
  return Ue(e = /* @__PURE__ */ he(e), "iterate", Jn), e;
}
function At(e, t) {
  return /* @__PURE__ */ Dt(e) ? Zt(/* @__PURE__ */ Yt(e) ? gt(t) : t) : gt(t);
}
const Gl = {
  __proto__: null,
  [Symbol.iterator]() {
    return Yi(this, Symbol.iterator, (e) => At(this, e));
  },
  concat(...e) {
    return bn(this).concat(
      ...e.map((t) => Z(t) ? bn(t) : t)
    );
  },
  entries() {
    return Yi(this, "entries", (e) => (e[1] = At(this, e[1]), e));
  },
  every(e, t) {
    return Lt(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return Lt(
      this,
      "filter",
      e,
      t,
      (n) => n.map((i) => At(this, i)),
      arguments
    );
  },
  find(e, t) {
    return Lt(
      this,
      "find",
      e,
      t,
      (n) => At(this, n),
      arguments
    );
  },
  findIndex(e, t) {
    return Lt(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return Lt(
      this,
      "findLast",
      e,
      t,
      (n) => At(this, n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return Lt(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return Lt(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Zi(this, "includes", e);
  },
  indexOf(...e) {
    return Zi(this, "indexOf", e);
  },
  join(e) {
    return bn(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Zi(this, "lastIndexOf", e);
  },
  map(e, t) {
    return Lt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Nn(this, "pop");
  },
  push(...e) {
    return Nn(this, "push", e);
  },
  reduce(e, ...t) {
    return io(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return io(this, "reduceRight", e, t);
  },
  shift() {
    return Nn(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return Lt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Nn(this, "splice", e);
  },
  toReversed() {
    return bn(this).toReversed();
  },
  toSorted(e) {
    return bn(this).toSorted(e);
  },
  toSpliced(...e) {
    return bn(this).toSpliced(...e);
  },
  unshift(...e) {
    return Nn(this, "unshift", e);
  },
  values() {
    return Yi(this, "values", (e) => At(this, e));
  }
};
function Yi(e, t, n) {
  const i = Ni(e), s = i[t], o = s.call(i);
  if (i !== e && !/* @__PURE__ */ ht(e)) {
    if (o[Symbol.toStringTag] === "Array Iterator") {
      const l = Object.create(Object.getPrototypeOf(o));
      return l.next = () => no(o.next(), n), s !== hr[t] && Object.defineProperties(l, {
        return: {
          get() {
            const a = o.return;
            return typeof a == "function" ? a.bind(o) : a;
          }
        },
        throw: {
          get() {
            const a = o.throw;
            return typeof a == "function" ? a.bind(o) : a;
          }
        }
      }), l;
    }
    o._next = o.next, o.next = () => no(o._next(), n);
  }
  return o;
}
function no(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const hr = Array.prototype;
function Lt(e, t, n, i, s, o) {
  const l = Ni(e), a = l !== e && !/* @__PURE__ */ ht(e), c = l[t];
  if (c !== hr[t]) {
    const f = c.apply(e, o);
    return a ? gt(f) : f;
  }
  let g = n;
  l !== e && (a ? g = function(f, y) {
    return n.call(this, At(e, f), y, e);
  } : n.length > 2 && (g = function(f, y) {
    return n.call(this, f, y, e);
  }));
  const p = c.call(l, g, i);
  return a && s ? s(p) : p;
}
function io(e, t, n, i) {
  const s = Ni(e), o = s !== e && !/* @__PURE__ */ ht(e);
  let l = n, a = !1;
  s !== e && (o ? (a = i.length === 0, l = function(g, p, f) {
    return a && (a = !1, g = At(e, g)), n.call(this, g, At(e, p), f, e);
  }) : n.length > 3 && (l = function(g, p, f) {
    return n.call(this, g, p, f, e);
  }));
  const c = s[t](l, ...i);
  return a ? At(e, c) : c;
}
function Zi(e, t, n) {
  const i = /* @__PURE__ */ he(e);
  Ue(i, "iterate", Jn);
  const s = i[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ js(n[0]) ? (n[0] = /* @__PURE__ */ he(n[0]), i[t](...n)) : s;
}
function Nn(e, t, n = []) {
  It(), Is();
  const i = (/* @__PURE__ */ he(e))[t].apply(e, n);
  return Ns(), Nt(), i;
}
const Jl = /* @__PURE__ */ As("__proto__,__v_isRef,__isVue"), gr = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(kt)
);
function zl(e) {
  kt(e) || (e = String(e));
  const t = /* @__PURE__ */ he(this);
  return Ue(t, "has", e), t.hasOwnProperty(e);
}
class mr {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, i) {
    if (n === "__v_skip") return t.__v_skip;
    const s = this._isReadonly, o = this._isShallow;
    if (n === "__v_isReactive")
      return !s;
    if (n === "__v_isReadonly")
      return s;
    if (n === "__v_isShallow")
      return o;
    if (n === "__v_raw")
      return i === (s ? o ? oa : _r : o ? yr : br).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(i) ? t : void 0;
    const l = Z(t);
    if (!s) {
      let c;
      if (l && (c = Gl[n]))
        return c;
      if (n === "hasOwnProperty")
        return zl;
    }
    const a = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ $e(t) ? t : i
    );
    if ((kt(n) ? gr.has(n) : Jl(n)) || (s || Ue(t, "get", n), o))
      return a;
    if (/* @__PURE__ */ $e(a)) {
      const c = l && Rs(n) ? a : a.value;
      return s && ge(c) ? /* @__PURE__ */ gs(c) : c;
    }
    return ge(a) ? s ? /* @__PURE__ */ gs(a) : /* @__PURE__ */ ni(a) : a;
  }
}
class vr extends mr {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, i, s) {
    let o = t[n];
    const l = Z(t) && Rs(n);
    if (!this._isShallow) {
      const g = /* @__PURE__ */ Dt(o);
      if (!/* @__PURE__ */ ht(i) && !/* @__PURE__ */ Dt(i) && (o = /* @__PURE__ */ he(o), i = /* @__PURE__ */ he(i)), !l && /* @__PURE__ */ $e(o) && !/* @__PURE__ */ $e(i))
        return g || (o.value = i), !0;
    }
    const a = l ? Number(n) < t.length : ue(t, n), c = Reflect.set(
      t,
      n,
      i,
      /* @__PURE__ */ $e(t) ? t : s
    );
    return t === /* @__PURE__ */ he(s) && c && (a ? Pt(i, o) && Vt(t, "set", n, i) : Vt(t, "add", n, i)), c;
  }
  deleteProperty(t, n) {
    const i = ue(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && i && Vt(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const i = Reflect.has(t, n);
    return (!kt(n) || !gr.has(n)) && Ue(t, "has", n), i;
  }
  ownKeys(t) {
    return Ue(
      t,
      "iterate",
      Z(t) ? "length" : cn
    ), Reflect.ownKeys(t);
  }
}
class Ql extends mr {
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
const Xl = /* @__PURE__ */ new vr(), Yl = /* @__PURE__ */ new Ql(), Zl = /* @__PURE__ */ new vr(!0);
const hs = (e) => e, ci = (e) => Reflect.getPrototypeOf(e);
function ea(e, t, n) {
  return function(...i) {
    const s = this.__v_raw, o = /* @__PURE__ */ he(s), l = Xt(o), a = e === "entries" || e === Symbol.iterator && l, c = e === "keys" && l, g = s[e](...i), p = n ? hs : t ? Zt : gt;
    return !t && Ue(
      o,
      "iterate",
      c ? ps : cn
    ), Ie(
      // inheriting all iterator properties
      Object.create(g),
      {
        // iterator protocol
        next() {
          const { value: f, done: y } = g.next();
          return y ? { value: f, done: y } : {
            value: a ? [p(f[0]), p(f[1])] : p(f),
            done: y
          };
        }
      }
    );
  };
}
function ui(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function ta(e, t) {
  const n = {
    get(s) {
      const o = this.__v_raw, l = /* @__PURE__ */ he(o), a = /* @__PURE__ */ he(s);
      e || (Pt(s, a) && Ue(l, "get", s), Ue(l, "get", a));
      const { has: c } = ci(l), g = t ? hs : e ? Zt : gt;
      if (c.call(l, s))
        return g(o.get(s));
      if (c.call(l, a))
        return g(o.get(a));
      o !== l && o.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && Ue(/* @__PURE__ */ he(s), "iterate", cn), s.size;
    },
    has(s) {
      const o = this.__v_raw, l = /* @__PURE__ */ he(o), a = /* @__PURE__ */ he(s);
      return e || (Pt(s, a) && Ue(l, "has", s), Ue(l, "has", a)), s === a ? o.has(s) : o.has(s) || o.has(a);
    },
    forEach(s, o) {
      const l = this, a = l.__v_raw, c = /* @__PURE__ */ he(a), g = t ? hs : e ? Zt : gt;
      return !e && Ue(c, "iterate", cn), a.forEach((p, f) => s.call(o, g(p), g(f), l));
    }
  };
  return Ie(
    n,
    e ? {
      add: ui("add"),
      set: ui("set"),
      delete: ui("delete"),
      clear: ui("clear")
    } : {
      add(s) {
        const o = /* @__PURE__ */ he(this), l = ci(o), a = /* @__PURE__ */ he(s), c = !t && !/* @__PURE__ */ ht(s) && !/* @__PURE__ */ Dt(s) ? a : s;
        return l.has.call(o, c) || Pt(s, c) && l.has.call(o, s) || Pt(a, c) && l.has.call(o, a) || (o.add(c), Vt(o, "add", c, c)), this;
      },
      set(s, o) {
        !t && !/* @__PURE__ */ ht(o) && !/* @__PURE__ */ Dt(o) && (o = /* @__PURE__ */ he(o));
        const l = /* @__PURE__ */ he(this), { has: a, get: c } = ci(l);
        let g = a.call(l, s);
        g || (s = /* @__PURE__ */ he(s), g = a.call(l, s));
        const p = c.call(l, s);
        return l.set(s, o), g ? Pt(o, p) && Vt(l, "set", s, o) : Vt(l, "add", s, o), this;
      },
      delete(s) {
        const o = /* @__PURE__ */ he(this), { has: l, get: a } = ci(o);
        let c = l.call(o, s);
        c || (s = /* @__PURE__ */ he(s), c = l.call(o, s)), a && a.call(o, s);
        const g = o.delete(s);
        return c && Vt(o, "delete", s, void 0), g;
      },
      clear() {
        const s = /* @__PURE__ */ he(this), o = s.size !== 0, l = s.clear();
        return o && Vt(
          s,
          "clear",
          void 0,
          void 0
        ), l;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((s) => {
    n[s] = ea(s, e, t);
  }), n;
}
function Ls(e, t) {
  const n = ta(e, t);
  return (i, s, o) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? i : Reflect.get(
    ue(n, s) && s in i ? n : i,
    s,
    o
  );
}
const na = {
  get: /* @__PURE__ */ Ls(!1, !1)
}, ia = {
  get: /* @__PURE__ */ Ls(!1, !0)
}, sa = {
  get: /* @__PURE__ */ Ls(!0, !1)
};
const br = /* @__PURE__ */ new WeakMap(), yr = /* @__PURE__ */ new WeakMap(), _r = /* @__PURE__ */ new WeakMap(), oa = /* @__PURE__ */ new WeakMap();
function ra(e) {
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
function ni(e) {
  return /* @__PURE__ */ Dt(e) ? e : qs(
    e,
    !1,
    Xl,
    na,
    br
  );
}
// @__NO_SIDE_EFFECTS__
function wr(e) {
  return qs(
    e,
    !1,
    Zl,
    ia,
    yr
  );
}
// @__NO_SIDE_EFFECTS__
function gs(e) {
  return qs(
    e,
    !0,
    Yl,
    sa,
    _r
  );
}
function qs(e, t, n, i, s) {
  if (!ge(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const o = s.get(e);
  if (o)
    return o;
  const l = ra(kl(e));
  if (l === 0)
    return e;
  const a = new Proxy(
    e,
    l === 2 ? i : n
  );
  return s.set(e, a), a;
}
// @__NO_SIDE_EFFECTS__
function Yt(e) {
  return /* @__PURE__ */ Dt(e) ? /* @__PURE__ */ Yt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Dt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function ht(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function js(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function he(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ he(t) : e;
}
function la(e) {
  return !ue(e, "__v_skip") && Object.isExtensible(e) && tr(e, "__v_skip", !0), e;
}
const gt = (e) => ge(e) ? /* @__PURE__ */ ni(e) : e, Zt = (e) => ge(e) ? /* @__PURE__ */ gs(e) : e;
// @__NO_SIDE_EFFECTS__
function $e(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Xe(e) {
  return xr(e, !1);
}
// @__NO_SIDE_EFFECTS__
function aa(e) {
  return xr(e, !0);
}
function xr(e, t) {
  return /* @__PURE__ */ $e(e) ? e : new ca(e, t);
}
class ca {
  constructor(t, n) {
    this.dep = new Ms(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ he(t), this._value = n ? t : gt(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, i = this.__v_isShallow || /* @__PURE__ */ ht(t) || /* @__PURE__ */ Dt(t);
    t = i ? t : /* @__PURE__ */ he(t), Pt(t, n) && (this._rawValue = t, this._value = i ? t : gt(t), this.dep.trigger());
  }
}
function xn(e) {
  return /* @__PURE__ */ $e(e) ? e.value : e;
}
const ua = {
  get: (e, t, n) => t === "__v_raw" ? e : xn(Reflect.get(e, t, n)),
  set: (e, t, n, i) => {
    const s = e[t];
    return /* @__PURE__ */ $e(s) && !/* @__PURE__ */ $e(n) ? (s.value = n, !0) : Reflect.set(e, t, n, i);
  }
};
function Cr(e) {
  return /* @__PURE__ */ Yt(e) ? e : new Proxy(e, ua);
}
class fa {
  constructor(t, n, i) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Ms(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Gn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = i;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    _e !== this)
      return ar(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return fr(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function da(e, t, n = !1) {
  let i, s;
  return ie(e) ? i = e : (i = e.get, s = e.set), new fa(i, s, n);
}
const fi = {}, yi = /* @__PURE__ */ new WeakMap();
let on;
function pa(e, t = !1, n = on) {
  if (n) {
    let i = yi.get(n);
    i || yi.set(n, i = []), i.push(e);
  }
}
function ha(e, t, n = ye) {
  const { immediate: i, deep: s, once: o, scheduler: l, augmentJob: a, call: c } = n, g = (O) => s ? O : /* @__PURE__ */ ht(O) || s === !1 || s === 0 ? Ht(O, 1) : Ht(O);
  let p, f, y, E, H = !1, F = !1;
  if (/* @__PURE__ */ $e(e) ? (f = () => e.value, H = /* @__PURE__ */ ht(e)) : /* @__PURE__ */ Yt(e) ? (f = () => g(e), H = !0) : Z(e) ? (F = !0, H = e.some((O) => /* @__PURE__ */ Yt(O) || /* @__PURE__ */ ht(O)), f = () => e.map((O) => {
    if (/* @__PURE__ */ $e(O))
      return O.value;
    if (/* @__PURE__ */ Yt(O))
      return g(O);
    if (ie(O))
      return c ? c(O, 2) : O();
  })) : ie(e) ? t ? f = c ? () => c(e, 2) : e : f = () => {
    if (y) {
      It();
      try {
        y();
      } finally {
        Nt();
      }
    }
    const O = on;
    on = p;
    try {
      return c ? c(e, 3, [E]) : e(E);
    } finally {
      on = O;
    }
  } : f = Ot, t && s) {
    const O = f, X = s === !0 ? 1 / 0 : s;
    f = () => Ht(O(), X);
  }
  const te = $l(), J = () => {
    p.stop(), te && te.active && Ts(te.effects, p);
  };
  if (o && t) {
    const O = t;
    t = (...X) => {
      try {
        return O(...X);
      } finally {
        J();
      }
    };
  }
  let N = F ? new Array(e.length).fill(fi) : fi;
  const I = (O) => {
    if (!(!(p.flags & 1) || !p.dirty && !O))
      if (t) {
        const X = p.run();
        if (O || s || H || (F ? X.some((me, oe) => Pt(me, N[oe])) : Pt(X, N))) {
          const me = on;
          It();
          try {
            y && y(), on = p;
            const oe = [
              X,
              // pass undefined as the old value when it's changed for the first time
              N === fi ? void 0 : F && N[0] === fi ? [] : N,
              E
            ];
            N = X, c ? c(t, 3, oe) : (
              // @ts-expect-error
              t(...oe)
            );
          } finally {
            on = me, Nt();
          }
        }
      } else
        p.run();
  };
  return a && a(I), p = new rr(f), p.scheduler = l ? () => l(I, !1) : I, E = (O) => pa(O, !1, p), y = p.onStop = () => {
    const O = yi.get(p);
    if (O) {
      if (c)
        c(O, 4);
      else
        for (const X of O) X();
      yi.delete(p);
    }
  }, t ? i ? I(!0) : N = p.run() : l ? l(I.bind(null, !0), !0) : p.run(), J.pause = p.pause.bind(p), J.resume = p.resume.bind(p), J.stop = J, J;
}
function Ht(e, t = 1 / 0, n) {
  if (t <= 0 || !ge(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ $e(e))
    Ht(e.value, t, n);
  else if (Z(e))
    for (let i = 0; i < e.length; i++)
      Ht(e[i], t, n);
  else if (En(e) || Xt(e))
    e.forEach((i) => {
      Ht(i, t, n);
    });
  else if (Zo(e)) {
    for (const i in e)
      Ht(e[i], t, n);
    for (const i of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, i) && Ht(e[i], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function ii(e, t, n, i) {
  try {
    return i ? e(...i) : e();
  } catch (s) {
    Di(s, t, n);
  }
}
function _t(e, t, n, i) {
  if (ie(e)) {
    const s = ii(e, t, n, i);
    return s && Xo(s) && s.catch((o) => {
      Di(o, t, n, void 0, !0);
    }), s;
  }
  if (Z(e)) {
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(_t(e[o], t, n, i));
    return s;
  }
}
function Di(e, t, n, i = !0, s = !1) {
  const o = t ? t.vnode : null, { errorHandler: l, throwUnhandledErrorInProduction: a } = t && t.appContext.config || ye;
  if (t) {
    let c = t.parent;
    const g = t.proxy, p = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; c; ) {
      const f = c.ec;
      if (f && !c.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || c.scope.active)) {
        for (let y = 0; y < f.length; y++)
          if (f[y](e, g, p) === !1)
            return;
      }
      c = c.parent;
    }
    if (l) {
      It(), ii(l, null, 10, [
        e,
        g,
        p
      ]), Nt();
      return;
    }
  }
  ga(e, n, o, i, a);
}
function ga(e, t, n, i = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const Ze = [];
let vt = -1;
const Tt = [];
let Jt = null, _n = 0;
const Er = /* @__PURE__ */ Promise.resolve();
let _i = null;
function Mi(e) {
  const t = _i || Er;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function ma(e) {
  let t = vt + 1, n = Ze.length;
  for (; t < n; ) {
    const i = t + n >>> 1, s = Ze[i], o = zn(s);
    o < e || o === e && s.flags & 2 ? t = i + 1 : n = i;
  }
  return t;
}
function Fs(e) {
  if (!(e.flags & 1)) {
    const t = zn(e), n = Ze[Ze.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= zn(n) ? Ze.push(e) : Ze.splice(ma(t), 0, e), e.flags |= 1, Sr();
  }
}
function Sr() {
  _i || (_i = Er.then(Rr));
}
function va(e) {
  if (!Z(e))
    Jt && e.id === -1 ? Jt.splice(_n + 1, 0, e) : e.flags & 1 || (Tt.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      Tt.push(e[t]);
  Sr();
}
function Ar(e, t, n, i = vt + 1) {
  for (; i < Ze.length; i++) {
    const s = Ze[i];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      Ze.splice(i, 1), i = e ? i - 1 : vt, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function Tr(e, t, n = 0) {
  if (Tt.length) {
    let i = Tt, s = 0;
    if (t) {
      i = [];
      for (let l = 0; l < Tt.length; l++) {
        const a = Tt[l];
        (a.i !== void 0 ? !a.i || a.i.uid < n : t.has(a)) ? Tt[s++] = a : i.push(a);
      }
    }
    const o = [...new Set(i)].sort((l, a) => zn(l) - zn(a));
    if (Tt.length = s, Jt) {
      for (let l = 0; l < o.length; l++)
        Jt.push(o[l]);
      return;
    }
    for (Jt = o, _n = 0; _n < Jt.length; _n++) {
      const l = Jt[_n];
      l.flags & 4 && (l.flags &= -2), l.flags & 8 || l(), l.flags &= -2;
    }
    Jt = null, _n = 0;
  }
}
let es = !1;
function ba(e, t) {
  if (es) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(Tt);
  e(), es = !0;
  try {
    Ar(void 0, t), Tr(void 0, n, t);
  } finally {
    es = !1;
  }
}
const zn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function Rr(e) {
  try {
    for (vt = 0; vt < Ze.length; vt++) {
      const t = Ze[vt];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), ii(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; vt < Ze.length; vt++) {
      const t = Ze[vt];
      t && (t.flags &= -2);
    }
    vt = -1, Ze.length = 0, Tr(), _i = null, (Ze.length || Tt.length) && Rr();
  }
}
let pt = null, Pr = null;
function wi(e) {
  const t = pt;
  return pt = e, Pr = e && e.type.__scopeId || null, t;
}
function ya(e, t = pt, n) {
  if (!t || e._n)
    return e;
  const i = (...s) => {
    i._d && Ei(-1);
    const o = wi(t), l = un.length;
    let a;
    try {
      a = e(...s);
    } finally {
      for (let c = un.length; c > l; c--) Yr();
      wi(o), i._d && Ei(1);
    }
    return a;
  };
  return i._n = !0, i._c = !0, i._d = !0, i;
}
function so(e, t) {
  if (pt === null)
    return e;
  const n = Fi(pt), i = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    let [o, l, a, c = ye] = t[s];
    o && (ie(o) && (o = {
      mounted: o,
      updated: o
    }), o.deep && Ht(l), i.push({
      dir: o,
      instance: n,
      value: l,
      oldValue: void 0,
      arg: a,
      modifiers: c
    }));
  }
  return e;
}
function nn(e, t, n, i) {
  let s = e;
  if (i === "beforeMount")
    e._mount = e;
  else if (i === "beforeUpdate") {
    const a = t && t._mount;
    a && (a._latest = e, e._mount = a);
  } else if (i === "mounted") {
    const a = e._latest;
    e._mount = e._latest = void 0, a && (s = a, a._mount = void 0);
  }
  const o = s.dirs, l = t && t.dirs;
  for (let a = 0; a < o.length; a++) {
    let c = o[a];
    l ? c.oldValue = l[a].value : i === "mounted" && c.oldValue !== void 0 && (c = Ie({}, c, { oldValue: void 0 }));
    let g = c.dir[i];
    g && (It(), _t(g, n, 8, [
      e.el,
      c,
      s,
      t
    ]), Nt());
  }
}
function gi(e, t) {
  if (et) {
    let n = et.provides;
    const i = et.parent && et.parent.provides;
    i === n && (n = et.provides = Object.create(i)), n[e] = t;
  }
}
function Ut(e, t, n = !1) {
  const i = yc();
  if (i || Cn) {
    let s = Cn ? Cn._context.provides : i ? i.parent == null || i.ce ? i.vnode.appContext && i.vnode.appContext.provides : i.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && ie(t) ? t.call(i && i.proxy) : t;
  }
}
const _a = /* @__PURE__ */ Symbol.for("v-scx"), wa = () => Ut(_a);
function mi(e, t, n) {
  return Or(e, t, n);
}
function Or(e, t, n = ye) {
  const { immediate: i, deep: s, flush: o, once: l } = n, a = Ie({}, n), c = t && i || !t && o !== "post";
  let g;
  if (ei) {
    if (o === "sync") {
      const E = wa();
      g = E.__watcherHandles || (E.__watcherHandles = []);
    } else if (!c) {
      const E = () => {
      };
      return E.stop = Ot, E.resume = Ot, E.pause = Ot, E;
    }
  }
  const p = et;
  a.call = (E, H, F) => _t(E, p, H, F);
  let f = !1;
  o === "post" ? a.scheduler = (E) => {
    E.i = p, Qe(E, p && p.suspense);
  } : o !== "sync" && (f = !0, a.scheduler = (E, H) => {
    H ? E() : Fs(E);
  }), a.augmentJob = (E) => {
    t && (E.flags |= 4), f && (E.flags |= 2, p && (E.id = p.uid, E.i = p));
  };
  const y = ha(e, t, a);
  return ei && (g ? g.push(y) : c && y()), y;
}
function xa(e, t, n) {
  const i = this.proxy, s = Se(e) ? e.includes(".") ? kr(i, e) : () => i[e] : e.bind(i, i);
  let o;
  ie(t) ? o = t : (o = t.handler, n = t);
  const l = si(this), a = Or(s, o.bind(i), n);
  return l(), a;
}
function kr(e, t) {
  const n = t.split(".");
  return () => {
    let i = e;
    for (let s = 0; s < n.length && i; s++)
      i = i[n[s]];
    return i;
  };
}
const Ca = /* @__PURE__ */ Symbol("_vte"), Li = (e) => e.__isTeleport, ts = /* @__PURE__ */ Symbol("_leaveCb");
function Ea(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== wt) {
        t = n;
        break;
      }
  }
  return t;
}
function Ir(e) {
  if (!Bs(e))
    return Li(e.type) && e.children ? Ea(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && ie(n.default))
      return n.default();
  }
}
function Vn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    Vn(
      Li(n.type) && Ir(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const i = n.isHydrating ? n.pendingBranch : n.activeBranch;
      i && Vn(i, t.clone(i));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === qe && Z(e.children)) {
    const n = Fr(e.children, !1);
    n && Vn(n, t);
  }
}
function ms(e) {
  if (e.component)
    return ms(e.component.subTree);
  if (e.type === qe) {
    const t = Z(e.children) && Fr(e.children, !1);
    return t ? ms(t) : void 0;
  }
  if (e.type !== wt)
    return e;
}
// @__NO_SIDE_EFFECTS__
function pn(e, t) {
  return ie(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Ie({ name: e.name }, t, { setup: e })
  ) : e;
}
function Nr(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function oo(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const xi = /* @__PURE__ */ new WeakMap();
function Hn(e, t, n, i, s = !1) {
  if (Z(e)) {
    e.forEach(
      (F, te) => Hn(
        F,
        t && (Z(t) ? t[te] : t),
        n,
        i,
        s
      )
    );
    return;
  }
  if (Un(i) && !s) {
    i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && Hn(e, t, n, i.component.subTree);
    return;
  }
  const o = i.shapeFlag & 4 ? Fi(i.component) : i.el, l = s ? null : o, { i: a, r: c } = e, g = t && t.r, p = a.refs === ye ? a.refs = {} : a.refs, f = a.setupState, y = /* @__PURE__ */ he(f), E = f === ye ? Qo : (F) => oo(p, F) ? !1 : ue(y, F), H = (F, te) => !(te && oo(p, te));
  if (g != null && g !== c) {
    if (ro(t), Se(g))
      p[g] = null, E(g) && (f[g] = null);
    else if (/* @__PURE__ */ $e(g)) {
      const F = t;
      H(g, F.k) && (g.value = null), F.k && (p[F.k] = null);
    }
  }
  if (ie(c))
    ii(c, a, 12, [l, p]);
  else {
    const F = Se(c), te = /* @__PURE__ */ $e(c);
    if (F || te) {
      const J = () => {
        if (e.f) {
          const N = F ? E(c) ? f[c] : p[c] : H() || !e.k ? c.value : p[e.k];
          if (s)
            Z(N) && Ts(N, o);
          else if (Z(N))
            N.includes(o) || N.push(o);
          else if (F)
            p[c] = [o], E(c) && (f[c] = p[c]);
          else {
            const I = [o];
            H(c, e.k) && (c.value = I), e.k && (p[e.k] = I);
          }
        } else F ? (p[c] = l, E(c) && (f[c] = l)) : te && (H(c, e.k) && (c.value = l), e.k && (p[e.k] = l));
      };
      if (l) {
        const N = () => {
          J(), xi.delete(e);
        };
        N.id = -1, xi.set(e, N), Qe(N, n);
      } else
        ro(e), J();
    }
  }
}
function ro(e) {
  const t = xi.get(e);
  t && (t.flags |= 8, xi.delete(e));
}
Ii().requestIdleCallback;
Ii().cancelIdleCallback;
const Un = (e) => !!e.type.__asyncLoader, Bs = (e) => e.type.__isKeepAlive;
function Sa(e, t) {
  Dr(e, "a", t);
}
function Aa(e, t) {
  Dr(e, "da", t);
}
function Dr(e, t, n = et) {
  const i = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (Qn(t, i, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      Bs(s.parent.vnode) && Ta(i, t, n, s), s = s.parent;
  }
}
function Ta(e, t, n, i) {
  const s = Qn(
    t,
    e,
    i,
    !0
    /* prepend */
  ), o = Qn(
    "um",
    () => Ts(i[t], s),
    n
  );
  o.flags = 16;
}
function Qn(e, t, n = et, i = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), o = t.__weh || (t.__weh = (...l) => {
      It();
      const a = si(n), c = _t(t, n, e, l);
      return a(), Nt(), c;
    });
    return i ? s.unshift(o) : s.push(o), o;
  }
}
const $t = (e) => (t, n = et) => {
  (!ei || e === "sp") && Qn(e, (...i) => t(...i), n);
}, Ra = $t("bm"), Pa = $t("m"), Oa = $t(
  "bu"
), ka = $t("u"), Ia = $t(
  "bum"
), Na = $t("um"), Da = $t(
  "sp"
), Ma = $t("rtg"), La = $t("rtc");
function qa(e, t = et) {
  Qn("ec", e, t);
}
const ja = /* @__PURE__ */ Symbol.for("v-ndc");
function lo(e, t, n, i) {
  let s;
  const o = n, l = Z(e);
  if (l || Se(e)) {
    const a = l && /* @__PURE__ */ Yt(e);
    let c = !1, g = !1;
    a && (c = !/* @__PURE__ */ ht(e), g = /* @__PURE__ */ Dt(e), e = Ni(e)), s = new Array(e.length);
    for (let p = 0, f = e.length; p < f; p++)
      s[p] = t(
        c ? g ? Zt(gt(e[p])) : gt(e[p]) : e[p],
        p,
        void 0,
        o
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      s = [];
    else {
      s = new Array(e);
      for (let a = 0; a < e; a++)
        s[a] = t(a + 1, a, void 0, o);
    }
  else if (ge(e))
    if (e[Symbol.iterator])
      s = Array.from(
        e,
        (a, c) => t(a, c, void 0, o)
      );
    else {
      const a = Object.keys(e);
      s = new Array(a.length);
      for (let c = 0, g = a.length; c < g; c++) {
        const p = a[c];
        s[c] = t(e[p], p, c, o);
      }
    }
  else
    s = [];
  return s;
}
const vs = (e) => e ? il(e) ? Fi(e) : vs(e.parent) : null, $n = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Ie(/* @__PURE__ */ Object.create(null), {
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
    $options: (e) => Lr(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Fs(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Mi.bind(e.proxy)),
    $watch: (e) => xa.bind(e)
  })
), ns = (e, t) => e !== ye && !e.__isScriptSetup && ue(e, t), Fa = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: i, data: s, props: o, accessCache: l, type: a, appContext: c } = e;
    if (t[0] !== "$") {
      const y = l[t];
      if (y !== void 0)
        switch (y) {
          case 1:
            return i[t];
          case 2:
            return s[t];
          case 4:
            return n[t];
          case 3:
            return o[t];
        }
      else {
        if (ns(i, t))
          return l[t] = 1, i[t];
        if (s !== ye && ue(s, t))
          return l[t] = 2, s[t];
        if (ue(o, t))
          return l[t] = 3, o[t];
        if (n !== ye && ue(n, t))
          return l[t] = 4, n[t];
        bs && (l[t] = 0);
      }
    }
    const g = $n[t];
    let p, f;
    if (g)
      return t === "$attrs" && Ue(e.attrs, "get", ""), g(e);
    if (
      // css module (injected by vue-loader)
      (p = a.__cssModules) && (p = p[t])
    )
      return p;
    if (n !== ye && ue(n, t))
      return l[t] = 4, n[t];
    if (
      // global properties
      f = c.config.globalProperties, ue(f, t)
    )
      return f[t];
  },
  set({ _: e }, t, n) {
    const { data: i, setupState: s, ctx: o } = e;
    return ns(s, t) ? (s[t] = n, !0) : i !== ye && ue(i, t) ? (i[t] = n, !0) : ue(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: i, appContext: s, props: o, type: l }
  }, a) {
    let c;
    return !!(n[a] || e !== ye && a[0] !== "$" && ue(e, a) || ns(t, a) || ue(o, a) || ue(i, a) || ue($n, a) || ue(s.config.globalProperties, a) || (c = l.__cssModules) && c[a]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : ue(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function ao(e) {
  return Z(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let bs = !0;
function Ba(e) {
  const t = Lr(e), n = e.proxy, i = e.ctx;
  bs = !1, t.beforeCreate && co(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: o,
    methods: l,
    watch: a,
    provide: c,
    inject: g,
    // lifecycle
    created: p,
    beforeMount: f,
    mounted: y,
    beforeUpdate: E,
    updated: H,
    activated: F,
    deactivated: te,
    beforeDestroy: J,
    beforeUnmount: N,
    destroyed: I,
    unmounted: O,
    render: X,
    renderTracked: me,
    renderTriggered: oe,
    errorCaptured: je,
    serverPrefetch: tt,
    // public API
    expose: Fe,
    inheritAttrs: st,
    // assets
    components: Be,
    directives: Ke,
    filters: Re
  } = t;
  if (g && Va(g, i, null), l)
    for (const U in l) {
      const re = l[U];
      ie(re) && (i[U] = re.bind(n));
    }
  if (s) {
    const U = s.call(n, n);
    ge(U) && (e.data = /* @__PURE__ */ ni(U));
  }
  if (bs = !0, o)
    for (const U in o) {
      const re = o[U], xe = ie(re) ? re.bind(n, n) : ie(re.get) ? re.get.bind(n, n) : Ot, ut = !ie(re) && ie(re.set) ? re.set.bind(n) : Ot, Ve = dt({
        get: xe,
        set: ut
      });
      Object.defineProperty(i, U, {
        enumerable: !0,
        configurable: !0,
        get: () => Ve.value,
        set: (Ae) => Ve.value = Ae
      });
    }
  if (a)
    for (const U in a)
      Mr(a[U], i, n, U);
  if (c) {
    const U = ie(c) ? c.call(n) : c;
    Reflect.ownKeys(U).forEach((re) => {
      gi(re, U[re]);
    });
  }
  p && co(p, e, "c");
  function K(U, re) {
    Z(re) ? re.forEach((xe) => U(xe.bind(n))) : re && U(re.bind(n));
  }
  if (K(Ra, f), K(Pa, y), K(Oa, E), K(ka, H), K(Sa, F), K(Aa, te), K(qa, je), K(La, me), K(Ma, oe), K(Ia, N), K(Na, O), K(Da, tt), Z(Fe))
    if (Fe.length) {
      const U = e.exposed || (e.exposed = {});
      Fe.forEach((re) => {
        Object.defineProperty(U, re, {
          get: () => n[re],
          set: (xe) => n[re] = xe,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  X && e.render === Ot && (e.render = X), st != null && (e.inheritAttrs = st), Be && (e.components = Be), Ke && (e.directives = Ke), tt && Nr(e);
}
function Va(e, t, n = Ot) {
  Z(e) && (e = ys(e));
  for (const i in e) {
    const s = e[i];
    let o;
    ge(s) ? "default" in s ? o = Ut(
      s.from || i,
      s.default,
      !0
    ) : o = Ut(s.from || i) : o = Ut(s), /* @__PURE__ */ $e(o) ? Object.defineProperty(t, i, {
      enumerable: !0,
      configurable: !0,
      get: () => o.value,
      set: (l) => o.value = l
    }) : t[i] = o;
  }
}
function co(e, t, n) {
  _t(
    Z(e) ? e.map((i) => i.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function Mr(e, t, n, i) {
  let s = i.includes(".") ? kr(n, i) : () => n[i];
  if (Se(e)) {
    const o = t[e];
    ie(o) && mi(s, o);
  } else if (ie(e))
    mi(s, e.bind(n));
  else if (ge(e))
    if (Z(e))
      e.forEach((o) => Mr(o, t, n, i));
    else {
      const o = ie(e.handler) ? e.handler.bind(n) : t[e.handler];
      ie(o) && mi(s, o, e);
    }
}
function Lr(e) {
  const t = e.type, { mixins: n, extends: i } = t, {
    mixins: s,
    optionsCache: o,
    config: { optionMergeStrategies: l }
  } = e.appContext, a = o.get(t);
  let c;
  return a ? c = a : !s.length && !n && !i ? c = t : (c = {}, s.length && s.forEach(
    (g) => Ci(c, g, l, !0)
  ), Ci(c, t, l)), ge(t) && o.set(t, c), c;
}
function Ci(e, t, n, i = !1) {
  const { mixins: s, extends: o } = t;
  o && Ci(e, o, n, !0), s && s.forEach(
    (l) => Ci(e, l, n, !0)
  );
  for (const l in t)
    if (!(i && l === "expose")) {
      const a = Ha[l] || n && n[l];
      e[l] = a ? a(e[l], t[l]) : t[l];
    }
  return e;
}
const Ha = {
  data: uo,
  props: fo,
  emits: fo,
  // objects
  methods: Ln,
  computed: Ln,
  // lifecycle
  beforeCreate: ze,
  created: ze,
  beforeMount: ze,
  mounted: ze,
  beforeUpdate: ze,
  updated: ze,
  beforeDestroy: ze,
  beforeUnmount: ze,
  destroyed: ze,
  unmounted: ze,
  activated: ze,
  deactivated: ze,
  errorCaptured: ze,
  serverPrefetch: ze,
  // assets
  components: Ln,
  directives: Ln,
  // watch
  watch: $a,
  // provide / inject
  provide: uo,
  inject: Ua
};
function uo(e, t) {
  return t ? e ? function() {
    return Ie(
      ie(e) ? e.call(this, this) : e,
      ie(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Ua(e, t) {
  return Ln(ys(e), ys(t));
}
function ys(e) {
  if (Z(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function ze(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Ln(e, t) {
  return e ? Ie(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function fo(e, t) {
  return e ? Z(e) && Z(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Ie(
    /* @__PURE__ */ Object.create(null),
    ao(e),
    ao(t ?? {})
  ) : t;
}
function $a(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Ie(/* @__PURE__ */ Object.create(null), e);
  for (const i in t)
    n[i] = ze(e[i], t[i]);
  return n;
}
function qr() {
  return {
    app: null,
    config: {
      isNativeTag: Qo,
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
let Ka = 0;
function Wa(e, t) {
  return function(i, s = null) {
    ie(i) || (i = Ie({}, i)), s != null && !ge(s) && (s = null);
    const o = qr(), l = /* @__PURE__ */ new WeakSet(), a = [];
    let c = !1;
    const g = o.app = {
      _uid: Ka++,
      _component: i,
      _props: s,
      _container: null,
      _context: o,
      _instance: null,
      version: Sc,
      get config() {
        return o.config;
      },
      set config(p) {
      },
      use(p, ...f) {
        return l.has(p) || (p && ie(p.install) ? (l.add(p), p.install(g, ...f)) : ie(p) && (l.add(p), p(g, ...f))), g;
      },
      mixin(p) {
        return o.mixins.includes(p) || o.mixins.push(p), g;
      },
      component(p, f) {
        return f ? (o.components[p] = f, g) : o.components[p];
      },
      directive(p, f) {
        return f ? (o.directives[p] = f, g) : o.directives[p];
      },
      mount(p, f, y) {
        if (!c) {
          const E = g._ceVNode || Te(i, s);
          return E.appContext = o, y === !0 ? y = "svg" : y === !1 && (y = void 0), e(E, p, y), c = !0, g._container = p, p.__vue_app__ = g, Fi(E.component);
        }
      },
      onUnmount(p) {
        a.push(p);
      },
      unmount() {
        c && (_t(
          a,
          g._instance,
          16
        ), e(null, g._container), delete g._container.__vue_app__);
      },
      provide(p, f) {
        return o.provides[p] = f, g;
      },
      runWithContext(p) {
        const f = Cn;
        Cn = g;
        try {
          return p();
        } finally {
          Cn = f;
        }
      }
    };
    return g;
  };
}
let Cn = null;
const Ga = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${bt(t)}Modifiers`] || e[`${dn(t)}Modifiers`];
function Ja(e, t, ...n) {
  if (e.isUnmounted) return;
  const i = e.vnode.props || ye;
  let s = n;
  const o = t.startsWith("update:"), l = o && Ga(i, t.slice(7));
  l && (l.trim && (s = n.map((p) => Se(p) ? p.trim() : p)), l.number && (s = s.map(Ps)));
  let a, c = i[a = zi(t)] || // also try camelCase event handler (#2249)
  i[a = zi(bt(t))];
  !c && o && (c = i[a = zi(dn(t))]), c && _t(
    c,
    e,
    6,
    s
  );
  const g = i[a + "Once"];
  if (g) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[a])
      return;
    e.emitted[a] = !0, _t(
      g,
      e,
      6,
      s
    );
  }
}
const za = /* @__PURE__ */ new WeakMap();
function jr(e, t, n = !1) {
  const i = n ? za : t.emitsCache, s = i.get(e);
  if (s !== void 0)
    return s;
  const o = e.emits;
  let l = {}, a = !1;
  if (!ie(e)) {
    const c = (g) => {
      const p = jr(g, t, !0);
      p && (a = !0, Ie(l, p));
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  return !o && !a ? (ge(e) && i.set(e, null), null) : (Z(o) ? o.forEach((c) => l[c] = null) : Ie(l, o), ge(e) && i.set(e, l), l);
}
function qi(e, t) {
  return !e || !Pi(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ue(e, t[0].toLowerCase() + t.slice(1)) || ue(e, dn(t)) || ue(e, t));
}
function po(e) {
  const {
    type: t,
    vnode: n,
    proxy: i,
    withProxy: s,
    propsOptions: [o],
    slots: l,
    attrs: a,
    emit: c,
    render: g,
    renderCache: p,
    props: f,
    data: y,
    setupState: E,
    ctx: H,
    inheritAttrs: F
  } = e, te = wi(e);
  let J, N;
  try {
    if (n.shapeFlag & 4) {
      const O = s || i, X = O;
      J = Rt(
        g.call(
          X,
          O,
          p,
          f,
          E,
          y,
          H
        )
      ), N = a;
    } else {
      const O = t;
      J = Rt(
        O.length > 1 ? O(
          f,
          { attrs: a, slots: l, emit: c }
        ) : O(
          f,
          null
        )
      ), N = t.props ? a : Qa(a);
    }
  } catch (O) {
    un.length = 0, Di(O, e, 1), J = Te(wt);
  }
  let I = J;
  if (N && F !== !1) {
    const O = Object.keys(N), { shapeFlag: X } = I;
    O.length && X & 7 && (o && O.some(Oi) && (N = Xa(
      N,
      o
    )), I = Sn(I, N, !1, !0));
  }
  if (n.dirs && (I = Sn(I, null, !1, !0), I.dirs = I.dirs ? I.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const O = Li(I.type) && Ir(I) || I;
    Vn(O, n.transition);
  }
  return J = I, wi(te), J;
}
function Fr(e, t = !0) {
  let n;
  for (let i = 0; i < e.length; i++) {
    const s = e[i];
    if (Yn(s)) {
      if (s.type !== wt || s.children === "v-if") {
        if (n)
          return;
        n = s;
      }
    } else
      return;
  }
  return n;
}
const Qa = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Pi(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, Xa = (e, t) => {
  const n = {};
  for (const i in e)
    (!Oi(i) || !(i.slice(9) in t)) && (n[i] = e[i]);
  return n;
};
function Ya(e, t, n) {
  const { props: i, children: s, component: o } = e, { props: l, children: a, patchFlag: c } = t, g = o.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && c >= 0) {
    if (c & 1024)
      return !0;
    if (c & 16)
      return i ? ho(i, l, g) : !!l;
    if (c & 8) {
      const p = t.dynamicProps;
      for (let f = 0; f < p.length; f++) {
        const y = p[f];
        if (Br(l, i, y) && !qi(g, y))
          return !0;
      }
    }
  } else
    return (s || a) && (!a || !a.$stable) ? !0 : i === l ? !1 : i ? l ? ho(i, l, g) : !0 : !!l;
  return !1;
}
function ho(e, t, n) {
  const i = Object.keys(t);
  if (i.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < i.length; s++) {
    const o = i[s];
    if (!ue(e, o) || Br(t, e, o) && !qi(n, o))
      return !0;
  }
  return !1;
}
function Br(e, t, n) {
  const i = e[n], s = t[n];
  return n === "style" && ge(i) && ge(s) ? !Pn(i, s) : i !== s;
}
function Za({ vnode: e, parent: t, suspense: n }, i) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = i, e = s), s === e)
      (e = t.vnode).el = i, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = i);
}
const Vr = {}, Hr = () => Object.create(Vr), Ur = (e) => Object.getPrototypeOf(e) === Vr;
function ec(e, t, n, i = !1) {
  const s = {}, o = Hr();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), $r(e, t, s, o);
  for (const l in e.propsOptions[0])
    l in s || (s[l] = void 0);
  n ? e.props = i ? s : /* @__PURE__ */ wr(s) : e.type.props ? e.props = s : e.props = o, e.attrs = o;
}
function tc(e, t, n, i) {
  const {
    props: s,
    attrs: o,
    vnode: { patchFlag: l }
  } = e, a = /* @__PURE__ */ he(s), [c] = e.propsOptions;
  let g = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (i || l > 0) && !(l & 16)
  ) {
    if (l & 8) {
      const p = e.vnode.dynamicProps;
      for (let f = 0; f < p.length; f++) {
        let y = p[f];
        if (qi(e.emitsOptions, y))
          continue;
        const E = t[y];
        if (c)
          if (ue(o, y))
            E !== o[y] && (o[y] = E, g = !0);
          else {
            const H = bt(y);
            s[H] = _s(
              c,
              a,
              H,
              E,
              e,
              !1
            );
          }
        else
          E !== o[y] && (o[y] = E, g = !0);
      }
    }
  } else {
    $r(e, t, s, o) && (g = !0);
    let p;
    for (const f in a)
      (!t || // for camelCase
      !ue(t, f) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((p = dn(f)) === f || !ue(t, p))) && (c ? n && // for camelCase
      (n[f] !== void 0 || // for kebab-case
      n[p] !== void 0) && (s[f] = _s(
        c,
        a,
        f,
        void 0,
        e,
        !0
      )) : delete s[f]);
    if (o !== a)
      for (const f in o)
        (!t || !ue(t, f)) && (delete o[f], g = !0);
  }
  g && Vt(e.attrs, "set", "");
}
function $r(e, t, n, i) {
  const [s, o] = e.propsOptions;
  let l = !1, a;
  if (t)
    for (let c in t) {
      if (jn(c))
        continue;
      const g = t[c];
      let p;
      s && ue(s, p = bt(c)) ? !o || !o.includes(p) ? n[p] = g : (a || (a = {}))[p] = g : qi(e.emitsOptions, c) || (!(c in i) || g !== i[c]) && (i[c] = g, l = !0);
    }
  if (o) {
    const c = /* @__PURE__ */ he(n), g = a || ye;
    for (let p = 0; p < o.length; p++) {
      const f = o[p];
      n[f] = _s(
        s,
        c,
        f,
        g[f],
        e,
        !ue(g, f)
      );
    }
  }
  return l;
}
function _s(e, t, n, i, s, o) {
  const l = e[n];
  if (l != null) {
    const a = ue(l, "default");
    if (a && i === void 0) {
      const c = l.default;
      if (l.type !== Function && !l.skipFactory && ie(c)) {
        const { propsDefaults: g } = s;
        if (n in g)
          i = g[n];
        else {
          const p = si(s);
          i = g[n] = c.call(
            null,
            t
          ), p();
        }
      } else
        i = c;
      s.ce && s.ce._setProp(n, i);
    }
    l[
      0
      /* shouldCast */
    ] && (o && !a ? i = !1 : l[
      1
      /* shouldCastTrue */
    ] && (i === "" || i === dn(n)) && (i = !0));
  }
  return i;
}
const nc = /* @__PURE__ */ new WeakMap();
function Kr(e, t, n = !1) {
  const i = n ? nc : t.propsCache, s = i.get(e);
  if (s)
    return s;
  const o = e.props, l = {}, a = [];
  let c = !1;
  if (!ie(e)) {
    const p = (f) => {
      c = !0;
      const [y, E] = Kr(f, t, !0);
      Ie(l, y), E && a.push(...E);
    };
    !n && t.mixins.length && t.mixins.forEach(p), e.extends && p(e.extends), e.mixins && e.mixins.forEach(p);
  }
  if (!o && !c)
    return ge(e) && i.set(e, ln), ln;
  if (Z(o))
    for (let p = 0; p < o.length; p++) {
      const f = bt(o[p]);
      go(f) && (l[f] = ye);
    }
  else if (o)
    for (const p in o) {
      const f = bt(p);
      if (go(f)) {
        const y = o[p], E = l[f] = Z(y) || ie(y) ? { type: y } : Ie({}, y), H = E.type;
        let F = !1, te = !0;
        if (Z(H))
          for (let J = 0; J < H.length; ++J) {
            const N = H[J], I = ie(N) && N.name;
            if (I === "Boolean") {
              F = !0;
              break;
            } else I === "String" && (te = !1);
          }
        else
          F = ie(H) && H.name === "Boolean";
        E[
          0
          /* shouldCast */
        ] = F, E[
          1
          /* shouldCastTrue */
        ] = te, (F || ue(E, "default")) && a.push(f);
      }
    }
  const g = [l, a];
  return ge(e) && i.set(e, g), g;
}
function go(e) {
  return e[0] !== "$" && !jn(e);
}
const Vs = (e) => e === "_" || e === "_ctx" || e === "$stable", Hs = (e) => Z(e) ? e.map(Rt) : [Rt(e)], ic = (e, t, n) => {
  if (t._n)
    return t;
  const i = ya((...s) => Hs(t(...s)), n);
  return i._c = !1, i;
}, Wr = (e, t, n) => {
  const i = e._ctx;
  for (const s in e) {
    if (Vs(s)) continue;
    const o = e[s];
    if (ie(o))
      t[s] = ic(s, o, i);
    else if (o != null) {
      const l = Hs(o);
      t[s] = () => l;
    }
  }
}, Gr = (e, t) => {
  const n = Hs(t);
  e.slots.default = () => n;
}, Jr = (e, t, n) => {
  for (const i in t)
    (n || !Vs(i)) && (e[i] = t[i]);
}, sc = (e, t, n) => {
  const i = e.slots = Hr();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (Jr(i, t, n), n && tr(i, "_", s, !0)) : Wr(t, i);
  } else t && Gr(e, t);
}, oc = (e, t, n) => {
  const { vnode: i, slots: s } = e;
  let o = !0, l = ye;
  if (i.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? o = !1 : Jr(s, t, n) : (o = !t.$stable, Wr(t, s)), l = t;
  } else t && (Gr(e, t), l = { default: 1 });
  if (o)
    for (const a in s)
      !Vs(a) && l[a] == null && delete s[a];
}, Qe = fc;
function rc(e) {
  return lc(e);
}
function lc(e, t) {
  const n = Ii();
  n.__VUE__ = !0;
  const {
    insert: i,
    remove: s,
    patchProp: o,
    createElement: l,
    createText: a,
    createComment: c,
    setText: g,
    setElementText: p,
    parentNode: f,
    nextSibling: y,
    setScopeId: E = Ot,
    insertStaticContent: H
  } = e, F = (d, h, _, C = null, S = null, R = null, k = void 0, q = null, L = !!h.dynamicChildren) => {
    if (d === h)
      return;
    d && !Dn(d, h) && (C = A(d), Ae(d, S, R, !0), d = null), h.patchFlag === -2 && (L = !1, h.dynamicChildren = null), h.dynamicChildren && d && d.dynamicChildren && d.dynamicChildren.hasOnce && (h.dynamicChildren === ln && (h.dynamicChildren = []), h.dynamicChildren.hasOnce = !0);
    const { type: P, ref: W, shapeFlag: B } = h;
    switch (P) {
      case ji:
        te(d, h, _, C);
        break;
      case wt:
        J(d, h, _, C);
        break;
      case vi:
        d == null && N(h, _, C, k);
        break;
      case qe:
        Be(
          d,
          h,
          _,
          C,
          S,
          R,
          k,
          q,
          L
        );
        break;
      default:
        B & 1 ? X(
          d,
          h,
          _,
          C,
          S,
          R,
          k,
          q,
          L
        ) : B & 6 ? Ke(
          d,
          h,
          _,
          C,
          S,
          R,
          k,
          q,
          L
        ) : (B & 64 || B & 128) && P.process(
          d,
          h,
          _,
          C,
          S,
          R,
          k,
          q,
          L,
          M
        );
    }
    W != null && S ? Hn(W, d && d.ref, R, h || d, !h) : W == null && d && d.ref != null && Hn(d.ref, null, R, d, !0);
  }, te = (d, h, _, C) => {
    if (d == null)
      i(
        h.el = a(h.children),
        _,
        C
      );
    else {
      const S = h.el = d.el;
      h.children !== d.children && g(S, h.children);
    }
  }, J = (d, h, _, C) => {
    d == null ? i(
      h.el = c(h.children || ""),
      _,
      C
    ) : h.el = d.el;
  }, N = (d, h, _, C) => {
    [d.el, d.anchor] = H(
      d.children,
      h,
      _,
      C,
      d.el,
      d.anchor
    );
  }, I = ({ el: d, anchor: h }, _, C) => {
    let S;
    for (; d && d !== h; )
      S = y(d), i(d, _, C), d = S;
    i(h, _, C);
  }, O = ({ el: d, anchor: h }) => {
    let _;
    for (; d && d !== h; )
      _ = y(d), s(d), d = _;
    s(h);
  }, X = (d, h, _, C, S, R, k, q, L) => {
    if (h.type === "svg" ? k = "svg" : h.type === "math" && (k = "mathml"), d == null)
      me(
        h,
        _,
        C,
        S,
        R,
        k,
        q,
        L
      );
    else {
      const P = d.el && d.el._isVueCE ? d.el : null;
      try {
        P && P._beginPatch(), tt(
          d,
          h,
          S,
          R,
          k,
          q,
          L
        );
      } finally {
        P && P._endPatch();
      }
    }
  }, me = (d, h, _, C, S, R, k, q) => {
    let L, P;
    const { props: W, shapeFlag: B, transition: b, dirs: z } = d;
    if (L = d.el = l(
      d.type,
      R,
      W && W.is,
      W
    ), B & 8 ? p(L, d.children) : B & 16 && je(
      d.children,
      L,
      null,
      C,
      S,
      is(d, R),
      k,
      q
    ), z && nn(d, null, C, "created"), oe(L, d, d.scopeId, k, C), W) {
      for (const fe in W)
        fe !== "value" && !jn(fe) && o(L, fe, null, W[fe], R, C);
      "value" in W && o(L, "value", null, W.value, R), (P = W.onVnodeBeforeMount) && Et(P, C, d);
    }
    z && nn(d, null, C, "beforeMount");
    const le = ac(S, b);
    le ? b.beforeEnter(L) : b && !b.persisted && (L[uc] = !0), i(L, h, _), ((P = W && W.onVnodeMounted) || le || z) && Qe(() => {
      try {
        P && Et(P, C, d), le && b.enter(L), z && nn(d, null, C, "mounted");
      } finally {
      }
    }, S);
  }, oe = (d, h, _, C, S) => {
    if (_ && E(d, _), C)
      for (let R = 0; R < C.length; R++)
        E(d, C[R]);
    if (S) {
      let R = S.subTree;
      if (h === R || Xr(R.type) && (R.ssContent === h || R.ssFallback === h)) {
        const k = S.vnode;
        oe(
          d,
          k,
          k.scopeId,
          k.slotScopeIds,
          S.parent
        );
      }
    }
  }, je = (d, h, _, C, S, R, k, q, L = 0) => {
    for (let P = L; P < d.length; P++) {
      const W = d[P] = q ? Bt(d[P]) : Rt(d[P]);
      F(
        null,
        W,
        h,
        _,
        C,
        S,
        R,
        k,
        q
      );
    }
  }, tt = (d, h, _, C, S, R, k) => {
    const q = h.el = d.el;
    let { patchFlag: L, dynamicChildren: P, dirs: W } = h;
    L |= d.patchFlag & 16;
    const B = d.props || ye, b = h.props || ye;
    let z;
    if (_ && sn(_, !1), (z = b.onVnodeBeforeUpdate) && Et(z, _, h, d), W && nn(h, d, _, "beforeUpdate"), _ && sn(_, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    P && (!d.dynamicChildren || d.dynamicChildren.length !== P.length) && (L = 0, k = !1, P = null), (B.innerHTML && b.innerHTML == null || B.textContent && b.textContent == null) && p(q, ""), P ? Fe(
      d.dynamicChildren,
      P,
      q,
      _,
      C,
      is(h, S),
      R
    ) : k || re(
      d,
      h,
      q,
      null,
      _,
      C,
      is(h, S),
      R,
      !1
    ), L > 0) {
      if (L & 16)
        st(q, B, b, _, S);
      else if (L & 2 && B.class !== b.class && o(q, "class", null, b.class, S), L & 4 && o(q, "style", B.style, b.style, S), L & 8) {
        const le = h.dynamicProps;
        for (let fe = 0; fe < le.length; fe++) {
          const de = le[fe], Ce = B[de], Pe = b[de];
          (Pe !== Ce || de === "value") && o(q, de, Ce, Pe, S, _);
        }
      }
      L & 1 && d.children !== h.children && p(q, h.children);
    } else !k && P == null && st(q, B, b, _, S);
    ((z = b.onVnodeUpdated) || W) && Qe(() => {
      z && Et(z, _, h, d), W && nn(h, d, _, "updated");
    }, C);
  }, Fe = (d, h, _, C, S, R, k) => {
    for (let q = 0; q < h.length; q++) {
      const L = d[q], P = h[q], W = L.el || Kn(L), B = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        W && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (L.type === qe || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Dn(L, P) || // - In the case of a component, it could contain anything.
        L.shapeFlag & 198) ? f(W) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          _
        )
      );
      F(
        L,
        P,
        B,
        null,
        C,
        S,
        R,
        k,
        !0
      );
    }
  }, st = (d, h, _, C, S) => {
    if (h !== _) {
      if (h !== ye)
        for (const R in h)
          !jn(R) && !(R in _) && o(
            d,
            R,
            h[R],
            null,
            S,
            C
          );
      for (const R in _) {
        if (jn(R)) continue;
        const k = _[R], q = h[R];
        k !== q && R !== "value" && o(d, R, q, k, S, C);
      }
      "value" in _ && o(d, "value", h.value, _.value, S);
    }
  }, Be = (d, h, _, C, S, R, k, q, L) => {
    const P = h.el = d ? d.el : a(""), W = h.anchor = d ? d.anchor : a("");
    let { patchFlag: B, dynamicChildren: b, slotScopeIds: z } = h;
    z && (q = q ? q.concat(z) : z), d == null ? (i(P, _, C), i(W, _, C), je(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      h.children || [],
      _,
      W,
      S,
      R,
      k,
      q,
      L
    )) : B > 0 && B & 64 && b && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    d.dynamicChildren && d.dynamicChildren.length === b.length ? (Fe(
      d.dynamicChildren,
      b,
      _,
      S,
      R,
      k,
      q
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (h.key != null || S && h === S.subTree) && zr(
      d,
      h,
      !0
      /* shallow */
    )) : re(
      d,
      h,
      _,
      W,
      S,
      R,
      k,
      q,
      L
    );
  }, Ke = (d, h, _, C, S, R, k, q, L) => {
    h.slotScopeIds = q, d == null ? h.shapeFlag & 512 ? S.ctx.activate(
      h,
      _,
      C,
      k,
      L
    ) : Re(
      h,
      _,
      C,
      S,
      R,
      k,
      L
    ) : Ct(d, h, L);
  }, Re = (d, h, _, C, S, R, k) => {
    const q = d.component = bc(
      d,
      C,
      S
    );
    if (Bs(d) && (q.ctx.renderer = M), _c(q, !1, k), q.asyncDep) {
      if (S && S.registerDep(
        q,
        K,
        k,
        R
      ), !d.el) {
        const L = q.subTree = Te(wt);
        J(null, L, h, _), d.placeholder = L.el;
      }
    } else
      K(
        q,
        d,
        h,
        _,
        S,
        R,
        k
      );
  }, Ct = (d, h, _) => {
    const C = h.component = d.component;
    if (Ya(d, h, _))
      if (C.asyncDep && !C.asyncResolved) {
        h.el = d.el, h.placeholder = d.placeholder, U(C, h, _);
        return;
      } else
        C.next = h, C.update();
    else
      h.el = d.el, h.placeholder = d.placeholder, C.vnode = h;
  }, K = (d, h, _, C, S, R, k) => {
    const q = () => {
      if (d.isMounted) {
        let { next: B, bu: b, u: z, parent: le, vnode: fe } = d;
        {
          const nt = Qr(d);
          if (nt) {
            B && (B.el = fe.el, U(d, B, k)), nt.asyncDep.then(() => {
              const rt = () => {
                d.job.flags & 8 || (S && S.pendingBranch ? Qe(rt, S) : P());
              };
              rt.flags = 48, Qe(rt, S);
            });
            return;
          }
        }
        let de = B, Ce;
        sn(d, !1), B ? (B.el = fe.el, U(d, B, k)) : B = fe, b && hi(b), (Ce = B.props && B.props.onVnodeBeforeUpdate) && Et(Ce, le, B, fe), sn(d, !0);
        const Pe = po(d), Oe = d.subTree;
        d.subTree = Pe, F(
          Oe,
          Pe,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          f(
            Oe.el || Kn(Oe)
          ),
          // anchor may have changed if it's in a fragment
          A(Oe),
          d,
          S,
          R
        ), B.el = Pe.el, de === null && Za(d, Pe.el), z && Qe(z, S), (Ce = B.props && B.props.onVnodeUpdated) && Qe(
          () => Et(Ce, le, B, fe),
          S
        );
      } else {
        let B;
        const { el: b, props: z } = h, { bm: le, m: fe, parent: de, root: Ce, type: Pe } = d, Oe = Un(h);
        sn(d, !1), le && hi(le), !Oe && (B = z && z.onVnodeBeforeMount) && Et(B, de, h), sn(d, !0);
        {
          Ce.ce && Ce.ce._hasShadowRoot() && Ce.ce._injectChildStyle(
            Pe,
            d.parent ? d.parent.type : void 0
          );
          const nt = d.subTree = po(d);
          F(
            null,
            nt,
            _,
            C,
            d,
            S,
            R
          ), h.el = nt.el;
        }
        if (fe && Qe(fe, S), !Oe && (B = z && z.onVnodeMounted)) {
          const nt = h;
          Qe(
            () => Et(B, de, nt),
            S
          );
        }
        (h.shapeFlag & 256 || de && Un(de.vnode) && de.vnode.shapeFlag & 256) && d.a && Qe(d.a, S), d.isMounted = !0, h = _ = C = null;
      }
    };
    d.scope.on();
    const L = d.effect = new rr(q);
    d.scope.off();
    const P = d.update = L.run.bind(L), W = d.job = L.runIfDirty.bind(L);
    W.i = d, W.id = d.uid, L.scheduler = () => Fs(W), sn(d, !0), P();
  }, U = (d, h, _) => {
    h.component = d;
    const C = d.vnode.props;
    d.vnode = h, d.next = null, tc(d, h.props, C, _), oc(d, h.children, _), It(), Ar(d), Nt();
  }, re = (d, h, _, C, S, R, k, q, L = !1) => {
    const P = d && d.children, W = d ? d.shapeFlag : 0, B = h.children, { patchFlag: b, shapeFlag: z } = h;
    if (b > 0) {
      if (b & 128) {
        ut(
          P,
          B,
          _,
          C,
          S,
          R,
          k,
          q,
          L
        );
        return;
      } else if (b & 256) {
        xe(
          P,
          B,
          _,
          C,
          S,
          R,
          k,
          q,
          L
        );
        return;
      }
    }
    z & 8 ? (W & 16 && Ne(P, S, R), B !== P && p(_, B)) : W & 16 ? z & 16 ? ut(
      P,
      B,
      _,
      C,
      S,
      R,
      k,
      q,
      L
    ) : Ne(P, S, R, !0) : (W & 8 && p(_, ""), z & 16 && je(
      B,
      _,
      C,
      S,
      R,
      k,
      q,
      L
    ));
  }, xe = (d, h, _, C, S, R, k, q, L) => {
    d = d || ln, h = h || ln;
    const P = d.length, W = h.length, B = Math.min(P, W);
    let b;
    for (b = 0; b < B; b++) {
      const z = h[b] = L ? Bt(h[b]) : Rt(h[b]);
      F(
        d[b],
        z,
        _,
        null,
        S,
        R,
        k,
        q,
        L
      );
    }
    P > W ? Ne(
      d,
      S,
      R,
      !0,
      !1,
      B
    ) : je(
      h,
      _,
      C,
      S,
      R,
      k,
      q,
      L,
      B
    );
  }, ut = (d, h, _, C, S, R, k, q, L) => {
    let P = 0;
    const W = h.length;
    let B = d.length - 1, b = W - 1;
    for (; P <= B && P <= b; ) {
      const z = d[P], le = h[P] = L ? Bt(h[P]) : Rt(h[P]);
      if (Dn(z, le))
        F(
          z,
          le,
          _,
          null,
          S,
          R,
          k,
          q,
          L
        );
      else
        break;
      P++;
    }
    for (; P <= B && P <= b; ) {
      const z = d[B], le = h[b] = L ? Bt(h[b]) : Rt(h[b]);
      if (Dn(z, le))
        F(
          z,
          le,
          _,
          null,
          S,
          R,
          k,
          q,
          L
        );
      else
        break;
      B--, b--;
    }
    if (P > B) {
      if (P <= b) {
        const z = b + 1, le = z < W ? h[z].el : C;
        for (; P <= b; )
          F(
            null,
            h[P] = L ? Bt(h[P]) : Rt(h[P]),
            _,
            le,
            S,
            R,
            k,
            q,
            L
          ), P++;
      }
    } else if (P > b)
      for (; P <= B; )
        Ae(d[P], S, R, !0), P++;
    else {
      const z = P, le = P, fe = /* @__PURE__ */ new Map();
      for (P = le; P <= b; P++) {
        const Ge = h[P] = L ? Bt(h[P]) : Rt(h[P]);
        Ge.key != null && fe.set(Ge.key, P);
      }
      let de, Ce = 0;
      const Pe = b - le + 1;
      let Oe = !1, nt = 0;
      const rt = new Array(Pe);
      for (P = 0; P < Pe; P++) rt[P] = 0;
      for (P = z; P <= B; P++) {
        const Ge = d[P];
        if (Ce >= Pe) {
          Ae(Ge, S, R, !0);
          continue;
        }
        let Je;
        if (Ge.key != null)
          Je = fe.get(Ge.key);
        else
          for (de = le; de <= b; de++)
            if (rt[de - le] === 0 && Dn(Ge, h[de])) {
              Je = de;
              break;
            }
        Je === void 0 ? Ae(Ge, S, R, !0) : (rt[Je - le] = P + 1, Je >= nt ? nt = Je : Oe = !0, F(
          Ge,
          h[Je],
          _,
          null,
          S,
          R,
          k,
          q,
          L
        ), Ce++);
      }
      const hn = Oe ? cc(rt) : ln;
      for (de = hn.length - 1, P = Pe - 1; P >= 0; P--) {
        const Ge = le + P, Je = h[Ge], ri = h[Ge + 1], gn = Ge + 1 < W ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          ri.el || Kn(ri)
        ) : C;
        rt[P] === 0 ? F(
          null,
          Je,
          _,
          gn,
          S,
          R,
          k,
          q,
          L
        ) : Oe && (de < 0 || P !== hn[de] ? Ve(Je, _, gn, 2) : de--);
      }
    }
  }, Ve = (d, h, _, C, S = null) => {
    const { el: R, type: k, transition: q, children: L, shapeFlag: P } = d;
    if (P & 6) {
      Ve(d.component.subTree, h, _, C);
      return;
    }
    if (P & 128) {
      d.suspense.move(h, _, C);
      return;
    }
    if (P & 64) {
      k.move(d, h, _, M);
      return;
    }
    if (k === qe) {
      i(R, h, _);
      for (let B = 0; B < L.length; B++)
        Ve(L[B], h, _, C);
      i(d.anchor, h, _);
      return;
    }
    if (k === vi) {
      I(d, h, _);
      return;
    }
    if (C !== 2 && P & 1 && q)
      if (C === 0)
        q.persisted && !R[ts] ? i(R, h, _) : (q.beforeEnter(R), i(R, h, _), Qe(() => q.enter(R), S));
      else {
        const { leave: B, delayLeave: b, afterLeave: z } = q, le = () => {
          d.ctx.isUnmounted ? s(R) : i(R, h, _);
        }, fe = () => {
          const de = R._isLeaving || !!R[ts];
          R._isLeaving && R[ts](
            !0
            /* cancelled */
          ), q.persisted && !de ? le() : B(R, () => {
            le(), z && z();
          });
        };
        b ? b(R, le, fe) : fe();
      }
    else
      i(R, h, _);
  }, Ae = (d, h, _, C = !1, S = !1) => {
    const {
      type: R,
      props: k,
      ref: q,
      children: L,
      dynamicChildren: P,
      shapeFlag: W,
      patchFlag: B,
      dirs: b,
      cacheIndex: z,
      memo: le
    } = d;
    if ((B === -2 || P && P.hasOnce) && (S = !1), q != null && (It(), Hn(q, null, _, d, !0), Nt()), z != null && (!d.ctx || d.ctx === h) && (h.renderCache[z] = void 0), W & 256 && h.ctx.deactivate(d))
      return;
    const fe = W & 1 && b, de = !Un(d);
    let Ce;
    if (de && (Ce = k && k.onVnodeBeforeUnmount) && Et(Ce, h, d), W & 6)
      mt(d.component, _, C);
    else {
      if (W & 128) {
        d.suspense.unmount(_, C);
        return;
      }
      fe && nn(d, null, h, "beforeUnmount"), W & 64 ? d.type.remove(
        d,
        h,
        _,
        M,
        C
      ) : P && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !P.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (R !== qe || B > 0 && B & 64) ? Ne(
        P,
        h,
        _,
        !1,
        !0
      ) : (R === qe && B & 384 || !S && W & 16) && Ne(L, h, _), C && ot(d);
    }
    const Pe = le != null && z == null;
    (de && (Ce = k && k.onVnodeUnmounted) || fe || Pe) && Qe(() => {
      Ce && Et(Ce, h, d), fe && nn(d, null, h, "unmounted"), Pe && (d.el = null);
    }, _);
  }, ot = (d) => {
    const { type: h, el: _, anchor: C, transition: S } = d, R = h === qe;
    if (R && !S) {
      We(_, C);
      return;
    }
    if (h === vi) {
      O(d), S && !S.persisted && S.afterLeave && S.afterLeave();
      return;
    }
    const k = R ? ms(d) : d, q = () => {
      R ? f(_) && We(_, C) : s(_), S && !S.persisted && S.afterLeave && S.afterLeave();
    };
    if (k && k.shapeFlag & 1 && S && !S.persisted) {
      const { leave: L, delayLeave: P } = S, W = k.el, B = () => L(W, q);
      P ? P(W, q, B) : B();
    } else
      q();
  }, We = (d, h) => {
    let _;
    for (; d !== h; )
      _ = y(d), s(d), d = _;
    s(h);
  }, mt = (d, h, _) => {
    const { bum: C, scope: S, job: R, subTree: k, um: q, m: L, a: P } = d;
    mo(L), mo(P), C && hi(C), S.stop(), R ? (R.flags |= 8, Ae(k, d, h, _)) : k && (k.transition = d.vnode.transition, Ae(k, d, h, _)), q && Qe(q, h);
    const W = () => {
      d.isUnmounted = !0;
    };
    W.flags = 16, Qe(W, h);
  }, Ne = (d, h, _, C = !1, S = !1, R = 0) => {
    for (let k = R; k < d.length; k++)
      Ae(d[k], h, _, C, S);
  }, A = (d) => {
    if (d.shapeFlag & 6)
      return A(d.component.subTree);
    if (d.shapeFlag & 128)
      return d.suspense.next();
    const h = y(d.anchor || d.el), _ = h && h[Ca];
    return _ ? y(_) : h;
  }, $ = (d, h, _) => {
    const C = d && h._vnode ? void 0 : d && d.component ? d.component.uid : vc();
    ba(() => {
      d == null ? h._vnode && Ae(h._vnode, null, null, !0) : F(
        h._vnode || null,
        d,
        h,
        null,
        null,
        null,
        _
      ), h._vnode = d;
    }, C);
  }, M = {
    p: F,
    um: Ae,
    m: Ve,
    r: ot,
    mt: Re,
    mc: je,
    pc: re,
    pbc: Fe,
    n: A,
    o: e
  };
  return {
    render: $,
    hydrate: void 0,
    createApp: Wa($)
  };
}
function is({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function sn({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function ac(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function zr(e, t, n = !1) {
  const i = e.children, s = t.children;
  if (Z(i) && Z(s))
    for (let o = 0; o < i.length; o++) {
      const l = i[o];
      let a = s[o];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = s[o] = Bt(s[o]), a.el = l.el), !n && a.patchFlag !== -2 && zr(l, a)), a.type === ji && (a.patchFlag === -1 && (a = s[o] = Bt(a)), a.el = l.el), a.type === wt && !a.el && (a.el = l.el);
    }
}
function cc(e) {
  const t = e.slice(), n = [0];
  let i, s, o, l, a;
  const c = e.length;
  for (i = 0; i < c; i++) {
    const g = e[i];
    if (g !== 0) {
      if (s = n[n.length - 1], e[s] < g) {
        t[i] = s, n.push(i);
        continue;
      }
      for (o = 0, l = n.length - 1; o < l; )
        a = o + l >> 1, e[n[a]] < g ? o = a + 1 : l = a;
      g < e[n[o]] && (o > 0 && (t[i] = n[o - 1]), n[o] = i);
    }
  }
  for (o = n.length, l = n[o - 1]; o-- > 0; )
    n[o] = l, l = t[l];
  return n;
}
function Qr(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Qr(t);
}
function mo(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Kn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Kn(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Kn(n.activeBranch) : null;
}
const Xr = (e) => e.__isSuspense, uc = /* @__PURE__ */ Symbol("_deferredEnter");
function fc(e, t) {
  t && t.pendingBranch ? Z(e) ? t.effects.push(...e) : t.effects.push(e) : va(e);
}
const qe = /* @__PURE__ */ Symbol.for("v-fgt"), ji = /* @__PURE__ */ Symbol.for("v-txt"), wt = /* @__PURE__ */ Symbol.for("v-cmt"), vi = /* @__PURE__ */ Symbol.for("v-stc"), un = [];
let ct = null;
function Le(e = !1) {
  un.push(ct = e ? null : []);
}
function Yr() {
  un.pop(), ct = un[un.length - 1] || null;
}
let Xn = 1;
function Ei(e, t = !1) {
  Xn += e, e < 0 && ct && t && (ct.hasOnce = !0);
}
function Zr(e) {
  return e.dynamicChildren = Xn > 0 ? ct || ln : null, Yr(), Xn > 0 && ct && ct.push(e), e;
}
function He(e, t, n, i, s, o) {
  return Zr(
    w(
      e,
      t,
      n,
      i,
      s,
      o,
      !0
    )
  );
}
function dc(e, t, n, i, s) {
  return Zr(
    Te(
      e,
      t,
      n,
      i,
      s,
      !0
    )
  );
}
function Yn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Dn(e, t) {
  return e.type === t.type && e.key === t.key;
}
const el = ({ key: e }) => e ?? null, bi = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? Se(e) || /* @__PURE__ */ $e(e) || ie(e) ? { i: pt, r: e, k: t, f: !!n } : e : null);
function w(e, t = null, n = null, i = 0, s = null, o = e === qe ? 0 : 1, l = !1, a = !1) {
  const c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && el(t),
    ref: t && bi(t),
    scopeId: Pr,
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
    shapeFlag: o,
    patchFlag: i,
    dynamicProps: s,
    dynamicChildren: null,
    appContext: null,
    ctx: pt
  };
  return a ? (Si(c, n), o & 128 && e.normalize(c)) : n && (c.shapeFlag |= Se(n) ? 8 : 16), Xn > 0 && // avoid a block node from tracking itself
  !l && // has current parent block
  ct && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (c.patchFlag > 0 || o & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  c.patchFlag !== 32 && ct.push(c), c;
}
const Te = pc;
function pc(e, t = null, n = null, i = 0, s = null, o = !1) {
  if ((!e || e === ja) && (e = wt), Yn(e)) {
    const a = Sn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && Si(a, n), Xn > 0 && !o && ct && (a.shapeFlag & 6 ? ct[ct.indexOf(e)] = a : ct.push(a)), a.patchFlag = -2, a;
  }
  if (Ec(e) && (e = e.__vccOpts), t) {
    t = hc(t);
    let { class: a, style: c } = t;
    a && !Se(a) && (t.class = ks(a)), ge(c) && (/* @__PURE__ */ js(c) && !Z(c) && (c = Ie({}, c)), t.style = Os(c));
  }
  const l = Se(e) ? 1 : Xr(e) ? 128 : Li(e) ? 64 : ge(e) ? 4 : ie(e) ? 2 : 0;
  return w(
    e,
    t,
    n,
    i,
    s,
    l,
    o,
    !0
  );
}
function hc(e) {
  return e ? /* @__PURE__ */ js(e) ? Ie({}, e) : Ur(e) ? Ie({}, e[ol] || e) : e : null;
}
function Sn(e, t, n = !1, i = !1) {
  const { props: s, ref: o, patchFlag: l, children: a, transition: c } = e, g = t ? gc(s || {}, t) : s, p = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: g,
    key: g && el(g),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && o ? Z(o) ? o.concat(bi(t)) : [o, bi(t)] : bi(t)
    ) : o,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: a,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: t && e.type !== qe ? l === -1 ? 16 : l | 16 : l,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: c,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && Sn(e.ssContent),
    ssFallback: e.ssFallback && Sn(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return c && i && Vn(
    p,
    c.clone(p)
  ), p;
}
function ve(e = " ", t = 0) {
  return Te(ji, null, e, t);
}
function fn(e, t) {
  const n = Te(vi, null, e);
  return n.staticCount = t, n;
}
function tl(e = "", t = !1) {
  return t ? (Le(), dc(wt, null, e)) : Te(wt, null, e);
}
function Rt(e) {
  return e == null || typeof e == "boolean" ? Te(wt) : Z(e) ? Te(
    qe,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Yn(e) ? Bt(e) : Te(ji, null, String(e));
}
function Bt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Sn(e);
}
function Si(e, t) {
  let n = 0;
  const { shapeFlag: i } = e;
  if (t == null)
    t = null;
  else if (Z(t))
    n = 16;
  else if (typeof t == "object")
    if (i & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), Si(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !Ur(t) ? t._ctx = pt : s === 3 && pt && (pt.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (ie(t)) {
    if (i & 65) {
      Si(e, { default: t });
      return;
    }
    t = { default: t, _ctx: pt }, n = 32;
  } else
    t = String(t), i & 64 ? (n = 16, t = [ve(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function gc(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const i = e[n];
    for (const s in i)
      if (s === "class")
        t.class !== i.class && (t.class = ks([t.class, i.class]));
      else if (s === "style")
        t.style = Os([t.style, i.style]);
      else if (Pi(s)) {
        const o = t[s], l = i[s];
        l && o !== l && !(Z(o) && o.includes(l)) ? t[s] = o ? [].concat(o, l) : l : l == null && o == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Oi(s) && (t[s] = l);
      } else s !== "" && (t[s] = i[s]);
  }
  return t;
}
function Et(e, t, n, i = null) {
  _t(e, t, 7, [
    n,
    i
  ]);
}
const mc = /* @__PURE__ */ qr();
let nl = 0;
function vc() {
  return nl;
}
function bc(e, t, n) {
  const i = e.type, s = (t ? t.appContext : e.appContext) || mc, o = {
    uid: nl++,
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
    scope: new Ul(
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
    propsOptions: Kr(i, s),
    emitsOptions: jr(i, s),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: ye,
    // inheritAttrs
    inheritAttrs: i.inheritAttrs,
    // state
    ctx: ye,
    data: ye,
    props: ye,
    attrs: ye,
    slots: ye,
    refs: ye,
    setupState: ye,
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
  return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = Ja.bind(null, o), e.ce && e.ce(o), o;
}
let et = null;
const yc = () => et || pt;
let Ai, Zn;
{
  const e = Ii(), t = (n, i) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(i), (o) => {
      s.length > 1 ? s.forEach((l) => l(o)) : s[0](o);
    };
  };
  Ai = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => et = n
  ), Zn = t(
    "__VUE_SSR_SETTERS__",
    (n) => ei = n
  );
}
const si = (e) => {
  const t = et;
  return Ai(e), e.scope.on(), () => {
    e.scope.off(), Ai(t);
  };
}, vo = () => {
  et && et.scope.off(), Ai(null);
};
function il(e) {
  return e.vnode.shapeFlag & 4;
}
let ei = !1;
function _c(e, t = !1, n = !1) {
  t && Zn(t);
  const { props: i, children: s } = e.vnode, o = il(e);
  ec(e, i, o, t), sc(e, s, n || t);
  const l = o ? wc(e, t) : void 0;
  return t && Zn(!1), l;
}
function wc(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Fa);
  const { setup: i } = n;
  if (i) {
    It();
    const s = e.setupContext = i.length > 1 ? Cc(e) : null, o = si(e), l = ii(
      i,
      e,
      0,
      [
        e.props,
        s
      ]
    ), a = Xo(l);
    if (Nt(), o(), (a || e.sp) && !Un(e) && Nr(e), a) {
      if (l.then(vo, vo), t)
        return l.then((c) => {
          Zn(!0);
          try {
            bo(e, c, t);
          } finally {
            Zn(!1);
          }
        }).catch((c) => {
          Di(c, e, 0, void 0, !0), e.ssrRender = (g, p) => p("<!---->");
        });
      e.asyncDep = l;
    } else
      bo(e, l);
  } else
    sl(e);
}
function bo(e, t, n) {
  ie(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : ge(t) && (e.setupState = Cr(t)), sl(e);
}
function sl(e, t, n) {
  const i = e.type;
  e.render || (e.render = i.render || Ot);
  {
    const s = si(e);
    It();
    try {
      Ba(e);
    } finally {
      Nt(), s();
    }
  }
}
const ol = /* @__PURE__ */ Symbol(), xc = {
  get(e, t) {
    return Ue(e, "get", ""), t === ol ? e : e[t];
  }
};
function Cc(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, xc),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Fi(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Cr(la(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in $n)
        return $n[n](e);
    },
    has(t, n) {
      return n in t || n in $n;
    }
  })) : e.proxy;
}
function Ec(e) {
  return ie(e) && "__vccOpts" in e;
}
const dt = (e, t) => /* @__PURE__ */ da(e, t, ei);
function lt(e, t, n) {
  try {
    Ei(-1);
    const i = arguments.length;
    return i === 2 ? ge(t) && !Z(t) ? Yn(t) ? Te(e, null, [t]) : Te(e, t) : Te(e, null, t) : (i > 3 ? n = Array.prototype.slice.call(arguments, 2) : i === 3 && Yn(n) && (n = [n]), Te(e, t, n));
  } finally {
    Ei(1);
  }
}
const Sc = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ws;
const yo = typeof window < "u" && window.trustedTypes;
if (yo)
  try {
    ws = /* @__PURE__ */ yo.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const rl = ws ? (e) => ws.createHTML(e) : (e) => e, Ac = "http://www.w3.org/2000/svg", Tc = "http://www.w3.org/1998/Math/MathML", jt = typeof document < "u" ? document : null, _o = jt && /* @__PURE__ */ jt.createElement("template"), Rc = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, i) => {
    const s = t === "svg" ? jt.createElementNS(Ac, e) : t === "mathml" ? jt.createElementNS(Tc, e) : n ? jt.createElement(e, { is: n }) : jt.createElement(e);
    return e === "select" && i && i.multiple != null && s.setAttribute("multiple", i.multiple), s;
  },
  createText: (e) => jt.createTextNode(e),
  createComment: (e) => jt.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => jt.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, i, s, o) {
    const l = n ? n.previousSibling : t.lastChild;
    if (s && (s === o || s.nextSibling))
      for (; t.insertBefore(s.cloneNode(!0), n), !(s === o || !(s = s.nextSibling)); )
        ;
    else {
      _o.innerHTML = rl(
        i === "svg" ? `<svg>${e}</svg>` : i === "mathml" ? `<math>${e}</math>` : e
      );
      const a = _o.content;
      if (i === "svg" || i === "mathml") {
        const c = a.firstChild;
        for (; c.firstChild; )
          a.appendChild(c.firstChild);
        a.removeChild(c);
      }
      t.insertBefore(a, n);
    }
    return [
      // first
      l ? l.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, Pc = /* @__PURE__ */ Symbol("_vtc");
function Oc(e, t, n) {
  const i = e[Pc];
  i && (t = (t ? [t, ...i] : [...i]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const wo = /* @__PURE__ */ Symbol("_vod"), kc = /* @__PURE__ */ Symbol("_vsh"), Ic = /* @__PURE__ */ Symbol(""), Nc = /(?:^|;)\s*display\s*:/;
function Dc(e, t, n) {
  const i = e.style, s = Se(n);
  let o = !1;
  if (n && !s) {
    if (t)
      if (Se(t))
        for (const l of t.split(";")) {
          const a = l.slice(0, l.indexOf(":")).trim();
          n[a] == null && qn(i, a, "");
        }
      else
        for (const l in t)
          n[l] == null && qn(i, l, "");
    for (const l in n) {
      l === "display" && (o = !0);
      const a = n[l];
      a != null ? Lc(
        e,
        l,
        !Se(t) && t ? t[l] : void 0,
        a
      ) || qn(i, l, a) : qn(i, l, "");
    }
  } else if (s) {
    if (t !== n) {
      const l = i[Ic];
      l && (n += ";" + l), i.cssText = n, o = Nc.test(n);
    }
  } else t && e.removeAttribute("style");
  wo in e && ((!s || t !== n) && (e[wo] = o ? i.display : ""), e[kc] && (i.display = "none"));
}
const di = /\s*!important$/;
function qn(e, t, n) {
  if (Z(n))
    n.forEach((i) => qn(e, t, i));
  else if (n == null && (n = ""), t.startsWith("--"))
    di.test(n) ? e.setProperty(t, n.replace(di, ""), "important") : e.setProperty(t, n);
  else {
    const i = Mc(e, t);
    di.test(n) ? e.setProperty(
      dn(i),
      n.replace(di, ""),
      "important"
    ) : e[i] = n;
  }
}
const xo = ["Webkit", "Moz", "ms"], ss = {};
function Mc(e, t) {
  const n = ss[t];
  if (n)
    return n;
  let i = bt(t);
  if (i !== "filter" && i in e)
    return ss[t] = i;
  i = er(i);
  for (let s = 0; s < xo.length; s++) {
    const o = xo[s] + i;
    if (o in e)
      return ss[t] = o;
  }
  return t;
}
function Lc(e, t, n, i) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && Se(i) && n === i;
}
const Co = "http://www.w3.org/1999/xlink";
function Eo(e, t, n, i, s, o = Bl(t)) {
  i && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Co, t.slice(6, t.length)) : e.setAttributeNS(Co, t, n) : n == null || o && !nr(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    o ? "" : kt(n) ? String(n) : n
  );
}
function So(e, t, n, i, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? rl(n) : n);
    return;
  }
  const o = e.tagName;
  if (t === "value" && o !== "PROGRESS" && // custom elements may use _value internally
  !o.includes("-")) {
    const a = o === "OPTION" ? e.getAttribute("value") || "" : e.value, c = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (a !== c || !("_value" in e)) && (e.value = c), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let l = !1;
  if (n === "" || n == null) {
    const a = typeof e[t];
    a === "boolean" ? n = nr(n) : n == null && a === "string" ? (n = "", l = !0) : a === "number" && (n = 0, l = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  l && e.removeAttribute(s || t);
}
function rn(e, t, n, i) {
  e.addEventListener(t, n, i);
}
function qc(e, t, n, i) {
  e.removeEventListener(t, n, i);
}
const Ao = /* @__PURE__ */ Symbol("_vei");
function jc(e, t, n, i, s = null) {
  const o = e[Ao] || (e[Ao] = {}), l = o[t];
  if (i && l)
    l.value = i;
  else {
    const [a, c] = Vc(t);
    if (i) {
      const g = o[t] = $c(
        i,
        s
      );
      rn(e, a, g, c);
    } else l && (qc(e, a, l, c), o[t] = void 0);
  }
}
const Fc = /(Once|Passive|Capture)$/, Bc = /^on:?(?:Once|Passive|Capture)$/;
function Vc(e) {
  let t, n;
  for (; (n = e.match(Fc)) && !Bc.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : dn(e.slice(2)), t];
}
let os = 0;
const Hc = /* @__PURE__ */ Promise.resolve(), Uc = () => os || (Hc.then(() => os = 0), os = Date.now());
function $c(e, t) {
  const n = (i) => {
    if (!i._vts)
      i._vts = Date.now();
    else if (i._vts <= n.attached)
      return;
    const s = n.value;
    if (Z(s)) {
      const o = i.stopImmediatePropagation;
      i.stopImmediatePropagation = () => {
        o.call(i), i._stopped = !0;
      };
      const l = s.slice(), a = [i];
      for (let c = 0; c < l.length && !i._stopped; c++) {
        const g = l[c];
        g && _t(
          g,
          t,
          5,
          a
        );
      }
    } else
      _t(
        s,
        t,
        5,
        [i]
      );
  };
  return n.value = e, n.attached = Uc(), n;
}
const To = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Kc = (e, t, n, i, s, o) => {
  const l = s === "svg";
  t === "class" ? Oc(e, i, l) : t === "style" ? Dc(e, n, i) : Pi(t) ? Oi(t) || jc(e, t, n, i, o) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Wc(e, t, i, l)) ? (So(e, t, i), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Eo(e, t, i, l, o, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Gc(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !Se(i))) ? So(e, bt(t), i, o, t) : (t === "true-value" ? e._trueValue = i : t === "false-value" && (e._falseValue = i), Eo(e, t, i, l));
};
function Wc(e, t, n, i) {
  if (i)
    return !!(t === "innerHTML" || t === "textContent" || t in e && To(t) && ie(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return To(t) && Se(n) ? !1 : t in e;
}
function Gc(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const i = bt(t);
  return Array.isArray(n) ? n.some((s) => bt(s) === i) : Object.keys(n).some((s) => bt(s) === i);
}
const Ti = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return Z(t) ? (n) => hi(t, n) : t;
};
function Jc(e) {
  e.target.composing = !0;
}
function Ro(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const an = /* @__PURE__ */ Symbol("_assign"), pi = /* @__PURE__ */ Symbol("_initialValue");
function rs(e, t, n) {
  return t && (e = e.trim()), n && (e = Ps(e)), e;
}
const zc = {
  created(e, { modifiers: { lazy: t, trim: n, number: i } }, s) {
    e.parentNode && (e.type === "text" ? e[pi] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[pi] = e.defaultValue.replace(/\r\n?/g, `
`))), e[an] = Ti(s);
    const o = i || s.props && s.props.type === "number";
    rn(e, t ? "change" : "input", (l) => {
      l.target.composing || e[an](rs(e.value, n, o));
    }), (n || o) && rn(e, "change", () => {
      e.value = rs(e.value, n, o);
    }), t || (rn(e, "compositionstart", Jc), rn(e, "compositionend", Ro), rn(e, "change", Ro));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: i } }) {
    const s = t ?? "", o = e[pi];
    delete e[pi], o !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== o ? e[an](rs(e.value, n, i)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: i, trim: s, number: o } }, l) {
    if (e[an] = Ti(l), e.composing) return;
    const a = (o || e.type === "number") && !/^0\d/.test(e.value) ? Ps(e.value) : e.value, c = t ?? "";
    if (a === c)
      return;
    const g = e.getRootNode();
    (g instanceof Document || g instanceof ShadowRoot) && g.activeElement === e && e.type !== "range" && (i && t === n || s && e.value.trim() === c) || (e.value = c);
  }
}, Qc = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, t, n) {
    e[an] = Ti(n), rn(e, "change", () => {
      const i = e._modelValue, s = Xc(e), o = e.checked, l = e[an];
      if (Z(i)) {
        const a = ir(i, s), c = a !== -1;
        if (o && !c)
          l(i.concat(s));
        else if (!o && c) {
          const g = [...i];
          g.splice(a, 1), l(g);
        }
      } else if (En(i)) {
        const a = new Set(i);
        o ? a.add(s) : a.delete(s), l(a);
      } else
        l(ll(e, o));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: Po,
  beforeUpdate(e, t, n) {
    e[an] = Ti(n), Po(e, t, n);
  }
};
function Po(e, { value: t, oldValue: n }, i) {
  e._modelValue = t;
  let s;
  if (Z(t))
    s = ir(t, i.props.value) > -1;
  else if (En(t))
    s = t.has(i.props.value);
  else {
    if (t === n) return;
    s = Pn(t, ll(e, !0));
  }
  e.checked !== s && (e.checked = s);
}
function Xc(e) {
  return "_value" in e ? e._value : e.value;
}
function ll(e, t) {
  const n = t ? "_trueValue" : "_falseValue";
  return n in e ? e[n] : t;
}
const Yc = /* @__PURE__ */ Ie({ patchProp: Kc }, Rc);
let Oo;
function Zc() {
  return Oo || (Oo = rc(Yc));
}
const oi = ((...e) => {
  const t = Zc().createApp(...e), { mount: n } = t;
  return t.mount = (i) => {
    const s = tu(i);
    if (!s) return;
    const o = t._component;
    !ie(o) && !o.render && !o.template && (o.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const l = n(s, !1, eu(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), l;
  }, t;
});
function eu(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function tu(e) {
  return Se(e) ? document.querySelector(e) : e;
}
/*!
 * vue-router v4.6.5
 * (c) 2026 Eduardo San Martin Morote
 * @license MIT
 */
const wn = typeof document < "u";
function al(e) {
  return typeof e == "object" || "displayName" in e || "props" in e || "__vccOpts" in e;
}
function nu(e) {
  return e.__esModule || e[Symbol.toStringTag] === "Module" || e.default && al(e.default);
}
const pe = Object.assign;
function ls(e, t) {
  const n = {};
  for (const i in t) {
    const s = t[i];
    n[i] = xt(s) ? s.map(e) : e(s);
  }
  return n;
}
const Wn = () => {
}, xt = Array.isArray;
function ko(e, t) {
  const n = {};
  for (const i in e) n[i] = i in t ? t[i] : e[i];
  return n;
}
const cl = /#/g, iu = /&/g, su = /\//g, ou = /=/g, ru = /\?/g, ul = /\+/g, lu = /%5B/g, au = /%5D/g, fl = /%5E/g, cu = /%60/g, dl = /%7B/g, uu = /%7C/g, pl = /%7D/g, fu = /%20/g;
function Us(e) {
  return e == null ? "" : encodeURI("" + e).replace(uu, "|").replace(lu, "[").replace(au, "]");
}
function du(e) {
  return Us(e).replace(dl, "{").replace(pl, "}").replace(fl, "^");
}
function xs(e) {
  return Us(e).replace(ul, "%2B").replace(fu, "+").replace(cl, "%23").replace(iu, "%26").replace(cu, "`").replace(dl, "{").replace(pl, "}").replace(fl, "^");
}
function pu(e) {
  return xs(e).replace(ou, "%3D");
}
function hu(e) {
  return Us(e).replace(cl, "%23").replace(ru, "%3F");
}
function gu(e) {
  return hu(e).replace(su, "%2F");
}
function ti(e) {
  if (e == null) return null;
  try {
    return decodeURIComponent("" + e);
  } catch {
  }
  return "" + e;
}
const mu = /\/$/, vu = (e) => e.replace(mu, "");
function as(e, t, n = "/") {
  let i, s = {}, o = "", l = "";
  const a = t.indexOf("#");
  let c = t.indexOf("?");
  return c = a >= 0 && c > a ? -1 : c, c >= 0 && (i = t.slice(0, c), o = t.slice(c, a > 0 ? a : t.length), s = e(o.slice(1))), a >= 0 && (i = i || t.slice(0, a), l = t.slice(a, t.length)), i = wu(i ?? t, n), {
    fullPath: i + o + l,
    path: i,
    query: s,
    hash: ti(l)
  };
}
function bu(e, t) {
  const n = t.query ? e(t.query) : "";
  return t.path + (n && "?") + n + (t.hash || "");
}
function Io(e, t) {
  return !t || !e.toLowerCase().startsWith(t.toLowerCase()) ? e : e.slice(t.length) || "/";
}
function yu(e, t, n) {
  const i = t.matched.length - 1, s = n.matched.length - 1;
  return i > -1 && i === s && An(t.matched[i], n.matched[s]) && hl(t.params, n.params) && e(t.query) === e(n.query) && t.hash === n.hash;
}
function An(e, t) {
  return (e.aliasOf || e) === (t.aliasOf || t);
}
function hl(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length) return !1;
  for (var n in e) if (!_u(e[n], t[n])) return !1;
  return !0;
}
function _u(e, t) {
  return xt(e) ? No(e, t) : xt(t) ? No(t, e) : (e == null ? void 0 : e.valueOf()) === (t == null ? void 0 : t.valueOf());
}
function No(e, t) {
  return xt(t) ? e.length === t.length && e.every((n, i) => n === t[i]) : e.length === 1 && e[0] === t;
}
function wu(e, t) {
  if (e.startsWith("/")) return e;
  if (!e) return t;
  const n = t.split("/"), i = e.split("/"), s = i[i.length - 1];
  (s === ".." || s === ".") && i.push("");
  let o = n.length - 1, l, a;
  for (l = 0; l < i.length; l++)
    if (a = i[l], a !== ".")
      if (a === "..")
        o > 1 && o--;
      else break;
  return n.slice(0, o).join("/") + "/" + i.slice(l).join("/");
}
const Gt = {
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
function xu(e) {
  if (!e) if (wn) {
    const t = document.querySelector("base");
    e = t && t.getAttribute("href") || "/", e = e.replace(/^\w+:\/\/[^\/]+/, "");
  } else e = "/";
  return e[0] !== "/" && e[0] !== "#" && (e = "/" + e), vu(e);
}
const Cu = /^[^#]+#/;
function Eu(e, t) {
  return e.replace(Cu, "#") + t;
}
function Su(e, t) {
  const n = document.documentElement.getBoundingClientRect(), i = e.getBoundingClientRect();
  return {
    behavior: t.behavior,
    left: i.left - n.left - (t.left || 0),
    top: i.top - n.top - (t.top || 0)
  };
}
const Bi = () => ({
  left: window.scrollX,
  top: window.scrollY
});
function Au(e) {
  let t;
  if ("el" in e) {
    const n = e.el, i = typeof n == "string" && n.startsWith("#"), s = typeof n == "string" ? i ? document.getElementById(n.slice(1)) : document.querySelector(n) : n;
    if (!s)
      return;
    t = Su(s, e);
  } else t = e;
  "scrollBehavior" in document.documentElement.style ? window.scrollTo(t) : window.scrollTo(t.left != null ? t.left : window.scrollX, t.top != null ? t.top : window.scrollY);
}
function Do(e, t) {
  return (history.state ? history.state.position - t : -1) + e;
}
const Es = /* @__PURE__ */ new Map();
function Tu(e, t) {
  Es.set(e, t);
}
function Ru(e) {
  const t = Es.get(e);
  return Es.delete(e), t;
}
function Pu(e) {
  return typeof e == "string" || e && typeof e == "object";
}
function gl(e) {
  return typeof e == "string" || typeof e == "symbol";
}
let Ee = /* @__PURE__ */ (function(e) {
  return e[e.MATCHER_NOT_FOUND = 1] = "MATCHER_NOT_FOUND", e[e.NAVIGATION_GUARD_REDIRECT = 2] = "NAVIGATION_GUARD_REDIRECT", e[e.NAVIGATION_ABORTED = 4] = "NAVIGATION_ABORTED", e[e.NAVIGATION_CANCELLED = 8] = "NAVIGATION_CANCELLED", e[e.NAVIGATION_DUPLICATED = 16] = "NAVIGATION_DUPLICATED", e;
})({});
const ml = Symbol("");
Ee.MATCHER_NOT_FOUND + "", Ee.NAVIGATION_GUARD_REDIRECT + "", Ee.NAVIGATION_ABORTED + "", Ee.NAVIGATION_CANCELLED + "", Ee.NAVIGATION_DUPLICATED + "";
function Tn(e, t) {
  return pe(/* @__PURE__ */ new Error(), {
    type: e,
    [ml]: !0
  }, t);
}
function qt(e, t) {
  return e instanceof Error && ml in e && (t == null || !!(e.type & t));
}
const Ou = [
  "params",
  "query",
  "hash"
];
function ku(e) {
  if (typeof e == "string") return e;
  if (e.path != null) return e.path;
  const t = {};
  for (const n of Ou) n in e && (t[n] = e[n]);
  return JSON.stringify(t, null, 2);
}
function Iu(e) {
  const t = {};
  if (e === "" || e === "?") return t;
  const n = (e[0] === "?" ? e.slice(1) : e).split("&");
  for (let i = 0; i < n.length; ++i) {
    const s = n[i].replace(ul, " "), o = s.indexOf("="), l = ti(o < 0 ? s : s.slice(0, o)), a = o < 0 ? null : ti(s.slice(o + 1));
    if (l in t) {
      let c = t[l];
      xt(c) || (c = t[l] = [c]), c.push(a);
    } else t[l] = a;
  }
  return t;
}
function Mo(e) {
  let t = "";
  for (let n in e) {
    const i = e[n];
    if (n = pu(n), i == null) {
      i !== void 0 && (t += (t.length ? "&" : "") + n);
      continue;
    }
    (xt(i) ? i.map((s) => s && xs(s)) : [i && xs(i)]).forEach((s) => {
      s !== void 0 && (t += (t.length ? "&" : "") + n, s != null && (t += "=" + s));
    });
  }
  return t;
}
function Nu(e) {
  const t = {};
  for (const n in e) {
    const i = e[n];
    i !== void 0 && (t[n] = xt(i) ? i.map((s) => s == null ? null : "" + s) : i == null ? i : "" + i);
  }
  return t;
}
const Du = Symbol(""), Lo = Symbol(""), $s = Symbol(""), vl = Symbol(""), Ss = Symbol("");
function Mn() {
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
function zt(e, t, n, i, s, o = (l) => l()) {
  const l = i && (i.enterCallbacks[s] = i.enterCallbacks[s] || []);
  return () => new Promise((a, c) => {
    const g = (y) => {
      y === !1 ? c(Tn(Ee.NAVIGATION_ABORTED, {
        from: n,
        to: t
      })) : y instanceof Error ? c(y) : Pu(y) ? c(Tn(Ee.NAVIGATION_GUARD_REDIRECT, {
        from: t,
        to: y
      })) : (l && i.enterCallbacks[s] === l && typeof y == "function" && l.push(y), a());
    }, p = o(() => e.call(i && i.instances[s], t, n, g));
    let f = Promise.resolve(p);
    e.length < 3 && (f = f.then(g)), f.catch((y) => c(y));
  });
}
function us(e, t, n, i, s = (o) => o()) {
  const o = [];
  for (const l of e)
    for (const a in l.components) {
      let c = l.components[a];
      if (!(t !== "beforeRouteEnter" && !l.instances[a]))
        if (al(c)) {
          const g = (c.__vccOpts || c)[t];
          g && o.push(zt(g, n, i, l, a, s));
        } else {
          let g = c();
          o.push(() => g.then((p) => {
            if (!p) throw new Error(`Couldn't resolve component "${a}" at "${l.path}"`);
            const f = nu(p) ? p.default : p;
            l.mods[a] = p, l.components[a] = f;
            const y = (f.__vccOpts || f)[t];
            return y && zt(y, n, i, l, a, s)();
          }));
        }
    }
  return o;
}
function Mu(e, t) {
  const n = [], i = [], s = [], o = Math.max(t.matched.length, e.matched.length);
  for (let l = 0; l < o; l++) {
    const a = t.matched[l];
    a && (e.matched.find((g) => An(g, a)) ? i.push(a) : n.push(a));
    const c = e.matched[l];
    c && (t.matched.find((g) => An(g, c)) || s.push(c));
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
let Lu = () => location.protocol + "//" + location.host;
function bl(e, t) {
  const { pathname: n, search: i, hash: s } = t, o = e.indexOf("#");
  if (o > -1) {
    let l = s.includes(e.slice(o)) ? e.slice(o).length : 1, a = s.slice(l);
    return a[0] !== "/" && (a = "/" + a), Io(a, "");
  }
  return Io(n, e) + i + s;
}
function qu(e, t, n, i) {
  let s = [], o = [], l = null;
  const a = ({ state: y }) => {
    const E = bl(e, location), H = n.value, F = t.value;
    let te = 0;
    if (y) {
      if (n.value = E, t.value = y, l && l === H) {
        l = null;
        return;
      }
      te = F ? y.position - F.position : 0;
    } else i(E);
    s.forEach((J) => {
      J(n.value, H, {
        delta: te,
        type: Cs.pop,
        direction: te ? te > 0 ? cs.forward : cs.back : cs.unknown
      });
    });
  };
  function c() {
    l = n.value;
  }
  function g(y) {
    s.push(y);
    const E = () => {
      const H = s.indexOf(y);
      H > -1 && s.splice(H, 1);
    };
    return o.push(E), E;
  }
  function p() {
    if (document.visibilityState === "hidden") {
      const { history: y } = window;
      if (!y.state) return;
      y.replaceState(pe({}, y.state, { scroll: Bi() }), "");
    }
  }
  function f() {
    for (const y of o) y();
    o = [], window.removeEventListener("popstate", a), window.removeEventListener("pagehide", p), document.removeEventListener("visibilitychange", p);
  }
  return window.addEventListener("popstate", a), window.addEventListener("pagehide", p), document.addEventListener("visibilitychange", p), {
    pauseListeners: c,
    listen: g,
    destroy: f
  };
}
function qo(e, t, n, i = !1, s = !1) {
  return {
    back: e,
    current: t,
    forward: n,
    replaced: i,
    position: window.history.length,
    scroll: s ? Bi() : null
  };
}
function ju(e) {
  const { history: t, location: n } = window, i = { value: bl(e, n) }, s = { value: t.state };
  s.value || o(i.value, {
    back: null,
    current: i.value,
    forward: null,
    position: t.length - 1,
    replaced: !0,
    scroll: null
  }, !0);
  function o(c, g, p) {
    const f = e.indexOf("#"), y = f > -1 ? (n.host && document.querySelector("base") ? e : e.slice(f)) + c : Lu() + e + c;
    try {
      t[p ? "replaceState" : "pushState"](g, "", y), s.value = g;
    } catch (E) {
      console.error(E), n[p ? "replace" : "assign"](y);
    }
  }
  function l(c, g) {
    o(c, pe({}, t.state, qo(s.value.back, c, s.value.forward, !0), g, { position: s.value.position }), !0), i.value = c;
  }
  function a(c, g) {
    const p = pe({}, s.value, t.state, {
      forward: c,
      scroll: Bi()
    });
    o(p.current, p, !0), o(c, pe({}, qo(i.value, c, null), { position: p.position + 1 }, g), !1), i.value = c;
  }
  return {
    location: i,
    state: s,
    push: a,
    replace: l
  };
}
function Fu(e) {
  e = xu(e);
  const t = ju(e), n = qu(e, t.state, t.location, t.replace);
  function i(o, l = !0) {
    l || n.pauseListeners(), history.go(o);
  }
  const s = pe({
    location: "",
    base: e,
    go: i,
    createHref: Eu.bind(null, e)
  }, t, n);
  return Object.defineProperty(s, "location", {
    enumerable: !0,
    get: () => t.location.value
  }), Object.defineProperty(s, "state", {
    enumerable: !0,
    get: () => t.state.value
  }), s;
}
let St = /* @__PURE__ */ (function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.Group = 2] = "Group", e;
})({});
var ke = /* @__PURE__ */ (function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.ParamRegExp = 2] = "ParamRegExp", e[e.ParamRegExpEnd = 3] = "ParamRegExpEnd", e[e.EscapeNext = 4] = "EscapeNext", e;
})(ke || {});
const Bu = {
  type: St.Static,
  value: ""
}, Vu = /[a-zA-Z0-9_]/;
function Hu(e) {
  if (!e) return [[]];
  if (e === "/") return [[Bu]];
  if (!e.startsWith("/")) throw new Error(`Invalid path "${e}"`);
  function t(E) {
    throw new Error(`ERR (${n})/"${g}": ${E}`);
  }
  let n = ke.Static, i = n;
  const s = [];
  let o;
  function l() {
    o && s.push(o), o = [];
  }
  let a = 0, c, g = "", p = "";
  function f() {
    g && (n === ke.Static ? o.push({
      type: St.Static,
      value: g
    }) : n === ke.Param || n === ke.ParamRegExp || n === ke.ParamRegExpEnd ? (o.length > 1 && (c === "*" || c === "+") && t(`A repeatable param (${g}) must be alone in its segment. eg: '/:ids+.`), o.push({
      type: St.Param,
      value: g,
      regexp: p,
      repeatable: c === "*" || c === "+",
      optional: c === "*" || c === "?"
    })) : t("Invalid state to consume buffer"), g = "");
  }
  function y() {
    g += c;
  }
  for (; a < e.length; ) {
    if (c = e[a++], c === "\\" && n !== ke.ParamRegExp) {
      i = n, n = ke.EscapeNext;
      continue;
    }
    switch (n) {
      case ke.Static:
        c === "/" ? (g && f(), l()) : c === ":" ? (f(), n = ke.Param) : y();
        break;
      case ke.EscapeNext:
        y(), n = i;
        break;
      case ke.Param:
        c === "(" ? n = ke.ParamRegExp : Vu.test(c) ? y() : (f(), n = ke.Static, c !== "*" && c !== "?" && c !== "+" && a--);
        break;
      case ke.ParamRegExp:
        c === ")" ? p[p.length - 1] == "\\" ? p = p.slice(0, -1) + c : n = ke.ParamRegExpEnd : p += c;
        break;
      case ke.ParamRegExpEnd:
        f(), n = ke.Static, c !== "*" && c !== "?" && c !== "+" && a--, p = "";
        break;
      default:
        t("Unknown state");
        break;
    }
  }
  return n === ke.ParamRegExp && t(`Unfinished custom RegExp for param "${g}"`), f(), l(), s;
}
const jo = "[^/]+?", Uu = {
  sensitive: !1,
  strict: !1,
  start: !0,
  end: !0
};
var Ye = /* @__PURE__ */ (function(e) {
  return e[e._multiplier = 10] = "_multiplier", e[e.Root = 90] = "Root", e[e.Segment = 40] = "Segment", e[e.SubSegment = 30] = "SubSegment", e[e.Static = 40] = "Static", e[e.Dynamic = 20] = "Dynamic", e[e.BonusCustomRegExp = 10] = "BonusCustomRegExp", e[e.BonusWildcard = -50] = "BonusWildcard", e[e.BonusRepeatable = -20] = "BonusRepeatable", e[e.BonusOptional = -8] = "BonusOptional", e[e.BonusStrict = 0.7000000000000001] = "BonusStrict", e[e.BonusCaseSensitive = 0.25] = "BonusCaseSensitive", e;
})(Ye || {});
const Fo = /[.+*?^${}()[\]/\\|]/g;
function $u(e, t) {
  const n = pe({}, Uu, t), i = [];
  let s = n.start ? "^" : "";
  const o = [], l = e.some((p) => p.some((f) => f.type === St.Param && /\\[1-9k]/.test(f.regexp || "")));
  for (const p of e) {
    const f = p.length ? [] : [Ye.Root];
    n.strict && !p.length && (s += "/");
    for (let y = 0; y < p.length; y++) {
      const E = p[y];
      let H = Ye.Segment + (n.sensitive ? Ye.BonusCaseSensitive : 0);
      if (E.type === St.Static)
        y || (s += "/"), s += E.value.replace(Fo, "\\$&"), H += Ye.Static;
      else if (E.type === St.Param) {
        const { value: F, repeatable: te, optional: J, regexp: N } = E;
        o.push({
          name: F,
          repeatable: te,
          optional: J
        });
        const I = N || jo;
        if (I !== jo) {
          H += Ye.BonusCustomRegExp;
          try {
            `${I}`;
          } catch (oe) {
            throw new Error(`Invalid custom RegExp for param "${F}" (${I}): ` + oe.message);
          }
        }
        let O = te ? `((?:${I})(?:/(?:${I}))*)` : `(${I})`;
        const X = p[y + 1], me = p[y + 2];
        !l && !N && !te && me && me.type === St.Param && !me.regexp && X.type === St.Static && (O = `([^/](?:(?!${X.value.replace(Fo, "\\$&")})[^/])*)`), y || (O = J && p.length < 2 ? `(?:/${O})` : "/" + O), J && (O += "?"), s += O, H += Ye.Dynamic, J && (H += Ye.BonusOptional), te && (H += Ye.BonusRepeatable), I === ".*" && (H += Ye.BonusWildcard);
      }
      f.push(H);
    }
    i.push(f);
  }
  if (n.strict && n.end) {
    const p = i.length - 1;
    i[p][i[p].length - 1] += Ye.BonusStrict;
  }
  n.strict || (s += "/?"), n.end ? s += "$" : n.strict && !s.endsWith("/") && (s += "(?:/|$)");
  const a = new RegExp(s, n.sensitive ? "" : "i");
  function c(p) {
    const f = p.match(a), y = {};
    if (!f) return null;
    for (let E = 1; E < f.length; E++) {
      const H = f[E] || "", F = o[E - 1];
      y[F.name] = H && F.repeatable ? H.split("/") : H;
    }
    return y;
  }
  function g(p) {
    let f = "", y = !1;
    for (const E of e) {
      (!y || !f.endsWith("/")) && (f += "/"), y = !1;
      for (const H of E) if (H.type === St.Static) f += H.value;
      else if (H.type === St.Param) {
        const { value: F, repeatable: te, optional: J } = H, N = F in p ? p[F] : "";
        if (xt(N) && !te) throw new Error(`Provided param "${F}" is an array but it is not repeatable (* or + modifiers)`);
        const I = xt(N) ? N.join("/") : N;
        if (!I) if (J)
          E.length < 2 && (f.endsWith("/") ? f = f.slice(0, -1) : y = !0);
        else throw new Error(`Missing required param "${F}"`);
        f += I;
      }
    }
    return f || "/";
  }
  return {
    re: a,
    score: i,
    keys: o,
    parse: c,
    stringify: g
  };
}
function Ku(e, t) {
  let n = 0;
  for (; n < e.length && n < t.length; ) {
    const i = t[n] - e[n];
    if (i) return i;
    n++;
  }
  return e.length < t.length ? e.length === 1 && e[0] === Ye.Static + Ye.Segment ? -1 : 1 : e.length > t.length ? t.length === 1 && t[0] === Ye.Static + Ye.Segment ? 1 : -1 : 0;
}
function yl(e, t) {
  let n = 0;
  const i = e.score, s = t.score;
  for (; n < i.length && n < s.length; ) {
    const o = Ku(i[n], s[n]);
    if (o) return o;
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
const Wu = {
  strict: !1,
  end: !0,
  sensitive: !1
};
function Gu(e, t, n) {
  const i = $u(Hu(e.path), n), s = pe(i, {
    record: e,
    parent: t,
    children: [],
    alias: []
  });
  return t && !s.record.aliasOf == !t.record.aliasOf && t.children.push(s), s;
}
function Ju(e, t) {
  const n = [], i = /* @__PURE__ */ new Map();
  t = ko(Wu, t);
  function s(f) {
    return i.get(f);
  }
  function o(f, y, E) {
    const H = !E, F = Ho(f);
    F.aliasOf = E && E.record;
    const te = ko(t, f), J = [F];
    if ("alias" in f) {
      const O = typeof f.alias == "string" ? [f.alias] : f.alias;
      for (const X of O) J.push(Ho(pe({}, F, {
        components: E ? E.record.components : F.components,
        path: X,
        aliasOf: E ? E.record : F
      })));
    }
    let N, I;
    for (const O of J) {
      const { path: X } = O;
      if (y && X[0] !== "/") {
        const me = y.record.path, oe = me[me.length - 1] === "/" ? "" : "/";
        O.path = y.record.path + (X && oe + X);
      }
      if (N = Gu(O, y, te), E ? E.alias.push(N) : (I = I || N, I !== N && I.alias.push(N), H && f.name && !Uo(N) && l(f.name)), _l(N) && c(N), F.children) {
        const me = F.children;
        for (let oe = 0; oe < me.length; oe++) o(me[oe], N, E && E.children[oe]);
      }
      E = E || N;
    }
    return I ? () => {
      l(I);
    } : Wn;
  }
  function l(f) {
    if (gl(f)) {
      const y = i.get(f);
      y && (i.delete(f), n.splice(n.indexOf(y), 1), y.children.forEach(l), y.alias.forEach(l));
    } else {
      const y = n.indexOf(f);
      y > -1 && (n.splice(y, 1), f.record.name && i.delete(f.record.name), f.children.forEach(l), f.alias.forEach(l));
    }
  }
  function a() {
    return n;
  }
  function c(f) {
    const y = Xu(f, n);
    n.splice(y, 0, f), f.record.name && !Uo(f) && i.set(f.record.name, f);
  }
  function g(f, y) {
    let E, H = {}, F, te;
    if ("name" in f && f.name) {
      if (E = i.get(f.name), !E) throw Tn(Ee.MATCHER_NOT_FOUND, { location: f });
      te = E.record.name, H = pe(Vo(y.params, E.keys.filter((I) => !I.optional).concat(E.parent ? E.parent.keys.filter((I) => I.optional) : []).map((I) => I.name)), f.params && Vo(f.params, E.keys.map((I) => I.name))), F = E.stringify(H);
    } else if (f.path != null)
      F = f.path, E = n.find((I) => I.re.test(F)), E && (H = E.parse(F), te = E.record.name);
    else {
      if (E = y.name ? i.get(y.name) : n.find((I) => I.re.test(y.path)), !E) throw Tn(Ee.MATCHER_NOT_FOUND, {
        location: f,
        currentLocation: y
      });
      te = E.record.name, H = pe({}, y.params, f.params), F = E.stringify(H);
    }
    const J = [];
    let N = E;
    for (; N; )
      J.unshift(N.record), N = N.parent;
    return {
      name: te,
      path: F,
      params: H,
      matched: J,
      meta: Qu(J)
    };
  }
  e.forEach((f) => o(f));
  function p() {
    n.length = 0, i.clear();
  }
  return {
    addRoute: o,
    resolve: g,
    removeRoute: l,
    clearRoutes: p,
    getRoutes: a,
    getRecordMatcher: s
  };
}
function Vo(e, t) {
  const n = {};
  for (const i of t) i in e && (n[i] = e[i]);
  return n;
}
function Ho(e) {
  const t = {
    path: e.path,
    redirect: e.redirect,
    name: e.name,
    meta: e.meta || {},
    aliasOf: e.aliasOf,
    beforeEnter: e.beforeEnter,
    props: zu(e),
    children: e.children || [],
    instances: {},
    leaveGuards: /* @__PURE__ */ new Set(),
    updateGuards: /* @__PURE__ */ new Set(),
    enterCallbacks: {},
    components: "components" in e ? e.components || null : e.component && { default: e.component }
  };
  return Object.defineProperty(t, "mods", { value: {} }), t;
}
function zu(e) {
  const t = {}, n = e.props || !1;
  if ("component" in e) t.default = n;
  else for (const i in e.components) t[i] = typeof n == "object" ? n[i] : n;
  return t;
}
function Uo(e) {
  for (; e; ) {
    if (e.record.aliasOf) return !0;
    e = e.parent;
  }
  return !1;
}
function Qu(e) {
  return e.reduce((t, n) => pe(t, n.meta), {});
}
function Xu(e, t) {
  let n = 0, i = t.length;
  for (; n !== i; ) {
    const o = n + i >> 1;
    yl(e, t[o]) < 0 ? i = o : n = o + 1;
  }
  const s = Yu(e);
  return s && (i = t.lastIndexOf(s, i - 1)), i;
}
function Yu(e) {
  let t = e;
  for (; t = t.parent; ) if (_l(t) && yl(e, t) === 0) return t;
}
function _l({ record: e }) {
  return !!(e.name || e.components && Object.keys(e.components).length || e.redirect);
}
function $o(e) {
  const t = Ut($s), n = Ut(vl), i = dt(() => {
    const c = xn(e.to);
    return t.resolve(c);
  }), s = dt(() => {
    const { matched: c } = i.value, { length: g } = c, p = c[g - 1], f = n.matched;
    if (!p || !f.length) return -1;
    const y = f.findIndex(An.bind(null, p));
    if (y > -1) return y;
    const E = Ko(c[g - 2]);
    return g > 1 && Ko(p) === E && f[f.length - 1].path !== E ? f.findIndex(An.bind(null, c[g - 2])) : y;
  }), o = dt(() => s.value > -1 && sf(n.params, i.value.params)), l = dt(() => s.value > -1 && s.value === n.matched.length - 1 && hl(n.params, i.value.params));
  function a(c = {}) {
    if (nf(c)) {
      const g = t[xn(e.replace) ? "replace" : "push"](xn(e.to)).catch(Wn);
      return e.viewTransition && typeof document < "u" && "startViewTransition" in document && document.startViewTransition(() => g), g;
    }
    return Promise.resolve();
  }
  return {
    route: i,
    href: dt(() => i.value.href),
    isActive: o,
    isExactActive: l,
    navigate: a
  };
}
function Zu(e) {
  return e.length === 1 ? e[0] : e;
}
const ef = /* @__PURE__ */ pn({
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
  useLink: $o,
  setup(e, { slots: t }) {
    const n = /* @__PURE__ */ ni($o(e)), { options: i } = Ut($s), s = dt(() => ({
      [Wo(e.activeClass, i.linkActiveClass, "router-link-active")]: n.isActive,
      [Wo(e.exactActiveClass, i.linkExactActiveClass, "router-link-exact-active")]: n.isExactActive
    }));
    return () => {
      const o = t.default && Zu(t.default(n));
      return e.custom ? o : lt("a", {
        "aria-current": n.isExactActive ? e.ariaCurrentValue : null,
        href: n.href,
        onClick: n.navigate,
        class: s.value
      }, o);
    };
  }
}), tf = ef;
function nf(e) {
  if (!(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) && !e.defaultPrevented && !(e.button !== void 0 && e.button !== 0)) {
    if (e.currentTarget && e.currentTarget.getAttribute) {
      const t = e.currentTarget.getAttribute("target");
      if (/\b_blank\b/i.test(t)) return;
    }
    return e.preventDefault && e.preventDefault(), !0;
  }
}
function sf(e, t) {
  for (const n in t) {
    const i = t[n], s = e[n];
    if (typeof i == "string") {
      if (i !== s) return !1;
    } else if (!xt(s) || s.length !== i.length || i.some((o, l) => o.valueOf() !== s[l].valueOf())) return !1;
  }
  return !0;
}
function Ko(e) {
  return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
const Wo = (e, t, n) => e ?? t ?? n, of = /* @__PURE__ */ pn({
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
    const i = Ut(Ss), s = dt(() => e.route || i.value), o = Ut(Lo, 0), l = dt(() => {
      let g = xn(o);
      const { matched: p } = s.value;
      let f;
      for (; (f = p[g]) && !f.components; ) g++;
      return g;
    }), a = dt(() => s.value.matched[l.value]);
    gi(Lo, dt(() => l.value + 1)), gi(Du, a), gi(Ss, s);
    const c = /* @__PURE__ */ Xe();
    return mi(() => [
      c.value,
      a.value,
      e.name
    ], ([g, p, f], [y, E, H]) => {
      p && (p.instances[f] = g, E && E !== p && g && g === y && (p.leaveGuards.size || (p.leaveGuards = E.leaveGuards), p.updateGuards.size || (p.updateGuards = E.updateGuards))), g && p && (!E || !An(p, E) || !y) && (p.enterCallbacks[f] || []).forEach((F) => F(g));
    }, { flush: "post" }), () => {
      const g = s.value, p = e.name, f = a.value, y = f && f.components[p];
      if (!y) return Go(n.default, {
        Component: y,
        route: g
      });
      const E = f.props[p], H = E ? E === !0 ? g.params : typeof E == "function" ? E(g) : E : null, te = lt(y, pe({}, H, t, {
        onVnodeUnmounted: (J) => {
          J.component.isUnmounted && (f.instances[p] = null);
        },
        ref: c
      }));
      return Go(n.default, {
        Component: te,
        route: g
      }) || te;
    };
  }
});
function Go(e, t) {
  if (!e) return null;
  const n = e(t);
  return n.length === 1 ? n[0] : n;
}
const wl = of;
function rf(e) {
  const t = Ju(e.routes, e), n = e.parseQuery || Iu, i = e.stringifyQuery || Mo, s = e.history, o = Mn(), l = Mn(), a = Mn(), c = /* @__PURE__ */ aa(Gt);
  let g = Gt;
  wn && e.scrollBehavior && "scrollRestoration" in history && (history.scrollRestoration = "manual");
  const p = ls.bind(null, (A) => "" + A), f = ls.bind(null, gu), y = ls.bind(null, ti);
  function E(A, $) {
    let M, Y;
    return gl(A) ? (M = t.getRecordMatcher(A), Y = $) : Y = A, t.addRoute(Y, M);
  }
  function H(A) {
    const $ = t.getRecordMatcher(A);
    $ && t.removeRoute($);
  }
  function F() {
    return t.getRoutes().map((A) => A.record);
  }
  function te(A) {
    return !!t.getRecordMatcher(A);
  }
  function J(A, $) {
    if ($ = pe({}, $ || c.value), typeof A == "string") {
      const C = as(n, A, $.path), S = t.resolve({ path: C.path }, $), R = s.createHref(C.fullPath);
      return pe(C, S, {
        params: y(S.params),
        hash: ti(C.hash),
        redirectedFrom: void 0,
        href: R
      });
    }
    let M;
    if (A.path != null)
      M = pe({}, A, { path: as(n, A.path, $.path).path });
    else {
      const C = pe({}, A.params);
      for (const S in C) C[S] == null && delete C[S];
      M = pe({}, A, { params: f(C) }), $.params = f($.params);
    }
    const Y = t.resolve(M, $), d = A.hash || "";
    Y.params = p(y(Y.params));
    const h = bu(i, pe({}, A, {
      hash: du(d),
      path: Y.path
    })), _ = s.createHref(h);
    return pe({
      fullPath: h,
      hash: d,
      query: i === Mo ? Nu(A.query) : A.query || {}
    }, Y, {
      redirectedFrom: void 0,
      href: _
    });
  }
  function N(A) {
    return typeof A == "string" ? as(n, A, c.value.path) : pe({}, A);
  }
  function I(A, $) {
    if (g !== A) return Tn(Ee.NAVIGATION_CANCELLED, {
      from: $,
      to: A
    });
  }
  function O(A) {
    return oe(A);
  }
  function X(A) {
    return O(pe(N(A), { replace: !0 }));
  }
  function me(A, $) {
    const M = A.matched[A.matched.length - 1];
    if (M && M.redirect) {
      const { redirect: Y } = M;
      let d = typeof Y == "function" ? Y(A, $) : Y;
      return typeof d == "string" && (d = d.includes("?") || d.includes("#") ? d = N(d) : { path: d }, d.params = {}), pe({
        query: A.query,
        hash: A.hash,
        params: d.path != null ? {} : A.params
      }, d);
    }
  }
  function oe(A, $) {
    const M = g = J(A), Y = c.value, d = A.state, h = A.force, _ = A.replace === !0, C = me(M, Y);
    if (C) return oe(pe(N(C), {
      state: typeof C == "object" ? pe({}, d, C.state) : d,
      force: h,
      replace: _
    }), $ || M);
    const S = M;
    S.redirectedFrom = $;
    let R;
    return !h && yu(i, Y, M) && (R = Tn(Ee.NAVIGATION_DUPLICATED, {
      to: S,
      from: Y
    }), Ve(Y, Y, !0, !1)), (R ? Promise.resolve(R) : Fe(S, Y)).catch((k) => qt(k) ? qt(k, Ee.NAVIGATION_GUARD_REDIRECT) ? k : ut(k) : re(k, S, Y)).then((k) => {
      if (k) {
        if (qt(k, Ee.NAVIGATION_GUARD_REDIRECT))
          return oe(pe({ replace: _ }, N(k.to), {
            state: typeof k.to == "object" ? pe({}, d, k.to.state) : d,
            force: h
          }), $ || S);
      } else k = Be(S, Y, !0, _, d);
      return st(S, Y, k), k;
    });
  }
  function je(A, $) {
    const M = I(A, $);
    return M ? Promise.reject(M) : Promise.resolve();
  }
  function tt(A) {
    const $ = We.values().next().value;
    return $ && typeof $.runWithContext == "function" ? $.runWithContext(A) : A();
  }
  function Fe(A, $) {
    let M;
    const [Y, d, h] = Mu(A, $);
    M = us(Y.reverse(), "beforeRouteLeave", A, $);
    for (const C of Y) C.leaveGuards.forEach((S) => {
      M.push(zt(S, A, $));
    });
    const _ = je.bind(null, A, $);
    return M.push(_), Ne(M).then(() => {
      M = [];
      for (const C of o.list()) M.push(zt(C, A, $));
      return M.push(_), Ne(M);
    }).then(() => {
      M = us(d, "beforeRouteUpdate", A, $);
      for (const C of d) C.updateGuards.forEach((S) => {
        M.push(zt(S, A, $));
      });
      return M.push(_), Ne(M);
    }).then(() => {
      M = [];
      for (const C of h) if (C.beforeEnter) if (xt(C.beforeEnter)) for (const S of C.beforeEnter) M.push(zt(S, A, $));
      else M.push(zt(C.beforeEnter, A, $));
      return M.push(_), Ne(M);
    }).then(() => (A.matched.forEach((C) => C.enterCallbacks = {}), M = us(h, "beforeRouteEnter", A, $, tt), M.push(_), Ne(M))).then(() => {
      M = [];
      for (const C of l.list()) M.push(zt(C, A, $));
      return M.push(_), Ne(M);
    }).catch((C) => qt(C, Ee.NAVIGATION_CANCELLED) ? C : Promise.reject(C));
  }
  function st(A, $, M) {
    a.list().forEach((Y) => tt(() => Y(A, $, M)));
  }
  function Be(A, $, M, Y, d) {
    const h = I(A, $);
    if (h) return h;
    const _ = $ === Gt, C = wn ? history.state : {};
    M && (Y || _ ? s.replace(A.fullPath, pe({ scroll: _ && C && C.scroll }, d)) : s.push(A.fullPath, d)), c.value = A, Ve(A, $, M, _), ut();
  }
  let Ke;
  function Re() {
    Ke || (Ke = s.listen((A, $, M) => {
      if (!mt.listening) return;
      const Y = J(A), d = me(Y, mt.currentRoute.value);
      if (d) {
        oe(pe(d, {
          replace: !0,
          force: !0
        }), Y).catch(Wn);
        return;
      }
      g = Y;
      const h = c.value;
      wn && Tu(Do(h.fullPath, M.delta), Bi()), Fe(Y, h).catch((_) => qt(_, Ee.NAVIGATION_ABORTED | Ee.NAVIGATION_CANCELLED) ? _ : qt(_, Ee.NAVIGATION_GUARD_REDIRECT) ? (oe(pe(N(_.to), { force: !0 }), Y).then((C) => {
        qt(C, Ee.NAVIGATION_ABORTED | Ee.NAVIGATION_DUPLICATED) && !M.delta && M.type === Cs.pop && s.go(-1, !1);
      }).catch(Wn), Promise.reject()) : (M.delta && s.go(-M.delta, !1), re(_, Y, h))).then((_) => {
        _ = _ || Be(Y, h, !1), _ && (M.delta && !qt(_, Ee.NAVIGATION_CANCELLED) ? s.go(-M.delta, !1) : M.type === Cs.pop && qt(_, Ee.NAVIGATION_ABORTED | Ee.NAVIGATION_DUPLICATED) && s.go(-1, !1)), st(Y, h, _);
      }).catch(Wn);
    }));
  }
  let Ct = Mn(), K = Mn(), U;
  function re(A, $, M) {
    ut(A);
    const Y = K.list();
    return Y.length ? Y.forEach((d) => d(A, $, M)) : console.error(A), Promise.reject(A);
  }
  function xe() {
    return U && c.value !== Gt ? Promise.resolve() : new Promise((A, $) => {
      Ct.add([A, $]);
    });
  }
  function ut(A) {
    return U || (U = !A, Re(), Ct.list().forEach(([$, M]) => A ? M(A) : $()), Ct.reset()), A;
  }
  function Ve(A, $, M, Y) {
    const { scrollBehavior: d } = e;
    if (!wn || !d) return Promise.resolve();
    const h = !M && Ru(Do(A.fullPath, 0)) || (Y || !M) && history.state && history.state.scroll || null;
    return Mi().then(() => d(A, $, h)).then((_) => _ && Au(_)).catch((_) => re(_, A, $));
  }
  const Ae = (A) => s.go(A);
  let ot;
  const We = /* @__PURE__ */ new Set(), mt = {
    currentRoute: c,
    listening: !0,
    addRoute: E,
    removeRoute: H,
    clearRoutes: t.clearRoutes,
    hasRoute: te,
    getRoutes: F,
    resolve: J,
    options: e,
    push: O,
    replace: X,
    go: Ae,
    back: () => Ae(-1),
    forward: () => Ae(1),
    beforeEach: o.add,
    beforeResolve: l.add,
    afterEach: a.add,
    onError: K.add,
    isReady: xe,
    install(A) {
      A.component("RouterLink", tf), A.component("RouterView", wl), A.config.globalProperties.$router = mt, Object.defineProperty(A.config.globalProperties, "$route", {
        enumerable: !0,
        get: () => xn(c)
      }), wn && !ot && c.value === Gt && (ot = !0, O(s.location).catch((Y) => {
      }));
      const $ = {};
      for (const Y in Gt) Object.defineProperty($, Y, {
        get: () => c.value[Y],
        enumerable: !0
      });
      A.provide($s, mt), A.provide(vl, /* @__PURE__ */ wr($)), A.provide(Ss, c);
      const M = A.unmount;
      We.add(A), A.unmount = function() {
        We.delete(A), We.size < 1 && (g = Gt, Ke && Ke(), Ke = null, c.value = Gt, ot = !1, U = !1), M();
      };
    }
  };
  function Ne(A) {
    return A.reduce(($, M) => $.then(() => tt(M)), Promise.resolve());
  }
  return mt;
}
const lf = ["href"], af = /* @__PURE__ */ pn({
  __name: "EvidencePanel",
  setup(e, { expose: t }) {
    const n = /* @__PURE__ */ Xe(), i = /* @__PURE__ */ Xe({ title: "", quote: "", url: "" });
    async function s(o, l, a = "") {
      var c, g;
      i.value = { title: o, quote: l, url: a }, await Mi(), (c = n.value) != null && c.open || (g = n.value) == null || g.showModal();
    }
    return t({ show: s }), (o, l) => (Le(), He("dialog", {
      ref_key: "panel",
      ref: n,
      class: "evidence-panel",
      "aria-label": "原文证据"
    }, [
      w("header", null, [
        w("h2", null, Ft(i.value.title), 1),
        w("button", {
          onClick: l[0] || (l[0] = (a) => {
            var c;
            return (c = n.value) == null ? void 0 : c.close();
          })
        }, "关闭")
      ]),
      w("blockquote", null, Ft(i.value.quote), 1),
      i.value.url ? (Le(), He("a", {
        key: 0,
        href: i.value.url,
        target: "_blank",
        rel: "noopener"
      }, "打开来源", 8, lf)) : tl("", !0)
    ], 512));
  }
}), On = (e, t) => {
  const n = e.__vccOpts || e;
  for (const [i, s] of t)
    n[i] = s;
  return n;
}, cf = {}, uf = {
  class: "auth",
  id: "auth",
  hidden: ""
};
function ff(e, t) {
  return Le(), He("div", uf, [...t[0] || (t[0] = [
    w("div", { class: "cover" }, [
      w("div", { class: "brand" }, "PaperWatch"),
      w("div", { class: "hero" }, "研究工作台")
    ], -1),
    w("form", {
      class: "login",
      id: "accountForm",
      method: "post",
      autocomplete: "on"
    }, [
      w("nav", {
        class: "tabs",
        "aria-label": "账号入口"
      }, [
        w("button", {
          type: "button",
          id: "loginTab"
        }, "登录"),
        w("button", {
          type: "button",
          id: "registerTab"
        }, "注册")
      ]),
      w("h1", { id: "accountTitle" }, "登录"),
      w("p", { id: "accountHint" }),
      w("label", null, [
        ve("邮箱"),
        w("input", {
          type: "email",
          id: "email",
          name: "username",
          required: "",
          autocomplete: "username"
        })
      ]),
      w("label", null, [
        ve("密码"),
        w("input", {
          type: "password",
          id: "password",
          name: "password",
          autocomplete: "current-password",
          minlength: "6",
          placeholder: "至少 6 个字符",
          maxlength: "256",
          required: ""
        })
      ]),
      w("button", {
        class: "primary",
        id: "accountSubmit"
      }, "登录"),
      w("p", {
        id: "accountError",
        role: "alert"
      })
    ], -1)
  ])]);
}
const df = /* @__PURE__ */ On(cf, [["render", ff]]), pf = {};
function hf(e, t) {
  return Le(), He(qe, null, [
    t[0] || (t[0] = w("section", {
      id: "settings",
      hidden: ""
    }, [
      w("h1", null, "设置"),
      w("form", { id: "profileForm" }, [
        w("label", null, [
          ve("登录邮箱"),
          w("input", {
            id: "profileEmail",
            type: "email",
            readonly: ""
          })
        ]),
        w("label", null, [
          ve("昵称"),
          w("input", {
            id: "nickname",
            maxlength: "60",
            placeholder: "留空时显示邮箱"
          })
        ]),
        w("label", null, [
          ve("学校或机构"),
          w("input", {
            id: "affiliation",
            maxlength: "120"
          })
        ]),
        w("label", null, [
          ve("研究兴趣"),
          w("textarea", {
            id: "interests",
            maxlength: "300"
          })
        ]),
        w("button", { class: "primary" }, "保存资料")
      ]),
      w("hr"),
      w("button", {
        type: "button",
        id: "openPassword",
        "aria-haspopup": "dialog"
      }, "修改密码"),
      w("dialog", {
        id: "passwordDialog",
        "aria-labelledby": "passwordTitle"
      }, [
        w("h2", { id: "passwordTitle" }, "修改密码"),
        w("form", {
          id: "passwordForm",
          method: "post"
        }, [
          w("label", null, [
            ve("当前密码"),
            w("input", {
              name: "current_password",
              type: "password",
              autocomplete: "current-password",
              required: "",
              minlength: "6",
              maxlength: "256"
            })
          ]),
          w("label", null, [
            ve("新密码（至少 6 个字符）"),
            w("input", {
              name: "new_password",
              type: "password",
              autocomplete: "new-password",
              required: "",
              minlength: "6",
              maxlength: "256"
            })
          ]),
          w("label", null, [
            ve("确认新密码"),
            w("input", {
              name: "confirmation",
              type: "password",
              autocomplete: "new-password",
              required: "",
              minlength: "6",
              maxlength: "256"
            })
          ]),
          w("p", null, "保存后，其他登录会话需要重新登录。"),
          w("button", {
            type: "button",
            id: "cancelPassword"
          }, "取消"),
          w("button", { class: "primary" }, "保存新密码"),
          w("p", {
            id: "passwordStatus",
            role: "status"
          })
        ])
      ]),
      w("hr"),
      w("button", {
        class: "danger",
        id: "deleteAccount"
      }, "注销账号")
    ], -1)),
    t[1] || (t[1] = w("dialog", { id: "deletionDialog" }, [
      w("form", { id: "deletionForm" }, [
        w("h2", null, "注销账号"),
        w("p", null, "此操作将永久删除此工作区的账号、课题、论文记录、笔记、简报和运行历史，并退出所有会话。"),
        w("label", null, [
          ve("输入当前密码确认"),
          w("input", {
            id: "deletionPassword",
            type: "password",
            autocomplete: "current-password",
            required: ""
          })
        ]),
        w("p", {
          role: "alert",
          id: "deletionError"
        }),
        w("button", {
          type: "button",
          id: "cancelDeletion"
        }, "取消"),
        w("button", { class: "danger" }, "永久注销账号")
      ])
    ], -1))
  ], 64);
}
const gf = /* @__PURE__ */ On(pf, [["render", hf]]), mf = {}, vf = {
  id: "editor",
  hidden: ""
};
function bf(e, t) {
  return Le(), He("section", vf, [...t[0] || (t[0] = [
    fn('<h2 id="editorTitle">课题配置</h2><label>课题名称 <input id="name" maxlength="300"></label><label>研究意图（必填）<textarea id="intent" maxlength="300"></textarea></label><label>研究背景（可选）<textarea id="background" maxlength="1000"></textarea></label><label>研究模式 <select id="mode"><option value="focused">目标明确型</option><option value="exploratory">方向探索型</option></select></label>', 5),
    w("label", null, [
      ve("草案费用上限（美元） "),
      w("input", {
        id: "draftBudget",
        value: "0.10",
        inputmode: "decimal",
        size: "5"
      })
    ], -1),
    w("button", { id: "draft" }, "生成草案", -1),
    w("div", {
      id: "suggestions",
      "aria-live": "polite"
    }, null, -1),
    w("h3", null, "监测范围与预算", -1),
    w("div", { class: "grid" }, [
      w("label", null, [
        ve("分类范围（逗号分隔，留空 = 全部 arXiv）"),
        w("input", {
          id: "categories",
          placeholder: "例如 cs.AI, cs.CL；留空 = 全 arXiv"
        })
      ]),
      w("label", null, [
        ve("种子版本（逗号分隔）"),
        w("input", {
          id: "seeds",
          placeholder: "例如 2305.20050v1"
        })
      ]),
      w("label", null, [
        ve("回看天数（1–30）"),
        w("input", {
          id: "lookback",
          type: "number",
          min: "1",
          max: "30"
        })
      ]),
      w("label", null, [
        ve("监测方式"),
        w("select", { id: "scheduleMode" }, [
          w("option", { value: "once" }, "单次运行"),
          w("option", { value: "repeat" }, "持续监测（按周期运行）")
        ])
      ]),
      w("label", {
        id: "intervalLabel",
        hidden: ""
      }, [
        ve("监测间隔（分钟，至少 30）"),
        w("input", {
          id: "interval",
          type: "number",
          min: "30",
          max: "43200"
        })
      ]),
      w("label", null, [
        ve("运行费用上限（美元）"),
        w("input", {
          id: "maxCost",
          inputmode: "decimal"
        })
      ])
    ], -1),
    fn('<button id="broaden" type="button">放宽到全 arXiv</button><details><summary>高级配置（JSON：问题 / 查询 / 额度等）</summary><textarea id="config" spellcheck="false"></textarea></details><label id="pendingWrap" hidden>模型待确认项 <ul id="pending" style="margin:4px 0 4px 18px;padding:0;"></ul></label><pre id="reviewConfig" aria-label="课题确认摘要"></pre><button id="save">检查配置</button>', 5)
  ])]);
}
const yf = /* @__PURE__ */ On(mf, [["render", bf]]), _f = {}, wf = {
  id: "monitor",
  hidden: ""
};
function xf(e, t) {
  return Le(), He("section", wf, [...t[0] || (t[0] = [
    fn('<h2>运行监控</h2><button id="live">实时运行</button><button id="fixture">固定候选运行</button><button id="stop" title="取消当前运行；定时监测按配置继续">停止本轮</button><div id="estimate" class="note"></div><div id="schedule" class="note"></div><label>历史运行 <select id="runs"></select></label><div id="runProgress"></div><div id="status" aria-live="polite"></div><pre id="events"></pre><button id="viewBrief" hidden>阅读简报</button> <a id="brief" hidden download>下载 Markdown</a><div id="deferredPanel"></div><div id="historyPanel"></div><div id="report"></div>', 16)
  ])]);
}
const Cf = /* @__PURE__ */ On(_f, [["render", xf]]), Ef = {};
function Sf(e, t) {
  return Le(), He(qe, null, [
    t[0] || (t[0] = fn('<section id="paperPanel" hidden><h2>课题论文</h2><label>搜索（标题 / 摘要 / 事实 / 阅读卡片）<input id="search" placeholder="关键词"></label><label>RQ ID <input id="rq" placeholder="全部"></label><label>推荐 <select id="decision"><option value="">全部</option><option value="include">推荐阅读</option><option value="review">待复核</option><option value="skip">未推荐</option></select></label><label>优先级 <select id="priority"><option value="">全部</option><option value="high">高</option><option value="normal">普通</option></select></label><label>排序 <select id="sort"><option value="">最近优先</option><option value="priority">优先级</option><option value="decision">结论</option><option value="version">版本</option></select></label><label><input id="excluded" type="checkbox"> 显示已排除</label><button id="library">刷新文献库</button><button id="more" hidden>加载更多</button><div id="paperCards"></div><div id="papers"></div><div id="uploadedPapers"></div></section>', 1)),
    t[1] || (t[1] = w("section", {
      id: "notesSection",
      hidden: ""
    }, [
      w("h2", null, "课题资料"),
      w("div", { id: "docCards" }),
      w("div", { id: "importMount" }),
      w("label", { hidden: "" }, [
        ve("已保存资料 "),
        w("select", { id: "noteList" })
      ]),
      w("div", {
        id: "notePanel",
        hidden: ""
      }, [
        w("button", { id: "closeNote" }, "关闭详情"),
        w("div", null, [
          w("label", null, [
            ve("重新分析预算（美元）"),
            w("input", {
              id: "noteBudget",
              inputmode: "decimal"
            })
          ]),
          w("div", {
            id: "noteResult",
            "aria-live": "polite"
          }),
          w("details", { id: "sourceDetails" }, [
            w("summary", null, "查看提取文本与引用位置"),
            w("pre", {
              id: "noteSource",
              style: { "max-height": "24rem", overflow: "auto" }
            })
          ])
        ]),
        w("button", {
          id: "deleteDocument",
          class: "danger",
          type: "button"
        }, "删除资料")
      ])
    ], -1))
  ], 64);
}
const Af = /* @__PURE__ */ On(Ef, [["render", Sf]]), Tf = {};
function Rf(e, t) {
  return Le(), He(qe, null, [
    t[0] || (t[0] = w("section", {
      id: "meetingsPanel",
      hidden: ""
    }, [
      w("h2", null, "组会阅读简报"),
      w("form", { id: "meetingForm" }, [
        w("div", { class: "grid" }, [
          w("label", null, [
            ve("交付时间（本地时间）"),
            w("input", {
              id: "meetingDue",
              type: "datetime-local",
              required: ""
            })
          ]),
          w("label", null, [
            ve("最多推荐篇数"),
            w("input", {
              id: "meetingMax",
              type: "number",
              min: "1",
              max: "10",
              value: "2",
              required: ""
            })
          ])
        ]),
        w("p", { class: "note" }, "交付时，从已核查并获推荐的论文和导入资料中选读。"),
        w("button", {
          id: "meetingSave",
          class: "primary"
        }, "安排交付")
      ]),
      w("p", {
        id: "meetingStatus",
        role: "status"
      }),
      w("div", { id: "meetingList" })
    ], -1)),
    t[1] || (t[1] = w("section", {
      id: "qaPanel",
      hidden: ""
    }, [
      w("h2", null, "课题问答"),
      w("form", { id: "qaForm" }, [
        w("label", null, [
          ve("向课题中的论文和资料提问"),
          w("textarea", {
            id: "qaQuestion",
            required: "",
            maxlength: "300",
            placeholder: "哪些来源最值得先读，依据是什么？"
          })
        ]),
        w("label", null, [
          ve("本次问答费用上限（美元）"),
          w("input", {
            id: "qaBudget",
            type: "number",
            step: "any",
            min: "0.000001",
            max: "2",
            value: "0.03",
            required: ""
          })
        ]),
        w("button", {
          class: "primary",
          id: "qaSubmit"
        }, "提问")
      ]),
      w("p", {
        id: "qaStatus",
        role: "status"
      }),
      w("div", { id: "qaAnswers" })
    ], -1))
  ], 64);
}
const Pf = /* @__PURE__ */ On(Tf, [["render", Rf]]), Of = {
  class: "shell",
  id: "shell",
  hidden: ""
}, kf = /* @__PURE__ */ pn({
  __name: "WorkspaceShell",
  setup(e) {
    return (t, n) => (Le(), He(qe, null, [
      n[5] || (n[5] = w("div", { id: "evidencePanel" }, null, -1)),
      Te(df),
      w("div", Of, [
        n[4] || (n[4] = fn('<aside><div class="brand">PaperWatch</div><button data-page="home">首页</button><button data-page="collections">资料库</button><button data-page="monitor">运行监控</button><div class="spacer"></div><div class="account-box"><button id="accountMenuButton" aria-expanded="false" aria-controls="accountMenu"><span id="avatar" aria-hidden="true"></span><span id="displayName"></span></button><div id="accountMenu" hidden><button data-page="settings">设置</button><button id="logout">退出登录</button></div></div></aside>', 1)),
        w("main", null, [
          n[0] || (n[0] = w("small", { id: "crumb" }, null, -1)),
          n[1] || (n[1] = w("div", {
            id: "message",
            role: "status"
          }, null, -1)),
          n[2] || (n[2] = w("div", {
            id: "notice",
            role: "status",
            hidden: ""
          }, null, -1)),
          Te(gf),
          n[3] || (n[3] = fn('<div id="home"><header><h1>研究首页</h1></header><div class="banner"><h2>开始一个研究课题</h2><p>设定研究问题和预算，持续跟踪新论文。</p><button id="newTopic">＋ 创建课题</button><div><button id="example" type="button">从示例开始</button></div></div><h2>我的课题</h2><div id="topicCards"></div></div><div id="collections" hidden><header><h1>资料库</h1></header><h2>选择课题</h2><div id="collectionCards"></div></div><label id="topicPicker" hidden>当前课题<select id="topic"></select></label><div id="libraryNav" hidden><header><h1 id="libraryName"></h1><button data-page="collections">切换课题</button></header><div class="tabs"><button id="papersTab">论文</button><button id="notesTab">资料</button><button id="qaTab">课题问答</button><button id="meetingsTab">组会简报</button><button id="openImport" class="primary" hidden>＋ 导入资料</button></div></div><section id="overview" hidden></section>', 5)),
          Te(Pf),
          Te(yf),
          Te(Cf),
          Te(Af)
        ])
      ]),
      n[6] || (n[6] = fn('<dialog id="reviewDialog"><form id="reviewForm"><h2>确认课题配置</h2><div id="reviewItems"></div><p id="reviewCost"></p><div class="row"><button type="button" id="revise">返回修改</button><button type="submit" value="save">仅保存配置</button><button type="submit" value="start" class="primary">确认并开始实时运行</button></div></form></dialog>', 1)),
      n[7] || (n[7] = w("dialog", {
        id: "actionDialog",
        "aria-labelledby": "actionTitle",
        "aria-describedby": "actionText"
      }, [
        w("form", { method: "dialog" }, [
          w("h2", { id: "actionTitle" }),
          w("p", { id: "actionText" }),
          w("label", {
            id: "actionInputLabel",
            hidden: ""
          }, [
            ve("备注内容"),
            w("textarea", {
              id: "actionInput",
              rows: "3"
            })
          ]),
          w("div", { class: "confirm-actions" }, [
            w("button", {
              value: "cancel",
              autofocus: ""
            }, "取消"),
            w("button", {
              id: "actionSubmit",
              value: "accept"
            })
          ])
        ])
      ], -1))
    ], 64));
  }
}), If = [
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
], Qt = rf({
  history: Fu(),
  routes: If.map((e) => ({ path: e, component: kf }))
});
function yn(e, t) {
  const n = new URL(location.href);
  return t ? n.searchParams.set(e, t) : (n.searchParams.delete(e), n.searchParams.delete("line")), Qt.push(n.pathname + n.search);
}
function Jo(e, t) {
  const n = /* @__PURE__ */ Xe([]), i = /* @__PURE__ */ Xe("");
  return oi(/* @__PURE__ */ pn({ setup: () => () => {
    const s = n.value.filter((l) => (l.title + " " + (l.summary || "")).toLowerCase().includes(i.value.toLowerCase())), o = e === "docCards" ? lt("input", {
      type: "search",
      placeholder: "搜索当前课题资料",
      "aria-label": "搜索当前课题资料",
      value: i.value,
      onInput: (l) => {
        i.value = l.target.value;
      }
    }) : null;
    return lt("div", { class: "entry-list" }, [o, ...s.map((l) => lt("button", { class: "entry-card", key: l.id, onClick: () => t(l.id) }, [
      lt("strong", l.title),
      lt("small", l.status),
      l.summary ? lt("p", l.summary) : null
    ])), s.length ? null : lt("p", { class: "note" }, e === "docCards" ? "暂无匹配资料" : "暂无匹配论文")]);
  } })).mount("#" + e), (s) => {
    n.value = s;
  };
}
const Nf = { completed: "已完成", running: "处理中", error: "失败", cancelled: "已停止", interrupted: "已中断", partial: "部分完成", verified: "已核查", queued: "排队中" };
function Ri(e) {
  return Nf[e] || e;
}
const at = /* @__PURE__ */ ni({ step: 0, status: "", phase: "", counts: [] }), zo = ["准备中", "发现论文", "初筛", "核查", "整理简报", "已完成"];
function Df(e, t) {
  for (const n of e) {
    let i = 0;
    /matrix|compar|brief/.test(n) ? i = 4 : /verify|pdf|analy|read|fulltext/.test(n) ? i = 3 : /triage|screen/.test(n) ? i = 2 : /arxiv|discovery|expand/.test(n) && (i = 1), at.step = Math.max(at.step, i);
  }
  t === "completed" && (at.step = 5);
}
function Mf() {
  oi(/* @__PURE__ */ pn({ setup: () => () => at.status ? lt("div", { class: "run-progress" }, [
    lt("progress", { value: at.step, max: 5, "aria-label": "本轮阶段进度", "aria-valuetext": zo[at.step] }),
    lt("p", { "aria-live": "polite" }, [
      Ri(at.status),
      at.phase || zo[at.step],
      ...at.counts.map((e) => Ri(e.status) + " " + e.count)
    ].filter(Boolean).join(" · "))
  ]) : null })).mount("#runProgress");
}
function Lf() {
  return oi(af).mount("#evidencePanel");
}
const qf = ["disabled"], jf = {
  key: 0,
  id: "readingPreview"
}, Ff = ["value", "disabled"], Bf = {
  key: 1,
  id: "notePreview"
}, Vf = { role: "alert" }, Hf = ["disabled"], Uf = ["disabled"], $f = /* @__PURE__ */ pn({
  __name: "ImportDialog",
  props: {
    request: { type: Function },
    saved: { type: Function }
  },
  setup(e, { expose: t }) {
    const n = e, i = /* @__PURE__ */ Xe(), s = /* @__PURE__ */ Xe(), o = /* @__PURE__ */ Xe(""), l = /* @__PURE__ */ Xe(""), a = /* @__PURE__ */ Xe(""), c = /* @__PURE__ */ Xe(""), g = /* @__PURE__ */ Xe(), p = /* @__PURE__ */ Xe([]), f = /* @__PURE__ */ Xe(), y = /* @__PURE__ */ Xe(!1), E = dt(() => f.value && !y.value && (!g.value || p.value.length));
    function H() {
      f.value = void 0, c.value = "", g.value = void 0, p.value = [];
    }
    function F(N, I, O) {
      var X;
      H(), o.value = N, l.value = I, a.value = O, s.value && (s.value.value = ""), (X = i.value) == null || X.showModal();
    }
    async function te() {
      var I, O, X, me;
      H();
      const N = (O = (I = s.value) == null ? void 0 : I.files) == null ? void 0 : O[0];
      if (N)
        try {
          const oe = /\.pdf$/i.test(N.name);
          if (!/\.(pdf|html?|json|txt|md)$/i.test(N.name)) throw Error("不支持此格式");
          if (N.size > (oe ? 2e7 : 262144)) throw Error(oe ? "PDF 最大 20 MB" : "文本文件最大 256 KiB");
          const je = await N.arrayBuffer(), tt = oe ? await new Promise((Be, Ke) => {
            const Re = new FileReader();
            Re.onload = () => Be(String(Re.result).split(",")[1]), Re.onerror = () => Ke(Error("PDF 读取失败")), Re.readAsDataURL(N);
          }) : new TextDecoder("utf-8", { fatal: !0, ignoreBOM: !0 }).decode(je);
          if (!tt.trim() || tt.includes("\0")) throw Error("文件必须包含有效文本");
          const Fe = { filename: N.name, content: tt }, st = /\.json$/i.test(N.name) ? await n.request("/api/topics/" + o.value + "/reading-list/preview", "POST", Fe) : void 0;
          if (N !== ((me = (X = s.value) == null ? void 0 : X.files) == null ? void 0 : me[0])) return;
          g.value = st, f.value = Fe;
        } catch (oe) {
          c.value = oe instanceof Error ? oe.message : String(oe);
        }
    }
    async function J() {
      var N;
      if (E.value) {
        y.value = !0, c.value = "";
        try {
          const I = !!g.value, O = await n.request(
            "/api/topics/" + o.value + (I ? "/reading-list" : "/documents"),
            "POST",
            { ...f.value, budget: a.value, ...I ? { selected: p.value } : {} }
          );
          (N = i.value) == null || N.close(), await n.saved(o.value, I ? "已保存 " + O.ids.length + " 个条目" : O.duplicate ? "资料已存在" : O.busy ? "已保存，正在排队" : "资料已保存");
        } catch (I) {
          c.value = I instanceof Error ? I.message : String(I);
        } finally {
          y.value = !1;
        }
      }
    }
    return t({ open: F }), (N, I) => (Le(), He("dialog", {
      ref_key: "dialog",
      ref: i,
      id: "importDialog",
      "aria-labelledby": "importTitle",
      onCancel: I[3] || (I[3] = (O) => y.value && O.preventDefault())
    }, [
      I[6] || (I[6] = w("h2", { id: "importTitle" }, "导入资料", -1)),
      w("p", null, Ft(l.value), 1),
      w("label", null, [
        I[4] || (I[4] = ve("选择文件（PDF 最大 20 MB，UTF-8 文本最大 256 KiB） ", -1)),
        w("input", {
          ref_key: "input",
          ref: s,
          id: "noteFile",
          type: "file",
          accept: ".md,.txt,.html,.htm,.pdf,.json",
          disabled: y.value,
          onChange: te
        }, null, 40, qf)
      ]),
      g.value ? (Le(), He("div", jf, [
        (Le(!0), He(qe, null, lo(g.value.issues, (O) => (Le(), He("p", { key: O }, Ft(O), 1))), 128)),
        (Le(!0), He(qe, null, lo(g.value.items, (O) => (Le(), He("label", {
          key: O.index
        }, [
          so(w("input", {
            type: "checkbox",
            "onUpdate:modelValue": I[0] || (I[0] = (X) => p.value = X),
            value: O.index,
            disabled: y.value || !!O.errors.length
          }, null, 8, Ff), [
            [Qc, p.value]
          ]),
          ve(" " + Ft([O.record.title, O.record.id, O.record.year, O.record.doi, ...O.errors].filter(Boolean).join(" · ")), 1)
        ]))), 128))
      ])) : f.value ? (Le(), He("pre", Bf, Ft(/\.pdf$/i.test(f.value.filename) ? f.value.filename : f.value.content), 1)) : tl("", !0),
      w("label", null, [
        I[5] || (I[5] = ve("本次导入总分析预算（美元）", -1)),
        so(w("input", {
          "onUpdate:modelValue": I[1] || (I[1] = (O) => a.value = O),
          inputmode: "decimal"
        }, null, 512), [
          [zc, a.value]
        ])
      ]),
      I[7] || (I[7] = w("p", null, "分析时会将正文与课题研究问题发送给已配置的模型。", -1)),
      w("p", Vf, Ft(c.value), 1),
      w("button", {
        id: "importNote",
        class: "primary",
        disabled: !E.value,
        onClick: J
      }, Ft(y.value ? "保存中…" : g.value ? "确认导入所选条目" : "导入并分析"), 9, Hf),
      w("button", {
        disabled: y.value,
        onClick: I[2] || (I[2] = (O) => {
          var X;
          return (X = i.value) == null ? void 0 : X.close();
        })
      }, "关闭", 8, Uf)
    ], 544));
  }
});
function Kf() {
  const e = (r) => document.getElementById(r);
  Mf();
  const t = Lf(), n = Jo("docCards", async (r) => {
    await yn("document", r), e("noteList").value = r, await A();
  });
  let i = [], s = [];
  const o = Jo("paperCards", async (r) => {
    l = window.scrollY, await yn("paper", r), a();
  });
  let l = 0;
  function a() {
    const r = new URLSearchParams(location.search).get("paper"), u = i.find((v) => v.paper.version === r);
    if (e("paperCards").hidden = !!u, e("papers").replaceChildren(), u) {
      const v = b("button", null, "返回论文列表");
      v.onclick = async () => {
        await yn("paper", null), a(), window.scrollTo(0, l);
      }, e("papers").append(v, Pe(u, s));
    }
  }
  const c = oi($f, { request: K, saved: async (r, u) => {
    (f == null ? void 0 : f.topic_id) === r && (await yn("document", null), await We(), e("message").textContent = u);
  } }).mount("#importMount");
  function g() {
    c.open(f.topic_id, f.config.name, String(f.config.max_cost));
  }
  e("openImport").onclick = U(g);
  let p = [], f = null, y = null, E = 0, H = !1;
  const F = {
    name: "过程反馈与动作选择",
    intent: "跟踪过程评分实际参与多步动作选择的论文",
    background: "",
    mode: "focused",
    questions: [{ rq_id: "rq1", text: "过程评分是否实际参与多步动作选择？", relevance_criteria: "论文研究多步任务中的过程反馈与决策机制", requirements: ["过程反馈参与动作选择"] }],
    queries: [{ rq_ids: ["rq1"], term_groups: [["process reward model", "stepwise feedback"]] }],
    categories: ["cs.AI", "cs.CL", "cs.LG"],
    expansion: !0,
    seeds: [],
    fixture_versions: [],
    lookback_days: 7,
    max_cost: "0.50"
  }, te = {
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
  let J = [], N = "";
  const I = [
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
  let O = {}, X = {};
  function me() {
    return "paperwatch:new-topic:" + Wt.email;
  }
  function oe() {
    if (Kt !== "editor" || f || !Wt) return;
    const r = Object.fromEntries(I.map((u) => [u, e(u).value]));
    try {
      sessionStorage.setItem(me(), JSON.stringify({ fields: r, confirmations: J, draftMeta: N, draftSuggestions: O, draftAnswers: X }));
    } catch {
      e("message").textContent = "浏览器未能暂存草稿，请在刷新前保存课题。";
    }
  }
  function je() {
    try {
      sessionStorage.removeItem(me());
    } catch {
    }
  }
  function tt() {
    let r;
    try {
      r = JSON.parse(sessionStorage.getItem(me()));
    } catch {
      return;
    }
    if (!(r != null && r.fields)) return;
    for (const v of I) typeof r.fields[v] == "string" && (e(v).value = r.fields[v]);
    e("intervalLabel").hidden = e("scheduleMode").value !== "repeat", J = r.confirmations || [], N = r.draftMeta || "", X = r.draftAnswers || {}, O = r.draftSuggestions || {};
    const u = e("pending");
    u.replaceChildren();
    for (const v of J) u.append(b("li", null, v));
    e("pendingWrap").hidden = !J.length, Object.keys(O).length && _(O);
    try {
      Re();
    } catch {
      e("save").disabled = !0, e("message").textContent = "请先修正高级 JSON";
    }
  }
  e("editor").addEventListener("input", oe);
  function Fe(r) {
    return r.split(",").map((u) => u.trim()).filter(Boolean);
  }
  function st(r) {
    e("intent").value = r.intent || "", e("background").value = r.background || "", e("name").value = r.name || "", e("mode").value = r.mode || "focused", e("categories").value = (r.categories || []).join(", "), e("seeds").value = (r.seeds || []).join(", "), e("lookback").value = r.lookback_days ?? 7, e("interval").value = r.interval_minutes === null || r.interval_minutes === void 0 ? "" : r.interval_minutes, e("scheduleMode").value = r.interval_minutes ? "repeat" : "once", e("intervalLabel").hidden = !r.interval_minutes, e("maxCost").value = r.max_cost ?? "0.50";
    const u = r.pending_confirmations || [], v = e("pending");
    v.replaceChildren();
    for (const m of u) {
      const x = document.createElement("li");
      x.textContent = m, v.append(x);
    }
    e("pendingWrap").hidden = !u.length;
  }
  e("scheduleMode").onchange = () => {
    const r = e("scheduleMode").value === "repeat";
    e("intervalLabel").hidden = !r, e("interval").value = r ? e("interval").value || "60" : "", e("interval").dispatchEvent(new Event("input"));
  };
  function Be() {
    let r = {};
    r = JSON.parse(e("config").value || "{}"), r.name = e("name").value.trim(), r.intent = e("intent").value.trim(), r.background = e("background").value.trim(), r.mode = e("mode").value, r.categories = Fe(e("categories").value), r.seeds = Fe(e("seeds").value), r.lookback_days = Number(e("lookback").value) || 7;
    const u = e("interval").value.trim();
    return r.interval_minutes = e("scheduleMode").value === "repeat" ? Number(u) : null, r.max_cost = e("maxCost").value.trim() || "0.50", r;
  }
  function Ke() {
    var v, m;
    const r = Be(), u = !((v = r.questions) != null && v.length) || !((m = r.queries) != null && m.length);
    e("save").disabled = !r.name || !r.intent, e("save").textContent = u ? "生成草案并检查配置" : "检查配置";
  }
  function Re() {
    try {
      const r = Be(), u = [];
      u.push("名称 · " + (r.name || "（未填）")), u.push("分类 · " + (r.categories && r.categories.length ? r.categories.join("、") : "全部 arXiv"));
      for (const v of r.questions || [])
        u.push(v.rq_id + " · " + v.text), u.push("  决定性条件 · " + ((v.requirements || []).join("、") || "无")), u.push("  优先项 · " + ((v.priority || []).join("、") || "无"));
      for (const v of r.scope_contracts || [])
        u.push(v.rq_id + " · 中心概念 · " + (v.central_concept || "未填")), u.push("  相邻家族 · " + ((v.allowed_adjacent || []).join("、") || "无") + " · 排除家族 · " + ((v.excluded_families || []).join("、") || "无"));
      for (const v of r.queries || []) {
        const m = Array.isArray(v) ? [v] : v.term_groups || [], x = Array.isArray(v) ? "旧查询" : (v.rq_ids || []).join("、");
        u.push(x + " · " + m.map((T) => "(" + T.join(" OR ") + ")").join(" AND "));
      }
      for (const v of J) u.push("待确认 · " + v);
      N && u.push(N), e("reviewConfig").textContent = u.join(`
`);
    } catch {
      e("reviewConfig").textContent = "";
    }
    Ke();
  }
  function Ct(r) {
    e("config").value = JSON.stringify(r, null, 2), st(r), Re();
  }
  for (const r of ["name", "intent", "background", "categories", "seeds", "lookback", "interval", "maxCost", "mode"])
    e(r).oninput = () => {
      try {
        e("config").value = JSON.stringify(Be(), null, 2), Re();
      } catch {
        e("message").textContent = "请先修正高级 JSON";
      }
    };
  e("config").oninput = () => {
    try {
      const r = JSON.parse(e("config").value);
      if (!r || typeof r != "object" || Array.isArray(r)) throw Error("请输入配置对象");
      st(r), J = r.pending_confirmations || [], Re(), e("message").textContent = "";
    } catch (r) {
      e("save").disabled = !0, e("message").textContent = r.message;
    }
  };
  async function K(r, u = "GET", v) {
    const m = await fetch(r, { method: u, ...v === void 0 ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) } });
    if (m.status === 204) return null;
    if (m.status === 401 && !Wi && !r.startsWith("/api/account/"))
      throw location.reload(), Error("会话已过期");
    const x = await m.json();
    if (!m.ok) throw Error(typeof x.detail == "string" ? x.detail : JSON.stringify(x.detail));
    return x;
  }
  function U(r) {
    return async (u) => {
      const v = (u == null ? void 0 : u.currentTarget) instanceof HTMLButtonElement ? u.currentTarget : null;
      if ((v == null ? void 0 : v.getAttribute("aria-busy")) !== "true") {
        v == null || v.setAttribute("aria-busy", "true");
        try {
          e("message").textContent = "", await r();
        } catch (m) {
          e("message").textContent = m.message;
        } finally {
          v == null || v.removeAttribute("aria-busy");
        }
      }
    };
  }
  function re(r, u) {
    return new Option(u, r);
  }
  function xe(r) {
    at.status = "", r !== y && (at.step = 0), y = r || null, E = 0, e("report").replaceChildren(), e("viewBrief").textContent = "查看简报", e("viewBrief").hidden = !0, e("events").textContent = "", e("brief").hidden = !0, e("status").textContent = "";
  }
  async function ut(r) {
    p = await K("/api/topics"), e("topic").replaceChildren(re("", "新课题"), ...p.map((u) => re(u.topic_id, u.config.name))), e("topic").value = r || "", await $(), Sl();
  }
  let Ve, Ae = 0;
  function ot() {
    return "/api/topics/" + f.topic_id + "/documents";
  }
  async function We(r) {
    if (clearTimeout(Ve), ++Ae, e("notesSection").hidden = !(f && Kt === "collection" && De === "notes"), e("notePanel").hidden = !0, e("noteList").replaceChildren(re("", "选择资料")), e("noteSource").textContent = "", e("noteResult").replaceChildren(), !f) return;
    e("noteBudget").value = f.config.max_cost;
    const u = ot(), v = await K(u);
    if (!(!f || ot() !== u)) {
      for (const m of v) e("noteList").append(re(m.id, (mt[m.kind] || "研究笔记") + " · " + m.filename + " · " + m.created));
      n(v.map((m) => ({ id: m.id, title: m.filename, status: [{ include: "推荐阅读", review: "待复核", skip: "未推荐" }[m.decision], mt[m.kind] || "研究笔记", m.queued ? "排队中" : Ri(m.status) || (m.kind === "reading" ? "待匹配全文" : "已保存")].filter(Boolean).join(" · "), summary: m.summary }))), e("noteList").value = new URLSearchParams(location.search).get("document") || "", v.some((m) => m.queued || m.status === "running") && !e("noteList").value && Kt === "collection" && De === "notes" && (Ve = setTimeout(U(() => {
        if (!e("importDialog").open) return We();
      }), 2500)), e("noteList").value ? await A() : e("docCards").hidden = !1;
    }
  }
  const mt = { html: "网页快照", pdf: "论文全文", reading: "阅读清单条目" };
  e("noteList").onchange = U(A), e("closeNote").onclick = async () => {
    var r;
    await yn("document", null), await We(), (r = e("docCards").querySelector("button")) == null || r.focus();
  };
  async function Ne(r, u, v = !1) {
    const m = e("actionDialog");
    e("actionTitle").textContent = r, e("actionText").textContent = u, e("actionInputLabel").hidden = !v, e("actionInput").value = "", e("actionSubmit").textContent = v ? "保存备注" : "确认删除", e("actionSubmit").className = v ? "primary" : "danger", m.returnValue = "";
    const x = new Promise((T) => m.addEventListener("close", T, { once: !0 }));
    return m.showModal(), v && e("actionInput").focus(), await x, m.returnValue !== "accept" ? null : v ? e("actionInput").value.trim() : !0;
  }
  e("deleteDocument").onclick = U(async () => {
    const r = e("noteList").value;
    if (!r || !f) return;
    const u = ot();
    await Ne("删除资料？", "这份资料及其分析结果将被永久删除。") && (!f || ot() !== u || e("noteList").value !== r || (await K(u + "/" + r, "DELETE", {}), f && ot() === u && e("noteList").value === r && (clearTimeout(Ve), ++Ae, await yn("document", null), await We(), e("message").textContent = "资料已删除")));
  });
  async function A() {
    var j;
    clearTimeout(Ve);
    const r = ++Ae, u = e("noteList").value;
    if (e("docCards").hidden = !!u, e("notePanel").hidden = !u || !f, e("notePanel").hidden) return;
    const v = ot() + "/" + u, m = await K(v);
    if (r !== Ae) return;
    const x = ((j = m.analyses.find((V) => {
      var ne;
      return (ne = V.result) == null ? void 0 : ne.source_lines;
    })) == null ? void 0 : j.result.source_lines) || m.content.replace(/\r\n?/g, `
`).split(`
`), T = e("noteSource"), D = e("noteResult");
    e("sourceDetails").open = !1, T.textContent = x.map((V, ne) => ne + 1 + "  " + V).join(`
`), D.replaceChildren();
    function G(V, ne) {
      const ce = b("button", null, V);
      ce.onclick = U(ne), D.append(ce);
    }
    if (m.kind === "html" || m.kind === "pdf") {
      const V = b("a", null, "下载原件");
      V.href = v + "/original", D.append(V), m.arxiv && D.append(" · ", z(m.arxiv, null, "查看关联论文"));
    }
    const Q = Number(new URLSearchParams(location.search).get("line"));
    Q > 0 && Q <= x.length && (e("sourceDetails").open = !0, T.replaceChildren(x.slice(0, Q - 1).join(`
`) + `
`, b("mark", null, x[Q - 1]), `
` + x.slice(Q).join(`
`))), m.kind === "reading" && D.append(b("pre", null, m.content));
    const se = m.analyses.find((V) => V.status === "running");
    se ? (G("停止分析", async () => {
      await K("/api/runs/" + se.run + "/cancel", "POST", {}), await A();
    }), Ve = setTimeout(U(A), 1500)) : (m.analyses.length || D.append(b("p", null, "已保存，等待手动启动分析")), G(m.analyses.length ? "重新分析" : "开始分析", async () => {
      if ((await K(v + "/analyses", "POST", { budget: e("noteBudget").value })).busy) throw Error("其他任务正在运行，请稍后再分析");
      await A();
    }));
    for (const V of m.analyses) {
      let ne = function(ee) {
        const be = ee.start === ee.end ? String(ee.start) : ee.start + "–" + ee.end, we = b("button", "line-ref", "〔" + (ee.page ? "第 " + ee.page + " 页 · " : "") + be + "〕");
        return we.title = "查看原文第 " + be + " 行", we.setAttribute("aria-label", we.title), we.onclick = () => {
          t.show(we.title, ee.quote || x.slice(ee.start - 1, ee.end).join(`
`));
        }, we;
      };
      var ae = ne;
      if (D.append(b("p", null, (mt[m.kind] || "笔记") + "分析 · " + V.started + " · " + V.status + (V.error ? " · " + V.error : ""))), !V.result) continue;
      V.result.review && D.append(b("p", null, "研究判断 · " + { include: "推荐阅读", review: "待复核", skip: "未推荐" }[V.result.review.decision])), V.result.review_error && D.append(b("p", null, "核查未完成 · " + V.result.review_error)), V.result.scope && D.append(b("p", "note", V.result.scope)), D.append(b("h3", null, "摘要"));
      const ce = b("p");
      for (const ee of V.result.summary) ce.append(ee.text, ne(ee), " ");
      D.append(ce);
      for (const ee of V.result.conflicts || []) {
        D.append(b("h3", null, "说法有分歧 · " + ee.subject));
        const be = b("div", "table-wrap"), we = b("table"), tn = we.insertRow();
        for (const Mt of ["来源", "说法", "原文"]) tn.append(b("th", null, Mt));
        for (const Mt of ee.statements) {
          const vn = we.insertRow();
          vn.insertCell().textContent = Mt.source, vn.insertCell().textContent = Mt.text, vn.insertCell().append(ne(Mt));
        }
        be.append(we), D.append(be);
      }
      if (V.result.observations.length) {
        D.append(b("h3", null, "需留意"));
        for (const ee of V.result.observations) {
          const be = b("p", null, ee.text);
          be.append(ne(ee)), D.append(be);
        }
      }
      if (V.result.questions.length) {
        const ee = b("details");
        ee.append(b("summary", null, "可选追问（" + V.result.questions.length + "）"));
        for (const be of V.result.questions) {
          const we = b("p", null, be.text);
          we.append(ne(be)), ee.append(we);
        }
        D.append(ee);
      }
    }
  }
  async function $() {
    var u;
    clearTimeout(kn), In++, e("meetingForm").reset(), e("meetingList").replaceChildren(), e("meetingStatus").textContent = "", e("qaForm").reset(), e("qaAnswers").replaceChildren(), e("qaStatus").textContent = "", O = {}, X = {}, e("draftBudget").value = "0.10", f = p.find((v) => v.topic_id === e("topic").value) || null, J = (f == null ? void 0 : f.config.pending_confirmations) || [], N = "", Ct((f == null ? void 0 : f.config) || te), await We(), e("suggestions").replaceChildren();
    const r = !!((u = f == null ? void 0 : f.config.fixture_versions) != null && u.length);
    e("fixture").disabled = !r, e("fixture").title = r ? "" : "固定候选运行需要 fixture_versions（评估模式）", xe(null), e("papers").replaceChildren(), e("report").replaceChildren(), await M(), await nt(), await hn(), await Je();
  }
  async function M() {
    const r = f ? await K("/api/topics/" + f.topic_id + "/runs") : [];
    e("runs").replaceChildren(re("", "选择运行"), ...r.map((u) => re(u.id, u.started + " · " + u.mode + " · " + u.status))), y && (e("runs").value = y);
  }
  function Y(r) {
    const u = r.data || {}, v = r.stage, m = (Q) => String(Q ?? "").slice(0, 140), x = {
      run_started: "运行开始",
      snapshot: "冻结历史快照",
      topic_draft: "草案生成",
      startup_reconcile: "重启对账",
      screen_candidate: "初筛候选",
      discovery: "论文发现",
      discovery_totals: "发现汇总",
      expand: "查询扩展",
      get_fulltext: "获取全文",
      parse_pdf: "PDF 解析",
      search_fulltext: "全文检索",
      card_retrieval: "卡片检索",
      repair: "修复补查",
      verify: "事实核查",
      reading_card: "阅读卡片",
      matrix: "横向比较",
      verify_matrix: "横向比较核查",
      matrix_status: "横向比较结果",
      matrix_unavailable: "横向比较不可用",
      matrix_dropped: "横向比较丢弃",
      matrix_verdict_alignment: "横向比较裁决对齐",
      matrix_simplify_retry: "横向比较简化重试",
      backlog: "候选队列",
      run_terminated: "本轮终止",
      cycle: "调查周期",
      plan: "调查规划",
      plan_unavailable: "规划不可用",
      plan_query_rejected: "规划查询拒绝",
      plan_query_downweighted: "规划查询降权",
      deep_ranking: "深读排序",
      deep_read: "深读调查",
      plan_probe: "缺口核查",
      gap_status: "缺口状态",
      query_yield: "查询收益",
      wave: "调查波次",
      state: "研究状态",
      state_unavailable: "状态摘要不可用",
      state_rejected: "状态校验丢弃",
      correction: "认识修正",
      corrections_dropped: "修正记录失败",
      task: "跨轮任务",
      tasks_dropped: "任务更新失败",
      checkpoint_hit: "检查点命中",
      supersede_rejected: "旧事实声明丢弃",
      plan_task_rejected: "规划任务丢弃",
      analyze: "事实分析",
      triage: "摘要初筛",
      compare: "历史比较",
      verify_comparison: "比较核查",
      comparison_status: "比较结果",
      comparison_draft: "比较草案",
      comparison_verdicts: "比较裁决",
      comparison_suggestion_dropped: "建议丢弃",
      comparison_suggestion_reverify: "建议重核",
      comparison_simplify_retry: "比较简化重试",
      comparison_verdict_misalignment: "比较裁决对齐",
      verification_retry: "核查重试",
      verification_downgrade: "裁决降级",
      schema_rejected: "格式拒绝",
      schema_retry: "格式重试",
      transport_retry: "传输重试",
      run_limited: "额度限制",
      run_error: "运行错误",
      cancel_requested: "已请求停止",
      stopped: "已停止",
      facts_reused: "事实复用",
      seeds_deferred: "种子延期",
      seed_source_unavailable: "种子来源不可用",
      no_candidates: "无候选",
      fixture_input: "固定候选"
    }, T = [];
    u.status && T.push(u.status), u.model && T.push("模型 " + u.model), u.mode && T.push("模式 " + u.mode), u.version && T.push(u.version), u.origin && T.push(u.origin === "expanded" ? "扩展查询" : "固定查询"), u.coverage && T.push(u.coverage === "complete" ? "窗口完整" : "窗口部分"), u.query && T.push(m(u.query)), u.rationale && T.push("原因 " + m(u.rationale)), Array.isArray(u.versions) && T.push(u.versions.length + " 篇"), Array.isArray(u.evidence) && T.push(u.evidence.length + " 条证据"), u.members != null && T.push("快照 " + u.members + " 条"), u.side && T.push(u.side === "history" ? "历史侧" : "当前侧"), u.round != null && T.push("第 " + u.round + " 轮"), u.kept != null && T.push("保留差异 " + u.kept), Array.isArray(u.deltas) ? T.push("差异 " + u.deltas.length) : u.deltas && typeof u.deltas == "object" && T.push("差异裁决 " + Object.keys(u.deltas).length), Array.isArray(u.suggestions) ? T.push("建议 " + u.suggestions.length) : typeof u.suggestions == "number" ? T.push("建议 " + u.suggestions) : u.suggestions && typeof u.suggestions == "object" && T.push("建议裁决 " + Object.keys(u.suggestions).length), u.reason && T.push(m(u.reason)), u.fields && T.push("字段 " + m(u.fields)), u.elapsed_ms != null && T.push(u.elapsed_ms + " ms"), u.cost && T.push("$" + u.cost);
    const D = x[v], G = (D || v) + " · " + T.filter(Boolean).join(" · ");
    return r.time + " · " + G + (D ? "" : " · " + m(JSON.stringify(u)));
  }
  async function d() {
    if (!y || H) return;
    H = !0;
    const r = y;
    try {
      const [u, v] = await Promise.all([K("/api/runs/" + r), K("/api/runs/" + r + "/events?after=" + E)]);
      if (y !== r) return;
      Df([...v.map((x) => x.stage), u.phase], u.status), Object.assign(at, { status: u.status, phase: u.phase_label || u.phase, counts: u.counts }), e("status").textContent = ["$" + u.cost, ...u.accounting ? ["已确认 $" + u.accounting.actual, "估算 $" + u.accounting.estimated] : [], "请求 " + u.requests, ...u.counts.map((x) => x.status + " " + x.count)].filter(Boolean).join(" · ");
      for (const x of v)
        E = x.id, e("events").textContent += Y(x) + `
`;
      const m = ["completed", "partial", "error", "cancelled", "interrupted"].includes(u.status);
      e("viewBrief").hidden = !m, e("brief").hidden = !m, e("brief").href = "/api/runs/" + r + "/brief", m && P !== r + "|" + u.status && (P = r + "|" + u.status, nt().catch(() => {
      }), hn().catch(() => {
      }), Je().catch(() => {
      }));
    } finally {
      H = !1;
    }
  }
  function h() {
    if (!f) throw Error("请先保存课题");
    return "/api/topics/" + f.topic_id;
  }
  function _(r) {
    const u = e("suggestions");
    u.replaceChildren();
    const v = (m, x, T) => {
      const D = document.createElement("div"), G = document.createElement("span");
      G.textContent = x + " ";
      const Q = document.createElement("button");
      Q.type = "button", Q.textContent = "采用", Q.onclick = U(async () => {
        T(), D.remove(), delete O[m], oe();
      }), D.append(G, Q), u.append(D);
    };
    if (r.name && v("name", "名称建议 · " + r.name, () => {
      e("name").value = r.name, Re();
    }), r.suggested_categories && r.suggested_categories.length && v("suggested_categories", "分类建议 · " + r.suggested_categories.join("、"), () => {
      e("categories").value = r.suggested_categories.join(", "), Re();
    }), r.suggested_lookback_days && v("suggested_lookback_days", "回看建议 · " + r.suggested_lookback_days + " 天", () => {
      e("lookback").value = r.suggested_lookback_days, Re();
    }), !u.childNodes.length) {
      const m = document.createElement("div");
      m.textContent = "无额外建议", u.append(m);
    }
  }
  e("topic").onchange = U($), e("example").onclick = U(async () => {
    await it("", "editor"), J = [], N = "", O = {}, X = {}, e("suggestions").replaceChildren(), Ct(F), oe();
  }), e("broaden").onclick = U(async () => {
    e("categories").value = "", Re(), oe();
  });
  async function C() {
    const r = await K("/api/topics/draft", "POST", { intent: e("intent").value, background: e("background").value, budget: e("draftBudget").value }), u = r.draft, v = Be();
    J = u.pending_confirmations || [], N = "草案花费 · $" + r.cost + " · 请求 " + r.requests + " 次", r.warnings && r.warnings.length && (N += " · 契约警告 " + r.warnings.length + " 条"), Ct({
      ...v,
      mode: u.mode,
      questions: u.questions,
      queries: u.queries,
      scope_contracts: u.scope_contracts || v.scope_contracts,
      exclusions: u.exclusions,
      pending_confirmations: J
    }), O = { name: u.name, suggested_categories: u.suggested_categories, suggested_lookback_days: u.suggested_lookback_days }, X = {}, _(O), oe();
  }
  e("draft").onclick = U(C), e("save").onclick = U(async () => {
    let r = Be();
    if (e("scheduleMode").value === "repeat" && (!Number.isInteger(r.interval_minutes) || r.interval_minutes < 30 || r.interval_minutes > 43200)) throw Error("监测间隔应为 30 至 43200 的整数分钟");
    if (!r.name) throw Error("请填写课题名称");
    if (!r.questions || !r.questions.length || !r.queries || !r.queries.length) {
      e("save").disabled = !0;
      try {
        await C(), r = Be();
      } finally {
        Ke();
      }
    }
    Rl(r);
  });
  async function S(r, u) {
    const v = f ? await K(h(), "PUT", { expected_revision: f.revision_id, patch: r }) : await K("/api/topics", "POST", r);
    if (f || je(), v.warning && (e("message").textContent = v.warning), v.contract_warnings && v.contract_warnings.length && (e("message").textContent = (v.warning ? v.warning + "；" : "") + "契约警告：" + v.contract_warnings.map((x) => x.message).join("；")), await ut(v.topic_id), !u) {
      ft("home");
      return;
    }
    ft("monitor");
    const m = await K(h() + "/runs", "POST", { mode: "live" });
    xe(m.run_id), await M(), await d();
  }
  for (const r of ["live", "fixture"])
    e(r).onclick = U(async () => {
      const u = await K(h() + "/runs", "POST", { mode: r });
      xe(u.run_id), await M(), await d();
    });
  e("stop").onclick = U(async () => {
    y && await K("/api/runs/" + y + "/cancel", "POST", {}), await d();
  }), e("runs").onchange = U(async () => {
    xe(e("runs").value), await d();
  }), e("library").onclick = U(() => Oe(!0)), e("more").onclick = U(() => Oe(!1));
  for (const r of ["sort", "decision", "priority", "rq"])
    e(r).onchange = U(() => Oe(!0));
  e("search").addEventListener("keydown", (r) => {
    r.key === "Enter" && U(() => Oe(!0))();
  }), e("viewBrief").onclick = U(async () => {
    if (!y) return;
    if (e("report").childElementCount) {
      e("report").replaceChildren(), e("viewBrief").textContent = "查看简报";
      return;
    }
    const r = await Hi("/api/runs/" + y + "/brief");
    Vi(r), e("viewBrief").textContent = "收起简报", e("report").scrollIntoView({ behavior: "smooth" });
  });
  async function R(r) {
    await Ne("删除课题？", "删除课题「" + r.config.name + "」及其论文、笔记、运行记录和配置版本？此操作不可撤销。") && (await K("/api/topics/" + r.topic_id, "DELETE", {}), await ut(), ft("home"));
  }
  let k = 0, q = 0, L = null, P = null;
  function W(r) {
    const u = [];
    let v = "", m = !1;
    const x = r.trim().replace(/^\|/, "").replace(/\|$/, "");
    for (const T of x) {
      if (m) {
        v += T, m = !1;
        continue;
      }
      if (T === "\\") {
        v += T, m = !0;
        continue;
      }
      if (T === "|") {
        u.push(v.trim()), v = "";
        continue;
      }
      v += T;
    }
    return u.push(v.trim()), u;
  }
  const B = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/;
  function b(r, u, v) {
    const m = document.createElement(r);
    return u && (m.className = u), v !== void 0 && (m.textContent = v), m;
  }
  function z(r, u, v) {
    const m = document.createElement("a");
    return m.href = u == null ? "https://arxiv.org/abs/" + r : "https://arxiv.org/pdf/" + r + "#page=" + (u + 1), m.target = "_blank", m.rel = "noopener", m.textContent = v, m;
  }
  function le(r) {
    const u = { include: "推荐阅读", review: "待复核", skip: "未推荐" }[r] || r || "—";
    return b("span", "badge " + ({ include: "b-include", review: "b-review", skip: "b-skip" }[r] || ""), u);
  }
  function fe(r) {
    return ["满足", "支持", "明确未命中", "推荐阅读", "高价值"].includes(r) ? "v-ok" : ["未满足", "相反", "命中排除", "未推荐", "失败", "已停止"].includes(r) ? "v-bad" : ["证据不足", "待确认", "待复核", "延期", "中断", "部分完成"].includes(r) ? "v-warn" : "";
  }
  function de(r) {
    return { verified: "已核实", unsupported: "未核实（未获支持）", uncited: "未核实（未引用）", abstract_only: "摘要级未核实" }[r] || r || "—";
  }
  function Ce(r, u) {
    const v = { method: "方法", contribution: "贡献", baseline: "基线", metric: "指标", limitation: "局限" }, m = b("div", "reading");
    m.append(b("div", "reading-head", "阅读卡片 · " + (r.level === "fulltext" ? "全文" : "摘要级") + " · " + (r.verified ? "已核实" : "未全部核实")));
    for (const x of Object.keys(v)) {
      const T = (r.fields || {})[x] || {};
      if (!T.text) {
        m.append(b("div", "reading-field missing", v[x] + " · 未提供"));
        continue;
      }
      const D = b("div", "reading-field");
      if (D.append(b("span", "reading-label", v[x] + " · ")), D.append(b("span", null, T.text)), D.append(b("span", T.status === "verified" ? "v-ok" : "v-warn", " · " + de(T.status))), T.status === "verified") for (const G of T.evidence || [])
        D.append(document.createTextNode(" ")), D.append(z(
          u,
          G.page_index,
          G.page_index === null || G.page_index === void 0 ? "摘要" : "第 " + (G.page_index + 1) + " 页"
        ));
      m.append(D);
    }
    return m;
  }
  function Pe(r, u) {
    const v = r.paper || {}, m = b("article"), x = b("div"), T = r.recommendation || {}, D = Object.values(r.relatedness || {}).filter((j) => j !== "legacy");
    let G = "";
    D.length && (G += " · 关联 " + D.join("/")), T.depth && (G += " · 推荐深度 " + T.depth + (T.abstract_only ? "（仅摘要）" : "")), x.append(z(v.version, null, v.title || v.version)), x.append(
      document.createTextNode(" "),
      le(r.decision),
      b("span", null, " · 优先级 " + (r.priority || "—") + " · 证据 " + (r.evidence_status || "—") + " · 历史比较 " + ((r.comparison || {}).status || "—") + G)
    ), m.append(x), r.reason && m.append(b("div", "plain", "阅读理由 · " + r.reason)), r.reading && Object.values(r.reading.fields || {}).some((j) => j && j.text) && m.append(Ce(r.reading, v.version));
    for (const [j, V] of Object.entries(r.relatedness || {}))
      V !== "core" && V !== "legacy" && m.append(b("div", "plain", "关联（" + j + " · " + V + "）"));
    for (const j of r.relevance || []) m.append(b("div", "plain", "关联判断（" + j.id + " · " + j.verdict + "）· " + (j.reason || "")));
    const Q = {};
    for (const j of r.rule_details || []) Q[j.id] = j;
    const se = { satisfied: "满足", violated: "未满足", unknown: "证据不足", not_triggered: "不适用" };
    Object.values(r.questions || {}).forEach((j, V) => {
      (j.requirements || []).forEach((ne, ce) => {
        const ee = "R" + (V + 1) + "." + (ce + 1), be = Q[ee] || {}, we = se[be.verdict] || be.verdict || "—";
        m.append(b("div", "plain " + fe(we), "决定性条件（" + ee + " · " + we + "）· " + ne + (be.reason ? " · " + be.reason : "")));
      });
    }), (r.exclusions || []).forEach((j, V) => {
      const ne = "X" + (V + 1), ce = Q[ne] || {}, ee = { violated: "命中排除", not_triggered: "明确未命中", unknown: "待确认" }[ce.verdict] || ce.verdict || "—";
      m.append(b("div", "plain " + fe(ee), "排除规则（" + ne + " · " + ee + "）· " + j + (ce.reason ? " · " + ce.reason : "")));
    });
    for (const j of r.unresolved_gaps || []) m.append(b("div", "plain v-warn", "待确认 · " + j));
    for (const j of r.facts || []) {
      m.append(b("div", "plain", "原文事实 · " + j.statement));
      for (const V of j.evidence || []) {
        const ne = (V.field || "") + (V.page_index === null || V.page_index === void 0 ? "" : " 第 " + (V.page_index + 1) + " 页"), ce = b("blockquote", null, (V.quote || "").slice(0, 300) + ((V.quote || "").length > 300 ? "…" : "")), ee = b("button", "line-ref", ne);
        ee.onclick = () => t.show(v.title, V.quote, z(v.version, V.page_index, "").href), ce.prepend(ee), m.append(ce);
      }
    }
    const ae = r.comparison || {};
    for (const j of ae.deltas || []) m.append(b("div", "plain", "研究差异 · " + j.rationale));
    for (const j of ae.suggestions || []) m.append(b("div", "plain", "建议 · " + j.text + " · 条件 " + ((j.conditions || []).join("；") || "—") + " · 未知 " + ((j.unknowns || []).join("；") || "—")));
    for (const j of Object.values(r.history || {})) m.append(b("div", "plain", "历史事实 · " + j.statement + " · " + j.version));
    for (const j of (u || []).filter((V) => V.version_id === v.version)) m.append(b("div", "plain", "人工复核 · " + j.action + (j.note ? " · " + j.note : "")));
    for (const j of ["confirm", "exclude", "note", "restore", "retry"]) {
      const V = b("button", null, { confirm: "确认", exclude: "排除", note: "备注", restore: "恢复", retry: "重试" }[j]);
      V.onclick = U(async () => {
        if (j === "retry") {
          const ne = await K(h() + "/retry", "POST", { version_id: v.version });
          xe(ne.run_id), await M(), await d();
        } else {
          const ne = j === "note" ? await Ne("论文备注", v.title || v.version, !0) : null;
          if (j === "note" && !ne) return;
          await K(h() + "/reviews", "POST", { revision_id: f.revision_id, version_id: v.version, action: j, note: ne }), e("message").textContent = "已保存人工复核", await Oe(!0);
        }
      }), m.append(V);
    }
    return m;
  }
  async function Oe(r) {
    const u = h();
    r && (k = 0, e("papers").replaceChildren());
    const v = new URLSearchParams({
      rq_id: e("rq").value,
      decision: e("decision").value,
      priority: e("priority").value,
      include_excluded: e("excluded").checked,
      q: e("search").value.trim(),
      sort: e("sort").value,
      offset: k,
      limit: 20
    });
    for (const T of ["rq_id", "decision", "priority", "q", "sort"]) v.get(T) || v.delete(T);
    const m = await K(u + "/library?" + v), x = new URLSearchParams(location.search).get("paper");
    if (x && !m.items.some((T) => T.paper.version === x)) {
      const T = await K(u + "/library?include_excluded=true&version_id=" + encodeURIComponent(x));
      m.items.push(...T.items);
    }
    !f || u !== h() || (q = m.total, k += m.items.length, i = r ? m.items : [...i, ...m.items], s = m.reviews, o(i.map((T) => ({ id: T.paper.version, title: T.paper.title, status: le(T.decision).textContent, summary: T.reason }))), a(), e("more").hidden = k >= q);
  }
  async function nt() {
    const r = e("deferredPanel");
    if (r.replaceChildren(), !f) return;
    const u = await K("/api/topics/" + f.topic_id + "/deferred");
    r.append(b("h3", null, "延期队列 · " + u.total + " 篇"));
    const v = b("button", null, "再跑一轮");
    if (v.onclick = U(async () => {
      const x = await K(h() + "/runs", "POST", { mode: "live" });
      xe(x.run_id), await M(), await d();
    }), r.append(v), !u.items.length) {
      r.append(b("div", "note", "无延期条目"));
      return;
    }
    const m = b("ul");
    for (const x of u.items) {
      const T = b("li");
      T.append(z(x.version, null, (x.title || x.version) + " ")), T.append(b("span", "note", x.version + " · " + (x.reason || "")));
      const D = b("button", null, "重试这篇");
      D.onclick = U(async () => {
        const G = await K(h() + "/retry", "POST", { version_id: x.version });
        xe(G.run_id), await M(), await d();
      }), T.append(D), m.append(T);
    }
    r.append(m);
  }
  function rt(r) {
    if (!r.config.interval_minutes) return "单次运行 · 本轮结束后需手动启动下一轮";
    const u = r.next_due ? new Date(r.next_due).toLocaleString() : "正在安排";
    return "持续监测 · 每 " + r.config.interval_minutes + " 分钟 · 下次自动运行：" + u;
  }
  async function hn() {
    if (!f) {
      e("estimate").textContent = "", e("schedule").textContent = "";
      return;
    }
    const r = await K("/api/topics/" + f.topic_id + "/estimate");
    e("estimate").textContent = "预计再跑一轮 ≈ " + (r.estimate ? "$" + r.estimate : "—") + "（上限 $" + r.cap + "）· 延期 " + r.deferred_count + " 篇", e("schedule").textContent = rt(f);
  }
  async function Ge(r) {
    xe(r), await d();
    const u = await Hi("/api/runs/" + r + "/brief");
    Vi(u), e("viewBrief").textContent = "收起简报", e("report").scrollIntoView({ behavior: "smooth" });
  }
  async function Je() {
    const r = e("historyPanel");
    if (r.replaceChildren(), !f) return;
    const u = await K("/api/topics/" + f.topic_id + "/history?limit=50");
    if (r.append(b("h3", null, "历史运行 · " + u.total + " 次")), !u.items.length) {
      r.append(b("div", "note", "暂无历史运行"));
      return;
    }
    const v = b("ul");
    for (const m of u.items) {
      const x = m.counts || {}, T = b("li");
      T.append(b("div", null, (m.revision_name || "(未命名)") + " · " + m.mode + " · " + m.status + " · $" + m.cost + " · 请求 " + m.requests + " · 核查 " + (x.verified || 0) + " / 延期 " + (x.deferred || 0) + (x.error ? " / 失败 " + (x.error || 0) : ""))), T.append(b("div", "note", m.started + " → " + (m.ended || "—") + " · " + m.id));
      const D = b("button", null, "查看简报");
      D.onclick = U(() => Ge(m.id)), T.append(D);
      const G = b("button", null, "按此配置再跑一轮");
      G.onclick = U(async () => {
        const se = await K("/api/runs/" + m.id + "/continue", "POST", {});
        xe(se.run_id), await M(), await d(), await Je();
      }), T.append(G);
      const Q = b("button", "danger", "删除本轮记录");
      Q.onclick = U(async () => {
        await Ne("删除本轮记录？", "删除该运行及其条目、事件、请求？不可撤销。") && (await K("/api/runs/" + m.id, "DELETE", {}), y === m.id && xe(null), await M(), await Je(), await nt(), await hn());
      }), T.append(Q), v.append(T);
    }
    r.append(v);
  }
  async function ri() {
    try {
      if (!f) return;
      const u = (await K("/api/topics")).find((x) => x.topic_id === f.topic_id);
      u && (f.next_due = u.next_due, e("schedule").textContent = rt(u));
      const m = (await K("/api/topics/" + f.topic_id + "/runs")).find((x) => x.status === "running");
      if (m && m.id !== y && m.id !== L) {
        L = m.id;
        const x = "定时运行已开始：" + m.id;
        e("notice").hidden = !1, e("notice").textContent = x, "Notification" in window && (Notification.permission === "granted" ? new Notification("PaperWatch", { body: x }) : Notification.permission !== "denied" && Notification.requestPermission()), Kt === "monitor" ? (xe(m.id), await M(), await d()) : await M();
      }
    } catch {
    }
  }
  const gn = /\[([^\]]*)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\\([\\\[\]*_!`|~#])/g;
  function en(r) {
    const u = document.createDocumentFragment();
    let v = 0, m;
    for (gn.lastIndex = 0; m = gn.exec(r); ) {
      if (m.index > v && u.append(document.createTextNode(r.slice(v, m.index))), m[1] !== void 0)
        if (/^https:\/\/arxiv\.org\//.test(m[2])) {
          const x = document.createElement("a");
          x.href = m[2], x.target = "_blank", x.rel = "noopener", x.textContent = m[1], u.append(x);
        } else u.append(document.createTextNode(m[1]));
      else if (m[3] !== void 0) {
        const x = document.createElement("strong");
        x.textContent = m[3], u.append(x);
      } else if (m[4] !== void 0) {
        const x = document.createElement("code");
        x.textContent = m[4], u.append(x);
      } else m[5] !== void 0 && u.append(document.createTextNode(m[5]));
      v = gn.lastIndex;
    }
    return v < r.length && u.append(document.createTextNode(r.slice(v))), u;
  }
  function xl(r) {
    const u = "满足|未满足|证据不足|相反|支持|命中排除|明确未命中|待确认|推荐阅读|待复核|未推荐|高价值|延期|失败|部分完成|已停止|中断", v = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), m = [];
    let x;
    for (; x = v.nextNode(); ) m.push(x);
    for (const T of m) {
      const D = T.parentNode && T.parentNode.nodeName;
      if (D === "A" || D === "CODE") continue;
      const G = T.nodeValue || "", Q = new RegExp("(" + u + ")", "g");
      if (!Q.test(G)) continue;
      const se = document.createDocumentFragment();
      let ae = 0, j;
      for (Q.lastIndex = 0; j = Q.exec(G); )
        j.index > ae && se.append(document.createTextNode(G.slice(ae, j.index))), se.append(b("span", fe(j[1]), j[1])), ae = Q.lastIndex;
      ae < G.length && se.append(document.createTextNode(G.slice(ae))), T.parentNode.replaceChild(se, T);
    }
  }
  function Vi(r, u = e("report")) {
    u.replaceChildren();
    const v = b("nav", "toc");
    v.append(b("strong", null, "目录")), u.append(v);
    let m = null, x = [];
    const T = () => {
      x = [];
    }, D = r.split(/\r?\n/);
    for (let G = 0; G < D.length; G++) {
      const Q = D[G];
      if (Q.trim() === "") {
        T();
        continue;
      }
      if (/^\s*\|.*\|\s*$/.test(Q) && G + 1 < D.length && B.test(D[G + 1])) {
        T();
        const j = b("table"), V = b("thead"), ne = b("tr"), ce = W(Q);
        for (const we of ce) {
          const tn = b("th");
          tn.append(en(we)), ne.append(tn);
        }
        V.append(ne), j.append(V);
        const ee = b("tbody");
        for (G += 2; G < D.length && /^\s*\|.*\|\s*$/.test(D[G]); G++) {
          const we = W(D[G]), tn = b("tr");
          for (let Mt = 0; Mt < ce.length; Mt++) {
            const vn = b("td");
            vn.append(en(we[Mt] || "")), tn.append(vn);
          }
          ee.append(tn);
        }
        G--, j.append(ee);
        const be = b("div", "table-wrap");
        be.append(j), (m || u).append(be);
        continue;
      }
      let se;
      if (se = /^(#{1,3})\s+(.*)$/.exec(Q)) {
        const j = se[1].length, V = se[2];
        if (T(), j === 1) {
          const ne = b("h2");
          ne.append(en(V)), u.append(ne), m = null;
        } else if (j === 2) {
          const ne = document.createElement("details");
          ne.open = !0;
          const ce = document.createElement("summary");
          ce.append(en(V));
          const ee = b("div");
          ne.append(ce, ee), u.append(ne), m = ee;
          const be = b("a", null, V);
          be.href = "#", be.onclick = (we) => {
            we.preventDefault(), ne.open = !0, ne.scrollIntoView({ behavior: "smooth" });
          }, v.append(be);
        } else {
          const ne = b("h4");
          ne.append(en(V)), (m || u).append(ne);
          const ce = b("a", null, "· " + V);
          ce.href = "#", ce.onclick = (ee) => {
            ee.preventDefault(), ne.scrollIntoView({ behavior: "smooth" });
          }, v.append(ce);
        }
        continue;
      }
      if (se = /^(\s*)[-*]\s+(.*)$/.exec(Q)) {
        const j = Math.min(2, Math.floor(se[1].length / 2)), V = se[2];
        if (x.length > j + 1 && (x.length = j + 1), !x[j]) {
          const ce = b("ul");
          (j === 0 ? m || u : x[j - 1] && x[j - 1].lastLi || m || u).append(ce), x[j] = { ul: ce, lastLi: null };
        }
        const ne = b("li");
        ne.append(en(V)), x[j].ul.append(ne), x[j].lastLi = ne;
        continue;
      }
      T();
      const ae = b("div", "plain");
      ae.append(en(Q)), (m || u).append(ae);
    }
    xl(u);
  }
  async function Hi(r) {
    const u = await fetch(r), v = await u.text();
    if (!u.ok) throw Error(v || "HTTP " + u.status);
    return v;
  }
  setInterval(() => {
    Kt === "monitor" && y && d().catch((r) => {
      e("message").textContent = r.message;
    });
  }, 1e3), setInterval(ri, 15e3);
  let Kt = "home", De = "papers", Ks = !1;
  const Cl = { overview: "课题详情", settings: "设置", home: "首页", editor: "课题配置", collections: "资料库", collection: "课题资料库", monitor: "运行监控" };
  function Ws(r) {
    const u = f == null ? void 0 : f.topic_id;
    return r === "overview" ? "/topics/" + u + "/overview" : r === "settings" ? "/settings" : r === "editor" ? u ? "/topics/" + u + "/edit" : "/topics/new" : r === "collection" ? "/topics/" + u + "/library/" + De : r === "monitor" ? u ? "/topics/" + u + "/monitor" : "/monitor" : r === "collections" ? "/library" : "/home";
  }
  function ft(r, u = !0) {
    clearTimeout(kn), In++, u && location.pathname !== Ws(r) && Qt.push(Ws(r)), Kt = r, Ki(), r === "settings" && $i();
    for (const v of ["home", "collections", "editor", "monitor", "settings", "overview"]) e(v).hidden = v !== r;
    e("topicPicker").hidden = r !== "monitor", e("libraryNav").hidden = r !== "collection", e("openImport").hidden = r !== "collection" || De !== "notes", e("libraryName").textContent = (f == null ? void 0 : f.config.name) || "资料库", e("editorTitle").textContent = f ? "修改课题配置" : "创建课题", e("paperPanel").hidden = r !== "collection" || De !== "papers", e("notesSection").hidden = r !== "collection" || De !== "notes", e("qaPanel").hidden = r !== "collection" || De !== "qa", e("meetingsPanel").hidden = r !== "collection" || De !== "meetings", e("meetingsTab").classList.toggle("active", De === "meetings"), e("qaTab").classList.toggle("active", De === "qa"), e("notesTab").classList.toggle("active", De === "notes"), e("papersTab").classList.toggle("active", De === "papers"), document.querySelectorAll("aside [data-page]").forEach((v) => v.classList.toggle("active", v.dataset.page === ({ collection: "collections", editor: "home", overview: "home" }[r] || r))), e("crumb").textContent = "工作台　/　" + Cl[r], window.scrollTo(0, 0);
  }
  async function El() {
    const r = f, u = r.config, v = e("overview"), m = b("header"), x = b("button", null, "修改配置");
    x.onclick = U(() => it(r.topic_id, "editor")), m.append(b("h1", null, u.name), x), v.replaceChildren(m, b("p", null, u.intent)), u.background && v.append(b("h2", null, "研究背景"), b("p", null, u.background));
    const T = b("ul");
    for (const ee of u.questions) T.append(b("li", null, ee.text));
    v.append(b("h2", null, "研究问题"), T);
    const D = b("details");
    D.append(b("summary", null, "研究设置"));
    for (const [ee, be] of [["分类范围", u.categories.join("、") || "全部"], ["种子版本", u.seeds.join("、") || "无"], ["回看天数", u.lookback_days], ["每轮预算", "$" + u.max_cost]])
      D.append(b("p", null, ee + " · " + be));
    v.append(D, b("h2", null, "监测进展"), b("p", null, rt(r)));
    const G = b("button", null, "查看运行");
    G.onclick = U(() => it(r.topic_id, "monitor")), v.append(G);
    const Q = h(), [se, ae, j] = await Promise.all([K(Q + "/runs"), K(Q + "/library?limit=1&include_excluded=true"), K(Q + "/documents")]);
    if (f !== r || Kt !== "overview") return;
    se.length && v.append(b("p", null, "最近一轮 · " + Ri(se[0].status) + " · " + new Date(se[0].ended || se[0].started).toLocaleString())), v.append(b("h2", null, "课题资料库"));
    for (const [ee, be] of [["papers", "论文（" + ae.total + "）"], ["notes", "资料（" + j.length + "）"], ["qa", "课题问答"], ["meetings", "组会简报"]]) {
      const we = b("a", "overview-tab", be);
      we.href = "/topics/" + r.topic_id + "/library/" + ee, v.append(we);
    }
    v.append(b("h2", null, "最近研究简报"));
    const V = se.find((ee) => ["completed", "partial"].includes(ee.status));
    if (!V) {
      v.append(b("p", "note", "尚未生成研究简报"));
      return;
    }
    const ne = await Hi("/api/runs/" + V.id + "/brief");
    if (f !== r || Kt !== "overview") return;
    const ce = b("div");
    v.append(ce), Vi(ne, ce);
  }
  async function it(r, u, v = "papers", m = !0) {
    e("topic").value = r, await $(), De = v, ft(u, m), u === "editor" && !f && tt(), u === "overview" && await El(), u === "collection" && (v === "notes" ? await We() : v === "qa" ? await Ui() : v === "meetings" ? await mn() : await Oe(!0)), u === "monitor" && e("runs").options.length > 1 && (xe(e("runs").options[1].value), e("runs").value = y, await d());
  }
  document.addEventListener("click", (r) => {
    for (const u of document.querySelectorAll("#topicCards .topic-more[open]"))
      u.contains(r.target) || (u.open = !1);
  }), document.addEventListener("keydown", (r) => {
    if (r.key !== "Escape") return;
    const u = document.querySelector("#topicCards .topic-more[open]");
    u && (u.open = !1, u.querySelector("summary").focus());
  });
  function Gs(r) {
    if (!r.open) return;
    const u = r.querySelector(".topic-menu"), v = r.getBoundingClientRect(), m = v.right + u.offsetWidth + 12 > document.documentElement.clientWidth;
    u.classList.toggle("below", m), u.classList.toggle("above", (m ? v.bottom : v.top) + u.offsetHeight > window.innerHeight && v.top >= u.offsetHeight);
  }
  window.addEventListener("resize", () => document.querySelectorAll(".topic-more[open]").forEach(Gs));
  function Sl() {
    for (const [u, v] of [["topicCards", "home"], ["collectionCards", "collections"]]) {
      const m = e(u);
      m.replaceChildren(), p.length || m.append(b("p", "card", "暂无课题，请先在首页创建课题。"));
      for (const x of p) {
        let Q = function(ae, j, V, ne = G) {
          const ce = b("button", V, ae);
          ce.onclick = U(j), ne.append(ce);
        };
        var r = Q;
        const T = b("article", "card row"), D = b("a"), G = b("div");
        D.append(b("h3", null, x.config.name), b("small", null, x.config.intent));
        const se = v === "home";
        if (D.href = "/topics/" + x.topic_id + (se ? "/overview" : "/library/papers"), D.className = "topic-overview-link", D.setAttribute("aria-label", (se ? "查看详情：" : "查看资料库：") + x.config.name), D.onclick = (ae) => {
          ae.ctrlKey || ae.metaKey || ae.shiftKey || ae.altKey || (ae.preventDefault(), U(() => it(x.topic_id, se ? "overview" : "collection"))());
        }, T.append(D), se) {
          G.className = "topic-actions", Q("查看运行", () => it(x.topic_id, "monitor"), "primary"), T.className = "card home-topic";
          const ae = b("details", "topic-more"), j = b("summary", null, "⋯"), V = b("div", "topic-menu");
          j.setAttribute("aria-label", "更多操作"), j.title = "更多操作", ae.append(j, V), G.append(ae), ae.ontoggle = () => Gs(ae), V.onclick = () => {
            ae.open = !1;
          }, Q("组会简报", () => it(x.topic_id, "collection", "meetings"), null, V), Q("课题问答", () => it(x.topic_id, "collection", "qa"), null, V), Q("修改配置", () => it(x.topic_id, "editor"), null, V), Q("删除课题", () => R(x), "danger", V), T.append(G);
        }
        m.append(T);
      }
    }
  }
  document.querySelectorAll("[data-page]").forEach((r) => r.onclick = U(async () => {
    if (r.dataset.page === "monitor" && p.length) {
      await it((f == null ? void 0 : f.topic_id) || p[0].topic_id, "monitor");
      return;
    }
    ft(r.dataset.page);
  })), e("newTopic").onclick = U(() => it("", "editor")), e("topic").onchange = U(() => it(e("topic").value, "monitor")), e("papersTab").onclick = U(async () => {
    De = "papers", ft("collection"), await Oe(!0);
  }), e("notesTab").onclick = U(async () => {
    De = "notes", ft("collection"), await We();
  }), e("qaTab").onclick = U(async () => {
    De = "qa", ft("collection"), await Ui();
  }), e("meetingsTab").onclick = U(async () => {
    De = "meetings", ft("collection"), await mn();
  });
  let kn, In = 0;
  function Al(r) {
    const u = b("article", "card"), v = new Date(r.due).toLocaleString();
    if (u.append(b("h3", null, v + " · " + (r.delivered ? "已交付" : "待交付"))), !r.delivered) {
      u.append(b("p", null, "最多推荐 " + r.max_papers + " 篇"));
      const m = b("button", null, "取消计划"), x = f.topic_id;
      return m.onclick = U(async () => {
        await K("/api/topics/" + x + "/meeting-briefs/" + r.id, "DELETE", {}), (f == null ? void 0 : f.topic_id) === x && !e("meetingsPanel").hidden && await mn();
      }), u.append(m), u;
    }
    u.append(b("p", null, r.content.summary + " 生成于 " + new Date(r.delivered).toLocaleString()));
    for (const m of r.content.papers) {
      if (u.append(
        b("h4", null, m.title),
        b("p", null, "研究问题 · " + m.questions.join(" / ")),
        b("p", null, "入选依据 · " + m.reason)
      ), m.source_url) {
        const T = b("a", null, "查看资料原文");
        T.href = m.source_url, u.append(T);
      } else u.append(z(m.version, m.page_index, m.page_index == null ? "先读摘要" : "先读第 " + (m.page_index + 1) + " 页"));
      const x = b("button", null, "查看原文摘录");
      x.onclick = () => t.show(m.title, m.quote, m.source_url || z(m.version, m.page_index, "").href), u.append(x);
    }
    return u;
  }
  async function mn() {
    const r = f == null ? void 0 : f.topic_id, u = ++In;
    if (clearTimeout(kn), !!r)
      try {
        const v = await K("/api/topics/" + r + "/meeting-briefs");
        if (u !== In) return;
        e("meetingList").replaceChildren(...v.map(Al)), v.length || e("meetingList").append(b("p", "note", "尚未安排组会简报。"));
        const m = v.filter((x) => !x.delivered);
        if (m.length) {
          const x = Math.min(...m.map((T) => new Date(T.due).getTime() - Date.now()));
          kn = setTimeout(mn, Math.max(3e3, Math.min(x, 36e5)));
        }
      } catch (v) {
        if (u !== In) return;
        e("meetingStatus").textContent = v.message, kn = setTimeout(mn, 1e4);
      }
  }
  e("meetingForm").onsubmit = async (r) => {
    r.preventDefault();
    const u = f == null ? void 0 : f.topic_id;
    if (u) {
      e("meetingSave").disabled = !0;
      try {
        await K("/api/topics/" + u + "/meeting-briefs", "POST", {
          due: new Date(e("meetingDue").value).toISOString(),
          max_papers: Number(e("meetingMax").value)
        }), (f == null ? void 0 : f.topic_id) === u && !e("meetingsPanel").hidden && (e("meetingStatus").textContent = "已安排交付。", await mn());
      } catch (v) {
        (f == null ? void 0 : f.topic_id) === u && (e("meetingStatus").textContent = v.message);
      } finally {
        e("meetingSave").disabled = !1;
      }
    }
  };
  const li = /* @__PURE__ */ new Set();
  let Js = 0;
  function Tl(r) {
    const u = b("article", "card"), v = r.answer;
    if (u.append(b("h3", null, r.question)), !v) {
      const m = { running: "正在作答", error: "作答失败", cancelled: "已取消", interrupted: "运行中断" };
      return u.append(b("p", null, r.error || m[r.status] || r.status)), u;
    }
    u.append(b("strong", null, { answered: "有证据支持", conflict: "来源结论有分歧", insufficient: "证据不足" }[v.status]));
    for (const m of v.points) {
      u.append(b("p", null, m.text));
      for (const x of m.citations) {
        const T = b("details"), D = x.page ? "第 " + x.page + " 页" : x.source_url.startsWith("/") ? "资料原文" : x.field === "title" ? "标题" : "摘要";
        T.append(b("summary", null, x.title + " · " + D), b("blockquote", null, x.quote));
        const G = b("a", null, "打开论文原文");
        G.href = x.source_url, G.target = "_blank", G.rel = "noopener noreferrer";
        const Q = b("button", null, x.title + " · " + D);
        Q.onclick = () => t.show(Q.textContent, x.quote, x.source_url), u.append(Q);
      }
    }
    return v.gap && u.append(b("p", null, v.gap)), u.append(b("small", null, "模型请求 " + r.requests + " 次 · 估算费用 $" + r.cost)), u;
  }
  async function Ui() {
    const r = f == null ? void 0 : f.topic_id, u = ++Js;
    if (!r) return;
    e("qaSubmit").disabled = li.has(r);
    const v = await K("/api/topics/" + r + "/qa");
    u !== Js || (f == null ? void 0 : f.topic_id) !== r || (e("qaAnswers").replaceChildren(...v.map(Tl)), v.length || e("qaAnswers").append(b("p", "note", "当前课题配置还没有问答记录。")));
  }
  e("qaForm").onsubmit = async (r) => {
    r.preventDefault();
    const u = f == null ? void 0 : f.topic_id, v = e("qaQuestion").value.trim();
    if (!(!u || !v || li.has(u))) {
      li.add(u), e("qaSubmit").disabled = !0, e("qaStatus").textContent = "正在检索论文并核对引用…";
      try {
        await K("/api/topics/" + u + "/qa", "POST", { question: v, budget: e("qaBudget").value }), (f == null ? void 0 : f.topic_id) === u && (e("qaQuestion").value = "", e("qaStatus").textContent = "问答已保存。");
      } catch (m) {
        (f == null ? void 0 : f.topic_id) === u && (e("qaStatus").textContent = m.message);
      } finally {
        if (li.delete(u), (f == null ? void 0 : f.topic_id) === u) {
          e("qaSubmit").disabled = !1;
          try {
            await Ui();
          } catch (m) {
            e("qaStatus").textContent = m.message;
          }
        }
      }
    }
  };
  function Rl(r) {
    const u = e("reviewItems");
    u.replaceChildren(b("p", null, r.name));
    for (const x of r.questions) u.append(b("p", null, x.rq_id + " · " + x.text));
    const v = r.pending_confirmations || [], m = [];
    for (const x of v) {
      const T = b("fieldset"), D = b("input"), G = [];
      T.append(b("legend", null, x)), D.hidden = !0, D.placeholder = "填写回答", D.maxLength = 300, D.setAttribute("aria-label", "其他回答");
      for (const se of ["确认", "否认", "其他回答"]) {
        const ae = b("label", "choice"), j = b("input");
        j.type = "radio", j.name = "answer" + m.length, j.value = se, j.required = !0, j.onchange = () => {
          D.hidden = se !== "其他回答", D.required = !D.hidden, D.hidden || D.focus();
        }, ae.append(j, document.createTextNode(se)), T.append(ae), G.push(j);
      }
      const Q = Object.hasOwn(X, x) ? X[x] : null;
      if (Q) {
        for (const se of G) se.checked = se.value === Q.choice;
        D.value = Q.text, D.hidden = Q.choice !== "其他回答", D.required = !D.hidden;
      }
      T.oninput = () => {
        var se;
        X = { ...X, [x]: { choice: (se = G.find((ae) => ae.checked)) == null ? void 0 : se.value, text: D.value } }, oe();
      }, T.append(D), u.append(T), m.push({ question: x, choices: G, answer: D });
    }
    v.length || u.append(b("p", null, "当前配置没有待确认项。")), e("reviewCost").textContent = (r.interval_minutes ? "持续监测：每 " + r.interval_minutes + " 分钟运行一轮，保存后生效。" : "单次运行。") + "每轮费用上限 $" + r.max_cost, e("reviewDialog").showModal(), e("revise").onclick = () => e("reviewDialog").close(), e("reviewForm").onsubmit = async (x) => {
      x.preventDefault();
      const T = x.submitter;
      T.disabled = !0, m.length && (r.clarifications = m.map(({ question: D, choices: G, answer: Q }) => {
        const se = G.find((ae) => ae.checked).value;
        return { question: D, answer: se === "其他回答" ? Q.value.trim() : se };
      })), r.pending_confirmations = [];
      try {
        await S(r, T.value === "start");
      } catch (D) {
        e("message").textContent = D.message;
      } finally {
        T.disabled = !1, e("reviewDialog").close();
      }
    };
  }
  let Wt;
  function $i() {
    const r = Wt.nickname || Wt.email;
    e("displayName").textContent = r, e("accountMenuButton").title = r, e("avatar").textContent = Array.from(r)[0].toLocaleUpperCase(), e("profileEmail").value = Wt.email;
    for (const u of ["nickname", "affiliation", "interests"]) e(u).value = Wt[u];
  }
  function Ki() {
    e("accountMenu").hidden = !0, e("accountMenuButton").setAttribute("aria-expanded", "false");
  }
  e("accountMenuButton").onclick = () => {
    const r = e("accountMenu");
    r.hidden = !r.hidden, e("accountMenuButton").setAttribute("aria-expanded", String(!r.hidden));
  }, document.addEventListener("click", (r) => {
    r.target.closest(".account-box") || Ki();
  }), document.addEventListener("keydown", (r) => {
    r.key === "Escape" && !e("accountMenu").hidden && (Ki(), e("accountMenuButton").focus());
  }), e("openPassword").onclick = () => {
    e("message").textContent = "", e("passwordDialog").showModal();
  }, e("cancelPassword").onclick = () => e("passwordDialog").close(), e("passwordDialog").onclose = () => {
    e("passwordForm").reset(), e("passwordStatus").textContent = "";
  }, e("passwordDialog").oncancel = (r) => {
    e("cancelPassword").disabled && r.preventDefault();
  }, e("passwordForm").onsubmit = async (r) => {
    r.preventDefault();
    const u = r.currentTarget, v = r.submitter, m = e("passwordStatus"), { current_password: x, new_password: T, confirmation: D } = Object.fromEntries(new FormData(u));
    if (T !== D) {
      m.textContent = "两次输入的新密码不一致", u.elements.confirmation.focus();
      return;
    }
    v.disabled = !0, e("cancelPassword").disabled = !0;
    try {
      await K("/api/account/password", "PUT", { current_password: x, new_password: T }), e("passwordDialog").close(), e("message").textContent = "密码已更新";
    } catch (G) {
      m.textContent = G.message;
    } finally {
      v.disabled = !1, e("cancelPassword").disabled = !1;
    }
  }, e("profileForm").onsubmit = async (r) => {
    r.preventDefault();
    try {
      Wt = await K("/api/account/profile", "PUT", { nickname: e("nickname").value, affiliation: e("affiliation").value, interests: e("interests").value }), $i(), e("message").textContent = "资料已保存";
    } catch (u) {
      e("message").textContent = u.message;
    }
  }, e("deleteAccount").onclick = () => {
    e("deletionForm").reset(), e("deletionError").textContent = "", e("deletionDialog").showModal();
  }, e("cancelDeletion").onclick = () => e("deletionDialog").close(), e("deletionForm").onsubmit = async (r) => {
    r.preventDefault();
    const u = r.submitter;
    u.disabled = !0;
    try {
      await K("/api/account", "DELETE", { password: e("deletionPassword").value }), je(), location.replace("/login");
    } catch (v) {
      e("deletionError").textContent = v.message;
    } finally {
      u.disabled = !1;
    }
  };
  let ai = !1, Wi = !1;
  function Gi(r, u = !0) {
    const v = r ? "/register" : "/login";
    u && location.pathname !== v && Qt.push(v + location.search), Ks = r, e("accountError").textContent = "", e("loginTab").classList.toggle("active", !r), e("registerTab").classList.toggle("active", r), e("accountTitle").textContent = r ? "注册" : "登录", e("accountHint").textContent = r ? ai ? "" : "注册后可管理本机已有的课题与资料。" : ai ? "" : "首次使用？请选择注册创建工作区账号。", e("password").autocomplete = r ? "new-password" : "current-password", e("accountSubmit").textContent = r ? "注册并进入" : "登录", e("accountSubmit").disabled = r && ai;
  }
  e("loginTab").onclick = () => Gi(!1), e("registerTab").onclick = () => Gi(!0);
  async function Pl() {
    const r = location.pathname, u = r.match(/^\/topics\/([^/]+)\/(edit|overview|monitor|library\/(papers|notes|qa|meetings))$/);
    if (u && p.some((v) => v.topic_id === u[1])) {
      await it(u[1], u[2] === "edit" ? "editor" : u[2] === "overview" ? "overview" : u[2] === "monitor" ? "monitor" : "collection", u[3] || "papers", !1);
      return;
    }
    if (r === "/topics/new") {
      await it("", "editor", "papers", !1);
      return;
    }
    if (r === "/settings") {
      ft("settings", !1);
      return;
    }
    if (r === "/library") {
      ft("collections", !1);
      return;
    }
    if (r === "/monitor") {
      await it("", "monitor", "papers", !1);
      return;
    }
    r !== "/home" && await Qt.replace("/home"), ft("home", !1);
  }
  async function Ji() {
    e("passwordDialog").open && e("passwordDialog").close(), e("deletionDialog").open && e("deletionDialog").close(), e("reviewDialog").open && e("reviewDialog").close();
    const r = await K("/api/account/status");
    ai = r.registered, e("shell").hidden = !r.authenticated, e("auth").hidden = r.authenticated;
    const u = ["/login", "/register"].includes(location.pathname);
    if (r.authenticated) {
      if (u) {
        const v = new URLSearchParams(location.search).get("next");
        await Qt.replace(v && /^\/(settings|home|monitor|library|topics\/[a-z0-9/-]+)$/.test(v) ? v : "/home");
      }
      Wt = await K("/api/account/profile"), $i(), await ut(), await Pl();
      return;
    }
    u || await Qt.replace("/login" + (location.pathname === "/" ? "" : "?next=" + encodeURIComponent(location.pathname))), Gi(location.pathname === "/register", !1);
  }
  let zs = Promise.resolve();
  window.addEventListener("popstate", () => {
    zs = zs.then(Ji).catch((r) => {
      e("message").textContent = r.message;
    });
  }), e("accountForm").onsubmit = async (r) => {
    r.preventDefault(), e("accountSubmit").disabled = !0;
    try {
      await K("/api/account/" + (Ks ? "register" : "login"), "POST", { email: e("email").value, password: e("password").value }), e("password").value = "", await Ji();
    } catch (u) {
      e("accountError").textContent = u.message;
    } finally {
      e("accountSubmit").disabled = !1;
    }
  }, e("logout").onclick = U(async () => {
    Wi = !0;
    try {
      await K("/api/account/logout", "POST", {}), je(), location.replace("/login");
    } catch (r) {
      throw Wi = !1, r;
    }
  }), Ji().catch((r) => {
    document.body.textContent = "工作台加载失败：" + r.message;
  });
}
async function Wf() {
  const e = oi({ render: () => lt(wl) });
  e.use(Qt), await Qt.isReady(), e.mount("#app"), await Mi(), Kf();
}
Wf();
