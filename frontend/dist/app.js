/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Is(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const qe = {}, vn = [], Ht = () => {
}, pr = () => !1, Mi = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), $i = (e) => e.startsWith("onUpdate:"), Ge = Object.assign, Ms = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Qa = Object.prototype.hasOwnProperty, xe = (e, t) => Qa.call(e, t), de = Array.isArray, cn = (e) => Nn(e) === "[object Map]", kn = (e) => Nn(e) === "[object Set]", po = (e) => Nn(e) === "[object Date]", ge = (e) => typeof e == "function", Be = (e) => typeof e == "string", Wt = (e) => typeof e == "symbol", ke = (e) => e !== null && typeof e == "object", hr = (e) => (ke(e) || ge(e)) && ge(e.then) && ge(e.catch), mr = Object.prototype.toString, Nn = (e) => mr.call(e), Xa = (e) => Nn(e).slice(8, -1), gr = (e) => Nn(e) === "[object Object]", $s = (e) => Be(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Vn = /* @__PURE__ */ Is(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Ya = 1e4, Li = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((s) => {
    const o = t[s];
    return o !== void 0 ? o : (++n > Ya && (t = /* @__PURE__ */ Object.create(null), n = 1), t[s] = e(s));
  });
}, Za = /-\w/g, Nt = /* @__PURE__ */ Li((e) => e.replace(Za, (t) => t.slice(1).toUpperCase())), el = /\B([A-Z])/g, wn = /* @__PURE__ */ Li(
  (e) => e.replace(el, "-$1").toLowerCase()
), vr = /* @__PURE__ */ Li((e) => e.charAt(0).toUpperCase() + e.slice(1)), is = /* @__PURE__ */ Li((e) => e ? `on${vr(e)}` : ""), Ut = (e, t) => !Object.is(e, t), xi = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, _r = (e, t, n, s = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: s,
    value: n
  });
}, Ls = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let ho;
const Fi = () => ho || (ho = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Fs(e) {
  if (de(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const s = e[n], o = Be(s) ? sl(s) : Fs(s);
      if (o)
        for (const a in o)
          t[a] = o[a];
    }
    return t;
  } else if (Be(e) || ke(e))
    return e;
}
const tl = /;(?![^(]*\))/g, nl = /:([^]+)/, il = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function sl(e) {
  const t = {};
  return e.replace(il, (n) => n.startsWith("/*") ? "" : n).split(tl).forEach((n) => {
    if (n) {
      const s = n.split(nl);
      s.length > 1 && (t[s[0].trim()] = s[1].trim());
    }
  }), t;
}
function js(e) {
  let t = "";
  if (Be(e))
    t = e;
  else if (de(e))
    for (let n = 0; n < e.length; n++) {
      const s = js(e[n]);
      s && (t += s + " ");
    }
  else if (ke(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const ol = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", rl = /* @__PURE__ */ Is(ol);
function yr(e) {
  return !!e || e === "";
}
function al(e, t, n) {
  if (e.length !== t.length) return !1;
  let s = !0;
  for (let o = 0; s && o < e.length; o++)
    s = Dn(e[o], t[o], n);
  return s;
}
function mo(e, t, n) {
  if (e.size !== t.size) return !1;
  const s = Array.from(t), o = new Uint8Array(s.length);
  for (const a of e) {
    let l = -1;
    for (let d = 0; d < s.length; d++)
      if (!o[d] && Dn(a, s[d], n)) {
        l = d;
        break;
      }
    if (l < 0) return !1;
    o[l] = 1;
  }
  return !0;
}
function ll(e, t, n) {
  let s = cn(e), o = cn(t);
  if (s || o || (s = kn(e), o = kn(t), s || o))
    return s && o ? mo(e, t, n) : !1;
  const a = Object.keys(e).length, l = Object.keys(t).length;
  if (a !== l)
    return !1;
  for (const d in e) {
    const p = xe(e, d), _ = xe(t, d);
    if (p && !_ || !p && _ || !Dn(e[d], t[d], n))
      return !1;
  }
  return vo(e) === vo(t);
}
function go(e, t, n, s) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [o, a] = n;
  if (o.has(e) || a.has(t))
    return o.get(e) === t && a.get(t) === e;
  o.set(e, t), a.set(t, e);
  const l = s(e, t, n);
  return o.delete(e), a.delete(t), l;
}
function Dn(e, t, n) {
  if (e === t) return !0;
  let s = po(e), o = po(t);
  return s || o ? s && o ? e.getTime() === t.getTime() : !1 : (s = Wt(e), o = Wt(t), s || o ? e === t : (s = de(e), o = de(t), s || o ? s && o ? go(e, t, n, al) : !1 : (s = ke(e), o = ke(t), s || o ? !s || !o ? !1 : go(e, t, n, ll) : String(e) === String(t))));
}
function br(e, t) {
  return e.findIndex((n) => Dn(n, t));
}
function vo(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Nn(e) : String(e);
}
const wr = (e) => !!(e && e.__v_isRef === !0), S = (e) => Be(e) ? e : e == null ? "" : de(e) || ke(e) && (e.toString === mr || !ge(e.toString)) ? wr(e) ? S(e.value) : JSON.stringify(e, xr, 2) : String(e), xr = (e, t) => wr(t) ? xr(e, t.value) : cn(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [s, o], a) => (n[ss(s, a) + " =>"] = o, n),
    {}
  )
} : kn(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => ss(n))
} : Wt(t) ? ss(t) : ke(t) && !de(t) && !gr(t) ? String(t) : t, ss = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Wt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Xe;
class cl {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && Xe && (Xe.active ? (this.parent = Xe, this.index = (Xe.scopes || (Xe.scopes = [])).push(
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
        const s = this.scopes.slice();
        for (t = 0, n = s.length; t < n; t++)
          s[t].pause();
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
        const o = this.scopes.slice();
        for (t = 0, n = o.length; t < n; t++)
          o[t].resume();
      }
      const s = this.effects.slice();
      for (t = 0, n = s.length; t < n; t++)
        s[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = Xe;
      try {
        return Xe = this, t();
      } finally {
        Xe = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Xe, Xe = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Xe === this)
        Xe = this.prevScope;
      else {
        let t = Xe;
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
      let n, s;
      for (n = 0, s = this.effects.length; n < s; n++)
        this.effects[n].stop();
      for (this.effects.length = 0, n = 0, s = this.cleanups.length; n < s; n++)
        this.cleanups[n]();
      if (this.cleanups.length = 0, this.scopes) {
        const o = this.scopes.slice();
        for (n = 0, s = o.length; n < s; n++)
          o[n].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const o = this.parent.scopes.pop();
        o && o !== this && (this.parent.scopes[this.index] = o, o.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function ul() {
  return Xe;
}
let Oe;
const os = /* @__PURE__ */ new WeakSet();
class Cr {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Xe && (Xe.active ? Xe.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, os.has(this) && (os.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Er(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, _o(this), Rr(this);
    const t = Oe, n = Dt;
    Oe = this, Dt = !0;
    try {
      return this.fn();
    } finally {
      Tr(this), Oe = t, Dt = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Us(t);
      this.deps = this.depsTail = void 0, _o(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? os.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    bs(this) && this.run();
  }
  get dirty() {
    return bs(this);
  }
}
let Sr = 0, Un, Hn;
function Er(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Hn, Hn = e;
    return;
  }
  e.next = Un, Un = e;
}
function Bs() {
  Sr++;
}
function Vs() {
  if (--Sr > 0)
    return;
  if (Hn) {
    let t = Hn;
    for (Hn = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Un; ) {
    let t = Un;
    for (Un = void 0; t; ) {
      const n = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (s) {
          e || (e = s);
        }
      t = n;
    }
  }
  if (e) throw e;
}
function Rr(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Tr(e) {
  let t, n = e.depsTail, s = n;
  for (; s; ) {
    const o = s.prevDep;
    s.version === -1 ? (s === n && (n = o), Us(s), dl(s)) : t = s, s.dep.activeLink = s.prevActiveLink, s.prevActiveLink = void 0, s = o;
  }
  e.deps = t, e.depsTail = n;
}
function bs(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Ar(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Ar(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Yn) || (e.globalVersion = Yn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !bs(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = Oe, s = Dt;
  Oe = e, Dt = !0;
  try {
    Rr(e);
    const o = e.fn(e._value);
    (t.version === 0 || Ut(o, e._value)) && (e.flags |= 128, e._value = o, t.version++);
  } catch (o) {
    throw t.version++, o;
  } finally {
    Oe = n, Dt = s, Tr(e), e.flags &= -3;
  }
}
function Us(e, t = !1) {
  const { dep: n, prevSub: s, nextSub: o } = e;
  if (s && (s.nextSub = o, e.prevSub = void 0), o && (o.prevSub = s, e.nextSub = void 0), n.subs === e && (n.subs = s, !s && n.computed)) {
    n.computed.flags &= -5;
    for (let a = n.computed.deps; a; a = a.nextDep)
      Us(a, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function dl(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let Dt = !0;
const kr = [];
function Kt() {
  kr.push(Dt), Dt = !1;
}
function Gt() {
  const e = kr.pop();
  Dt = e === void 0 ? !0 : e;
}
function _o(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = Oe;
    Oe = void 0;
    try {
      t();
    } finally {
      Oe = n;
    }
  }
}
let Yn = 0;
class fl {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Hs {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!Oe || !Dt || Oe === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== Oe)
      n = this.activeLink = new fl(Oe, this), Oe.deps ? (n.prevDep = Oe.depsTail, Oe.depsTail.nextDep = n, Oe.depsTail = n) : Oe.deps = Oe.depsTail = n, Pr(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const s = n.nextDep;
      s.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = s), n.prevDep = Oe.depsTail, n.nextDep = void 0, Oe.depsTail.nextDep = n, Oe.depsTail = n, Oe.deps === n && (Oe.deps = s);
    }
    return n;
  }
  trigger(t) {
    this.version++, Yn++, this.notify(t);
  }
  notify(t) {
    Bs();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Vs();
    }
  }
}
function Pr(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let s = t.deps; s; s = s.nextDep)
        Pr(s);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const ws = /* @__PURE__ */ new WeakMap(), yn = /* @__PURE__ */ Symbol(
  ""
), xs = /* @__PURE__ */ Symbol(
  ""
), Zn = /* @__PURE__ */ Symbol(
  ""
);
function nt(e, t, n) {
  if (Dt && Oe) {
    let s = ws.get(e);
    s || ws.set(e, s = /* @__PURE__ */ new Map());
    let o = s.get(n);
    o || (s.set(n, o = new Hs()), o.map = s, o.key = n), o.track();
  }
}
function Zt(e, t, n, s, o, a) {
  const l = ws.get(e);
  if (!l) {
    Yn++;
    return;
  }
  const d = (p) => {
    p && p.trigger();
  };
  if (Bs(), t === "clear")
    l.forEach(d);
  else {
    const p = de(e), _ = p && $s(n);
    if (p && n === "length") {
      const c = Number(s);
      l.forEach((v, E) => {
        (E === "length" || E === Zn || !Wt(E) && E >= c) && d(v);
      });
    } else
      switch ((n !== void 0 || l.has(void 0)) && d(l.get(n)), _ && d(l.get(Zn)), t) {
        case "add":
          p ? _ && d(l.get("length")) : (d(l.get(yn)), cn(e) && d(l.get(xs)));
          break;
        case "delete":
          p || (d(l.get(yn)), cn(e) && d(l.get(xs)));
          break;
        case "set":
          cn(e) && d(l.get(yn));
          break;
      }
  }
  Vs();
}
function Sn(e) {
  const t = /* @__PURE__ */ Ae(e);
  return t === e || (nt(t, "iterate", Zn), /* @__PURE__ */ St(e)) ? t : /* @__PURE__ */ Jt(e) ? /* @__PURE__ */ un(e) ? t.map((n) => dn(Et(n))) : t.map(dn) : t.map(Et);
}
function ji(e) {
  return nt(e = /* @__PURE__ */ Ae(e), "iterate", Zn), e;
}
function jt(e, t) {
  return /* @__PURE__ */ Jt(e) ? dn(/* @__PURE__ */ un(e) ? Et(t) : t) : Et(t);
}
const pl = {
  __proto__: null,
  [Symbol.iterator]() {
    return rs(this, Symbol.iterator, (e) => jt(this, e));
  },
  concat(...e) {
    return Sn(this).concat(
      ...e.map((t) => de(t) ? Sn(t) : t)
    );
  },
  entries() {
    return rs(this, "entries", (e) => (e[1] = jt(this, e[1]), e));
  },
  every(e, t) {
    return zt(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return zt(
      this,
      "filter",
      e,
      t,
      (n) => n.map((s) => jt(this, s)),
      arguments
    );
  },
  find(e, t) {
    return zt(
      this,
      "find",
      e,
      t,
      (n) => jt(this, n),
      arguments
    );
  },
  findIndex(e, t) {
    return zt(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return zt(
      this,
      "findLast",
      e,
      t,
      (n) => jt(this, n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return zt(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return zt(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return as(this, "includes", e);
  },
  indexOf(...e) {
    return as(this, "indexOf", e);
  },
  join(e) {
    return Sn(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return as(this, "lastIndexOf", e);
  },
  map(e, t) {
    return zt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return $n(this, "pop");
  },
  push(...e) {
    return $n(this, "push", e);
  },
  reduce(e, ...t) {
    return bo(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return bo(this, "reduceRight", e, t);
  },
  shift() {
    return $n(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return zt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return $n(this, "splice", e);
  },
  toReversed() {
    return Sn(this).toReversed();
  },
  toSorted(e) {
    return Sn(this).toSorted(e);
  },
  toSpliced(...e) {
    return Sn(this).toSpliced(...e);
  },
  unshift(...e) {
    return $n(this, "unshift", e);
  },
  values() {
    return rs(this, "values", (e) => jt(this, e));
  }
};
function rs(e, t, n) {
  const s = ji(e), o = s[t], a = o.call(s);
  if (s !== e && !/* @__PURE__ */ St(e)) {
    if (a[Symbol.toStringTag] === "Array Iterator") {
      const l = Object.create(Object.getPrototypeOf(a));
      return l.next = () => yo(a.next(), n), o !== qr[t] && Object.defineProperties(l, {
        return: {
          get() {
            const d = a.return;
            return typeof d == "function" ? d.bind(a) : d;
          }
        },
        throw: {
          get() {
            const d = a.throw;
            return typeof d == "function" ? d.bind(a) : d;
          }
        }
      }), l;
    }
    a._next = a.next, a.next = () => yo(a._next(), n);
  }
  return a;
}
function yo(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const qr = Array.prototype;
function zt(e, t, n, s, o, a) {
  const l = ji(e), d = l !== e && !/* @__PURE__ */ St(e), p = l[t];
  if (p !== qr[t]) {
    const v = p.apply(e, a);
    return d ? Et(v) : v;
  }
  let _ = n;
  l !== e && (d ? _ = function(v, E) {
    return n.call(this, jt(e, v), E, e);
  } : n.length > 2 && (_ = function(v, E) {
    return n.call(this, v, E, e);
  }));
  const c = p.call(l, _, s);
  return d && o ? o(c) : c;
}
function bo(e, t, n, s) {
  const o = ji(e), a = o !== e && !/* @__PURE__ */ St(e);
  let l = n, d = !1;
  o !== e && (a ? (d = s.length === 0, l = function(_, c, v) {
    return d && (d = !1, _ = jt(e, _)), n.call(this, _, jt(e, c), v, e);
  }) : n.length > 3 && (l = function(_, c, v) {
    return n.call(this, _, c, v, e);
  }));
  const p = o[t](l, ...s);
  return d ? jt(e, p) : p;
}
function as(e, t, n) {
  const s = /* @__PURE__ */ Ae(e);
  nt(s, "iterate", Zn);
  const o = s[t](...n);
  return (o === -1 || o === !1) && /* @__PURE__ */ Gs(n[0]) ? (n[0] = /* @__PURE__ */ Ae(n[0]), s[t](...n)) : o;
}
function $n(e, t, n = []) {
  Kt(), Bs();
  const s = (/* @__PURE__ */ Ae(e))[t].apply(e, n);
  return Vs(), Gt(), s;
}
const hl = /* @__PURE__ */ Is("__proto__,__v_isRef,__isVue"), Or = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Wt)
);
function ml(e) {
  Wt(e) || (e = String(e));
  const t = /* @__PURE__ */ Ae(this);
  return nt(t, "has", e), t.hasOwnProperty(e);
}
class Nr {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, s) {
    if (n === "__v_skip") return t.__v_skip;
    const o = this._isReadonly, a = this._isShallow;
    if (n === "__v_isReactive")
      return !o;
    if (n === "__v_isReadonly")
      return o;
    if (n === "__v_isShallow")
      return a;
    if (n === "__v_raw")
      return s === (o ? a ? El : $r : a ? Mr : Ir).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(s) ? t : void 0;
    const l = de(t);
    if (!o) {
      let p;
      if (l && (p = pl[n]))
        return p;
      if (n === "hasOwnProperty")
        return ml;
    }
    const d = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ it(t) ? t : s
    );
    if ((Wt(n) ? Or.has(n) : hl(n)) || (o || nt(t, "get", n), a))
      return d;
    if (/* @__PURE__ */ it(d)) {
      const p = l && $s(n) ? d : d.value;
      return o && ke(p) ? /* @__PURE__ */ Ss(p) : p;
    }
    return ke(d) ? o ? /* @__PURE__ */ Ss(d) : /* @__PURE__ */ ai(d) : d;
  }
}
class Dr extends Nr {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, s, o) {
    let a = t[n];
    const l = de(t) && $s(n);
    if (!this._isShallow) {
      const _ = /* @__PURE__ */ Jt(a);
      if (!/* @__PURE__ */ St(s) && !/* @__PURE__ */ Jt(s) && (a = /* @__PURE__ */ Ae(a), s = /* @__PURE__ */ Ae(s)), !l && /* @__PURE__ */ it(a) && !/* @__PURE__ */ it(s))
        return _ || (a.value = s), !0;
    }
    const d = l ? Number(n) < t.length : xe(t, n), p = Reflect.set(
      t,
      n,
      s,
      /* @__PURE__ */ it(t) ? t : o
    );
    return t === /* @__PURE__ */ Ae(o) && p && (d ? Ut(s, a) && Zt(t, "set", n, s) : Zt(t, "add", n, s)), p;
  }
  deleteProperty(t, n) {
    const s = xe(t, n);
    t[n];
    const o = Reflect.deleteProperty(t, n);
    return o && s && Zt(t, "delete", n, void 0), o;
  }
  has(t, n) {
    const s = Reflect.has(t, n);
    return (!Wt(n) || !Or.has(n)) && nt(t, "has", n), s;
  }
  ownKeys(t) {
    return nt(
      t,
      "iterate",
      de(t) ? "length" : yn
    ), Reflect.ownKeys(t);
  }
}
class gl extends Nr {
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
const vl = /* @__PURE__ */ new Dr(), _l = /* @__PURE__ */ new gl(), yl = /* @__PURE__ */ new Dr(!0);
const Cs = (e) => e, vi = (e) => Reflect.getPrototypeOf(e);
function bl(e, t, n) {
  return function(...s) {
    const o = this.__v_raw, a = /* @__PURE__ */ Ae(o), l = cn(a), d = e === "entries" || e === Symbol.iterator && l, p = e === "keys" && l, _ = o[e](...s), c = n ? Cs : t ? dn : Et;
    return !t && nt(
      a,
      "iterate",
      p ? xs : yn
    ), Ge(
      // inheriting all iterator properties
      Object.create(_),
      {
        // iterator protocol
        next() {
          const { value: v, done: E } = _.next();
          return E ? { value: v, done: E } : {
            value: d ? [c(v[0]), c(v[1])] : c(v),
            done: E
          };
        }
      }
    );
  };
}
function _i(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function wl(e, t) {
  const n = {
    get(o) {
      const a = this.__v_raw, l = /* @__PURE__ */ Ae(a), d = /* @__PURE__ */ Ae(o);
      e || (Ut(o, d) && nt(l, "get", o), nt(l, "get", d));
      const { has: p } = vi(l), _ = t ? Cs : e ? dn : Et;
      if (p.call(l, o))
        return _(a.get(o));
      if (p.call(l, d))
        return _(a.get(d));
      a !== l && a.get(o);
    },
    get size() {
      const o = this.__v_raw;
      return !e && nt(/* @__PURE__ */ Ae(o), "iterate", yn), o.size;
    },
    has(o) {
      const a = this.__v_raw, l = /* @__PURE__ */ Ae(a), d = /* @__PURE__ */ Ae(o);
      return e || (Ut(o, d) && nt(l, "has", o), nt(l, "has", d)), o === d ? a.has(o) : a.has(o) || a.has(d);
    },
    forEach(o, a) {
      const l = this, d = l.__v_raw, p = /* @__PURE__ */ Ae(d), _ = t ? Cs : e ? dn : Et;
      return !e && nt(p, "iterate", yn), d.forEach((c, v) => o.call(a, _(c), _(v), l));
    }
  };
  return Ge(
    n,
    e ? {
      add: _i("add"),
      set: _i("set"),
      delete: _i("delete"),
      clear: _i("clear")
    } : {
      add(o) {
        const a = /* @__PURE__ */ Ae(this), l = vi(a), d = /* @__PURE__ */ Ae(o), p = !t && !/* @__PURE__ */ St(o) && !/* @__PURE__ */ Jt(o) ? d : o;
        return l.has.call(a, p) || Ut(o, p) && l.has.call(a, o) || Ut(d, p) && l.has.call(a, d) || (a.add(p), Zt(a, "add", p, p)), this;
      },
      set(o, a) {
        !t && !/* @__PURE__ */ St(a) && !/* @__PURE__ */ Jt(a) && (a = /* @__PURE__ */ Ae(a));
        const l = /* @__PURE__ */ Ae(this), { has: d, get: p } = vi(l);
        let _ = d.call(l, o);
        _ || (o = /* @__PURE__ */ Ae(o), _ = d.call(l, o));
        const c = p.call(l, o);
        return l.set(o, a), _ ? Ut(a, c) && Zt(l, "set", o, a) : Zt(l, "add", o, a), this;
      },
      delete(o) {
        const a = /* @__PURE__ */ Ae(this), { has: l, get: d } = vi(a);
        let p = l.call(a, o);
        p || (o = /* @__PURE__ */ Ae(o), p = l.call(a, o)), d && d.call(a, o);
        const _ = a.delete(o);
        return p && Zt(a, "delete", o, void 0), _;
      },
      clear() {
        const o = /* @__PURE__ */ Ae(this), a = o.size !== 0, l = o.clear();
        return a && Zt(
          o,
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
  ].forEach((o) => {
    n[o] = bl(o, e, t);
  }), n;
}
function Ws(e, t) {
  const n = wl(e, t);
  return (s, o, a) => o === "__v_isReactive" ? !e : o === "__v_isReadonly" ? e : o === "__v_isShallow" ? t : o === "__v_raw" ? s : Reflect.get(
    xe(n, o) && o in s ? n : s,
    o,
    a
  );
}
const xl = {
  get: /* @__PURE__ */ Ws(!1, !1)
}, Cl = {
  get: /* @__PURE__ */ Ws(!1, !0)
}, Sl = {
  get: /* @__PURE__ */ Ws(!0, !1)
};
const Ir = /* @__PURE__ */ new WeakMap(), Mr = /* @__PURE__ */ new WeakMap(), $r = /* @__PURE__ */ new WeakMap(), El = /* @__PURE__ */ new WeakMap();
function Rl(e) {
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
function ai(e) {
  return /* @__PURE__ */ Jt(e) ? e : Ks(
    e,
    !1,
    vl,
    xl,
    Ir
  );
}
// @__NO_SIDE_EFFECTS__
function Lr(e) {
  return Ks(
    e,
    !1,
    yl,
    Cl,
    Mr
  );
}
// @__NO_SIDE_EFFECTS__
function Ss(e) {
  return Ks(
    e,
    !0,
    _l,
    Sl,
    $r
  );
}
function Ks(e, t, n, s, o) {
  if (!ke(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const a = o.get(e);
  if (a)
    return a;
  const l = Rl(Xa(e));
  if (l === 0)
    return e;
  const d = new Proxy(
    e,
    l === 2 ? s : n
  );
  return o.set(e, d), d;
}
// @__NO_SIDE_EFFECTS__
function un(e) {
  return /* @__PURE__ */ Jt(e) ? /* @__PURE__ */ un(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Jt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function St(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Gs(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Ae(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Ae(t) : e;
}
function Tl(e) {
  return !xe(e, "__v_skip") && Object.isExtensible(e) && _r(e, "__v_skip", !0), e;
}
const Et = (e) => ke(e) ? /* @__PURE__ */ ai(e) : e, dn = (e) => ke(e) ? /* @__PURE__ */ Ss(e) : e;
// @__NO_SIDE_EFFECTS__
function it(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Ye(e) {
  return Fr(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Al(e) {
  return Fr(e, !0);
}
function Fr(e, t) {
  return /* @__PURE__ */ it(e) ? e : new kl(e, t);
}
class kl {
  constructor(t, n) {
    this.dep = new Hs(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ Ae(t), this._value = n ? t : Et(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, s = this.__v_isShallow || /* @__PURE__ */ St(t) || /* @__PURE__ */ Jt(t);
    t = s ? t : /* @__PURE__ */ Ae(t), Ut(t, n) && (this._rawValue = t, this._value = s ? t : Et(t), this.dep.trigger());
  }
}
function w(e) {
  return /* @__PURE__ */ it(e) ? e.value : e;
}
const Pl = {
  get: (e, t, n) => t === "__v_raw" ? e : w(Reflect.get(e, t, n)),
  set: (e, t, n, s) => {
    const o = e[t];
    return /* @__PURE__ */ it(o) && !/* @__PURE__ */ it(n) ? (o.value = n, !0) : Reflect.set(e, t, n, s);
  }
};
function jr(e) {
  return /* @__PURE__ */ un(e) ? e : new Proxy(e, Pl);
}
class ql {
  constructor(t, n, s) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Hs(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Yn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = s;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Oe !== this)
      return Er(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Ar(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Ol(e, t, n = !1) {
  let s, o;
  return ge(e) ? s = e : (s = e.get, o = e.set), new ql(s, o, n);
}
const yi = {}, Ri = /* @__PURE__ */ new WeakMap();
let mn;
function Nl(e, t = !1, n = mn) {
  if (n) {
    let s = Ri.get(n);
    s || Ri.set(n, s = []), s.push(e);
  }
}
function Dl(e, t, n = qe) {
  const { immediate: s, deep: o, once: a, scheduler: l, augmentJob: d, call: p } = n, _ = (M) => o ? M : /* @__PURE__ */ St(M) || o === !1 || o === 0 ? en(M, 1) : en(M);
  let c, v, E, P, U = !1, G = !1;
  if (/* @__PURE__ */ it(e) ? (v = () => e.value, U = /* @__PURE__ */ St(e)) : /* @__PURE__ */ un(e) ? (v = () => _(e), U = !0) : de(e) ? (G = !0, U = e.some((M) => /* @__PURE__ */ un(M) || /* @__PURE__ */ St(M)), v = () => e.map((M) => {
    if (/* @__PURE__ */ it(M))
      return M.value;
    if (/* @__PURE__ */ un(M))
      return _(M);
    if (ge(M))
      return p ? p(M, 2) : M();
  })) : ge(e) ? t ? v = p ? () => p(e, 2) : e : v = () => {
    if (E) {
      Kt();
      try {
        E();
      } finally {
        Gt();
      }
    }
    const M = mn;
    mn = c;
    try {
      return p ? p(e, 3, [P]) : e(P);
    } finally {
      mn = M;
    }
  } : v = Ht, t && o) {
    const M = v, ce = o === !0 ? 1 / 0 : o;
    v = () => en(M(), ce);
  }
  const pe = ul(), oe = () => {
    c.stop(), pe && pe.active && Ms(pe.effects, c);
  };
  if (a && t) {
    const M = t;
    t = (...ce) => {
      try {
        return M(...ce);
      } finally {
        oe();
      }
    };
  }
  let j = G ? new Array(e.length).fill(yi) : yi;
  const B = (M) => {
    if (!(!(c.flags & 1) || !c.dirty && !M))
      if (t) {
        const ce = c.run();
        if (M || o || U || (G ? ce.some((Pe, ve) => Ut(Pe, j[ve])) : Ut(ce, j))) {
          const Pe = mn;
          Kt();
          try {
            E && E(), mn = c;
            const ve = [
              ce,
              // pass undefined as the old value when it's changed for the first time
              j === yi ? void 0 : G && j[0] === yi ? [] : j,
              P
            ];
            j = ce, p ? p(t, 3, ve) : (
              // @ts-expect-error
              t(...ve)
            );
          } finally {
            mn = Pe, Gt();
          }
        }
      } else
        c.run();
  };
  return d && d(B), c = new Cr(v), c.scheduler = l ? () => l(B, !1) : B, P = (M) => Nl(M, !1, c), E = c.onStop = () => {
    const M = Ri.get(c);
    if (M) {
      if (p)
        p(M, 4);
      else
        for (const ce of M) ce();
      Ri.delete(c);
    }
  }, t ? s ? B(!0) : j = c.run() : l ? l(B.bind(null, !0), !0) : c.run(), oe.pause = c.pause.bind(c), oe.resume = c.resume.bind(c), oe.stop = oe, oe;
}
function en(e, t = 1 / 0, n) {
  if (t <= 0 || !ke(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ it(e))
    en(e.value, t, n);
  else if (de(e))
    for (let s = 0; s < e.length; s++)
      en(e[s], t, n);
  else if (kn(e) || cn(e))
    e.forEach((s) => {
      en(s, t, n);
    });
  else if (gr(e)) {
    for (const s in e)
      en(e[s], t, n);
    for (const s of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, s) && en(e[s], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function li(e, t, n, s) {
  try {
    return s ? e(...s) : e();
  } catch (o) {
    Bi(o, t, n);
  }
}
function It(e, t, n, s) {
  if (ge(e)) {
    const o = li(e, t, n, s);
    return o && hr(o) && o.catch((a) => {
      Bi(a, t, n, void 0, !0);
    }), o;
  }
  if (de(e)) {
    const o = [];
    for (let a = 0; a < e.length; a++)
      o.push(It(e[a], t, n, s));
    return o;
  }
}
function Bi(e, t, n, s = !0, o = !1) {
  const a = t ? t.vnode : null, { errorHandler: l, throwUnhandledErrorInProduction: d } = t && t.appContext.config || qe;
  if (t) {
    let p = t.parent;
    const _ = t.proxy, c = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; p; ) {
      const v = p.ec;
      if (v && !p.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!o || p.scope.active)) {
        for (let E = 0; E < v.length; E++)
          if (v[E](e, _, c) === !1)
            return;
      }
      p = p.parent;
    }
    if (l) {
      Kt(), li(l, null, 10, [
        e,
        _,
        c
      ]), Gt();
      return;
    }
  }
  Il(e, n, a, s, d);
}
function Il(e, t, n, s = !0, o = !1) {
  if (o)
    throw e;
  console.error(e);
}
const lt = [];
let qt = -1;
const Bt = [];
let rn = null, Rn = 0;
const Br = /* @__PURE__ */ Promise.resolve();
let Ti = null;
function Vi(e) {
  const t = Ti || Br;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Ml(e) {
  let t = qt + 1, n = lt.length;
  for (; t < n; ) {
    const s = t + n >>> 1, o = lt[s], a = ei(o);
    a < e || a === e && o.flags & 2 ? t = s + 1 : n = s;
  }
  return t;
}
function Js(e) {
  if (!(e.flags & 1)) {
    const t = ei(e), n = lt[lt.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= ei(n) ? lt.push(e) : lt.splice(Ml(t), 0, e), e.flags |= 1, Vr();
  }
}
function Vr() {
  Ti || (Ti = Br.then(Wr));
}
function $l(e) {
  if (!de(e))
    rn && e.id === -1 ? rn.splice(Rn + 1, 0, e) : e.flags & 1 || (Bt.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      Bt.push(e[t]);
  Vr();
}
function Ur(e, t, n, s = qt + 1) {
  for (; s < lt.length; s++) {
    const o = lt[s];
    if (o && o.flags & 2) {
      if (e && o.id !== e.uid || t !== void 0 && !(o.id >= t))
        continue;
      lt.splice(s, 1), s = e ? s - 1 : qt, o.flags & 4 && (o.flags &= -2), o(), o.flags & 4 || (o.flags &= -2);
    }
  }
}
function Hr(e, t, n = 0) {
  if (Bt.length) {
    let s = Bt, o = 0;
    if (t) {
      s = [];
      for (let l = 0; l < Bt.length; l++) {
        const d = Bt[l];
        (d.i !== void 0 ? !d.i || d.i.uid < n : t.has(d)) ? Bt[o++] = d : s.push(d);
      }
    }
    const a = [...new Set(s)].sort((l, d) => ei(l) - ei(d));
    if (Bt.length = o, rn) {
      for (let l = 0; l < a.length; l++)
        rn.push(a[l]);
      return;
    }
    for (rn = a, Rn = 0; Rn < rn.length; Rn++) {
      const l = rn[Rn];
      l.flags & 4 && (l.flags &= -2), l.flags & 8 || l(), l.flags &= -2;
    }
    rn = null, Rn = 0;
  }
}
let ls = !1;
function Ll(e, t) {
  if (ls) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(Bt);
  e(), ls = !0;
  try {
    Ur(void 0, t), Hr(void 0, n, t);
  } finally {
    ls = !1;
  }
}
const ei = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function Wr(e) {
  try {
    for (qt = 0; qt < lt.length; qt++) {
      const t = lt[qt];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), li(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; qt < lt.length; qt++) {
      const t = lt[qt];
      t && (t.flags &= -2);
    }
    qt = -1, lt.length = 0, Hr(), Ti = null, (lt.length || Bt.length) && Wr();
  }
}
let Ct = null, Kr = null;
function Ai(e) {
  const t = Ct;
  return Ct = e, Kr = e && e.type.__scopeId || null, t;
}
function Fl(e, t = Ct, n) {
  if (!t || e._n)
    return e;
  const s = (...o) => {
    s._d && qi(-1);
    const a = Ai(t), l = bn.length;
    let d;
    try {
      d = e(...o);
    } finally {
      for (let p = bn.length; p > l; p--) ma();
      Ai(a), s._d && qi(1);
    }
    return d;
  };
  return s._n = !0, s._c = !0, s._d = !0, s;
}
function wo(e, t) {
  if (Ct === null)
    return e;
  const n = Ki(Ct), s = e.dirs || (e.dirs = []);
  for (let o = 0; o < t.length; o++) {
    let [a, l, d, p = qe] = t[o];
    a && (ge(a) && (a = {
      mounted: a,
      updated: a
    }), a.deep && en(l), s.push({
      dir: a,
      instance: n,
      value: l,
      oldValue: void 0,
      arg: d,
      modifiers: p
    }));
  }
  return e;
}
function pn(e, t, n, s) {
  let o = e;
  if (s === "beforeMount")
    e._mount = e;
  else if (s === "beforeUpdate") {
    const d = t && t._mount;
    d && (d._latest = e, e._mount = d);
  } else if (s === "mounted") {
    const d = e._latest;
    e._mount = e._latest = void 0, d && (o = d, d._mount = void 0);
  }
  const a = o.dirs, l = t && t.dirs;
  for (let d = 0; d < a.length; d++) {
    let p = a[d];
    l ? p.oldValue = l[d].value : s === "mounted" && p.oldValue !== void 0 && (p = Ge({}, p, { oldValue: void 0 }));
    let _ = p.dir[s];
    _ && (Kt(), It(_, n, 8, [
      e.el,
      p,
      o,
      t
    ]), Gt());
  }
}
function Ci(e, t) {
  if (ct) {
    let n = ct.provides;
    const s = ct.parent && ct.parent.provides;
    s === n && (n = ct.provides = Object.create(s)), n[e] = t;
  }
}
function tn(e, t, n = !1) {
  const s = Fc();
  if (s || An) {
    let o = An ? An._context.provides : s ? s.parent == null || s.ce ? s.vnode.appContext && s.vnode.appContext.provides : s.parent.provides : void 0;
    if (o && e in o)
      return o[e];
    if (arguments.length > 1)
      return n && ge(t) ? t.call(s && s.proxy) : t;
  }
}
const jl = /* @__PURE__ */ Symbol.for("v-scx"), Bl = () => tn(jl);
function Si(e, t, n) {
  return Gr(e, t, n);
}
function Gr(e, t, n = qe) {
  const { immediate: s, deep: o, flush: a, once: l } = n, d = Ge({}, n), p = t && s || !t && a !== "post";
  let _;
  if (oi) {
    if (a === "sync") {
      const P = Bl();
      _ = P.__watcherHandles || (P.__watcherHandles = []);
    } else if (!p) {
      const P = () => {
      };
      return P.stop = Ht, P.resume = Ht, P.pause = Ht, P;
    }
  }
  const c = ct;
  d.call = (P, U, G) => It(P, c, U, G);
  let v = !1;
  a === "post" ? d.scheduler = (P) => {
    P.i = c, rt(P, c && c.suspense);
  } : a !== "sync" && (v = !0, d.scheduler = (P, U) => {
    U ? P() : Js(P);
  }), d.augmentJob = (P) => {
    t && (P.flags |= 4), v && (P.flags |= 2, c && (P.id = c.uid, P.i = c));
  };
  const E = Dl(e, t, d);
  return oi && (_ ? _.push(E) : p && E()), E;
}
function Vl(e, t, n) {
  const s = this.proxy, o = Be(e) ? e.includes(".") ? Jr(s, e) : () => s[e] : e.bind(s, s);
  let a;
  ge(t) ? a = t : (a = t.handler, n = t);
  const l = ci(this), d = Gr(o, a.bind(s), n);
  return l(), d;
}
function Jr(e, t) {
  const n = t.split(".");
  return () => {
    let s = e;
    for (let o = 0; o < n.length && s; o++)
      s = s[n[o]];
    return s;
  };
}
const Ul = /* @__PURE__ */ Symbol("_vte"), Ui = (e) => e.__isTeleport, cs = /* @__PURE__ */ Symbol("_leaveCb");
function Hl(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== Mt) {
        t = n;
        break;
      }
  }
  return t;
}
function zr(e) {
  if (!zs(e))
    return Ui(e.type) && e.children ? Hl(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && ge(n.default))
      return n.default();
  }
}
function Wn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    Wn(
      Ui(n.type) && zr(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const s = n.isHydrating ? n.pendingBranch : n.activeBranch;
      s && Wn(s, t.clone(s));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === Ke && de(e.children)) {
    const n = na(e.children, !1);
    n && Wn(n, t);
  }
}
function Es(e) {
  if (e.component)
    return Es(e.component.subTree);
  if (e.type === Ke) {
    const t = de(e.children) && na(e.children, !1);
    return t ? Es(t) : void 0;
  }
  if (e.type !== Mt)
    return e;
}
// @__NO_SIDE_EFFECTS__
function ut(e, t) {
  return ge(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Ge({ name: e.name }, t, { setup: e })
  ) : e;
}
function Qr(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function xo(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const ki = /* @__PURE__ */ new WeakMap();
function Kn(e, t, n, s, o = !1) {
  if (de(e)) {
    e.forEach(
      (G, pe) => Kn(
        G,
        t && (de(t) ? t[pe] : t),
        n,
        s,
        o
      )
    );
    return;
  }
  if (Gn(s) && !o) {
    s.shapeFlag & 512 && s.type.__asyncResolved && s.component.subTree.component && Kn(e, t, n, s.component.subTree);
    return;
  }
  const a = s.shapeFlag & 4 ? Ki(s.component) : s.el, l = o ? null : a, { i: d, r: p } = e, _ = t && t.r, c = d.refs === qe ? d.refs = {} : d.refs, v = d.setupState, E = /* @__PURE__ */ Ae(v), P = v === qe ? pr : (G) => xo(c, G) ? !1 : xe(E, G), U = (G, pe) => !(pe && xo(c, pe));
  if (_ != null && _ !== p) {
    if (Co(t), Be(_))
      c[_] = null, P(_) && (v[_] = null);
    else if (/* @__PURE__ */ it(_)) {
      const G = t;
      U(_, G.k) && (_.value = null), G.k && (c[G.k] = null);
    }
  }
  if (ge(p))
    li(p, d, 12, [l, c]);
  else {
    const G = Be(p), pe = /* @__PURE__ */ it(p);
    if (G || pe) {
      const oe = () => {
        if (e.f) {
          const j = G ? P(p) ? v[p] : c[p] : U() || !e.k ? p.value : c[e.k];
          if (o)
            de(j) && Ms(j, a);
          else if (de(j))
            j.includes(a) || j.push(a);
          else if (G)
            c[p] = [a], P(p) && (v[p] = c[p]);
          else {
            const B = [a];
            U(p, e.k) && (p.value = B), e.k && (c[e.k] = B);
          }
        } else G ? (c[p] = l, P(p) && (v[p] = l)) : pe && (U(p, e.k) && (p.value = l), e.k && (c[e.k] = l));
      };
      if (l) {
        const j = () => {
          oe(), ki.delete(e);
        };
        j.id = -1, ki.set(e, j), rt(j, n);
      } else
        Co(e), oe();
    }
  }
}
function Co(e) {
  const t = ki.get(e);
  t && (t.flags |= 8, ki.delete(e));
}
Fi().requestIdleCallback;
Fi().cancelIdleCallback;
const Gn = (e) => !!e.type.__asyncLoader, zs = (e) => e.type.__isKeepAlive;
function Wl(e, t) {
  Xr(e, "a", t);
}
function Kl(e, t) {
  Xr(e, "da", t);
}
function Xr(e, t, n = ct) {
  const s = e.__wdc || (e.__wdc = () => {
    let o = n;
    for (; o; ) {
      if (o.isDeactivated)
        return;
      o = o.parent;
    }
    return e();
  });
  if (ti(t, s, n), n) {
    let o = n.parent;
    for (; o && o.parent; )
      zs(o.parent.vnode) && Gl(s, t, n, o), o = o.parent;
  }
}
function Gl(e, t, n, s) {
  const o = ti(
    t,
    e,
    s,
    !0
    /* prepend */
  ), a = ti(
    "um",
    () => Ms(s[t], o),
    n
  );
  a.flags = 16;
}
function ti(e, t, n = ct, s = !1) {
  if (n) {
    const o = n[e] || (n[e] = []), a = t.__weh || (t.__weh = (...l) => {
      Kt();
      const d = ci(n), p = It(t, n, e, l);
      return d(), Gt(), p;
    });
    return s ? o.unshift(a) : o.push(a), a;
  }
}
const nn = (e) => (t, n = ct) => {
  (!oi || e === "sp") && ti(e, (...s) => t(...s), n);
}, Jl = nn("bm"), zl = nn("m"), Ql = nn(
  "bu"
), Xl = nn("u"), Yl = nn(
  "bum"
), Zl = nn("um"), ec = nn(
  "sp"
), tc = nn("rtg"), nc = nn("rtc");
function ic(e, t = ct) {
  ti("ec", e, t);
}
const sc = /* @__PURE__ */ Symbol.for("v-ndc");
function So(e, t, n, s) {
  let o;
  const a = n, l = de(e);
  if (l || Be(e)) {
    const d = l && /* @__PURE__ */ un(e);
    let p = !1, _ = !1;
    d && (p = !/* @__PURE__ */ St(e), _ = /* @__PURE__ */ Jt(e), e = ji(e)), o = new Array(e.length);
    for (let c = 0, v = e.length; c < v; c++)
      o[c] = t(
        p ? _ ? dn(Et(e[c])) : Et(e[c]) : e[c],
        c,
        void 0,
        a
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      o = [];
    else {
      o = new Array(e);
      for (let d = 0; d < e; d++)
        o[d] = t(d + 1, d, void 0, a);
    }
  else if (ke(e))
    if (e[Symbol.iterator])
      o = Array.from(
        e,
        (d, p) => t(d, p, void 0, a)
      );
    else {
      const d = Object.keys(e);
      o = new Array(d.length);
      for (let p = 0, _ = d.length; p < _; p++) {
        const c = d[p];
        o[p] = t(e[c], c, p, a);
      }
    }
  else
    o = [];
  return o;
}
const Rs = (e) => e ? ya(e) ? Ki(e) : Rs(e.parent) : null, Jn = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Ge(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => Rs(e.parent),
    $root: (e) => Rs(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Zr(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Js(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Vi.bind(e.proxy)),
    $watch: (e) => Vl.bind(e)
  })
), us = (e, t) => e !== qe && !e.__isScriptSetup && xe(e, t), oc = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: s, data: o, props: a, accessCache: l, type: d, appContext: p } = e;
    if (t[0] !== "$") {
      const E = l[t];
      if (E !== void 0)
        switch (E) {
          case 1:
            return s[t];
          case 2:
            return o[t];
          case 4:
            return n[t];
          case 3:
            return a[t];
        }
      else {
        if (us(s, t))
          return l[t] = 1, s[t];
        if (o !== qe && xe(o, t))
          return l[t] = 2, o[t];
        if (xe(a, t))
          return l[t] = 3, a[t];
        if (n !== qe && xe(n, t))
          return l[t] = 4, n[t];
        Ts && (l[t] = 0);
      }
    }
    const _ = Jn[t];
    let c, v;
    if (_)
      return t === "$attrs" && nt(e.attrs, "get", ""), _(e);
    if (
      // css module (injected by vue-loader)
      (c = d.__cssModules) && (c = c[t])
    )
      return c;
    if (n !== qe && xe(n, t))
      return l[t] = 4, n[t];
    if (
      // global properties
      v = p.config.globalProperties, xe(v, t)
    )
      return v[t];
  },
  set({ _: e }, t, n) {
    const { data: s, setupState: o, ctx: a } = e;
    return us(o, t) ? (o[t] = n, !0) : s !== qe && xe(s, t) ? (s[t] = n, !0) : xe(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: s, appContext: o, props: a, type: l }
  }, d) {
    let p;
    return !!(n[d] || e !== qe && d[0] !== "$" && xe(e, d) || us(t, d) || xe(a, d) || xe(s, d) || xe(Jn, d) || xe(o.config.globalProperties, d) || (p = l.__cssModules) && p[d]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : xe(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Eo(e) {
  return de(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let Ts = !0;
function rc(e) {
  const t = Zr(e), n = e.proxy, s = e.ctx;
  Ts = !1, t.beforeCreate && Ro(t.beforeCreate, e, "bc");
  const {
    // state
    data: o,
    computed: a,
    methods: l,
    watch: d,
    provide: p,
    inject: _,
    // lifecycle
    created: c,
    beforeMount: v,
    mounted: E,
    beforeUpdate: P,
    updated: U,
    activated: G,
    deactivated: pe,
    beforeDestroy: oe,
    beforeUnmount: j,
    destroyed: B,
    unmounted: M,
    render: ce,
    renderTracked: Pe,
    renderTriggered: ve,
    errorCaptured: Ze,
    serverPrefetch: dt,
    // public API
    expose: et,
    inheritAttrs: ht,
    // assets
    components: vt,
    directives: ft,
    filters: Je
  } = t;
  if (_ && ac(_, s, null), l)
    for (const ye in l) {
      const be = l[ye];
      ge(be) && (s[ye] = be.bind(n));
    }
  if (o) {
    const ye = o.call(n, n);
    ke(ye) && (e.data = /* @__PURE__ */ ai(ye));
  }
  if (Ts = !0, a)
    for (const ye in a) {
      const be = a[ye], Ve = ge(be) ? be.bind(n, n) : ge(be.get) ? be.get.bind(n, n) : Ht, _t = !ge(be) && ge(be.set) ? be.set.bind(n) : Ht, ne = xt({
        get: Ve,
        set: _t
      });
      Object.defineProperty(s, ye, {
        enumerable: !0,
        configurable: !0,
        get: () => ne.value,
        set: (X) => ne.value = X
      });
    }
  if (d)
    for (const ye in d)
      Yr(d[ye], s, n, ye);
  if (p) {
    const ye = ge(p) ? p.call(n) : p;
    Reflect.ownKeys(ye).forEach((be) => {
      Ci(be, ye[be]);
    });
  }
  c && Ro(c, e, "c");
  function Ie(ye, be) {
    de(be) ? be.forEach((Ve) => ye(Ve.bind(n))) : be && ye(be.bind(n));
  }
  if (Ie(Jl, v), Ie(zl, E), Ie(Ql, P), Ie(Xl, U), Ie(Wl, G), Ie(Kl, pe), Ie(ic, Ze), Ie(nc, Pe), Ie(tc, ve), Ie(Yl, j), Ie(Zl, M), Ie(ec, dt), de(et))
    if (et.length) {
      const ye = e.exposed || (e.exposed = {});
      et.forEach((be) => {
        Object.defineProperty(ye, be, {
          get: () => n[be],
          set: (Ve) => n[be] = Ve,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  ce && e.render === Ht && (e.render = ce), ht != null && (e.inheritAttrs = ht), vt && (e.components = vt), ft && (e.directives = ft), dt && Qr(e);
}
function ac(e, t, n = Ht) {
  de(e) && (e = As(e));
  for (const s in e) {
    const o = e[s];
    let a;
    ke(o) ? "default" in o ? a = tn(
      o.from || s,
      o.default,
      !0
    ) : a = tn(o.from || s) : a = tn(o), /* @__PURE__ */ it(a) ? Object.defineProperty(t, s, {
      enumerable: !0,
      configurable: !0,
      get: () => a.value,
      set: (l) => a.value = l
    }) : t[s] = a;
  }
}
function Ro(e, t, n) {
  It(
    de(e) ? e.map((s) => s.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function Yr(e, t, n, s) {
  let o = s.includes(".") ? Jr(n, s) : () => n[s];
  if (Be(e)) {
    const a = t[e];
    ge(a) && Si(o, a);
  } else if (ge(e))
    Si(o, e.bind(n));
  else if (ke(e))
    if (de(e))
      e.forEach((a) => Yr(a, t, n, s));
    else {
      const a = ge(e.handler) ? e.handler.bind(n) : t[e.handler];
      ge(a) && Si(o, a, e);
    }
}
function Zr(e) {
  const t = e.type, { mixins: n, extends: s } = t, {
    mixins: o,
    optionsCache: a,
    config: { optionMergeStrategies: l }
  } = e.appContext, d = a.get(t);
  let p;
  return d ? p = d : !o.length && !n && !s ? p = t : (p = {}, o.length && o.forEach(
    (_) => Pi(p, _, l, !0)
  ), Pi(p, t, l)), ke(t) && a.set(t, p), p;
}
function Pi(e, t, n, s = !1) {
  const { mixins: o, extends: a } = t;
  a && Pi(e, a, n, !0), o && o.forEach(
    (l) => Pi(e, l, n, !0)
  );
  for (const l in t)
    if (!(s && l === "expose")) {
      const d = lc[l] || n && n[l];
      e[l] = d ? d(e[l], t[l]) : t[l];
    }
  return e;
}
const lc = {
  data: To,
  props: Ao,
  emits: Ao,
  // objects
  methods: jn,
  computed: jn,
  // lifecycle
  beforeCreate: ot,
  created: ot,
  beforeMount: ot,
  mounted: ot,
  beforeUpdate: ot,
  updated: ot,
  beforeDestroy: ot,
  beforeUnmount: ot,
  destroyed: ot,
  unmounted: ot,
  activated: ot,
  deactivated: ot,
  errorCaptured: ot,
  serverPrefetch: ot,
  // assets
  components: jn,
  directives: jn,
  // watch
  watch: uc,
  // provide / inject
  provide: To,
  inject: cc
};
function To(e, t) {
  return t ? e ? function() {
    return Ge(
      ge(e) ? e.call(this, this) : e,
      ge(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function cc(e, t) {
  return jn(As(e), As(t));
}
function As(e) {
  if (de(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function ot(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function jn(e, t) {
  return e ? Ge(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Ao(e, t) {
  return e ? de(e) && de(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Ge(
    /* @__PURE__ */ Object.create(null),
    Eo(e),
    Eo(t ?? {})
  ) : t;
}
function uc(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Ge(/* @__PURE__ */ Object.create(null), e);
  for (const s in t)
    n[s] = ot(e[s], t[s]);
  return n;
}
function ea() {
  return {
    app: null,
    config: {
      isNativeTag: pr,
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
let dc = 0;
function fc(e, t) {
  return function(s, o = null) {
    ge(s) || (s = Ge({}, s)), o != null && !ke(o) && (o = null);
    const a = ea(), l = /* @__PURE__ */ new WeakSet(), d = [];
    let p = !1;
    const _ = a.app = {
      _uid: dc++,
      _component: s,
      _props: o,
      _container: null,
      _context: a,
      _instance: null,
      version: Wc,
      get config() {
        return a.config;
      },
      set config(c) {
      },
      use(c, ...v) {
        return l.has(c) || (c && ge(c.install) ? (l.add(c), c.install(_, ...v)) : ge(c) && (l.add(c), c(_, ...v))), _;
      },
      mixin(c) {
        return a.mixins.includes(c) || a.mixins.push(c), _;
      },
      component(c, v) {
        return v ? (a.components[c] = v, _) : a.components[c];
      },
      directive(c, v) {
        return v ? (a.directives[c] = v, _) : a.directives[c];
      },
      mount(c, v, E) {
        if (!p) {
          const P = _._ceVNode || je(s, o);
          return P.appContext = a, E === !0 ? E = "svg" : E === !1 && (E = void 0), e(P, c, E), p = !0, _._container = c, c.__vue_app__ = _, Ki(P.component);
        }
      },
      onUnmount(c) {
        d.push(c);
      },
      unmount() {
        p && (It(
          d,
          _._instance,
          16
        ), e(null, _._container), delete _._container.__vue_app__);
      },
      provide(c, v) {
        return a.provides[c] = v, _;
      },
      runWithContext(c) {
        const v = An;
        An = _;
        try {
          return c();
        } finally {
          An = v;
        }
      }
    };
    return _;
  };
}
let An = null;
const pc = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Nt(t)}Modifiers`] || e[`${wn(t)}Modifiers`];
function hc(e, t, ...n) {
  if (e.isUnmounted) return;
  const s = e.vnode.props || qe;
  let o = n;
  const a = t.startsWith("update:"), l = a && pc(s, t.slice(7));
  l && (l.trim && (o = n.map((c) => Be(c) ? c.trim() : c)), l.number && (o = o.map(Ls)));
  let d, p = s[d = is(t)] || // also try camelCase event handler (#2249)
  s[d = is(Nt(t))];
  !p && a && (p = s[d = is(wn(t))]), p && It(
    p,
    e,
    6,
    o
  );
  const _ = s[d + "Once"];
  if (_) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[d])
      return;
    e.emitted[d] = !0, It(
      _,
      e,
      6,
      o
    );
  }
}
const mc = /* @__PURE__ */ new WeakMap();
function ta(e, t, n = !1) {
  const s = n ? mc : t.emitsCache, o = s.get(e);
  if (o !== void 0)
    return o;
  const a = e.emits;
  let l = {}, d = !1;
  if (!ge(e)) {
    const p = (_) => {
      const c = ta(_, t, !0);
      c && (d = !0, Ge(l, c));
    };
    !n && t.mixins.length && t.mixins.forEach(p), e.extends && p(e.extends), e.mixins && e.mixins.forEach(p);
  }
  return !a && !d ? (ke(e) && s.set(e, null), null) : (de(a) ? a.forEach((p) => l[p] = null) : Ge(l, a), ke(e) && s.set(e, l), l);
}
function Hi(e, t) {
  return !e || !Mi(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), xe(e, t[0].toLowerCase() + t.slice(1)) || xe(e, wn(t)) || xe(e, t));
}
function ko(e) {
  const {
    type: t,
    vnode: n,
    proxy: s,
    withProxy: o,
    propsOptions: [a],
    slots: l,
    attrs: d,
    emit: p,
    render: _,
    renderCache: c,
    props: v,
    data: E,
    setupState: P,
    ctx: U,
    inheritAttrs: G
  } = e, pe = Ai(e);
  let oe, j;
  try {
    if (n.shapeFlag & 4) {
      const M = o || s, ce = M;
      oe = Vt(
        _.call(
          ce,
          M,
          c,
          v,
          P,
          E,
          U
        )
      ), j = d;
    } else {
      const M = t;
      oe = Vt(
        M.length > 1 ? M(
          v,
          { attrs: d, slots: l, emit: p }
        ) : M(
          v,
          null
        )
      ), j = t.props ? d : gc(d);
    }
  } catch (M) {
    bn.length = 0, Bi(M, e, 1), oe = je(Mt);
  }
  let B = oe;
  if (j && G !== !1) {
    const M = Object.keys(j), { shapeFlag: ce } = B;
    M.length && ce & 7 && (a && M.some($i) && (j = vc(
      j,
      a
    )), B = Pn(B, j, !1, !0));
  }
  if (n.dirs && (B = Pn(B, null, !1, !0), B.dirs = B.dirs ? B.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const M = Ui(B.type) && zr(B) || B;
    Wn(M, n.transition);
  }
  return oe = B, Ai(pe), oe;
}
function na(e, t = !0) {
  let n;
  for (let s = 0; s < e.length; s++) {
    const o = e[s];
    if (ii(o)) {
      if (o.type !== Mt || o.children === "v-if") {
        if (n)
          return;
        n = o;
      }
    } else
      return;
  }
  return n;
}
const gc = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Mi(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, vc = (e, t) => {
  const n = {};
  for (const s in e)
    (!$i(s) || !(s.slice(9) in t)) && (n[s] = e[s]);
  return n;
};
function _c(e, t, n) {
  const { props: s, children: o, component: a } = e, { props: l, children: d, patchFlag: p } = t, _ = a.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && p >= 0) {
    if (p & 1024)
      return !0;
    if (p & 16)
      return s ? Po(s, l, _) : !!l;
    if (p & 8) {
      const c = t.dynamicProps;
      for (let v = 0; v < c.length; v++) {
        const E = c[v];
        if (ia(l, s, E) && !Hi(_, E))
          return !0;
      }
    }
  } else
    return (o || d) && (!d || !d.$stable) ? !0 : s === l ? !1 : s ? l ? Po(s, l, _) : !0 : !!l;
  return !1;
}
function Po(e, t, n) {
  const s = Object.keys(t);
  if (s.length !== Object.keys(e).length)
    return !0;
  for (let o = 0; o < s.length; o++) {
    const a = s[o];
    if (!xe(e, a) || ia(t, e, a) && !Hi(n, a))
      return !0;
  }
  return !1;
}
function ia(e, t, n) {
  const s = e[n], o = t[n];
  return n === "style" && ke(s) && ke(o) ? !Dn(s, o) : s !== o;
}
function yc({ vnode: e, parent: t, suspense: n }, s) {
  for (; t; ) {
    const o = t.subTree;
    if (o.suspense && o.suspense.activeBranch === e && (o.suspense.vnode.el = o.el = s, e = o), o === e)
      (e = t.vnode).el = s, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = s);
}
const sa = {}, oa = () => Object.create(sa), ra = (e) => Object.getPrototypeOf(e) === sa;
function bc(e, t, n, s = !1) {
  const o = {}, a = oa();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), aa(e, t, o, a);
  for (const l in e.propsOptions[0])
    l in o || (o[l] = void 0);
  n ? e.props = s ? o : /* @__PURE__ */ Lr(o) : e.type.props ? e.props = o : e.props = a, e.attrs = a;
}
function wc(e, t, n, s) {
  const {
    props: o,
    attrs: a,
    vnode: { patchFlag: l }
  } = e, d = /* @__PURE__ */ Ae(o), [p] = e.propsOptions;
  let _ = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (s || l > 0) && !(l & 16)
  ) {
    if (l & 8) {
      const c = e.vnode.dynamicProps;
      for (let v = 0; v < c.length; v++) {
        let E = c[v];
        if (Hi(e.emitsOptions, E))
          continue;
        const P = t[E];
        if (p)
          if (xe(a, E))
            P !== a[E] && (a[E] = P, _ = !0);
          else {
            const U = Nt(E);
            o[U] = ks(
              p,
              d,
              U,
              P,
              e,
              !1
            );
          }
        else
          P !== a[E] && (a[E] = P, _ = !0);
      }
    }
  } else {
    aa(e, t, o, a) && (_ = !0);
    let c;
    for (const v in d)
      (!t || // for camelCase
      !xe(t, v) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((c = wn(v)) === v || !xe(t, c))) && (p ? n && // for camelCase
      (n[v] !== void 0 || // for kebab-case
      n[c] !== void 0) && (o[v] = ks(
        p,
        d,
        v,
        void 0,
        e,
        !0
      )) : delete o[v]);
    if (a !== d)
      for (const v in a)
        (!t || !xe(t, v)) && (delete a[v], _ = !0);
  }
  _ && Zt(e.attrs, "set", "");
}
function aa(e, t, n, s) {
  const [o, a] = e.propsOptions;
  let l = !1, d;
  if (t)
    for (let p in t) {
      if (Vn(p))
        continue;
      const _ = t[p];
      let c;
      o && xe(o, c = Nt(p)) ? !a || !a.includes(c) ? n[c] = _ : (d || (d = {}))[c] = _ : Hi(e.emitsOptions, p) || (!(p in s) || _ !== s[p]) && (s[p] = _, l = !0);
    }
  if (a) {
    const p = /* @__PURE__ */ Ae(n), _ = d || qe;
    for (let c = 0; c < a.length; c++) {
      const v = a[c];
      n[v] = ks(
        o,
        p,
        v,
        _[v],
        e,
        !xe(_, v)
      );
    }
  }
  return l;
}
function ks(e, t, n, s, o, a) {
  const l = e[n];
  if (l != null) {
    const d = xe(l, "default");
    if (d && s === void 0) {
      const p = l.default;
      if (l.type !== Function && !l.skipFactory && ge(p)) {
        const { propsDefaults: _ } = o;
        if (n in _)
          s = _[n];
        else {
          const c = ci(o);
          s = _[n] = p.call(
            null,
            t
          ), c();
        }
      } else
        s = p;
      o.ce && o.ce._setProp(n, s);
    }
    l[
      0
      /* shouldCast */
    ] && (a && !d ? s = !1 : l[
      1
      /* shouldCastTrue */
    ] && (s === "" || s === wn(n)) && (s = !0));
  }
  return s;
}
const xc = /* @__PURE__ */ new WeakMap();
function la(e, t, n = !1) {
  const s = n ? xc : t.propsCache, o = s.get(e);
  if (o)
    return o;
  const a = e.props, l = {}, d = [];
  let p = !1;
  if (!ge(e)) {
    const c = (v) => {
      p = !0;
      const [E, P] = la(v, t, !0);
      Ge(l, E), P && d.push(...P);
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  if (!a && !p)
    return ke(e) && s.set(e, vn), vn;
  if (de(a))
    for (let c = 0; c < a.length; c++) {
      const v = Nt(a[c]);
      qo(v) && (l[v] = qe);
    }
  else if (a)
    for (const c in a) {
      const v = Nt(c);
      if (qo(v)) {
        const E = a[c], P = l[v] = de(E) || ge(E) ? { type: E } : Ge({}, E), U = P.type;
        let G = !1, pe = !0;
        if (de(U))
          for (let oe = 0; oe < U.length; ++oe) {
            const j = U[oe], B = ge(j) && j.name;
            if (B === "Boolean") {
              G = !0;
              break;
            } else B === "String" && (pe = !1);
          }
        else
          G = ge(U) && U.name === "Boolean";
        P[
          0
          /* shouldCast */
        ] = G, P[
          1
          /* shouldCastTrue */
        ] = pe, (G || xe(P, "default")) && d.push(v);
      }
    }
  const _ = [l, d];
  return ke(e) && s.set(e, _), _;
}
function qo(e) {
  return e[0] !== "$" && !Vn(e);
}
const Qs = (e) => e === "_" || e === "_ctx" || e === "$stable", Xs = (e) => de(e) ? e.map(Vt) : [Vt(e)], Cc = (e, t, n) => {
  if (t._n)
    return t;
  const s = Fl((...o) => Xs(t(...o)), n);
  return s._c = !1, s;
}, ca = (e, t, n) => {
  const s = e._ctx;
  for (const o in e) {
    if (Qs(o)) continue;
    const a = e[o];
    if (ge(a))
      t[o] = Cc(o, a, s);
    else if (a != null) {
      const l = Xs(a);
      t[o] = () => l;
    }
  }
}, ua = (e, t) => {
  const n = Xs(t);
  e.slots.default = () => n;
}, da = (e, t, n) => {
  for (const s in t)
    (n || !Qs(s)) && (e[s] = t[s]);
}, Sc = (e, t, n) => {
  const s = e.slots = oa();
  if (e.vnode.shapeFlag & 32) {
    const o = t._;
    o ? (da(s, t, n), n && _r(s, "_", o, !0)) : ca(t, s);
  } else t && ua(e, t);
}, Ec = (e, t, n) => {
  const { vnode: s, slots: o } = e;
  let a = !0, l = qe;
  if (s.shapeFlag & 32) {
    const d = t._;
    d ? n && d === 1 ? a = !1 : da(o, t, n) : (a = !t.$stable, ca(t, o)), l = t;
  } else t && (ua(e, t), l = { default: 1 });
  if (a)
    for (const d in o)
      !Qs(d) && l[d] == null && delete o[d];
}, rt = qc;
function Rc(e) {
  return Tc(e);
}
function Tc(e, t) {
  const n = Fi();
  n.__VUE__ = !0;
  const {
    insert: s,
    remove: o,
    patchProp: a,
    createElement: l,
    createText: d,
    createComment: p,
    setText: _,
    setElementText: c,
    parentNode: v,
    nextSibling: E,
    setScopeId: P = Ht,
    insertStaticContent: U
  } = e, G = (m, b, x, A = null, q = null, O = null, I = void 0, H = null, V = !!b.dynamicChildren) => {
    if (m === b)
      return;
    m && !Ln(m, b) && (A = N(m), X(m, q, O, !0), m = null), b.patchFlag === -2 && (V = !1, b.dynamicChildren = null), b.dynamicChildren && m && m.dynamicChildren && m.dynamicChildren.hasOnce && (b.dynamicChildren === vn && (b.dynamicChildren = []), b.dynamicChildren.hasOnce = !0);
    const { type: D, ref: ie, shapeFlag: z } = b;
    switch (D) {
      case Wi:
        pe(m, b, x, A);
        break;
      case Mt:
        oe(m, b, x, A);
        break;
      case fs:
        m == null && j(b, x, A, I);
        break;
      case Ke:
        vt(
          m,
          b,
          x,
          A,
          q,
          O,
          I,
          H,
          V
        );
        break;
      default:
        z & 1 ? ce(
          m,
          b,
          x,
          A,
          q,
          O,
          I,
          H,
          V
        ) : z & 6 ? ft(
          m,
          b,
          x,
          A,
          q,
          O,
          I,
          H,
          V
        ) : (z & 64 || z & 128) && D.process(
          m,
          b,
          x,
          A,
          q,
          O,
          I,
          H,
          V,
          W
        );
    }
    ie != null && q ? Kn(ie, m && m.ref, O, b || m, !b) : ie == null && m && m.ref != null && Kn(m.ref, null, O, m, !0);
  }, pe = (m, b, x, A) => {
    if (m == null)
      s(
        b.el = d(b.children),
        x,
        A
      );
    else {
      const q = b.el = m.el;
      b.children !== m.children && _(q, b.children);
    }
  }, oe = (m, b, x, A) => {
    m == null ? s(
      b.el = p(b.children || ""),
      x,
      A
    ) : b.el = m.el;
  }, j = (m, b, x, A) => {
    [m.el, m.anchor] = U(
      m.children,
      b,
      x,
      A,
      m.el,
      m.anchor
    );
  }, B = ({ el: m, anchor: b }, x, A) => {
    let q;
    for (; m && m !== b; )
      q = E(m), s(m, x, A), m = q;
    s(b, x, A);
  }, M = ({ el: m, anchor: b }) => {
    let x;
    for (; m && m !== b; )
      x = E(m), o(m), m = x;
    o(b);
  }, ce = (m, b, x, A, q, O, I, H, V) => {
    if (b.type === "svg" ? I = "svg" : b.type === "math" && (I = "mathml"), m == null)
      Pe(
        b,
        x,
        A,
        q,
        O,
        I,
        H,
        V
      );
    else {
      const D = m.el && m.el._isVueCE ? m.el : null;
      try {
        D && D._beginPatch(), dt(
          m,
          b,
          q,
          O,
          I,
          H,
          V
        );
      } finally {
        D && D._endPatch();
      }
    }
  }, Pe = (m, b, x, A, q, O, I, H) => {
    let V, D;
    const { props: ie, shapeFlag: z, transition: se, dirs: fe } = m;
    if (V = m.el = l(
      m.type,
      O,
      ie && ie.is,
      ie
    ), z & 8 ? c(V, m.children) : z & 16 && Ze(
      m.children,
      V,
      null,
      A,
      q,
      ds(m, O),
      I,
      H
    ), fe && pn(m, null, A, "created"), ve(V, m, m.scopeId, I, A), ie) {
      for (const Ee in ie)
        Ee !== "value" && !Vn(Ee) && a(V, Ee, null, ie[Ee], O, A);
      "value" in ie && a(V, "value", null, ie.value, O), (D = ie.onVnodeBeforeMount) && Lt(D, A, m);
    }
    fe && pn(m, null, A, "beforeMount");
    const _e = Ac(q, se);
    _e ? se.beforeEnter(V) : se && !se.persisted && (V[Pc] = !0), s(V, b, x), ((D = ie && ie.onVnodeMounted) || _e || fe) && rt(() => {
      try {
        D && Lt(D, A, m), _e && se.enter(V), fe && pn(m, null, A, "mounted");
      } finally {
      }
    }, q);
  }, ve = (m, b, x, A, q) => {
    if (x && P(m, x), A)
      for (let O = 0; O < A.length; O++)
        P(m, A[O]);
    if (q) {
      let O = q.subTree;
      if (b === O || ha(O.type) && (O.ssContent === b || O.ssFallback === b)) {
        const I = q.vnode;
        ve(
          m,
          I,
          I.scopeId,
          I.slotScopeIds,
          q.parent
        );
      }
    }
  }, Ze = (m, b, x, A, q, O, I, H, V = 0) => {
    for (let D = V; D < m.length; D++) {
      const ie = m[D] = H ? Yt(m[D]) : Vt(m[D]);
      G(
        null,
        ie,
        b,
        x,
        A,
        q,
        O,
        I,
        H
      );
    }
  }, dt = (m, b, x, A, q, O, I) => {
    const H = b.el = m.el;
    let { patchFlag: V, dynamicChildren: D, dirs: ie } = b;
    V |= m.patchFlag & 16;
    const z = m.props || qe, se = b.props || qe;
    let fe;
    if (x && hn(x, !1), (fe = se.onVnodeBeforeUpdate) && Lt(fe, x, b, m), ie && pn(b, m, x, "beforeUpdate"), x && hn(x, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    D && (!m.dynamicChildren || m.dynamicChildren.length !== D.length) && (V = 0, I = !1, D = null), (z.innerHTML && se.innerHTML == null || z.textContent && se.textContent == null) && c(H, ""), D ? et(
      m.dynamicChildren,
      D,
      H,
      x,
      A,
      ds(b, q),
      O
    ) : I || be(
      m,
      b,
      H,
      null,
      x,
      A,
      ds(b, q),
      O,
      !1
    ), V > 0) {
      if (V & 16)
        ht(H, z, se, x, q);
      else if (V & 2 && z.class !== se.class && a(H, "class", null, se.class, q), V & 4 && a(H, "style", z.style, se.style, q), V & 8) {
        const _e = b.dynamicProps;
        for (let Ee = 0; Ee < _e.length; Ee++) {
          const Ce = _e[Ee], Le = z[Ce], h = se[Ce];
          (h !== Le || Ce === "value") && a(H, Ce, Le, h, q, x);
        }
      }
      V & 1 && m.children !== b.children && c(H, b.children);
    } else !I && D == null && ht(H, z, se, x, q);
    ((fe = se.onVnodeUpdated) || ie) && rt(() => {
      fe && Lt(fe, x, b, m), ie && pn(b, m, x, "updated");
    }, A);
  }, et = (m, b, x, A, q, O, I) => {
    for (let H = 0; H < b.length; H++) {
      const V = m[H], D = b[H], ie = V.el || zn(V), z = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        ie && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (V.type === Ke || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Ln(V, D) || // - In the case of a component, it could contain anything.
        V.shapeFlag & 198) ? v(ie) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          x
        )
      );
      G(
        V,
        D,
        z,
        null,
        A,
        q,
        O,
        I,
        !0
      );
    }
  }, ht = (m, b, x, A, q) => {
    if (b !== x) {
      if (b !== qe)
        for (const O in b)
          !Vn(O) && !(O in x) && a(
            m,
            O,
            b[O],
            null,
            q,
            A
          );
      for (const O in x) {
        if (Vn(O)) continue;
        const I = x[O], H = b[O];
        I !== H && O !== "value" && a(m, O, H, I, q, A);
      }
      "value" in x && a(m, "value", b.value, x.value, q);
    }
  }, vt = (m, b, x, A, q, O, I, H, V) => {
    const D = b.el = m ? m.el : d(""), ie = b.anchor = m ? m.anchor : d("");
    let { patchFlag: z, dynamicChildren: se, slotScopeIds: fe } = b;
    fe && (H = H ? H.concat(fe) : fe), m == null ? (s(D, x, A), s(ie, x, A), Ze(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      b.children || [],
      x,
      ie,
      q,
      O,
      I,
      H,
      V
    )) : z > 0 && z & 64 && se && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    m.dynamicChildren && m.dynamicChildren.length === se.length ? (et(
      m.dynamicChildren,
      se,
      x,
      q,
      O,
      I,
      H
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (b.key != null || q && b === q.subTree) && fa(
      m,
      b,
      !0
      /* shallow */
    )) : be(
      m,
      b,
      x,
      ie,
      q,
      O,
      I,
      H,
      V
    );
  }, ft = (m, b, x, A, q, O, I, H, V) => {
    b.slotScopeIds = H, m == null ? b.shapeFlag & 512 ? q.ctx.activate(
      b,
      x,
      A,
      I,
      V
    ) : Je(
      b,
      x,
      A,
      q,
      O,
      I,
      V
    ) : Rt(m, b, V);
  }, Je = (m, b, x, A, q, O, I) => {
    const H = m.component = Lc(
      m,
      A,
      q
    );
    if (zs(m) && (H.ctx.renderer = W), jc(H, !1, I), H.asyncDep) {
      if (q && q.registerDep(
        H,
        Ie,
        I,
        O
      ), !m.el) {
        const V = H.subTree = je(Mt);
        oe(null, V, b, x), m.placeholder = V.el;
      }
    } else
      Ie(
        H,
        m,
        b,
        x,
        q,
        O,
        I
      );
  }, Rt = (m, b, x) => {
    const A = b.component = m.component;
    if (_c(m, b, x))
      if (A.asyncDep && !A.asyncResolved) {
        b.el = m.el, b.placeholder = m.placeholder, ye(A, b, x);
        return;
      } else
        A.next = b, A.update();
    else
      b.el = m.el, b.placeholder = m.placeholder, A.vnode = b;
  }, Ie = (m, b, x, A, q, O, I) => {
    const H = () => {
      if (m.isMounted) {
        let { next: z, bu: se, u: fe, parent: _e, vnode: Ee } = m;
        {
          const pt = pa(m);
          if (pt) {
            z && (z.el = Ee.el, ye(m, z, I)), pt.asyncDep.then(() => {
              const mt = () => {
                m.job.flags & 8 || (q && q.pendingBranch ? rt(mt, q) : D());
              };
              mt.flags = 48, rt(mt, q);
            });
            return;
          }
        }
        let Ce = z, Le;
        hn(m, !1), z ? (z.el = Ee.el, ye(m, z, I)) : z = Ee, se && xi(se), (Le = z.props && z.props.onVnodeBeforeUpdate) && Lt(Le, _e, z, Ee), hn(m, !0);
        const h = ko(m), Ne = m.subTree;
        m.subTree = h, G(
          Ne,
          h,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          v(
            Ne.el || zn(Ne)
          ),
          // anchor may have changed if it's in a fragment
          N(Ne),
          m,
          q,
          O
        ), z.el = h.el, Ce === null && yc(m, h.el), fe && rt(fe, q), (Le = z.props && z.props.onVnodeUpdated) && rt(
          () => Lt(Le, _e, z, Ee),
          q
        );
      } else {
        let z;
        const { el: se, props: fe } = b, { bm: _e, m: Ee, parent: Ce, root: Le, type: h } = m, Ne = Gn(b);
        hn(m, !1), _e && xi(_e), !Ne && (z = fe && fe.onVnodeBeforeMount) && Lt(z, Ce, b), hn(m, !0);
        {
          Le.ce && Le.ce._hasShadowRoot() && Le.ce._injectChildStyle(
            h,
            m.parent ? m.parent.type : void 0
          );
          const pt = m.subTree = ko(m);
          G(
            null,
            pt,
            x,
            A,
            m,
            q,
            O
          ), b.el = pt.el;
        }
        if (Ee && rt(Ee, q), !Ne && (z = fe && fe.onVnodeMounted)) {
          const pt = b;
          rt(
            () => Lt(z, Ce, pt),
            q
          );
        }
        (b.shapeFlag & 256 || Ce && Gn(Ce.vnode) && Ce.vnode.shapeFlag & 256) && m.a && rt(m.a, q), m.isMounted = !0, b = x = A = null;
      }
    };
    m.scope.on();
    const V = m.effect = new Cr(H);
    m.scope.off();
    const D = m.update = V.run.bind(V), ie = m.job = V.runIfDirty.bind(V);
    ie.i = m, ie.id = m.uid, V.scheduler = () => Js(ie), hn(m, !0), D();
  }, ye = (m, b, x) => {
    b.component = m;
    const A = m.vnode.props;
    m.vnode = b, m.next = null, wc(m, b.props, A, x), Ec(m, b.children, x), Kt(), Ur(m), Gt();
  }, be = (m, b, x, A, q, O, I, H, V = !1) => {
    const D = m && m.children, ie = m ? m.shapeFlag : 0, z = b.children, { patchFlag: se, shapeFlag: fe } = b;
    if (se > 0) {
      if (se & 128) {
        _t(
          D,
          z,
          x,
          A,
          q,
          O,
          I,
          H,
          V
        );
        return;
      } else if (se & 256) {
        Ve(
          D,
          z,
          x,
          A,
          q,
          O,
          I,
          H,
          V
        );
        return;
      }
    }
    fe & 8 ? (ie & 16 && ze(D, q, O), z !== D && c(x, z)) : ie & 16 ? fe & 16 ? _t(
      D,
      z,
      x,
      A,
      q,
      O,
      I,
      H,
      V
    ) : ze(D, q, O, !0) : (ie & 8 && c(x, ""), fe & 16 && Ze(
      z,
      x,
      A,
      q,
      O,
      I,
      H,
      V
    ));
  }, Ve = (m, b, x, A, q, O, I, H, V) => {
    m = m || vn, b = b || vn;
    const D = m.length, ie = b.length, z = Math.min(D, ie);
    let se;
    for (se = 0; se < z; se++) {
      const fe = b[se] = V ? Yt(b[se]) : Vt(b[se]);
      G(
        m[se],
        fe,
        x,
        null,
        q,
        O,
        I,
        H,
        V
      );
    }
    D > ie ? ze(
      m,
      q,
      O,
      !0,
      !1,
      z
    ) : Ze(
      b,
      x,
      A,
      q,
      O,
      I,
      H,
      V,
      z
    );
  }, _t = (m, b, x, A, q, O, I, H, V) => {
    let D = 0;
    const ie = b.length;
    let z = m.length - 1, se = ie - 1;
    for (; D <= z && D <= se; ) {
      const fe = m[D], _e = b[D] = V ? Yt(b[D]) : Vt(b[D]);
      if (Ln(fe, _e))
        G(
          fe,
          _e,
          x,
          null,
          q,
          O,
          I,
          H,
          V
        );
      else
        break;
      D++;
    }
    for (; D <= z && D <= se; ) {
      const fe = m[z], _e = b[se] = V ? Yt(b[se]) : Vt(b[se]);
      if (Ln(fe, _e))
        G(
          fe,
          _e,
          x,
          null,
          q,
          O,
          I,
          H,
          V
        );
      else
        break;
      z--, se--;
    }
    if (D > z) {
      if (D <= se) {
        const fe = se + 1, _e = fe < ie ? b[fe].el : A;
        for (; D <= se; )
          G(
            null,
            b[D] = V ? Yt(b[D]) : Vt(b[D]),
            x,
            _e,
            q,
            O,
            I,
            H,
            V
          ), D++;
      }
    } else if (D > se)
      for (; D <= z; )
        X(m[D], q, O, !0), D++;
    else {
      const fe = D, _e = D, Ee = /* @__PURE__ */ new Map();
      for (D = _e; D <= se; D++) {
        const st = b[D] = V ? Yt(b[D]) : Vt(b[D]);
        st.key != null && Ee.set(st.key, D);
      }
      let Ce, Le = 0;
      const h = se - _e + 1;
      let Ne = !1, pt = 0;
      const mt = new Array(h);
      for (D = 0; D < h; D++) mt[D] = 0;
      for (D = fe; D <= z; D++) {
        const st = m[D];
        if (Le >= h) {
          X(st, q, O, !0);
          continue;
        }
        let bt;
        if (st.key != null)
          bt = Ee.get(st.key);
        else
          for (Ce = _e; Ce <= se; Ce++)
            if (mt[Ce - _e] === 0 && Ln(st, b[Ce])) {
              bt = Ce;
              break;
            }
        bt === void 0 ? X(st, q, O, !0) : (mt[bt - _e] = D + 1, bt >= pt ? pt = bt : Ne = !0, G(
          st,
          b[bt],
          x,
          null,
          q,
          O,
          I,
          H,
          V
        ), Le++);
      }
      const di = Ne ? kc(mt) : vn;
      for (Ce = di.length - 1, D = h - 1; D >= 0; D--) {
        const st = _e + D, bt = b[st], Tt = b[st + 1], xn = st + 1 < ie ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Tt.el || zn(Tt)
        ) : A;
        mt[D] === 0 ? G(
          null,
          bt,
          x,
          xn,
          q,
          O,
          I,
          H,
          V
        ) : Ne && (Ce < 0 || D !== di[Ce] ? ne(bt, x, xn, 2) : Ce--);
      }
    }
  }, ne = (m, b, x, A, q = null) => {
    const { el: O, type: I, transition: H, children: V, shapeFlag: D } = m;
    if (D & 6) {
      ne(m.component.subTree, b, x, A);
      return;
    }
    if (D & 128) {
      m.suspense.move(b, x, A);
      return;
    }
    if (D & 64) {
      I.move(m, b, x, W);
      return;
    }
    if (I === Ke) {
      s(O, b, x);
      for (let z = 0; z < V.length; z++)
        ne(V[z], b, x, A);
      s(m.anchor, b, x);
      return;
    }
    if (I === fs) {
      B(m, b, x);
      return;
    }
    if (A !== 2 && D & 1 && H)
      if (A === 0)
        H.persisted && !O[cs] ? s(O, b, x) : (H.beforeEnter(O), s(O, b, x), rt(() => H.enter(O), q));
      else {
        const { leave: z, delayLeave: se, afterLeave: fe } = H, _e = () => {
          m.ctx.isUnmounted ? o(O) : s(O, b, x);
        }, Ee = () => {
          const Ce = O._isLeaving || !!O[cs];
          O._isLeaving && O[cs](
            !0
            /* cancelled */
          ), H.persisted && !Ce ? _e() : z(O, () => {
            _e(), fe && fe();
          });
        };
        se ? se(O, _e, Ee) : Ee();
      }
    else
      s(O, b, x);
  }, X = (m, b, x, A = !1, q = !1) => {
    const {
      type: O,
      props: I,
      ref: H,
      children: V,
      dynamicChildren: D,
      shapeFlag: ie,
      patchFlag: z,
      dirs: se,
      cacheIndex: fe,
      memo: _e
    } = m;
    if ((z === -2 || D && D.hasOnce) && (q = !1), H != null && (Kt(), Kn(H, null, x, m, !0), Gt()), fe != null && (!m.ctx || m.ctx === b) && (b.renderCache[fe] = void 0), ie & 256 && b.ctx.deactivate(m))
      return;
    const Ee = ie & 1 && se, Ce = !Gn(m);
    let Le;
    if (Ce && (Le = I && I.onVnodeBeforeUnmount) && Lt(Le, b, m), ie & 6)
      yt(m.component, x, A);
    else {
      if (ie & 128) {
        m.suspense.unmount(x, A);
        return;
      }
      Ee && pn(m, null, b, "beforeUnmount"), ie & 64 ? m.type.remove(
        m,
        b,
        x,
        W,
        A
      ) : D && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !D.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (O !== Ke || z > 0 && z & 64) ? ze(
        D,
        b,
        x,
        !1,
        !0
      ) : (O === Ke && z & 384 || !q && ie & 16) && ze(V, b, x), A && tt(m);
    }
    const h = _e != null && fe == null;
    (Ce && (Le = I && I.onVnodeUnmounted) || Ee || h) && rt(() => {
      Le && Lt(Le, b, m), Ee && pn(m, null, b, "unmounted"), h && (m.el = null);
    }, x);
  }, tt = (m) => {
    const { type: b, el: x, anchor: A, transition: q } = m, O = b === Ke;
    if (O && !q) {
      Me(x, A);
      return;
    }
    if (b === fs) {
      M(m), q && !q.persisted && q.afterLeave && q.afterLeave();
      return;
    }
    const I = O ? Es(m) : m, H = () => {
      O ? v(x) && Me(x, A) : o(x), q && !q.persisted && q.afterLeave && q.afterLeave();
    };
    if (I && I.shapeFlag & 1 && q && !q.persisted) {
      const { leave: V, delayLeave: D } = q, ie = I.el, z = () => V(ie, H);
      D ? D(ie, H, z) : z();
    } else
      H();
  }, Me = (m, b) => {
    let x;
    for (; m !== b; )
      x = E(m), o(m), m = x;
    o(b);
  }, yt = (m, b, x) => {
    const { bum: A, scope: q, job: O, subTree: I, um: H, m: V, a: D } = m;
    Oo(V), Oo(D), A && xi(A), q.stop(), O ? (O.flags |= 8, X(I, m, b, x)) : I && (I.transition = m.vnode.transition, X(I, m, b, x)), H && rt(H, b);
    const ie = () => {
      m.isUnmounted = !0;
    };
    ie.flags = 16, rt(ie, b);
  }, ze = (m, b, x, A = !1, q = !1, O = 0) => {
    for (let I = O; I < m.length; I++)
      X(m[I], b, x, A, q);
  }, N = (m) => {
    if (m.shapeFlag & 6)
      return N(m.component.subTree);
    if (m.shapeFlag & 128)
      return m.suspense.next();
    const b = E(m.anchor || m.el), x = b && b[Ul];
    return x ? E(x) : b;
  }, ee = (m, b, x) => {
    const A = m && b._vnode ? void 0 : m && m.component ? m.component.uid : $c();
    Ll(() => {
      m == null ? b._vnode && X(b._vnode, null, null, !0) : G(
        b._vnode || null,
        m,
        b,
        null,
        null,
        null,
        x
      ), b._vnode = m;
    }, A);
  }, W = {
    p: G,
    um: X,
    m: ne,
    r: tt,
    mt: Je,
    mc: Ze,
    pc: be,
    pbc: et,
    n: N,
    o: e
  };
  return {
    render: ee,
    hydrate: void 0,
    createApp: fc(ee)
  };
}
function ds({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function hn({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Ac(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function fa(e, t, n = !1) {
  const s = e.children, o = t.children;
  if (de(s) && de(o))
    for (let a = 0; a < s.length; a++) {
      const l = s[a];
      let d = o[a];
      d.shapeFlag & 1 && !d.dynamicChildren && ((d.patchFlag <= 0 || d.patchFlag === 32) && (d = o[a] = Yt(o[a]), d.el = l.el), !n && d.patchFlag !== -2 && fa(l, d)), d.type === Wi && (d.patchFlag === -1 && (d = o[a] = Yt(d)), d.el = l.el), d.type === Mt && !d.el && (d.el = l.el);
    }
}
function kc(e) {
  const t = e.slice(), n = [0];
  let s, o, a, l, d;
  const p = e.length;
  for (s = 0; s < p; s++) {
    const _ = e[s];
    if (_ !== 0) {
      if (o = n[n.length - 1], e[o] < _) {
        t[s] = o, n.push(s);
        continue;
      }
      for (a = 0, l = n.length - 1; a < l; )
        d = a + l >> 1, e[n[d]] < _ ? a = d + 1 : l = d;
      _ < e[n[a]] && (a > 0 && (t[s] = n[a - 1]), n[a] = s);
    }
  }
  for (a = n.length, l = n[a - 1]; a-- > 0; )
    n[a] = l, l = t[l];
  return n;
}
function pa(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : pa(t);
}
function Oo(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function zn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return zn(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? zn(n.activeBranch) : null;
}
const ha = (e) => e.__isSuspense, Pc = /* @__PURE__ */ Symbol("_deferredEnter");
function qc(e, t) {
  t && t.pendingBranch ? de(e) ? t.effects.push(...e) : t.effects.push(e) : $l(e);
}
const Ke = /* @__PURE__ */ Symbol.for("v-fgt"), Wi = /* @__PURE__ */ Symbol.for("v-txt"), Mt = /* @__PURE__ */ Symbol.for("v-cmt"), fs = /* @__PURE__ */ Symbol.for("v-stc"), bn = [];
let gt = null;
function Ue(e = !1) {
  bn.push(gt = e ? null : []);
}
function ma() {
  bn.pop(), gt = bn[bn.length - 1] || null;
}
let ni = 1;
function qi(e, t = !1) {
  ni += e, e < 0 && gt && t && (gt.hasOnce = !0);
}
function ga(e) {
  return e.dynamicChildren = ni > 0 ? gt || vn : null, ma(), ni > 0 && gt && gt.push(e), e;
}
function We(e, t, n, s, o, a) {
  return ga(
    f(
      e,
      t,
      n,
      s,
      o,
      a,
      !0
    )
  );
}
function Oc(e, t, n, s, o) {
  return ga(
    je(
      e,
      t,
      n,
      s,
      o,
      !0
    )
  );
}
function ii(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Ln(e, t) {
  return e.type === t.type && e.key === t.key;
}
const va = ({ key: e }) => e ?? null, Ei = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? Be(e) || /* @__PURE__ */ it(e) || ge(e) ? { i: Ct, r: e, k: t, f: !!n } : e : null);
function f(e, t = null, n = null, s = 0, o = null, a = e === Ke ? 0 : 1, l = !1, d = !1) {
  const p = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && va(t),
    ref: t && Ei(t),
    scopeId: Kr,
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
    shapeFlag: a,
    patchFlag: s,
    dynamicProps: o,
    dynamicChildren: null,
    appContext: null,
    ctx: Ct
  };
  return d ? (Oi(p, n), a & 128 && e.normalize(p)) : n && (p.shapeFlag |= Be(n) ? 8 : 16), ni > 0 && // avoid a block node from tracking itself
  !l && // has current parent block
  gt && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (p.patchFlag > 0 || a & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  p.patchFlag !== 32 && gt.push(p), p;
}
const je = Nc;
function Nc(e, t = null, n = null, s = 0, o = null, a = !1) {
  if ((!e || e === sc) && (e = Mt), ii(e)) {
    const d = Pn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && Oi(d, n), ni > 0 && !a && gt && (d.shapeFlag & 6 ? gt[gt.indexOf(e)] = d : gt.push(d)), d.patchFlag = -2, d;
  }
  if (Hc(e) && (e = e.__vccOpts), t) {
    t = Dc(t);
    let { class: d, style: p } = t;
    d && !Be(d) && (t.class = js(d)), ke(p) && (/* @__PURE__ */ Gs(p) && !de(p) && (p = Ge({}, p)), t.style = Fs(p));
  }
  const l = Be(e) ? 1 : ha(e) ? 128 : Ui(e) ? 64 : ke(e) ? 4 : ge(e) ? 2 : 0;
  return f(
    e,
    t,
    n,
    s,
    o,
    l,
    a,
    !0
  );
}
function Dc(e) {
  return e ? /* @__PURE__ */ Gs(e) ? Ge({}, e) : ra(e) ? Ge({}, e[wa] || e) : e : null;
}
function Pn(e, t, n = !1, s = !1) {
  const { props: o, ref: a, patchFlag: l, children: d, transition: p } = e, _ = t ? Ic(o || {}, t) : o, c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: _,
    key: _ && va(_),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && a ? de(a) ? a.concat(Ei(t)) : [a, Ei(t)] : Ei(t)
    ) : a,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: d,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: t && e.type !== Ke ? l === -1 ? 16 : l | 16 : l,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: p,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && Pn(e.ssContent),
    ssFallback: e.ssFallback && Pn(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return p && s && Wn(
    c,
    p.clone(c)
  ), c;
}
function re(e = " ", t = 0) {
  return je(Wi, null, e, t);
}
function Ys(e = "", t = !1) {
  return t ? (Ue(), Oc(Mt, null, e)) : je(Mt, null, e);
}
function Vt(e) {
  return e == null || typeof e == "boolean" ? je(Mt) : de(e) ? je(
    Ke,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : ii(e) ? Yt(e) : je(Wi, null, String(e));
}
function Yt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Pn(e);
}
function Oi(e, t) {
  let n = 0;
  const { shapeFlag: s } = e;
  if (t == null)
    t = null;
  else if (de(t))
    n = 16;
  else if (typeof t == "object")
    if (s & 65) {
      const o = t.default;
      o && (o._c && (o._d = !1), Oi(e, o()), o._c && (o._d = !0));
      return;
    } else {
      n = 32;
      const o = t._;
      !o && !ra(t) ? t._ctx = Ct : o === 3 && Ct && (Ct.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (ge(t)) {
    if (s & 65) {
      Oi(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Ct }, n = 32;
  } else
    t = String(t), s & 64 ? (n = 16, t = [re(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function Ic(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const s = e[n];
    for (const o in s)
      if (o === "class")
        t.class !== s.class && (t.class = js([t.class, s.class]));
      else if (o === "style")
        t.style = Fs([t.style, s.style]);
      else if (Mi(o)) {
        const a = t[o], l = s[o];
        l && a !== l && !(de(a) && a.includes(l)) ? t[o] = a ? [].concat(a, l) : l : l == null && a == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !$i(o) && (t[o] = l);
      } else o !== "" && (t[o] = s[o]);
  }
  return t;
}
function Lt(e, t, n, s = null) {
  It(e, t, 7, [
    n,
    s
  ]);
}
const Mc = /* @__PURE__ */ ea();
let _a = 0;
function $c() {
  return _a;
}
function Lc(e, t, n) {
  const s = e.type, o = (t ? t.appContext : e.appContext) || Mc, a = {
    uid: _a++,
    vnode: e,
    type: s,
    parent: t,
    appContext: o,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new cl(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(o.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: la(s, o),
    emitsOptions: ta(s, o),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: qe,
    // inheritAttrs
    inheritAttrs: s.inheritAttrs,
    // state
    ctx: qe,
    data: qe,
    props: qe,
    attrs: qe,
    slots: qe,
    refs: qe,
    setupState: qe,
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
  return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = hc.bind(null, a), e.ce && e.ce(a), a;
}
let ct = null;
const Fc = () => ct || Ct;
let Ni, si;
{
  const e = Fi(), t = (n, s) => {
    let o;
    return (o = e[n]) || (o = e[n] = []), o.push(s), (a) => {
      o.length > 1 ? o.forEach((l) => l(a)) : o[0](a);
    };
  };
  Ni = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => ct = n
  ), si = t(
    "__VUE_SSR_SETTERS__",
    (n) => oi = n
  );
}
const ci = (e) => {
  const t = ct;
  return Ni(e), e.scope.on(), () => {
    e.scope.off(), Ni(t);
  };
}, No = () => {
  ct && ct.scope.off(), Ni(null);
};
function ya(e) {
  return e.vnode.shapeFlag & 4;
}
let oi = !1;
function jc(e, t = !1, n = !1) {
  t && si(t);
  const { props: s, children: o } = e.vnode, a = ya(e);
  bc(e, s, a, t), Sc(e, o, n || t);
  const l = a ? Bc(e, t) : void 0;
  return t && si(!1), l;
}
function Bc(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, oc);
  const { setup: s } = n;
  if (s) {
    Kt();
    const o = e.setupContext = s.length > 1 ? Uc(e) : null, a = ci(e), l = li(
      s,
      e,
      0,
      [
        e.props,
        o
      ]
    ), d = hr(l);
    if (Gt(), a(), (d || e.sp) && !Gn(e) && Qr(e), d) {
      if (l.then(No, No), t)
        return l.then((p) => {
          si(!0);
          try {
            Do(e, p, t);
          } finally {
            si(!1);
          }
        }).catch((p) => {
          Bi(p, e, 0, void 0, !0), e.ssrRender = (_, c) => c("<!---->");
        });
      e.asyncDep = l;
    } else
      Do(e, l);
  } else
    ba(e);
}
function Do(e, t, n) {
  ge(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : ke(t) && (e.setupState = jr(t)), ba(e);
}
function ba(e, t, n) {
  const s = e.type;
  e.render || (e.render = s.render || Ht);
  {
    const o = ci(e);
    Kt();
    try {
      rc(e);
    } finally {
      Gt(), o();
    }
  }
}
const wa = /* @__PURE__ */ Symbol(), Vc = {
  get(e, t) {
    return nt(e, "get", ""), t === wa ? e : e[t];
  }
};
function Uc(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, Vc),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Ki(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(jr(Tl(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Jn)
        return Jn[n](e);
    },
    has(t, n) {
      return n in t || n in Jn;
    }
  })) : e.proxy;
}
function Hc(e) {
  return ge(e) && "__vccOpts" in e;
}
const xt = (e, t) => /* @__PURE__ */ Ol(e, t, oi);
function wt(e, t, n) {
  try {
    qi(-1);
    const s = arguments.length;
    return s === 2 ? ke(t) && !de(t) ? ii(t) ? je(e, null, [t]) : je(e, t) : je(e, null, t) : (s > 3 ? n = Array.prototype.slice.call(arguments, 2) : s === 3 && ii(n) && (n = [n]), je(e, t, n));
  } finally {
    qi(1);
  }
}
const Wc = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Ps;
const Io = typeof window < "u" && window.trustedTypes;
if (Io)
  try {
    Ps = /* @__PURE__ */ Io.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const xa = Ps ? (e) => Ps.createHTML(e) : (e) => e, Kc = "http://www.w3.org/2000/svg", Gc = "http://www.w3.org/1998/Math/MathML", Xt = typeof document < "u" ? document : null, Mo = Xt && /* @__PURE__ */ Xt.createElement("template"), Jc = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, s) => {
    const o = t === "svg" ? Xt.createElementNS(Kc, e) : t === "mathml" ? Xt.createElementNS(Gc, e) : n ? Xt.createElement(e, { is: n }) : Xt.createElement(e);
    return e === "select" && s && s.multiple != null && o.setAttribute("multiple", s.multiple), o;
  },
  createText: (e) => Xt.createTextNode(e),
  createComment: (e) => Xt.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => Xt.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, s, o, a) {
    const l = n ? n.previousSibling : t.lastChild;
    if (o && (o === a || o.nextSibling))
      for (; t.insertBefore(o.cloneNode(!0), n), !(o === a || !(o = o.nextSibling)); )
        ;
    else {
      Mo.innerHTML = xa(
        s === "svg" ? `<svg>${e}</svg>` : s === "mathml" ? `<math>${e}</math>` : e
      );
      const d = Mo.content;
      if (s === "svg" || s === "mathml") {
        const p = d.firstChild;
        for (; p.firstChild; )
          d.appendChild(p.firstChild);
        d.removeChild(p);
      }
      t.insertBefore(d, n);
    }
    return [
      // first
      l ? l.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, zc = /* @__PURE__ */ Symbol("_vtc");
function Qc(e, t, n) {
  const s = e[zc];
  s && (t = (t ? [t, ...s] : [...s]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const $o = /* @__PURE__ */ Symbol("_vod"), Xc = /* @__PURE__ */ Symbol("_vsh"), Yc = /* @__PURE__ */ Symbol(""), Zc = /(?:^|;)\s*display\s*:/;
function eu(e, t, n) {
  const s = e.style, o = Be(n);
  let a = !1;
  if (n && !o) {
    if (t)
      if (Be(t))
        for (const l of t.split(";")) {
          const d = l.slice(0, l.indexOf(":")).trim();
          n[d] == null && Bn(s, d, "");
        }
      else
        for (const l in t)
          n[l] == null && Bn(s, l, "");
    for (const l in n) {
      l === "display" && (a = !0);
      const d = n[l];
      d != null ? nu(
        e,
        l,
        !Be(t) && t ? t[l] : void 0,
        d
      ) || Bn(s, l, d) : Bn(s, l, "");
    }
  } else if (o) {
    if (t !== n) {
      const l = s[Yc];
      l && (n += ";" + l), s.cssText = n, a = Zc.test(n);
    }
  } else t && e.removeAttribute("style");
  $o in e && ((!o || t !== n) && (e[$o] = a ? s.display : ""), e[Xc] && (s.display = "none"));
}
const bi = /\s*!important$/;
function Bn(e, t, n) {
  if (de(n))
    n.forEach((s) => Bn(e, t, s));
  else if (n == null && (n = ""), t.startsWith("--"))
    bi.test(n) ? e.setProperty(t, n.replace(bi, ""), "important") : e.setProperty(t, n);
  else {
    const s = tu(e, t);
    bi.test(n) ? e.setProperty(
      wn(s),
      n.replace(bi, ""),
      "important"
    ) : e[s] = n;
  }
}
const Lo = ["Webkit", "Moz", "ms"], ps = {};
function tu(e, t) {
  const n = ps[t];
  if (n)
    return n;
  let s = Nt(t);
  if (s !== "filter" && s in e)
    return ps[t] = s;
  s = vr(s);
  for (let o = 0; o < Lo.length; o++) {
    const a = Lo[o] + s;
    if (a in e)
      return ps[t] = a;
  }
  return t;
}
function nu(e, t, n, s) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && Be(s) && n === s;
}
const Fo = "http://www.w3.org/1999/xlink";
function jo(e, t, n, s, o, a = rl(t)) {
  s && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Fo, t.slice(6, t.length)) : e.setAttributeNS(Fo, t, n) : n == null || a && !yr(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    a ? "" : Wt(n) ? String(n) : n
  );
}
function Bo(e, t, n, s, o) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? xa(n) : n);
    return;
  }
  const a = e.tagName;
  if (t === "value" && a !== "PROGRESS" && // custom elements may use _value internally
  !a.includes("-")) {
    const d = a === "OPTION" ? e.getAttribute("value") || "" : e.value, p = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (d !== p || !("_value" in e)) && (e.value = p), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let l = !1;
  if (n === "" || n == null) {
    const d = typeof e[t];
    d === "boolean" ? n = yr(n) : n == null && d === "string" ? (n = "", l = !0) : d === "number" && (n = 0, l = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  l && e.removeAttribute(o || t);
}
function gn(e, t, n, s) {
  e.addEventListener(t, n, s);
}
function iu(e, t, n, s) {
  e.removeEventListener(t, n, s);
}
const Vo = /* @__PURE__ */ Symbol("_vei");
function su(e, t, n, s, o = null) {
  const a = e[Vo] || (e[Vo] = {}), l = a[t];
  if (s && l)
    l.value = s;
  else {
    const [d, p] = au(t);
    if (s) {
      const _ = a[t] = uu(
        s,
        o
      );
      gn(e, d, _, p);
    } else l && (iu(e, d, l, p), a[t] = void 0);
  }
}
const ou = /(Once|Passive|Capture)$/, ru = /^on:?(?:Once|Passive|Capture)$/;
function au(e) {
  let t, n;
  for (; (n = e.match(ou)) && !ru.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : wn(e.slice(2)), t];
}
let hs = 0;
const lu = /* @__PURE__ */ Promise.resolve(), cu = () => hs || (lu.then(() => hs = 0), hs = Date.now());
function uu(e, t) {
  const n = (s) => {
    if (!s._vts)
      s._vts = Date.now();
    else if (s._vts <= n.attached)
      return;
    const o = n.value;
    if (de(o)) {
      const a = s.stopImmediatePropagation;
      s.stopImmediatePropagation = () => {
        a.call(s), s._stopped = !0;
      };
      const l = o.slice(), d = [s];
      for (let p = 0; p < l.length && !s._stopped; p++) {
        const _ = l[p];
        _ && It(
          _,
          t,
          5,
          d
        );
      }
    } else
      It(
        o,
        t,
        5,
        [s]
      );
  };
  return n.value = e, n.attached = cu(), n;
}
const Uo = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, du = (e, t, n, s, o, a) => {
  const l = o === "svg";
  t === "class" ? Qc(e, s, l) : t === "style" ? eu(e, n, s) : Mi(t) ? $i(t) || su(e, t, n, s, a) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : fu(e, t, s, l)) ? (Bo(e, t, s), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && jo(e, t, s, l, a, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (pu(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !Be(s))) ? Bo(e, Nt(t), s, a, t) : (t === "true-value" ? e._trueValue = s : t === "false-value" && (e._falseValue = s), jo(e, t, s, l));
};
function fu(e, t, n, s) {
  if (s)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Uo(t) && ge(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const o = e.tagName;
    if (o === "IMG" || o === "VIDEO" || o === "CANVAS" || o === "SOURCE")
      return !1;
  }
  return Uo(t) && Be(n) ? !1 : t in e;
}
function pu(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const s = Nt(t);
  return Array.isArray(n) ? n.some((o) => Nt(o) === s) : Object.keys(n).some((o) => Nt(o) === s);
}
const Di = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return de(t) ? (n) => xi(t, n) : t;
};
function hu(e) {
  e.target.composing = !0;
}
function Ho(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const _n = /* @__PURE__ */ Symbol("_assign"), wi = /* @__PURE__ */ Symbol("_initialValue");
function ms(e, t, n) {
  return t && (e = e.trim()), n && (e = Ls(e)), e;
}
const mu = {
  created(e, { modifiers: { lazy: t, trim: n, number: s } }, o) {
    e.parentNode && (e.type === "text" ? e[wi] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[wi] = e.defaultValue.replace(/\r\n?/g, `
`))), e[_n] = Di(o);
    const a = s || o.props && o.props.type === "number";
    gn(e, t ? "change" : "input", (l) => {
      l.target.composing || e[_n](ms(e.value, n, a));
    }), (n || a) && gn(e, "change", () => {
      e.value = ms(e.value, n, a);
    }), t || (gn(e, "compositionstart", hu), gn(e, "compositionend", Ho), gn(e, "change", Ho));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: s } }) {
    const o = t ?? "", a = e[wi];
    delete e[wi], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[_n](ms(e.value, n, s)) : e.value = o;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: s, trim: o, number: a } }, l) {
    if (e[_n] = Di(l), e.composing) return;
    const d = (a || e.type === "number") && !/^0\d/.test(e.value) ? Ls(e.value) : e.value, p = t ?? "";
    if (d === p)
      return;
    const _ = e.getRootNode();
    (_ instanceof Document || _ instanceof ShadowRoot) && _.activeElement === e && e.type !== "range" && (s && t === n || o && e.value.trim() === p) || (e.value = p);
  }
}, gu = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, t, n) {
    e[_n] = Di(n), gn(e, "change", () => {
      const s = e._modelValue, o = vu(e), a = e.checked, l = e[_n];
      if (de(s)) {
        const d = br(s, o), p = d !== -1;
        if (a && !p)
          l(s.concat(o));
        else if (!a && p) {
          const _ = [...s];
          _.splice(d, 1), l(_);
        }
      } else if (kn(s)) {
        const d = new Set(s);
        a ? d.add(o) : d.delete(o), l(d);
      } else
        l(Ca(e, a));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: Wo,
  beforeUpdate(e, t, n) {
    e[_n] = Di(n), Wo(e, t, n);
  }
};
function Wo(e, { value: t, oldValue: n }, s) {
  e._modelValue = t;
  let o;
  if (de(t))
    o = br(t, s.props.value) > -1;
  else if (kn(t))
    o = t.has(s.props.value);
  else {
    if (t === n) return;
    o = Dn(t, Ca(e, !0));
  }
  e.checked !== o && (e.checked = o);
}
function vu(e) {
  return "_value" in e ? e._value : e.value;
}
function Ca(e, t) {
  const n = t ? "_trueValue" : "_falseValue";
  return n in e ? e[n] : t;
}
const _u = /* @__PURE__ */ Ge({ patchProp: du }, Jc);
let Ko;
function yu() {
  return Ko || (Ko = Rc(_u));
}
const ui = ((...e) => {
  const t = yu().createApp(...e), { mount: n } = t;
  return t.mount = (s) => {
    const o = wu(s);
    if (!o) return;
    const a = t._component;
    !ge(a) && !a.render && !a.template && (a.template = o.innerHTML), o.nodeType === 1 && (o.textContent = "");
    const l = n(o, !1, bu(o));
    return o instanceof Element && (o.removeAttribute("v-cloak"), o.setAttribute("data-v-app", "")), l;
  }, t;
});
function bu(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function wu(e) {
  return Be(e) ? document.querySelector(e) : e;
}
/*!
 * vue-router v4.6.5
 * (c) 2026 Eduardo San Martin Morote
 * @license MIT
 */
const Tn = typeof document < "u";
function Sa(e) {
  return typeof e == "object" || "displayName" in e || "props" in e || "__vccOpts" in e;
}
function xu(e) {
  return e.__esModule || e[Symbol.toStringTag] === "Module" || e.default && Sa(e.default);
}
const Te = Object.assign;
function gs(e, t) {
  const n = {};
  for (const s in t) {
    const o = t[s];
    n[s] = $t(o) ? o.map(e) : e(o);
  }
  return n;
}
const Qn = () => {
}, $t = Array.isArray;
function Go(e, t) {
  const n = {};
  for (const s in e) n[s] = s in t ? t[s] : e[s];
  return n;
}
const Ea = /#/g, Cu = /&/g, Su = /\//g, Eu = /=/g, Ru = /\?/g, Ra = /\+/g, Tu = /%5B/g, Au = /%5D/g, Ta = /%5E/g, ku = /%60/g, Aa = /%7B/g, Pu = /%7C/g, ka = /%7D/g, qu = /%20/g;
function Zs(e) {
  return e == null ? "" : encodeURI("" + e).replace(Pu, "|").replace(Tu, "[").replace(Au, "]");
}
function Ou(e) {
  return Zs(e).replace(Aa, "{").replace(ka, "}").replace(Ta, "^");
}
function qs(e) {
  return Zs(e).replace(Ra, "%2B").replace(qu, "+").replace(Ea, "%23").replace(Cu, "%26").replace(ku, "`").replace(Aa, "{").replace(ka, "}").replace(Ta, "^");
}
function Nu(e) {
  return qs(e).replace(Eu, "%3D");
}
function Du(e) {
  return Zs(e).replace(Ea, "%23").replace(Ru, "%3F");
}
function Iu(e) {
  return Du(e).replace(Su, "%2F");
}
function ri(e) {
  if (e == null) return null;
  try {
    return decodeURIComponent("" + e);
  } catch {
  }
  return "" + e;
}
const Mu = /\/$/, $u = (e) => e.replace(Mu, "");
function vs(e, t, n = "/") {
  let s, o = {}, a = "", l = "";
  const d = t.indexOf("#");
  let p = t.indexOf("?");
  return p = d >= 0 && p > d ? -1 : p, p >= 0 && (s = t.slice(0, p), a = t.slice(p, d > 0 ? d : t.length), o = e(a.slice(1))), d >= 0 && (s = s || t.slice(0, d), l = t.slice(d, t.length)), s = Bu(s ?? t, n), {
    fullPath: s + a + l,
    path: s,
    query: o,
    hash: ri(l)
  };
}
function Lu(e, t) {
  const n = t.query ? e(t.query) : "";
  return t.path + (n && "?") + n + (t.hash || "");
}
function Jo(e, t) {
  return !t || !e.toLowerCase().startsWith(t.toLowerCase()) ? e : e.slice(t.length) || "/";
}
function Fu(e, t, n) {
  const s = t.matched.length - 1, o = n.matched.length - 1;
  return s > -1 && s === o && qn(t.matched[s], n.matched[o]) && Pa(t.params, n.params) && e(t.query) === e(n.query) && t.hash === n.hash;
}
function qn(e, t) {
  return (e.aliasOf || e) === (t.aliasOf || t);
}
function Pa(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length) return !1;
  for (var n in e) if (!ju(e[n], t[n])) return !1;
  return !0;
}
function ju(e, t) {
  return $t(e) ? zo(e, t) : $t(t) ? zo(t, e) : (e == null ? void 0 : e.valueOf()) === (t == null ? void 0 : t.valueOf());
}
function zo(e, t) {
  return $t(t) ? e.length === t.length && e.every((n, s) => n === t[s]) : e.length === 1 && e[0] === t;
}
function Bu(e, t) {
  if (e.startsWith("/")) return e;
  if (!e) return t;
  const n = t.split("/"), s = e.split("/"), o = s[s.length - 1];
  (o === ".." || o === ".") && s.push("");
  let a = n.length - 1, l, d;
  for (l = 0; l < s.length; l++)
    if (d = s[l], d !== ".")
      if (d === "..")
        a > 1 && a--;
      else break;
  return n.slice(0, a).join("/") + "/" + s.slice(l).join("/");
}
const on = {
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
let Os = /* @__PURE__ */ (function(e) {
  return e.pop = "pop", e.push = "push", e;
})({}), _s = /* @__PURE__ */ (function(e) {
  return e.back = "back", e.forward = "forward", e.unknown = "", e;
})({});
function Vu(e) {
  if (!e) if (Tn) {
    const t = document.querySelector("base");
    e = t && t.getAttribute("href") || "/", e = e.replace(/^\w+:\/\/[^\/]+/, "");
  } else e = "/";
  return e[0] !== "/" && e[0] !== "#" && (e = "/" + e), $u(e);
}
const Uu = /^[^#]+#/;
function Hu(e, t) {
  return e.replace(Uu, "#") + t;
}
function Wu(e, t) {
  const n = document.documentElement.getBoundingClientRect(), s = e.getBoundingClientRect();
  return {
    behavior: t.behavior,
    left: s.left - n.left - (t.left || 0),
    top: s.top - n.top - (t.top || 0)
  };
}
const Gi = () => ({
  left: window.scrollX,
  top: window.scrollY
});
function Ku(e) {
  let t;
  if ("el" in e) {
    const n = e.el, s = typeof n == "string" && n.startsWith("#"), o = typeof n == "string" ? s ? document.getElementById(n.slice(1)) : document.querySelector(n) : n;
    if (!o)
      return;
    t = Wu(o, e);
  } else t = e;
  "scrollBehavior" in document.documentElement.style ? window.scrollTo(t) : window.scrollTo(t.left != null ? t.left : window.scrollX, t.top != null ? t.top : window.scrollY);
}
function Qo(e, t) {
  return (history.state ? history.state.position - t : -1) + e;
}
const Ns = /* @__PURE__ */ new Map();
function Gu(e, t) {
  Ns.set(e, t);
}
function Ju(e) {
  const t = Ns.get(e);
  return Ns.delete(e), t;
}
function zu(e) {
  return typeof e == "string" || e && typeof e == "object";
}
function qa(e) {
  return typeof e == "string" || typeof e == "symbol";
}
let Fe = /* @__PURE__ */ (function(e) {
  return e[e.MATCHER_NOT_FOUND = 1] = "MATCHER_NOT_FOUND", e[e.NAVIGATION_GUARD_REDIRECT = 2] = "NAVIGATION_GUARD_REDIRECT", e[e.NAVIGATION_ABORTED = 4] = "NAVIGATION_ABORTED", e[e.NAVIGATION_CANCELLED = 8] = "NAVIGATION_CANCELLED", e[e.NAVIGATION_DUPLICATED = 16] = "NAVIGATION_DUPLICATED", e;
})({});
const Oa = Symbol("");
Fe.MATCHER_NOT_FOUND + "", Fe.NAVIGATION_GUARD_REDIRECT + "", Fe.NAVIGATION_ABORTED + "", Fe.NAVIGATION_CANCELLED + "", Fe.NAVIGATION_DUPLICATED + "";
function On(e, t) {
  return Te(/* @__PURE__ */ new Error(), {
    type: e,
    [Oa]: !0
  }, t);
}
function Qt(e, t) {
  return e instanceof Error && Oa in e && (t == null || !!(e.type & t));
}
const Qu = [
  "params",
  "query",
  "hash"
];
function Xu(e) {
  if (typeof e == "string") return e;
  if (e.path != null) return e.path;
  const t = {};
  for (const n of Qu) n in e && (t[n] = e[n]);
  return JSON.stringify(t, null, 2);
}
function Yu(e) {
  const t = {};
  if (e === "" || e === "?") return t;
  const n = (e[0] === "?" ? e.slice(1) : e).split("&");
  for (let s = 0; s < n.length; ++s) {
    const o = n[s].replace(Ra, " "), a = o.indexOf("="), l = ri(a < 0 ? o : o.slice(0, a)), d = a < 0 ? null : ri(o.slice(a + 1));
    if (l in t) {
      let p = t[l];
      $t(p) || (p = t[l] = [p]), p.push(d);
    } else t[l] = d;
  }
  return t;
}
function Xo(e) {
  let t = "";
  for (let n in e) {
    const s = e[n];
    if (n = Nu(n), s == null) {
      s !== void 0 && (t += (t.length ? "&" : "") + n);
      continue;
    }
    ($t(s) ? s.map((o) => o && qs(o)) : [s && qs(s)]).forEach((o) => {
      o !== void 0 && (t += (t.length ? "&" : "") + n, o != null && (t += "=" + o));
    });
  }
  return t;
}
function Zu(e) {
  const t = {};
  for (const n in e) {
    const s = e[n];
    s !== void 0 && (t[n] = $t(s) ? s.map((o) => o == null ? null : "" + o) : s == null ? s : "" + s);
  }
  return t;
}
const ed = Symbol(""), Yo = Symbol(""), eo = Symbol(""), Na = Symbol(""), Ds = Symbol("");
function Fn() {
  let e = [];
  function t(s) {
    return e.push(s), () => {
      const o = e.indexOf(s);
      o > -1 && e.splice(o, 1);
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
function an(e, t, n, s, o, a = (l) => l()) {
  const l = s && (s.enterCallbacks[o] = s.enterCallbacks[o] || []);
  return () => new Promise((d, p) => {
    const _ = (E) => {
      E === !1 ? p(On(Fe.NAVIGATION_ABORTED, {
        from: n,
        to: t
      })) : E instanceof Error ? p(E) : zu(E) ? p(On(Fe.NAVIGATION_GUARD_REDIRECT, {
        from: t,
        to: E
      })) : (l && s.enterCallbacks[o] === l && typeof E == "function" && l.push(E), d());
    }, c = a(() => e.call(s && s.instances[o], t, n, _));
    let v = Promise.resolve(c);
    e.length < 3 && (v = v.then(_)), v.catch((E) => p(E));
  });
}
function ys(e, t, n, s, o = (a) => a()) {
  const a = [];
  for (const l of e)
    for (const d in l.components) {
      let p = l.components[d];
      if (!(t !== "beforeRouteEnter" && !l.instances[d]))
        if (Sa(p)) {
          const _ = (p.__vccOpts || p)[t];
          _ && a.push(an(_, n, s, l, d, o));
        } else {
          let _ = p();
          a.push(() => _.then((c) => {
            if (!c) throw new Error(`Couldn't resolve component "${d}" at "${l.path}"`);
            const v = xu(c) ? c.default : c;
            l.mods[d] = c, l.components[d] = v;
            const E = (v.__vccOpts || v)[t];
            return E && an(E, n, s, l, d, o)();
          }));
        }
    }
  return a;
}
function td(e, t) {
  const n = [], s = [], o = [], a = Math.max(t.matched.length, e.matched.length);
  for (let l = 0; l < a; l++) {
    const d = t.matched[l];
    d && (e.matched.find((_) => qn(_, d)) ? s.push(d) : n.push(d));
    const p = e.matched[l];
    p && (t.matched.find((_) => qn(_, p)) || o.push(p));
  }
  return [
    n,
    s,
    o
  ];
}
/*!
 * vue-router v4.6.5
 * (c) 2026 Eduardo San Martin Morote
 * @license MIT
 */
let nd = () => location.protocol + "//" + location.host;
function Da(e, t) {
  const { pathname: n, search: s, hash: o } = t, a = e.indexOf("#");
  if (a > -1) {
    let l = o.includes(e.slice(a)) ? e.slice(a).length : 1, d = o.slice(l);
    return d[0] !== "/" && (d = "/" + d), Jo(d, "");
  }
  return Jo(n, e) + s + o;
}
function id(e, t, n, s) {
  let o = [], a = [], l = null;
  const d = ({ state: E }) => {
    const P = Da(e, location), U = n.value, G = t.value;
    let pe = 0;
    if (E) {
      if (n.value = P, t.value = E, l && l === U) {
        l = null;
        return;
      }
      pe = G ? E.position - G.position : 0;
    } else s(P);
    o.forEach((oe) => {
      oe(n.value, U, {
        delta: pe,
        type: Os.pop,
        direction: pe ? pe > 0 ? _s.forward : _s.back : _s.unknown
      });
    });
  };
  function p() {
    l = n.value;
  }
  function _(E) {
    o.push(E);
    const P = () => {
      const U = o.indexOf(E);
      U > -1 && o.splice(U, 1);
    };
    return a.push(P), P;
  }
  function c() {
    if (document.visibilityState === "hidden") {
      const { history: E } = window;
      if (!E.state) return;
      E.replaceState(Te({}, E.state, { scroll: Gi() }), "");
    }
  }
  function v() {
    for (const E of a) E();
    a = [], window.removeEventListener("popstate", d), window.removeEventListener("pagehide", c), document.removeEventListener("visibilitychange", c);
  }
  return window.addEventListener("popstate", d), window.addEventListener("pagehide", c), document.addEventListener("visibilitychange", c), {
    pauseListeners: p,
    listen: _,
    destroy: v
  };
}
function Zo(e, t, n, s = !1, o = !1) {
  return {
    back: e,
    current: t,
    forward: n,
    replaced: s,
    position: window.history.length,
    scroll: o ? Gi() : null
  };
}
function sd(e) {
  const { history: t, location: n } = window, s = { value: Da(e, n) }, o = { value: t.state };
  o.value || a(s.value, {
    back: null,
    current: s.value,
    forward: null,
    position: t.length - 1,
    replaced: !0,
    scroll: null
  }, !0);
  function a(p, _, c) {
    const v = e.indexOf("#"), E = v > -1 ? (n.host && document.querySelector("base") ? e : e.slice(v)) + p : nd() + e + p;
    try {
      t[c ? "replaceState" : "pushState"](_, "", E), o.value = _;
    } catch (P) {
      console.error(P), n[c ? "replace" : "assign"](E);
    }
  }
  function l(p, _) {
    a(p, Te({}, t.state, Zo(o.value.back, p, o.value.forward, !0), _, { position: o.value.position }), !0), s.value = p;
  }
  function d(p, _) {
    const c = Te({}, o.value, t.state, {
      forward: p,
      scroll: Gi()
    });
    a(c.current, c, !0), a(p, Te({}, Zo(s.value, p, null), { position: c.position + 1 }, _), !1), s.value = p;
  }
  return {
    location: s,
    state: o,
    push: d,
    replace: l
  };
}
function od(e) {
  e = Vu(e);
  const t = sd(e), n = id(e, t.state, t.location, t.replace);
  function s(a, l = !0) {
    l || n.pauseListeners(), history.go(a);
  }
  const o = Te({
    location: "",
    base: e,
    go: s,
    createHref: Hu.bind(null, e)
  }, t, n);
  return Object.defineProperty(o, "location", {
    enumerable: !0,
    get: () => t.location.value
  }), Object.defineProperty(o, "state", {
    enumerable: !0,
    get: () => t.state.value
  }), o;
}
let Ft = /* @__PURE__ */ (function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.Group = 2] = "Group", e;
})({});
var He = /* @__PURE__ */ (function(e) {
  return e[e.Static = 0] = "Static", e[e.Param = 1] = "Param", e[e.ParamRegExp = 2] = "ParamRegExp", e[e.ParamRegExpEnd = 3] = "ParamRegExpEnd", e[e.EscapeNext = 4] = "EscapeNext", e;
})(He || {});
const rd = {
  type: Ft.Static,
  value: ""
}, ad = /[a-zA-Z0-9_]/;
function ld(e) {
  if (!e) return [[]];
  if (e === "/") return [[rd]];
  if (!e.startsWith("/")) throw new Error(`Invalid path "${e}"`);
  function t(P) {
    throw new Error(`ERR (${n})/"${_}": ${P}`);
  }
  let n = He.Static, s = n;
  const o = [];
  let a;
  function l() {
    a && o.push(a), a = [];
  }
  let d = 0, p, _ = "", c = "";
  function v() {
    _ && (n === He.Static ? a.push({
      type: Ft.Static,
      value: _
    }) : n === He.Param || n === He.ParamRegExp || n === He.ParamRegExpEnd ? (a.length > 1 && (p === "*" || p === "+") && t(`A repeatable param (${_}) must be alone in its segment. eg: '/:ids+.`), a.push({
      type: Ft.Param,
      value: _,
      regexp: c,
      repeatable: p === "*" || p === "+",
      optional: p === "*" || p === "?"
    })) : t("Invalid state to consume buffer"), _ = "");
  }
  function E() {
    _ += p;
  }
  for (; d < e.length; ) {
    if (p = e[d++], p === "\\" && n !== He.ParamRegExp) {
      s = n, n = He.EscapeNext;
      continue;
    }
    switch (n) {
      case He.Static:
        p === "/" ? (_ && v(), l()) : p === ":" ? (v(), n = He.Param) : E();
        break;
      case He.EscapeNext:
        E(), n = s;
        break;
      case He.Param:
        p === "(" ? n = He.ParamRegExp : ad.test(p) ? E() : (v(), n = He.Static, p !== "*" && p !== "?" && p !== "+" && d--);
        break;
      case He.ParamRegExp:
        p === ")" ? c[c.length - 1] == "\\" ? c = c.slice(0, -1) + p : n = He.ParamRegExpEnd : c += p;
        break;
      case He.ParamRegExpEnd:
        v(), n = He.Static, p !== "*" && p !== "?" && p !== "+" && d--, c = "";
        break;
      default:
        t("Unknown state");
        break;
    }
  }
  return n === He.ParamRegExp && t(`Unfinished custom RegExp for param "${_}"`), v(), l(), o;
}
const er = "[^/]+?", cd = {
  sensitive: !1,
  strict: !1,
  start: !0,
  end: !0
};
var at = /* @__PURE__ */ (function(e) {
  return e[e._multiplier = 10] = "_multiplier", e[e.Root = 90] = "Root", e[e.Segment = 40] = "Segment", e[e.SubSegment = 30] = "SubSegment", e[e.Static = 40] = "Static", e[e.Dynamic = 20] = "Dynamic", e[e.BonusCustomRegExp = 10] = "BonusCustomRegExp", e[e.BonusWildcard = -50] = "BonusWildcard", e[e.BonusRepeatable = -20] = "BonusRepeatable", e[e.BonusOptional = -8] = "BonusOptional", e[e.BonusStrict = 0.7000000000000001] = "BonusStrict", e[e.BonusCaseSensitive = 0.25] = "BonusCaseSensitive", e;
})(at || {});
const tr = /[.+*?^${}()[\]/\\|]/g;
function ud(e, t) {
  const n = Te({}, cd, t), s = [];
  let o = n.start ? "^" : "";
  const a = [], l = e.some((c) => c.some((v) => v.type === Ft.Param && /\\[1-9k]/.test(v.regexp || "")));
  for (const c of e) {
    const v = c.length ? [] : [at.Root];
    n.strict && !c.length && (o += "/");
    for (let E = 0; E < c.length; E++) {
      const P = c[E];
      let U = at.Segment + (n.sensitive ? at.BonusCaseSensitive : 0);
      if (P.type === Ft.Static)
        E || (o += "/"), o += P.value.replace(tr, "\\$&"), U += at.Static;
      else if (P.type === Ft.Param) {
        const { value: G, repeatable: pe, optional: oe, regexp: j } = P;
        a.push({
          name: G,
          repeatable: pe,
          optional: oe
        });
        const B = j || er;
        if (B !== er) {
          U += at.BonusCustomRegExp;
          try {
            `${B}`;
          } catch (ve) {
            throw new Error(`Invalid custom RegExp for param "${G}" (${B}): ` + ve.message);
          }
        }
        let M = pe ? `((?:${B})(?:/(?:${B}))*)` : `(${B})`;
        const ce = c[E + 1], Pe = c[E + 2];
        !l && !j && !pe && Pe && Pe.type === Ft.Param && !Pe.regexp && ce.type === Ft.Static && (M = `([^/](?:(?!${ce.value.replace(tr, "\\$&")})[^/])*)`), E || (M = oe && c.length < 2 ? `(?:/${M})` : "/" + M), oe && (M += "?"), o += M, U += at.Dynamic, oe && (U += at.BonusOptional), pe && (U += at.BonusRepeatable), B === ".*" && (U += at.BonusWildcard);
      }
      v.push(U);
    }
    s.push(v);
  }
  if (n.strict && n.end) {
    const c = s.length - 1;
    s[c][s[c].length - 1] += at.BonusStrict;
  }
  n.strict || (o += "/?"), n.end ? o += "$" : n.strict && !o.endsWith("/") && (o += "(?:/|$)");
  const d = new RegExp(o, n.sensitive ? "" : "i");
  function p(c) {
    const v = c.match(d), E = {};
    if (!v) return null;
    for (let P = 1; P < v.length; P++) {
      const U = v[P] || "", G = a[P - 1];
      E[G.name] = U && G.repeatable ? U.split("/") : U;
    }
    return E;
  }
  function _(c) {
    let v = "", E = !1;
    for (const P of e) {
      (!E || !v.endsWith("/")) && (v += "/"), E = !1;
      for (const U of P) if (U.type === Ft.Static) v += U.value;
      else if (U.type === Ft.Param) {
        const { value: G, repeatable: pe, optional: oe } = U, j = G in c ? c[G] : "";
        if ($t(j) && !pe) throw new Error(`Provided param "${G}" is an array but it is not repeatable (* or + modifiers)`);
        const B = $t(j) ? j.join("/") : j;
        if (!B) if (oe)
          P.length < 2 && (v.endsWith("/") ? v = v.slice(0, -1) : E = !0);
        else throw new Error(`Missing required param "${G}"`);
        v += B;
      }
    }
    return v || "/";
  }
  return {
    re: d,
    score: s,
    keys: a,
    parse: p,
    stringify: _
  };
}
function dd(e, t) {
  let n = 0;
  for (; n < e.length && n < t.length; ) {
    const s = t[n] - e[n];
    if (s) return s;
    n++;
  }
  return e.length < t.length ? e.length === 1 && e[0] === at.Static + at.Segment ? -1 : 1 : e.length > t.length ? t.length === 1 && t[0] === at.Static + at.Segment ? 1 : -1 : 0;
}
function Ia(e, t) {
  let n = 0;
  const s = e.score, o = t.score;
  for (; n < s.length && n < o.length; ) {
    const a = dd(s[n], o[n]);
    if (a) return a;
    n++;
  }
  if (Math.abs(o.length - s.length) === 1) {
    if (nr(s)) return 1;
    if (nr(o)) return -1;
  }
  return o.length - s.length;
}
function nr(e) {
  const t = e[e.length - 1];
  return e.length > 0 && t[t.length - 1] < 0;
}
const fd = {
  strict: !1,
  end: !0,
  sensitive: !1
};
function pd(e, t, n) {
  const s = ud(ld(e.path), n), o = Te(s, {
    record: e,
    parent: t,
    children: [],
    alias: []
  });
  return t && !o.record.aliasOf == !t.record.aliasOf && t.children.push(o), o;
}
function hd(e, t) {
  const n = [], s = /* @__PURE__ */ new Map();
  t = Go(fd, t);
  function o(v) {
    return s.get(v);
  }
  function a(v, E, P) {
    const U = !P, G = sr(v);
    G.aliasOf = P && P.record;
    const pe = Go(t, v), oe = [G];
    if ("alias" in v) {
      const M = typeof v.alias == "string" ? [v.alias] : v.alias;
      for (const ce of M) oe.push(sr(Te({}, G, {
        components: P ? P.record.components : G.components,
        path: ce,
        aliasOf: P ? P.record : G
      })));
    }
    let j, B;
    for (const M of oe) {
      const { path: ce } = M;
      if (E && ce[0] !== "/") {
        const Pe = E.record.path, ve = Pe[Pe.length - 1] === "/" ? "" : "/";
        M.path = E.record.path + (ce && ve + ce);
      }
      if (j = pd(M, E, pe), P ? P.alias.push(j) : (B = B || j, B !== j && B.alias.push(j), U && v.name && !or(j) && l(v.name)), Ma(j) && p(j), G.children) {
        const Pe = G.children;
        for (let ve = 0; ve < Pe.length; ve++) a(Pe[ve], j, P && P.children[ve]);
      }
      P = P || j;
    }
    return B ? () => {
      l(B);
    } : Qn;
  }
  function l(v) {
    if (qa(v)) {
      const E = s.get(v);
      E && (s.delete(v), n.splice(n.indexOf(E), 1), E.children.forEach(l), E.alias.forEach(l));
    } else {
      const E = n.indexOf(v);
      E > -1 && (n.splice(E, 1), v.record.name && s.delete(v.record.name), v.children.forEach(l), v.alias.forEach(l));
    }
  }
  function d() {
    return n;
  }
  function p(v) {
    const E = vd(v, n);
    n.splice(E, 0, v), v.record.name && !or(v) && s.set(v.record.name, v);
  }
  function _(v, E) {
    let P, U = {}, G, pe;
    if ("name" in v && v.name) {
      if (P = s.get(v.name), !P) throw On(Fe.MATCHER_NOT_FOUND, { location: v });
      pe = P.record.name, U = Te(ir(E.params, P.keys.filter((B) => !B.optional).concat(P.parent ? P.parent.keys.filter((B) => B.optional) : []).map((B) => B.name)), v.params && ir(v.params, P.keys.map((B) => B.name))), G = P.stringify(U);
    } else if (v.path != null)
      G = v.path, P = n.find((B) => B.re.test(G)), P && (U = P.parse(G), pe = P.record.name);
    else {
      if (P = E.name ? s.get(E.name) : n.find((B) => B.re.test(E.path)), !P) throw On(Fe.MATCHER_NOT_FOUND, {
        location: v,
        currentLocation: E
      });
      pe = P.record.name, U = Te({}, E.params, v.params), G = P.stringify(U);
    }
    const oe = [];
    let j = P;
    for (; j; )
      oe.unshift(j.record), j = j.parent;
    return {
      name: pe,
      path: G,
      params: U,
      matched: oe,
      meta: gd(oe)
    };
  }
  e.forEach((v) => a(v));
  function c() {
    n.length = 0, s.clear();
  }
  return {
    addRoute: a,
    resolve: _,
    removeRoute: l,
    clearRoutes: c,
    getRoutes: d,
    getRecordMatcher: o
  };
}
function ir(e, t) {
  const n = {};
  for (const s of t) s in e && (n[s] = e[s]);
  return n;
}
function sr(e) {
  const t = {
    path: e.path,
    redirect: e.redirect,
    name: e.name,
    meta: e.meta || {},
    aliasOf: e.aliasOf,
    beforeEnter: e.beforeEnter,
    props: md(e),
    children: e.children || [],
    instances: {},
    leaveGuards: /* @__PURE__ */ new Set(),
    updateGuards: /* @__PURE__ */ new Set(),
    enterCallbacks: {},
    components: "components" in e ? e.components || null : e.component && { default: e.component }
  };
  return Object.defineProperty(t, "mods", { value: {} }), t;
}
function md(e) {
  const t = {}, n = e.props || !1;
  if ("component" in e) t.default = n;
  else for (const s in e.components) t[s] = typeof n == "object" ? n[s] : n;
  return t;
}
function or(e) {
  for (; e; ) {
    if (e.record.aliasOf) return !0;
    e = e.parent;
  }
  return !1;
}
function gd(e) {
  return e.reduce((t, n) => Te(t, n.meta), {});
}
function vd(e, t) {
  let n = 0, s = t.length;
  for (; n !== s; ) {
    const a = n + s >> 1;
    Ia(e, t[a]) < 0 ? s = a : n = a + 1;
  }
  const o = _d(e);
  return o && (s = t.lastIndexOf(o, s - 1)), s;
}
function _d(e) {
  let t = e;
  for (; t = t.parent; ) if (Ma(t) && Ia(e, t) === 0) return t;
}
function Ma({ record: e }) {
  return !!(e.name || e.components && Object.keys(e.components).length || e.redirect);
}
function rr(e) {
  const t = tn(eo), n = tn(Na), s = xt(() => {
    const p = w(e.to);
    return t.resolve(p);
  }), o = xt(() => {
    const { matched: p } = s.value, { length: _ } = p, c = p[_ - 1], v = n.matched;
    if (!c || !v.length) return -1;
    const E = v.findIndex(qn.bind(null, c));
    if (E > -1) return E;
    const P = ar(p[_ - 2]);
    return _ > 1 && ar(c) === P && v[v.length - 1].path !== P ? v.findIndex(qn.bind(null, p[_ - 2])) : E;
  }), a = xt(() => o.value > -1 && Cd(n.params, s.value.params)), l = xt(() => o.value > -1 && o.value === n.matched.length - 1 && Pa(n.params, s.value.params));
  function d(p = {}) {
    if (xd(p)) {
      const _ = t[w(e.replace) ? "replace" : "push"](w(e.to)).catch(Qn);
      return e.viewTransition && typeof document < "u" && "startViewTransition" in document && document.startViewTransition(() => _), _;
    }
    return Promise.resolve();
  }
  return {
    route: s,
    href: xt(() => s.value.href),
    isActive: a,
    isExactActive: l,
    navigate: d
  };
}
function yd(e) {
  return e.length === 1 ? e[0] : e;
}
const bd = /* @__PURE__ */ ut({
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
  useLink: rr,
  setup(e, { slots: t }) {
    const n = /* @__PURE__ */ ai(rr(e)), { options: s } = tn(eo), o = xt(() => ({
      [lr(e.activeClass, s.linkActiveClass, "router-link-active")]: n.isActive,
      [lr(e.exactActiveClass, s.linkExactActiveClass, "router-link-exact-active")]: n.isExactActive
    }));
    return () => {
      const a = t.default && yd(t.default(n));
      return e.custom ? a : wt("a", {
        "aria-current": n.isExactActive ? e.ariaCurrentValue : null,
        href: n.href,
        onClick: n.navigate,
        class: o.value
      }, a);
    };
  }
}), wd = bd;
function xd(e) {
  if (!(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) && !e.defaultPrevented && !(e.button !== void 0 && e.button !== 0)) {
    if (e.currentTarget && e.currentTarget.getAttribute) {
      const t = e.currentTarget.getAttribute("target");
      if (/\b_blank\b/i.test(t)) return;
    }
    return e.preventDefault && e.preventDefault(), !0;
  }
}
function Cd(e, t) {
  for (const n in t) {
    const s = t[n], o = e[n];
    if (typeof s == "string") {
      if (s !== o) return !1;
    } else if (!$t(o) || o.length !== s.length || s.some((a, l) => a.valueOf() !== o[l].valueOf())) return !1;
  }
  return !0;
}
function ar(e) {
  return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
const lr = (e, t, n) => e ?? t ?? n, Sd = /* @__PURE__ */ ut({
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
    const s = tn(Ds), o = xt(() => e.route || s.value), a = tn(Yo, 0), l = xt(() => {
      let _ = w(a);
      const { matched: c } = o.value;
      let v;
      for (; (v = c[_]) && !v.components; ) _++;
      return _;
    }), d = xt(() => o.value.matched[l.value]);
    Ci(Yo, xt(() => l.value + 1)), Ci(ed, d), Ci(Ds, o);
    const p = /* @__PURE__ */ Ye();
    return Si(() => [
      p.value,
      d.value,
      e.name
    ], ([_, c, v], [E, P, U]) => {
      c && (c.instances[v] = _, P && P !== c && _ && _ === E && (c.leaveGuards.size || (c.leaveGuards = P.leaveGuards), c.updateGuards.size || (c.updateGuards = P.updateGuards))), _ && c && (!P || !qn(c, P) || !E) && (c.enterCallbacks[v] || []).forEach((G) => G(_));
    }, { flush: "post" }), () => {
      const _ = o.value, c = e.name, v = d.value, E = v && v.components[c];
      if (!E) return cr(n.default, {
        Component: E,
        route: _
      });
      const P = v.props[c], U = P ? P === !0 ? _.params : typeof P == "function" ? P(_) : P : null, pe = wt(E, Te({}, U, t, {
        onVnodeUnmounted: (oe) => {
          oe.component.isUnmounted && (v.instances[c] = null);
        },
        ref: p
      }));
      return cr(n.default, {
        Component: pe,
        route: _
      }) || pe;
    };
  }
});
function cr(e, t) {
  if (!e) return null;
  const n = e(t);
  return n.length === 1 ? n[0] : n;
}
const $a = Sd;
function Ed(e) {
  const t = hd(e.routes, e), n = e.parseQuery || Yu, s = e.stringifyQuery || Xo, o = e.history, a = Fn(), l = Fn(), d = Fn(), p = /* @__PURE__ */ Al(on);
  let _ = on;
  Tn && e.scrollBehavior && "scrollRestoration" in history && (history.scrollRestoration = "manual");
  const c = gs.bind(null, (N) => "" + N), v = gs.bind(null, Iu), E = gs.bind(null, ri);
  function P(N, ee) {
    let W, le;
    return qa(N) ? (W = t.getRecordMatcher(N), le = ee) : le = N, t.addRoute(le, W);
  }
  function U(N) {
    const ee = t.getRecordMatcher(N);
    ee && t.removeRoute(ee);
  }
  function G() {
    return t.getRoutes().map((N) => N.record);
  }
  function pe(N) {
    return !!t.getRecordMatcher(N);
  }
  function oe(N, ee) {
    if (ee = Te({}, ee || p.value), typeof N == "string") {
      const A = vs(n, N, ee.path), q = t.resolve({ path: A.path }, ee), O = o.createHref(A.fullPath);
      return Te(A, q, {
        params: E(q.params),
        hash: ri(A.hash),
        redirectedFrom: void 0,
        href: O
      });
    }
    let W;
    if (N.path != null)
      W = Te({}, N, { path: vs(n, N.path, ee.path).path });
    else {
      const A = Te({}, N.params);
      for (const q in A) A[q] == null && delete A[q];
      W = Te({}, N, { params: v(A) }), ee.params = v(ee.params);
    }
    const le = t.resolve(W, ee), m = N.hash || "";
    le.params = c(E(le.params));
    const b = Lu(s, Te({}, N, {
      hash: Ou(m),
      path: le.path
    })), x = o.createHref(b);
    return Te({
      fullPath: b,
      hash: m,
      query: s === Xo ? Zu(N.query) : N.query || {}
    }, le, {
      redirectedFrom: void 0,
      href: x
    });
  }
  function j(N) {
    return typeof N == "string" ? vs(n, N, p.value.path) : Te({}, N);
  }
  function B(N, ee) {
    if (_ !== N) return On(Fe.NAVIGATION_CANCELLED, {
      from: ee,
      to: N
    });
  }
  function M(N) {
    return ve(N);
  }
  function ce(N) {
    return M(Te(j(N), { replace: !0 }));
  }
  function Pe(N, ee) {
    const W = N.matched[N.matched.length - 1];
    if (W && W.redirect) {
      const { redirect: le } = W;
      let m = typeof le == "function" ? le(N, ee) : le;
      return typeof m == "string" && (m = m.includes("?") || m.includes("#") ? m = j(m) : { path: m }, m.params = {}), Te({
        query: N.query,
        hash: N.hash,
        params: m.path != null ? {} : N.params
      }, m);
    }
  }
  function ve(N, ee) {
    const W = _ = oe(N), le = p.value, m = N.state, b = N.force, x = N.replace === !0, A = Pe(W, le);
    if (A) return ve(Te(j(A), {
      state: typeof A == "object" ? Te({}, m, A.state) : m,
      force: b,
      replace: x
    }), ee || W);
    const q = W;
    q.redirectedFrom = ee;
    let O;
    return !b && Fu(s, le, W) && (O = On(Fe.NAVIGATION_DUPLICATED, {
      to: q,
      from: le
    }), ne(le, le, !0, !1)), (O ? Promise.resolve(O) : et(q, le)).catch((I) => Qt(I) ? Qt(I, Fe.NAVIGATION_GUARD_REDIRECT) ? I : _t(I) : be(I, q, le)).then((I) => {
      if (I) {
        if (Qt(I, Fe.NAVIGATION_GUARD_REDIRECT))
          return ve(Te({ replace: x }, j(I.to), {
            state: typeof I.to == "object" ? Te({}, m, I.to.state) : m,
            force: b
          }), ee || q);
      } else I = vt(q, le, !0, x, m);
      return ht(q, le, I), I;
    });
  }
  function Ze(N, ee) {
    const W = B(N, ee);
    return W ? Promise.reject(W) : Promise.resolve();
  }
  function dt(N) {
    const ee = Me.values().next().value;
    return ee && typeof ee.runWithContext == "function" ? ee.runWithContext(N) : N();
  }
  function et(N, ee) {
    let W;
    const [le, m, b] = td(N, ee);
    W = ys(le.reverse(), "beforeRouteLeave", N, ee);
    for (const A of le) A.leaveGuards.forEach((q) => {
      W.push(an(q, N, ee));
    });
    const x = Ze.bind(null, N, ee);
    return W.push(x), ze(W).then(() => {
      W = [];
      for (const A of a.list()) W.push(an(A, N, ee));
      return W.push(x), ze(W);
    }).then(() => {
      W = ys(m, "beforeRouteUpdate", N, ee);
      for (const A of m) A.updateGuards.forEach((q) => {
        W.push(an(q, N, ee));
      });
      return W.push(x), ze(W);
    }).then(() => {
      W = [];
      for (const A of b) if (A.beforeEnter) if ($t(A.beforeEnter)) for (const q of A.beforeEnter) W.push(an(q, N, ee));
      else W.push(an(A.beforeEnter, N, ee));
      return W.push(x), ze(W);
    }).then(() => (N.matched.forEach((A) => A.enterCallbacks = {}), W = ys(b, "beforeRouteEnter", N, ee, dt), W.push(x), ze(W))).then(() => {
      W = [];
      for (const A of l.list()) W.push(an(A, N, ee));
      return W.push(x), ze(W);
    }).catch((A) => Qt(A, Fe.NAVIGATION_CANCELLED) ? A : Promise.reject(A));
  }
  function ht(N, ee, W) {
    d.list().forEach((le) => dt(() => le(N, ee, W)));
  }
  function vt(N, ee, W, le, m) {
    const b = B(N, ee);
    if (b) return b;
    const x = ee === on, A = Tn ? history.state : {};
    W && (le || x ? o.replace(N.fullPath, Te({ scroll: x && A && A.scroll }, m)) : o.push(N.fullPath, m)), p.value = N, ne(N, ee, W, x), _t();
  }
  let ft;
  function Je() {
    ft || (ft = o.listen((N, ee, W) => {
      if (!yt.listening) return;
      const le = oe(N), m = Pe(le, yt.currentRoute.value);
      if (m) {
        ve(Te(m, {
          replace: !0,
          force: !0
        }), le).catch(Qn);
        return;
      }
      _ = le;
      const b = p.value;
      Tn && Gu(Qo(b.fullPath, W.delta), Gi()), et(le, b).catch((x) => Qt(x, Fe.NAVIGATION_ABORTED | Fe.NAVIGATION_CANCELLED) ? x : Qt(x, Fe.NAVIGATION_GUARD_REDIRECT) ? (ve(Te(j(x.to), { force: !0 }), le).then((A) => {
        Qt(A, Fe.NAVIGATION_ABORTED | Fe.NAVIGATION_DUPLICATED) && !W.delta && W.type === Os.pop && o.go(-1, !1);
      }).catch(Qn), Promise.reject()) : (W.delta && o.go(-W.delta, !1), be(x, le, b))).then((x) => {
        x = x || vt(le, b, !1), x && (W.delta && !Qt(x, Fe.NAVIGATION_CANCELLED) ? o.go(-W.delta, !1) : W.type === Os.pop && Qt(x, Fe.NAVIGATION_ABORTED | Fe.NAVIGATION_DUPLICATED) && o.go(-1, !1)), ht(le, b, x);
      }).catch(Qn);
    }));
  }
  let Rt = Fn(), Ie = Fn(), ye;
  function be(N, ee, W) {
    _t(N);
    const le = Ie.list();
    return le.length ? le.forEach((m) => m(N, ee, W)) : console.error(N), Promise.reject(N);
  }
  function Ve() {
    return ye && p.value !== on ? Promise.resolve() : new Promise((N, ee) => {
      Rt.add([N, ee]);
    });
  }
  function _t(N) {
    return ye || (ye = !N, Je(), Rt.list().forEach(([ee, W]) => N ? W(N) : ee()), Rt.reset()), N;
  }
  function ne(N, ee, W, le) {
    const { scrollBehavior: m } = e;
    if (!Tn || !m) return Promise.resolve();
    const b = !W && Ju(Qo(N.fullPath, 0)) || (le || !W) && history.state && history.state.scroll || null;
    return Vi().then(() => m(N, ee, b)).then((x) => x && Ku(x)).catch((x) => be(x, N, ee));
  }
  const X = (N) => o.go(N);
  let tt;
  const Me = /* @__PURE__ */ new Set(), yt = {
    currentRoute: p,
    listening: !0,
    addRoute: P,
    removeRoute: U,
    clearRoutes: t.clearRoutes,
    hasRoute: pe,
    getRoutes: G,
    resolve: oe,
    options: e,
    push: M,
    replace: ce,
    go: X,
    back: () => X(-1),
    forward: () => X(1),
    beforeEach: a.add,
    beforeResolve: l.add,
    afterEach: d.add,
    onError: Ie.add,
    isReady: Ve,
    install(N) {
      N.component("RouterLink", wd), N.component("RouterView", $a), N.config.globalProperties.$router = yt, Object.defineProperty(N.config.globalProperties, "$route", {
        enumerable: !0,
        get: () => w(p)
      }), Tn && !tt && p.value === on && (tt = !0, M(o.location).catch((le) => {
      }));
      const ee = {};
      for (const le in on) Object.defineProperty(ee, le, {
        get: () => p.value[le],
        enumerable: !0
      });
      N.provide(eo, yt), N.provide(Na, /* @__PURE__ */ Lr(ee)), N.provide(Ds, p);
      const W = N.unmount;
      Me.add(N), N.unmount = function() {
        Me.delete(N), Me.size < 1 && (_ = on, ft && ft(), ft = null, p.value = on, tt = !1, ye = !1), W();
      };
    }
  };
  function ze(N) {
    return N.reduce((ee, W) => ee.then(() => dt(W)), Promise.resolve());
  }
  return yt;
}
const Rd = {
  针对这份资料提问: "Ask about this document",
  "仅使用这份资料已核查的片段：": "Use only verified excerpts from this document: ",
  "提问范围：资料 ": "Question scope: document ",
  "资料核查时间：": "Document review time: ",
  "全部 arXiv 分类": "All arXiv categories",
  "，周期费用上限 $": ", cycle cost limit $",
  "，未设置周期费用上限": ", no cycle cost limit",
  "研究问题：": "Research questions: ",
  "。arXiv 来源范围：": ". arXiv categories: ",
  "。每轮模型费用上限 $": ". Per-run model cost limit $",
  "。此设置可能与当前课题不同。": ". These settings may differ from the current topic.",
  "按历史配置继续调查？": "Continue with these historical settings?",
  "围绕你的研究问题，持续发现和整理文献。": "Discover and organize research around the questions that matter to you.",
  更多: "More",
  查看哪次调查: "Choose an investigation",
  "从一个研究问题开始，创建课题后可以探索论文或开启持续追踪。": "Start with a research question. Create a topic to explore papers or enable ongoing tracking.",
  最近一次调查: "Latest investigation",
  调查正在进行: "Investigation in progress",
  阅读本次简报: "Read this brief",
  开始第一次调查: "Start your first investigation",
  "调查完成后，这里会显示推荐论文和需要确认的内容。": "Recommended papers and items needing your judgment will appear here after the investigation.",
  前往调查: "Go to investigation",
  打开课题: "Open topic",
  " 小时": " hours",
  " 分钟": " minutes",
  " · 下次自动运行：": " · Next automatic run: ",
  停止持续监测: "Stop ongoing monitoring",
  持续监测已开启: "Ongoing monitoring on",
  持续监测未开启: "Ongoing monitoring off",
  不会自动启动调查: "Investigations will not start automatically",
  调查进行中: "Investigation in progress",
  "已停止后续自动监测；正在进行的调查会继续。如需中止，请在调查进展中选择“停止本轮”。": "Future automatic monitoring has stopped. Any current investigation will continue; to stop it, select Stop this run in investigation progress.",
  清除工作区配置: "Clear workspace settings",
  "工作区配置已清除；若有环境配置将继续使用。": "Workspace settings cleared; environment configuration will be used if available.",
  "密钥以明文保存在本机工作区数据库中；留空可沿用已保存的密钥。价格用于控制预算。": "The key is stored unencrypted in the local workspace database. Leave it blank to keep a saved key. Prices are used for budget limits.",
  "已到预定时间，等待启动；如持续等待，请检查模型设置或其他进行中的任务。": "Scheduled time reached; waiting to start. If this continues, check the model settings or other running tasks.",
  "模型 API": "Model API",
  "密钥保存在本机工作区数据库中；留空可沿用已保存的密钥。价格用于控制预算。": "The key is stored in the local workspace database. Leave it blank to keep a saved key. Prices are used for budget limits.",
  "Chat Completions 完整 HTTPS 地址": "Full HTTPS chat completions endpoint",
  模型名称: "Model name",
  "API 密钥": "API key",
  "输入价格（美元 / 百万 token）": "Input price (USD / million tokens)",
  "输出价格（美元 / 百万 token）": "Output price (USD / million tokens)",
  保存模型配置: "Save model settings",
  "当前使用环境变量；首次在此保存时请输入密钥。": "Using environment configuration. Enter the key when saving here for the first time.",
  "已保存；连接尚未测试。": "Saved; connection has not been tested.",
  "尚未配置模型。": "No model configured.",
  本地工作区: "Local workspace",
  持续追踪: "Ongoing tracking",
  "服务运行时按设定间隔自动调查；关闭服务后暂停，重启后继续。": "Investigations run on schedule while the service is running; they pause while it is stopped and resume after restart.",
  "服务运行时自动调查；服务停止期间不会运行。": "Investigations run automatically while the service is running, and pause when it stops.",
  调整追踪设置: "Change tracking settings",
  "正在查找已核查片段并核对回答…": "Finding verified excerpts and checking the answer…",
  "跨论文比较与建议（需核对）": "Cross-paper comparisons and suggestions (check sources)",
  模型认为引文支持: "The model judged the citations supportive",
  来源可能存在分歧: "Sources may disagree",
  "此回答生成于之前的课题设置；研究问题相同。": "This answer was generated under earlier topic settings with the same research questions.",
  向已核查的论文和资料提问: "Ask about verified papers and materials",
  改为搜索整个课题: "Search the whole topic instead",
  针对这篇论文提问: "Ask about this paper",
  "仅使用这篇论文已核查的片段：": "Using only verified excerpts from: ",
  "提问范围：": "Question scope: ",
  费用明细: "Cost details",
  " 次 · 费用 $": " requests · cost $",
  "跨论文比较由模型根据选取的片段生成，可能遗漏上下文；用于研究判断前请核对两侧原文。": "Cross-paper comparisons are generated from selected excerpts and may miss context. Check both sources before relying on them.",
  "部分检索未完成，不能据此判断是否还有相关论文。": "Some searches did not complete; this cannot establish whether other relevant papers exist.",
  查看检索范围与覆盖: "View search scope and coverage",
  "覆盖只描述这些查询在指定时间窗内观察到的来源返回，不代表领域检索完整。": "Coverage describes source responses observed for these queries and time windows; it does not mean the field was searched exhaustively.",
  已观察完整窗口: "Window observed",
  窗口未完整观察: "Window only partly observed",
  " 篇候选": " candidates",
  论文检索: "Paper search",
  "每条查询单独检索。每行是一组同义词，组内用英文逗号分隔；多行需要同时匹配。使用英文词组。": "Each query searches separately. Put alternatives on the same line separated by commas; all lines must match. Use English terms.",
  添加查询: "Add search query",
  研究范围: "Research scope",
  "可为每个问题说明核心概念、相邻方向和排除范围。这些约束影响相关性判断。": "Optionally define the central concept, adjacent directions and exclusions for each question. These affect relevance judgments.",
  "尚无固定查询。": "No fixed searches yet.",
  "查询 ": "Search ",
  关联研究问题: "Related research questions",
  "旧查询关联全部研究问题；添加第二行时会转换为多组查询。": "This legacy query applies to all questions; adding a second line converts it to a grouped query.",
  英文检索词: "English search terms",
  删除此查询: "Remove this query",
  为此问题设置范围: "Set scope for this question",
  "此问题尚无独立范围约束。": "No separate scope constraint is set for this question.",
  核心概念: "Central concept",
  "可纳入的相邻方向（每行一条）": "Adjacent directions to include (one per line)",
  "排除的方向（每行一条）": "Directions to exclude (one per line)",
  "已有的高级规则和术语会保留，可在高级配置中查看。": "Existing advanced rules and terms are retained and can be viewed in advanced settings.",
  移除此范围约束: "Remove this scope constraint",
  "请至少添加一条检索查询。": "Add at least one search query.",
  "每条查询至少关联一个研究问题。": "Link each query to at least one research question.",
  "请检查检索词：每条查询最多三组，每组最多四个英文词组；只能使用字母、数字、空格和连字符。": "Check search terms: each query can have up to three groups of four English phrases using letters, numbers, spaces and hyphens.",
  "请填写范围的核心概念，或移除该范围约束。": "Enter a central concept or remove the scope constraint.",
  "研究问题已修改，但研究范围约束未变，请检查中心概念和排除范围。": "The question changed, but the scope constraints did not. Check the central concept and exclusions.",
  研究问题与筛选依据: "Research questions and screening criteria",
  "这些内容决定论文如何筛选。研究方向变化时，请一并检查相关性依据、决定性条件和检索词。": "These guide paper screening. When your direction changes, review the relevance criteria, decisive requirements and search terms together.",
  "研究意图已修改，但研究问题和筛选依据未变，请确认它们仍然适用。": "The research intent changed, but the questions and screening criteria did not. Check that they still apply.",
  "研究问题已修改，但相关性依据或决定性条件沿用了旧设置，请逐项检查。": "The question changed, but the relevance criteria or decisive requirements were retained. Review each one.",
  "研究方向或问题已修改，但检索词未变，请确认仍能找到目标论文。": "The research direction or questions changed, but the search terms did not. Check that they can still find the intended papers.",
  "生成草案后可在这里检查并修改研究问题。": "Generate a draft to review and edit the research questions here.",
  "研究问题 ": "Research question ",
  相关性依据: "Relevance criteria",
  "决定性条件（每行一条）": "Decisive requirements (one per line)",
  "阅读优先项（每行一条，可选）": "Reading priorities (one per line, optional)",
  "相关性依据：": "Relevance criteria: ",
  "决定性条件：": "Decisive requirements: ",
  "阅读优先项：": "Reading priorities: ",
  "检索词：": "Search terms: ",
  按当前问题重新调查: "Investigate for current questions",
  "这篇论文曾被排除；新结果仍会隐藏，需在论文库显示已排除条目后恢复。": "This paper was excluded. New results will remain hidden until you show excluded papers and restore it in the library.",
  "将使用当前研究问题和设置重新调查这篇论文，单次模型费用上限为 $": "This will investigate the paper using the current research questions and settings. The model cost limit for this run is $",
  "。旧判断不会自动成为新证据。": ". Earlier judgments will not automatically become new evidence.",
  "重新调查这篇论文？": "Investigate this paper again?",
  "课题设置已变化，请刷新后重试。": "The research settings have changed. Refresh and try again.",
  "最近调查：": "Latest investigation: ",
  "当前研究问题完成首次调查后，这里会显示推荐论文和阅读理由。": "Recommendations and reading reasons will appear here after the first investigation for the current questions.",
  "将使用当时的研究问题、来源和预算，而不是当前设置。 ": "Uses the research questions, sources and budget from that investigation instead of the current settings.",
  加载更多历史调查: "Load more investigations",
  历史调查: "Earlier investigation",
  当前研究问题: "Current research questions",
  先前研究问题: "Earlier research questions",
  先前的研究问题: "Earlier research questions",
  "旧结果保留在原调查中，不会自动作为当前问题的依据。": "Earlier results remain in their original investigations and are not automatically used as evidence for the current questions.",
  查看该问题的最近简报: "View the latest report for these questions",
  在论文库中打开并记录判断: "Open in the paper library and add your notes",
  本轮阅读建议: "Reading recommendations",
  "本轮未完全结束，未调查的论文不代表不相关。": "This investigation did not fully complete. Uninvestigated papers are not necessarily irrelevant.",
  "未完成调查：{0} 篇": "Papers not fully investigated: {0}",
  "本轮没有可展示的推荐或待复核论文。": "There are no recommendations or papers for review in this investigation.",
  已调查全文中的相关片段: "Relevant full-text passages investigated",
  "仅依据摘要，尚未调查全文": "Based on the abstract; full text not investigated",
  "调查深度未记录，请查看完整报告": "Investigation depth was not recorded; see the full report",
  "结论仅基于本轮访问的来源和当时的历史证据；原文支持不等于独立验证。": "Conclusions are limited to sources accessed in this investigation and the historical evidence available at the time. Source support is not independent validation.",
  查看完整报告与调查明细: "View the full report and investigation details",
  "多次调查失败，等待手动重试": "Repeated attempts failed; retry manually",
  正在调查: "Investigating",
  等待调查: "Waiting to be investigated",
  查看依据论文与原文: "View supporting papers and passages",
  原文支持: "Supported by the source",
  与研究的联系: "Relevance to your research",
  "适用条件：": "Conditions: ",
  "仍需确认：": "Still unknown: ",
  仍需确认: "Still unknown",
  原文依据: "Source evidence",
  "这些是模型认为原文支持的陈述；请结合原文判断。": "The model found these statements supported by the source. Check the source when making your judgment.",
  查看判断细节: "View assessment details",
  我的记录: "My notes",
  "还没有备注。": "No note yet.",
  尚未完成的论文: "Papers not yet investigated",
  "这些论文尚无研究结论；可以重新调查。": "These papers have no research conclusion yet. You can investigate them again.",
  调查失败: "Investigation failed",
  重新调查: "Investigate again",
  需要你的判断: "Needs your judgment",
  "以下论文的证据尚不足以形成明确建议。": "The available evidence is not sufficient for a clear recommendation on these papers.",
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
  监测进展: "Monitoring",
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
  "〕": "]",
  跳至正文: "Skip to content",
  主导航: "Main navigation",
  按研究课题浏览: "Browse by research topic",
  课题导航: "Topic navigation",
  研究概览: "Overview",
  调查进展: "Investigation",
  继续研究: "Continue researching",
  新的研究课题: "New research topic",
  "你想持续研究什么问题？": "What would you like to investigate?",
  "描述研究方向，生成课题草案并确认监测范围。": "Describe your research direction, then review the proposed topic and monitoring scope.",
  让研究问题: "Keep your research",
  "持续生长。": "moving forward.",
  "围绕你的课题持续发现论文，核对原文，交付有据可查的阅读简报。": "Discover relevant papers, check the sources, and receive a traceable reading brief.",
  阅读简报节选: "From a reading brief",
  "作者请标注者逐步评价解题过程，区分正确、错误和中性步骤。": "Annotators assess each step as positive, negative, or neutral.",
  查阅原文: "Read the source",
  搜索论文: "Search papers",
  "标题、摘要或原文事实": "Title, abstract, or source facts",
  更多筛选: "More filters",
  开始调查: "Start investigation",
  调查轮次: "Investigation",
  "还没有调查记录。开始调查后，可以在这里查看进展和阅读简报。": "There are no investigations yet. Start one to see its progress and reading brief here.",
  历史调查与延期论文: "Past investigations and deferred papers",
  运行明细与技术记录: "Run details and technical logs",
  "描述想跟踪的问题、已有判断，或希望从论文中确认的证据。": "Describe a question, your current thinking, or evidence you want to find.",
  研究意图: "Research intent",
  优先阅读: "Recommended reading",
  "正在载入研究结果…": "Loading research results…",
  "目前没有推荐论文，可以在论文库查看待复核条目。": "There are no recommended papers yet. Review other papers in the library.",
  "首轮调查结束后，这里会显示推荐论文和阅读理由。": "Recommendations and reasons will appear here after the first investigation.",
  查看全部论文: "View all papers",
  监测安排: "Monitoring schedule",
  查看调查进展: "View investigation"
};
var fr;
const ur = (fr = document.cookie.split("; ").find((e) => e.startsWith("paperwatch_lang="))) == null ? void 0 : fr.split("=")[1], Ii = ur === "en" || !ur && document.documentElement.lang === "en" ? "en" : "zh-CN";
document.documentElement.lang = Ii;
const Td = Rd;
function i(e) {
  return Ii === "en" ? Td[e] ?? e : e;
}
const Ad = ["aria-label"], kd = ["href", "target"], Pd = /* @__PURE__ */ ut({
  __name: "EvidencePanel",
  setup(e, { expose: t }) {
    const n = /* @__PURE__ */ Ye(), s = /* @__PURE__ */ Ye({ title: "", quote: "", url: "" });
    async function o(a, l, d = "") {
      var p, _;
      s.value = { title: a, quote: l, url: d }, await Vi(), (p = n.value) != null && p.open || (_ = n.value) == null || _.showModal();
    }
    return t({ show: o }), (a, l) => (Ue(), We("dialog", {
      ref_key: "panel",
      ref: n,
      class: "evidence-panel",
      "aria-label": w(i)("原文证据")
    }, [
      f("header", null, [
        f("h2", null, S(s.value.title), 1),
        f("button", {
          onClick: l[0] || (l[0] = (d) => {
            var p;
            return (p = n.value) == null ? void 0 : p.close();
          })
        }, S(w(i)("关闭")), 1)
      ]),
      f("blockquote", null, S(s.value.quote), 1),
      s.value.url ? (Ue(), We("a", {
        key: 0,
        href: s.value.url,
        target: s.value.url.startsWith("/") ? "_self" : "_blank",
        rel: "noopener"
      }, S(w(i)("打开来源")), 9, kd)) : Ys("", !0)
    ], 8, Ad));
  }
}), qd = ["value", "disabled"], Od = {
  key: 0,
  role: "alert"
}, La = /* @__PURE__ */ ut({
  __name: "LanguagePicker",
  setup(e) {
    const t = /* @__PURE__ */ Ye(!1), n = /* @__PURE__ */ Ye("");
    async function s(o) {
      const a = o.target;
      t.value = !0, n.value = "";
      try {
        if (!(await fetch("/api/account/language", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language: a.value })
        })).ok) throw new Error();
        location.reload();
      } catch {
        a.value = Ii, n.value = i("语言设置保存失败，请重试。"), t.value = !1;
      }
    }
    return (o, a) => (Ue(), We(Ke, null, [
      f("label", null, [
        re(S(w(i)("语言")) + " ", 1),
        f("select", {
          value: w(Ii),
          disabled: t.value,
          onChange: s
        }, [...a[0] || (a[0] = [
          f("option", {
            value: "zh-CN",
            lang: "zh-CN"
          }, "简体中文", -1),
          f("option", {
            value: "en",
            lang: "en"
          }, "English", -1)
        ])], 40, qd)
      ]),
      n.value ? (Ue(), We("p", Od, S(n.value), 1)) : Ys("", !0)
    ], 64));
  }
}), Nd = {
  class: "auth",
  id: "auth",
  hidden: ""
}, Dd = { class: "auth-cover" }, Id = { class: "cover-story" }, Md = { class: "specimen" }, $d = {
  href: "https://arxiv.org/pdf/2305.20050v1#page=4",
  target: "_blank",
  rel: "noopener"
}, Ld = { class: "auth-entry" }, Fd = { class: "login-language" }, jd = {
  class: "login",
  id: "accountForm",
  method: "post",
  autocomplete: "on"
}, Bd = { id: "accountTitle" }, Vd = ["placeholder"], Ud = {
  type: "submit",
  class: "primary",
  id: "accountSubmit"
}, Hd = {
  type: "button",
  class: "text-button",
  id: "accountSwitch"
}, Wd = /* @__PURE__ */ ut({
  __name: "AuthPage",
  setup(e) {
    return (t, n) => (Ue(), We("div", Nd, [
      f("div", Dd, [
        n[4] || (n[4] = f("div", { class: "wordmark" }, [
          f("i", {
            class: "book-mark",
            "aria-hidden": "true"
          }),
          re("PaperWatch")
        ], -1)),
        f("div", Id, [
          f("h2", null, [
            re(S(w(i)("让研究问题")), 1),
            n[0] || (n[0] = f("br", null, null, -1)),
            re(S(w(i)("持续生长。")), 1)
          ]),
          f("p", null, S(w(i)("围绕你的课题持续发现论文，核对原文，交付有据可查的阅读简报。")), 1),
          f("figure", Md, [
            f("figcaption", null, [
              re(S(w(i)("阅读简报节选")) + " ", 1),
              n[1] || (n[1] = f("span", null, "arXiv · 2305.20050v1", -1))
            ]),
            n[3] || (n[3] = f("h3", null, "Let’s Verify Step by Step", -1)),
            f("p", null, S(w(i)("作者请标注者逐步评价解题过程，区分正确、错误和中性步骤。")), 1),
            f("a", $d, [
              re(S(w(i)("查阅原文")) + " ", 1),
              n[2] || (n[2] = f("span", null, "p. 4 ↗", -1))
            ])
          ])
        ])
      ]),
      f("div", Ld, [
        f("div", Fd, [
          je(La)
        ]),
        f("form", jd, [
          f("h1", Bd, S(w(i)("登录")), 1),
          n[6] || (n[6] = f("p", { id: "accountHint" }, null, -1)),
          f("label", null, [
            re(S(w(i)("邮箱")), 1),
            n[5] || (n[5] = f("input", {
              type: "email",
              id: "email",
              name: "username",
              required: "",
              autocomplete: "username",
              placeholder: "name@university.edu"
            }, null, -1))
          ]),
          f("label", null, [
            re(S(w(i)("密码")), 1),
            f("input", {
              type: "password",
              id: "password",
              name: "password",
              autocomplete: "current-password",
              minlength: "6",
              placeholder: w(i)("至少 6 个字符"),
              maxlength: "256",
              required: ""
            }, null, 8, Vd)
          ]),
          n[7] || (n[7] = f("p", {
            id: "accountError",
            role: "alert"
          }, null, -1)),
          f("button", Ud, S(w(i)("登录")), 1),
          f("button", Hd, S(w(i)("注册")), 1)
        ])
      ])
    ]));
  }
}), Kd = {
  id: "settings",
  hidden: ""
}, Gd = { class: "note" }, Jd = { id: "modelForm" }, zd = { class: "grid" }, Qd = { class: "primary" }, Xd = {
  type: "button",
  id: "clearModel"
}, Yd = { id: "accountSettings" }, Zd = { id: "profileForm" }, ef = ["placeholder"], tf = { class: "primary" }, nf = {
  type: "button",
  id: "openPassword",
  "aria-haspopup": "dialog"
}, sf = {
  id: "passwordDialog",
  "aria-labelledby": "passwordTitle"
}, of = { id: "passwordTitle" }, rf = {
  id: "passwordForm",
  method: "post"
}, af = {
  type: "button",
  id: "cancelPassword"
}, lf = { class: "primary" }, cf = {
  class: "danger",
  id: "deleteAccount"
}, uf = { id: "deletionDialog" }, df = { id: "deletionForm" }, ff = {
  type: "button",
  id: "cancelDeletion"
}, pf = { class: "danger" }, hf = /* @__PURE__ */ ut({
  __name: "AccountSettings",
  setup(e) {
    return (t, n) => (Ue(), We(Ke, null, [
      f("section", Kd, [
        f("h1", null, S(w(i)("设置")), 1),
        je(La),
        f("section", null, [
          f("h2", null, S(w(i)("模型 API")), 1),
          f("p", Gd, S(w(i)("密钥以明文保存在本机工作区数据库中；留空可沿用已保存的密钥。价格用于控制预算。")), 1),
          f("form", Jd, [
            f("label", null, [
              re(S(w(i)("Chat Completions 完整 HTTPS 地址")), 1),
              n[0] || (n[0] = f("input", {
                id: "modelUrl",
                type: "url",
                required: "",
                placeholder: "https://api.example.com/v1/chat/completions"
              }, null, -1))
            ]),
            f("label", null, [
              re(S(w(i)("模型名称")), 1),
              n[1] || (n[1] = f("input", {
                id: "modelName",
                required: ""
              }, null, -1))
            ]),
            f("label", null, [
              re(S(w(i)("API 密钥")), 1),
              n[2] || (n[2] = f("input", {
                id: "modelKey",
                type: "password",
                autocomplete: "off"
              }, null, -1))
            ]),
            f("div", zd, [
              f("label", null, [
                re(S(w(i)("输入价格（美元 / 百万 token）")), 1),
                n[3] || (n[3] = f("input", {
                  id: "modelInputRate",
                  type: "number",
                  min: "0",
                  step: "any",
                  required: ""
                }, null, -1))
              ]),
              f("label", null, [
                re(S(w(i)("输出价格（美元 / 百万 token）")), 1),
                n[4] || (n[4] = f("input", {
                  id: "modelOutputRate",
                  type: "number",
                  min: "0",
                  step: "any",
                  required: ""
                }, null, -1))
              ])
            ]),
            f("button", Qd, S(w(i)("保存模型配置")), 1),
            n[5] || (n[5] = re()),
            f("button", Xd, S(w(i)("清除工作区配置")), 1),
            n[6] || (n[6] = f("p", {
              id: "modelStatus",
              role: "status"
            }, null, -1))
          ])
        ]),
        n[16] || (n[16] = f("hr", null, null, -1)),
        f("div", Yd, [
          f("form", Zd, [
            f("label", null, [
              re(S(w(i)("登录邮箱")), 1),
              n[7] || (n[7] = f("input", {
                id: "profileEmail",
                type: "email",
                readonly: ""
              }, null, -1))
            ]),
            f("label", null, [
              re(S(w(i)("昵称")), 1),
              f("input", {
                id: "nickname",
                maxlength: "60",
                placeholder: w(i)("留空时显示邮箱")
              }, null, 8, ef)
            ]),
            f("label", null, [
              re(S(w(i)("学校或机构")), 1),
              n[8] || (n[8] = f("input", {
                id: "affiliation",
                maxlength: "120"
              }, null, -1))
            ]),
            f("label", null, [
              re(S(w(i)("研究兴趣")), 1),
              n[9] || (n[9] = f("textarea", {
                id: "interests",
                maxlength: "300"
              }, null, -1))
            ]),
            f("button", tf, S(w(i)("保存资料")), 1)
          ]),
          n[14] || (n[14] = f("hr", null, null, -1)),
          f("button", nf, S(w(i)("修改密码")), 1),
          f("dialog", sf, [
            f("h2", of, S(w(i)("修改密码")), 1),
            f("form", rf, [
              f("label", null, [
                re(S(w(i)("当前密码")), 1),
                n[10] || (n[10] = f("input", {
                  name: "current_password",
                  type: "password",
                  autocomplete: "current-password",
                  required: "",
                  minlength: "6",
                  maxlength: "256"
                }, null, -1))
              ]),
              f("label", null, [
                re(S(w(i)("新密码（至少 6 个字符）")), 1),
                n[11] || (n[11] = f("input", {
                  name: "new_password",
                  type: "password",
                  autocomplete: "new-password",
                  required: "",
                  minlength: "6",
                  maxlength: "256"
                }, null, -1))
              ]),
              f("label", null, [
                re(S(w(i)("确认新密码")), 1),
                n[12] || (n[12] = f("input", {
                  name: "confirmation",
                  type: "password",
                  autocomplete: "new-password",
                  required: "",
                  minlength: "6",
                  maxlength: "256"
                }, null, -1))
              ]),
              f("p", null, S(w(i)("保存后，其他登录会话需要重新登录。")), 1),
              f("button", af, S(w(i)("取消")), 1),
              f("button", lf, S(w(i)("保存新密码")), 1),
              n[13] || (n[13] = f("p", {
                id: "passwordStatus",
                role: "status"
              }, null, -1))
            ])
          ]),
          n[15] || (n[15] = f("hr", null, null, -1)),
          f("button", cf, S(w(i)("注销账号")), 1)
        ])
      ]),
      f("dialog", uf, [
        f("form", df, [
          f("h2", null, S(w(i)("注销账号")), 1),
          f("p", null, S(w(i)("此操作将永久删除此工作区的账号、课题、论文记录、笔记、简报和运行历史，并退出所有会话。")), 1),
          f("label", null, [
            re(S(w(i)("输入当前密码确认")), 1),
            n[17] || (n[17] = f("input", {
              id: "deletionPassword",
              type: "password",
              autocomplete: "current-password",
              required: ""
            }, null, -1))
          ]),
          n[18] || (n[18] = f("p", {
            role: "alert",
            id: "deletionError"
          }, null, -1)),
          f("button", ff, S(w(i)("取消")), 1),
          f("button", pf, S(w(i)("永久注销账号")), 1)
        ])
      ])
    ], 64));
  }
}), mf = {
  id: "editor",
  hidden: ""
}, gf = { id: "editorTitle" }, vf = { class: "intent-sheet" }, _f = { class: "intent-label" }, yf = ["placeholder"], bf = { id: "mode" }, wf = { value: "focused" }, xf = { value: "exploratory" }, Cf = { class: "draft-controls" }, Sf = { id: "draft" }, Ef = {
  class: "question-editor",
  "aria-labelledby": "questionsHeading"
}, Rf = { id: "questionsHeading" }, Tf = { class: "note" }, Af = {
  class: "question-editor",
  "aria-labelledby": "searchHeading"
}, kf = { id: "searchHeading" }, Pf = { class: "note" }, qf = {
  id: "addQuery",
  type: "button"
}, Of = {
  class: "question-editor",
  "aria-labelledby": "scopeHeading"
}, Nf = { id: "scopeHeading" }, Df = { class: "note" }, If = { class: "question-editor" }, Mf = { class: "note" }, $f = { id: "scheduleMode" }, Lf = { value: "once" }, Ff = { value: "repeat" }, jf = {
  id: "intervalLabel",
  hidden: ""
}, Bf = { class: "fold" }, Vf = { class: "grid" }, Uf = ["placeholder"], Hf = ["placeholder"], Wf = {
  id: "broaden",
  type: "button"
}, Kf = { class: "fold" }, Gf = {
  id: "pendingWrap",
  hidden: ""
}, Jf = { class: "fold" }, zf = ["aria-label"], Qf = {
  class: "primary",
  id: "save"
}, Xf = /* @__PURE__ */ ut({
  __name: "TopicEditor",
  setup(e) {
    return (t, n) => (Ue(), We("section", mf, [
      f("h1", gf, S(w(i)("课题配置")), 1),
      f("div", vf, [
        f("label", _f, [
          re(S(w(i)("你想持续研究什么问题？")), 1),
          f("textarea", {
            id: "intent",
            maxlength: "300",
            required: "",
            placeholder: w(i)("描述想跟踪的问题、已有判断，或希望从论文中确认的证据。")
          }, null, 8, yf)
        ]),
        f("label", null, [
          re(S(w(i)("课题名称")) + " ", 1),
          n[0] || (n[0] = f("input", {
            id: "name",
            maxlength: "300"
          }, null, -1))
        ]),
        f("label", null, [
          re(S(w(i)("研究背景（可选）")), 1),
          n[1] || (n[1] = f("textarea", {
            id: "background",
            maxlength: "1000"
          }, null, -1))
        ]),
        f("label", null, [
          re(S(w(i)("研究模式")) + " ", 1),
          f("select", bf, [
            f("option", wf, S(w(i)("目标明确型")), 1),
            f("option", xf, S(w(i)("方向探索型")), 1)
          ])
        ])
      ]),
      f("div", Cf, [
        f("label", null, [
          re(S(w(i)("草案费用上限（美元）")) + " ", 1),
          n[2] || (n[2] = f("input", {
            id: "draftBudget",
            value: "0.10",
            inputmode: "decimal",
            size: "5"
          }, null, -1))
        ]),
        f("button", Sf, S(w(i)("生成草案")), 1)
      ]),
      n[12] || (n[12] = f("div", {
        id: "suggestions",
        "aria-live": "polite"
      }, null, -1)),
      f("section", Ef, [
        f("h2", Rf, S(w(i)("研究问题与筛选依据")), 1),
        f("p", Tf, S(w(i)("这些内容决定论文如何筛选。研究方向变化时，请一并检查相关性依据、决定性条件和检索词。")), 1),
        n[3] || (n[3] = f("div", { id: "questionFields" }, null, -1)),
        n[4] || (n[4] = f("p", {
          id: "questionEditNotice",
          class: "note",
          "aria-live": "polite"
        }, null, -1))
      ]),
      f("section", Af, [
        f("h2", kf, S(w(i)("论文检索")), 1),
        f("p", Pf, S(w(i)("每条查询单独检索。每行是一组同义词，组内用英文逗号分隔；多行需要同时匹配。使用英文词组。")), 1),
        n[5] || (n[5] = f("div", { id: "queryFields" }, null, -1)),
        f("button", qf, S(w(i)("添加查询")), 1)
      ]),
      f("section", Of, [
        f("h2", Nf, S(w(i)("研究范围")), 1),
        f("p", Df, S(w(i)("可为每个问题说明核心概念、相邻方向和排除范围。这些约束影响相关性判断。")), 1),
        n[6] || (n[6] = f("div", { id: "scopeFields" }, null, -1))
      ]),
      f("section", If, [
        f("h2", null, S(w(i)("持续追踪")), 1),
        f("p", Mf, S(w(i)("服务运行时按设定间隔自动调查；关闭服务后暂停，重启后继续。")), 1),
        f("label", null, [
          re(S(w(i)("监测方式")), 1),
          f("select", $f, [
            f("option", Lf, S(w(i)("单次运行")), 1),
            f("option", Ff, S(w(i)("持续监测（按周期运行）")), 1)
          ])
        ]),
        f("label", jf, [
          re(S(w(i)("监测间隔（分钟，至少 30）")), 1),
          n[7] || (n[7] = f("input", {
            id: "interval",
            type: "number",
            min: "30",
            max: "43200"
          }, null, -1))
        ])
      ]),
      f("details", Bf, [
        f("summary", null, S(w(i)("监测范围与预算")), 1),
        f("div", Vf, [
          f("label", null, [
            re(S(w(i)("分类范围（逗号分隔，留空 = 全部 arXiv）")), 1),
            f("input", {
              id: "categories",
              placeholder: w(i)("例如 cs.AI, cs.CL；留空 = 全 arXiv")
            }, null, 8, Uf)
          ]),
          f("label", null, [
            re(S(w(i)("种子版本（逗号分隔）")), 1),
            f("input", {
              id: "seeds",
              placeholder: w(i)("例如 2305.20050v1")
            }, null, 8, Hf)
          ]),
          f("label", null, [
            re(S(w(i)("回看天数（1–30）")), 1),
            n[8] || (n[8] = f("input", {
              id: "lookback",
              type: "number",
              min: "1",
              max: "30"
            }, null, -1))
          ]),
          f("label", null, [
            re(S(w(i)("运行费用上限（美元）")), 1),
            n[9] || (n[9] = f("input", {
              id: "maxCost",
              inputmode: "decimal"
            }, null, -1))
          ])
        ]),
        f("button", Wf, S(w(i)("放宽到全 arXiv")), 1)
      ]),
      f("details", Kf, [
        f("summary", null, S(w(i)("高级配置（JSON：问题 / 查询 / 额度等）")), 1),
        n[10] || (n[10] = f("textarea", {
          id: "config",
          spellcheck: "false"
        }, null, -1))
      ]),
      f("label", Gf, [
        re(S(w(i)("模型待确认项")) + " ", 1),
        n[11] || (n[11] = f("ul", {
          id: "pending",
          style: { margin: "4px 0 4px 18px", padding: "0" }
        }, null, -1))
      ]),
      f("details", Jf, [
        f("summary", null, S(w(i)("课题确认摘要")), 1),
        f("pre", {
          id: "reviewConfig",
          "aria-label": w(i)("课题确认摘要")
        }, null, 8, zf)
      ]),
      f("button", Qf, S(w(i)("检查配置")), 1)
    ]));
  }
}), Yf = {
  id: "monitor",
  hidden: ""
}, Zf = { class: "section-head" }, ep = { class: "actions" }, tp = {
  id: "live",
  class: "primary"
}, np = ["title"], ip = { class: "monitor-schedule" }, sp = {
  id: "stopTracking",
  hidden: ""
}, op = { class: "run-picker" }, rp = {
  id: "runEmpty",
  class: "empty"
}, ap = { class: "actions" }, lp = {
  id: "viewBrief",
  class: "primary",
  hidden: ""
}, cp = {
  id: "brief",
  hidden: "",
  download: ""
}, up = { class: "fold" }, dp = { class: "fold" }, fp = { id: "fixture" }, pp = /* @__PURE__ */ ut({
  __name: "RunMonitor",
  setup(e) {
    return (t, n) => (Ue(), We("section", Yf, [
      f("header", Zf, [
        f("h2", null, S(w(i)("调查进展")), 1),
        f("div", ep, [
          f("button", tp, S(w(i)("开始调查")), 1),
          f("button", {
            id: "stop",
            hidden: "",
            title: w(i)("取消当前运行；定时监测按配置继续")
          }, S(w(i)("停止本轮")), 9, np)
        ])
      ]),
      f("div", ip, [
        n[0] || (n[0] = f("p", { id: "schedule" }, null, -1)),
        f("button", sp, S(w(i)("停止持续监测")), 1)
      ]),
      f("label", op, [
        re(S(w(i)("查看哪次调查")), 1),
        n[1] || (n[1] = f("select", { id: "runs" }, null, -1))
      ]),
      f("div", rp, S(w(i)("还没有调查记录。开始调查后，可以在这里查看进展和阅读简报。")), 1),
      n[7] || (n[7] = f("div", { id: "runProgress" }, null, -1)),
      n[8] || (n[8] = f("div", {
        id: "runDecisions",
        "aria-live": "polite"
      }, null, -1)),
      n[9] || (n[9] = f("div", { id: "unfinishedPapers" }, null, -1)),
      f("div", ap, [
        f("button", lp, S(w(i)("阅读简报")), 1),
        f("a", cp, S(w(i)("下载 Markdown")), 1)
      ]),
      n[10] || (n[10] = f("div", {
        id: "report",
        class: "report"
      }, null, -1)),
      f("details", up, [
        f("summary", null, S(w(i)("历史调查与延期论文")), 1),
        n[2] || (n[2] = f("div", { id: "historyPanel" }, null, -1)),
        n[3] || (n[3] = f("div", { id: "deferredPanel" }, null, -1))
      ]),
      f("details", dp, [
        f("summary", null, S(w(i)("运行明细与技术记录")), 1),
        n[4] || (n[4] = f("div", {
          id: "estimate",
          class: "note"
        }, null, -1)),
        n[5] || (n[5] = f("div", {
          id: "status",
          class: "note"
        }, null, -1)),
        f("button", fp, S(w(i)("固定候选运行")), 1),
        n[6] || (n[6] = f("pre", { id: "events" }, null, -1))
      ])
    ]));
  }
}), hp = {
  id: "paperPanel",
  hidden: ""
}, mp = { id: "paperTools" }, gp = { class: "section-head" }, vp = { class: "filter-bar" }, _p = { class: "search-field" }, yp = ["placeholder"], bp = { id: "decision" }, wp = { value: "" }, xp = { value: "include" }, Cp = { value: "review" }, Sp = { value: "skip" }, Ep = { id: "sort" }, Rp = { value: "" }, Tp = { value: "priority" }, Ap = { value: "decision" }, kp = { value: "version" }, Pp = { class: "filters" }, qp = { class: "filter-bar" }, Op = { id: "priority" }, Np = { value: "" }, Dp = { value: "high" }, Ip = { value: "normal" }, Mp = { id: "library" }, $p = {
  id: "more",
  hidden: ""
}, Lp = {
  id: "notesSection",
  hidden: ""
}, Fp = { class: "section-head" }, jp = {
  id: "openImport",
  class: "primary"
}, Bp = { hidden: "" }, Vp = {
  id: "notePanel",
  hidden: ""
}, Up = { id: "closeNote" }, Hp = { id: "sourceDetails" }, Wp = {
  id: "deleteDocument",
  class: "danger",
  type: "button"
}, Kp = /* @__PURE__ */ ut({
  __name: "TopicLibrary",
  setup(e) {
    return (t, n) => (Ue(), We(Ke, null, [
      f("section", hp, [
        f("div", mp, [
          f("div", gp, [
            f("h2", null, [
              re(S(w(i)("课题论文")) + " ", 1),
              n[0] || (n[0] = f("small", { id: "paperTotal" }, null, -1))
            ])
          ]),
          f("div", vp, [
            f("label", _p, [
              re(S(w(i)("搜索论文")), 1),
              f("input", {
                type: "search",
                id: "search",
                placeholder: w(i)("标题、摘要或原文事实")
              }, null, 8, yp)
            ]),
            f("label", null, [
              re(S(w(i)("推荐")) + " ", 1),
              f("select", bp, [
                f("option", wp, S(w(i)("全部")), 1),
                f("option", xp, S(w(i)("推荐阅读")), 1),
                f("option", Cp, S(w(i)("待复核")), 1),
                f("option", Sp, S(w(i)("未推荐")), 1)
              ])
            ]),
            f("label", null, [
              re(S(w(i)("排序")) + " ", 1),
              f("select", Ep, [
                f("option", Rp, S(w(i)("最近优先")), 1),
                f("option", Tp, S(w(i)("优先级")), 1),
                f("option", Ap, S(w(i)("结论")), 1),
                f("option", kp, S(w(i)("版本")), 1)
              ])
            ])
          ]),
          f("details", Pp, [
            f("summary", null, S(w(i)("更多筛选")), 1),
            f("div", qp, [
              f("label", null, [
                re(S(w(i)("研究问题")), 1),
                n[1] || (n[1] = f("select", { id: "rq" }, null, -1))
              ]),
              f("label", null, [
                re(S(w(i)("优先级")) + " ", 1),
                f("select", Op, [
                  f("option", Np, S(w(i)("全部")), 1),
                  f("option", Dp, S(w(i)("高")), 1),
                  f("option", Ip, S(w(i)("普通")), 1)
                ])
              ]),
              f("label", null, [
                n[2] || (n[2] = f("input", {
                  id: "excluded",
                  type: "checkbox"
                }, null, -1)),
                re(" " + S(w(i)("显示已排除")), 1)
              ]),
              f("button", Mp, S(w(i)("刷新文献库")), 1)
            ])
          ])
        ]),
        n[3] || (n[3] = f("div", { id: "paperCards" }, null, -1)),
        n[4] || (n[4] = f("div", { id: "papers" }, null, -1)),
        n[5] || (n[5] = f("div", { id: "uploadedPapers" }, null, -1)),
        f("button", $p, S(w(i)("加载更多")), 1)
      ]),
      f("section", Lp, [
        f("header", Fp, [
          f("h2", null, S(w(i)("课题资料")), 1),
          f("button", jp, S(w(i)("＋ 导入资料")), 1)
        ]),
        n[10] || (n[10] = f("div", { id: "docCards" }, null, -1)),
        n[11] || (n[11] = f("div", { id: "importMount" }, null, -1)),
        f("label", Bp, [
          re(S(w(i)("已保存资料")) + " ", 1),
          n[6] || (n[6] = f("select", { id: "noteList" }, null, -1))
        ]),
        f("div", Vp, [
          f("button", Up, S(w(i)("关闭详情")), 1),
          f("div", null, [
            f("label", null, [
              re(S(w(i)("重新分析预算（美元）")), 1),
              n[7] || (n[7] = f("input", {
                id: "noteBudget",
                inputmode: "decimal"
              }, null, -1))
            ]),
            n[9] || (n[9] = f("div", {
              id: "noteResult",
              "aria-live": "polite"
            }, null, -1)),
            f("details", Hp, [
              f("summary", null, S(w(i)("查看提取文本与引用位置")), 1),
              n[8] || (n[8] = f("pre", {
                id: "noteSource",
                style: { "max-height": "24rem", overflow: "auto" }
              }, null, -1))
            ])
          ]),
          f("button", Wp, S(w(i)("删除资料")), 1)
        ])
      ])
    ], 64));
  }
}), Gp = { for: "meetingDue" }, Jp = /* @__PURE__ */ ut({
  __name: "MeetingDateTime",
  setup(e) {
    return (t, n) => (Ue(), We(Ke, null, [
      f("label", Gp, S(w(i)("交付时间（本地时间）")), 1),
      n[0] || (n[0] = f("input", {
        id: "meetingDue",
        type: "datetime-local",
        required: ""
      }, null, -1))
    ], 64));
  }
}), zp = {
  id: "meetingsPanel",
  hidden: ""
}, Qp = { id: "meetingForm" }, Xp = { class: "grid" }, Yp = { class: "note" }, Zp = {
  id: "meetingSave",
  class: "primary"
}, eh = {
  id: "qaPanel",
  hidden: ""
}, th = { id: "qaForm" }, nh = {
  id: "qaScope",
  hidden: ""
}, ih = {
  id: "qaClearScope",
  type: "button"
}, sh = ["placeholder"], oh = {
  class: "primary",
  id: "qaSubmit"
}, rh = /* @__PURE__ */ ut({
  __name: "ResearchViews",
  setup(e) {
    return (t, n) => (Ue(), We(Ke, null, [
      f("section", zp, [
        f("h2", null, S(w(i)("组会阅读简报")), 1),
        f("form", Qp, [
          f("div", Xp, [
            je(Jp),
            f("label", null, [
              re(S(w(i)("最多推荐篇数")), 1),
              n[0] || (n[0] = f("input", {
                id: "meetingMax",
                type: "number",
                min: "1",
                max: "10",
                value: "2",
                required: ""
              }, null, -1))
            ])
          ]),
          f("p", Yp, S(w(i)("交付时，从已核查并获推荐的论文和导入资料中选读。")), 1),
          f("button", Zp, S(w(i)("安排交付")), 1)
        ]),
        n[1] || (n[1] = f("p", {
          id: "meetingStatus",
          role: "status"
        }, null, -1)),
        n[2] || (n[2] = f("div", { id: "meetingList" }, null, -1))
      ]),
      f("section", eh, [
        f("h2", null, S(w(i)("课题问答")), 1),
        f("form", th, [
          f("div", nh, [
            n[3] || (n[3] = f("span", { id: "qaScopeText" }, null, -1)),
            n[4] || (n[4] = re()),
            f("button", ih, S(w(i)("改为搜索整个课题")), 1)
          ]),
          f("label", null, [
            re(S(w(i)("向已核查的论文和资料提问")), 1),
            f("textarea", {
              id: "qaQuestion",
              required: "",
              maxlength: "300",
              placeholder: w(i)("哪些来源最值得先读，依据是什么？")
            }, null, 8, sh)
          ]),
          f("label", null, [
            re(S(w(i)("本次问答费用上限（美元）")), 1),
            n[5] || (n[5] = f("input", {
              id: "qaBudget",
              type: "number",
              step: "any",
              min: "0.000001",
              max: "2",
              value: "0.03",
              required: ""
            }, null, -1))
          ]),
          f("button", oh, S(w(i)("提问")), 1)
        ]),
        n[6] || (n[6] = f("p", {
          id: "qaStatus",
          role: "status"
        }, null, -1)),
        n[7] || (n[7] = f("div", { id: "qaAnswers" }, null, -1))
      ])
    ], 64));
  }
}), ah = {
  class: "skip-link",
  href: "#workspaceMain"
}, lh = {
  class: "shell",
  id: "shell",
  hidden: ""
}, ch = { class: "masthead" }, uh = { class: "mast-inner" }, dh = ["aria-label"], fh = { "data-page": "home" }, ph = { "data-page": "collections" }, hh = { class: "account-box" }, mh = {
  id: "accountMenu",
  hidden: ""
}, gh = { "data-page": "settings" }, vh = { id: "logout" }, _h = {
  id: "workspaceMain",
  tabindex: "-1"
}, yh = { id: "home" }, bh = { class: "page-head" }, wh = { class: "page-subtitle" }, xh = {
  id: "newTopic",
  class: "primary"
}, Ch = { class: "section-head" }, Sh = {
  class: "text-button",
  id: "example"
}, Eh = {
  id: "collections",
  hidden: ""
}, Rh = { class: "page-head" }, Th = {
  id: "topicContext",
  hidden: ""
}, Ah = { class: "page-head" }, kh = { id: "editTopic" }, Ph = ["aria-label"], qh = { id: "overviewTab" }, Oh = { id: "monitorTab" }, Nh = { id: "papersTab" }, Dh = { id: "notesTab" }, Ih = { class: "nav-more" }, Mh = { id: "qaTab" }, $h = { id: "meetingsTab" }, Lh = {
  id: "topicPicker",
  hidden: ""
}, Fh = {
  id: "reviewDialog",
  "aria-labelledby": "reviewTitle"
}, jh = { id: "reviewForm" }, Bh = { id: "reviewTitle" }, Vh = { class: "row" }, Uh = {
  type: "button",
  id: "revise"
}, Hh = {
  type: "submit",
  value: "save"
}, Wh = {
  type: "submit",
  value: "start",
  class: "primary"
}, Kh = {
  id: "actionDialog",
  "aria-labelledby": "actionTitle",
  "aria-describedby": "actionText"
}, Gh = { method: "dialog" }, Jh = {
  id: "actionInputLabel",
  hidden: ""
}, zh = { class: "confirm-actions" }, Qh = {
  value: "cancel",
  autofocus: ""
}, Xh = /* @__PURE__ */ ut({
  __name: "WorkspaceShell",
  setup(e) {
    return (t, n) => (Ue(), We(Ke, null, [
      n[19] || (n[19] = f("div", { id: "evidencePanel" }, null, -1)),
      je(Wd),
      f("a", ah, S(w(i)("跳至正文")), 1),
      f("div", lh, [
        f("div", ch, [
          f("div", uh, [
            n[1] || (n[1] = f("a", {
              class: "wordmark",
              href: "/home"
            }, [
              f("i", {
                class: "book-mark",
                "aria-hidden": "true"
              }),
              re("PaperWatch")
            ], -1)),
            f("nav", {
              class: "global-nav",
              "aria-label": w(i)("主导航")
            }, [
              f("button", fh, S(w(i)("研究工作台")), 1),
              f("button", ph, S(w(i)("资料库")), 1)
            ], 8, dh),
            f("div", hh, [
              n[0] || (n[0] = f("button", {
                id: "accountMenuButton",
                "aria-expanded": "false",
                "aria-controls": "accountMenu"
              }, [
                f("span", {
                  id: "avatar",
                  "aria-hidden": "true"
                }),
                f("span", { id: "displayName" })
              ], -1)),
              f("div", mh, [
                f("button", gh, S(w(i)("设置")), 1),
                f("button", vh, S(w(i)("退出登录")), 1)
              ])
            ])
          ])
        ]),
        f("main", _h, [
          n[9] || (n[9] = f("div", { class: "locator" }, [
            f("small", { id: "crumb" })
          ], -1)),
          n[10] || (n[10] = f("div", {
            id: "message",
            role: "status"
          }, null, -1)),
          n[11] || (n[11] = f("div", {
            id: "notice",
            role: "status",
            hidden: ""
          }, null, -1)),
          je(hf),
          f("div", yh, [
            f("header", bh, [
              f("div", null, [
                n[2] || (n[2] = f("p", { class: "page-eyebrow" }, "PAPERWATCH", -1)),
                f("h1", null, S(w(i)("研究工作台")), 1),
                f("p", wh, S(w(i)("围绕你的研究问题，持续发现和整理文献。")), 1)
              ]),
              f("button", xh, S(w(i)("＋ 创建课题")), 1)
            ]),
            n[4] || (n[4] = f("div", {
              id: "homeLead",
              class: "folio"
            }, null, -1)),
            f("div", Ch, [
              f("h2", null, [
                re(S(w(i)("我的课题")) + " ", 1),
                n[3] || (n[3] = f("small", { id: "topicCount" }, null, -1))
              ]),
              f("button", Sh, S(w(i)("从示例开始")), 1)
            ]),
            n[5] || (n[5] = f("div", { id: "topicCards" }, null, -1))
          ]),
          f("div", Eh, [
            f("header", Rh, [
              f("h1", null, S(w(i)("资料库")), 1)
            ]),
            f("h2", null, S(w(i)("按研究课题浏览")), 1),
            n[6] || (n[6] = f("div", { id: "collectionCards" }, null, -1))
          ]),
          f("div", Th, [
            f("header", Ah, [
              n[7] || (n[7] = f("div", null, [
                f("small", { id: "topicMode" }),
                f("h1", { id: "libraryName" })
              ], -1)),
              f("button", kh, S(w(i)("研究设置")), 1)
            ]),
            f("nav", {
              class: "tabs context-tabs",
              "aria-label": w(i)("课题导航")
            }, [
              f("button", qh, S(w(i)("研究概览")), 1),
              f("button", Oh, S(w(i)("调查进展")), 1),
              f("button", Nh, S(w(i)("论文")), 1),
              f("button", Dh, S(w(i)("资料")), 1),
              f("details", Ih, [
                f("summary", null, S(w(i)("更多")), 1),
                f("div", null, [
                  f("button", Mh, S(w(i)("课题问答")), 1),
                  f("button", $h, S(w(i)("组会简报")), 1)
                ])
              ])
            ], 8, Ph)
          ]),
          f("label", Lh, [
            re(S(w(i)("切换课题")), 1),
            n[8] || (n[8] = f("select", { id: "topic" }, null, -1))
          ]),
          n[12] || (n[12] = f("section", {
            id: "overview",
            hidden: ""
          }, null, -1)),
          je(rh),
          je(Xf),
          je(pp),
          je(Kp)
        ])
      ]),
      f("dialog", Fh, [
        f("form", jh, [
          f("h2", Bh, S(w(i)("确认课题配置")), 1),
          n[13] || (n[13] = f("div", { id: "reviewItems" }, null, -1)),
          n[14] || (n[14] = f("p", { id: "reviewCost" }, null, -1)),
          f("div", Vh, [
            f("button", Uh, S(w(i)("返回修改")), 1),
            f("button", Hh, S(w(i)("仅保存配置")), 1),
            f("button", Wh, S(w(i)("确认并开始实时运行")), 1)
          ])
        ])
      ]),
      f("dialog", Kh, [
        f("form", Gh, [
          n[17] || (n[17] = f("h2", { id: "actionTitle" }, null, -1)),
          n[18] || (n[18] = f("p", { id: "actionText" }, null, -1)),
          f("label", Jh, [
            re(S(w(i)("备注内容")), 1),
            n[15] || (n[15] = f("textarea", {
              id: "actionInput",
              rows: "3"
            }, null, -1))
          ]),
          f("div", zh, [
            f("button", Qh, S(w(i)("取消")), 1),
            n[16] || (n[16] = f("button", {
              id: "actionSubmit",
              value: "accept"
            }, null, -1))
          ])
        ])
      ])
    ], 64));
  }
}), Yh = [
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
], ln = Ed({
  history: od(),
  routes: Yh.map((e) => ({ path: e, component: Xh }))
});
function En(e, t) {
  const n = new URL(location.href);
  return t ? n.searchParams.set(e, t) : (n.searchParams.delete(e), n.searchParams.delete("line")), ln.push(n.pathname + n.search);
}
function dr(e, t) {
  const n = /* @__PURE__ */ Ye([]), s = /* @__PURE__ */ Ye("");
  return ui(/* @__PURE__ */ ut({ setup: () => () => {
    const o = n.value.filter((l) => (l.title + " " + (l.summary || "")).toLowerCase().includes(s.value.toLowerCase())), a = e === "docCards" ? wt("input", {
      type: "search",
      placeholder: i("搜索当前课题资料"),
      "aria-label": i("搜索当前课题资料"),
      value: s.value,
      onInput: (l) => {
        s.value = l.target.value;
      }
    }) : null;
    return wt("div", { class: "entry-list" }, [a, ...o.map((l) => wt("button", { class: "entry-card", key: l.id, onClick: () => t(l.id) }, [
      wt("strong", l.title),
      wt("small", l.status),
      l.summary ? wt("p", l.summary) : null
    ])), o.length ? null : wt("p", { class: "note" }, i(e === "docCards" ? "暂无匹配资料" : "暂无匹配论文"))]);
  } })).mount("#" + e), (o) => {
    n.value = o;
  };
}
const Zh = { completed: i("已完成"), running: i("处理中"), error: i("失败"), cancelled: i("已停止"), interrupted: i("已中断"), partial: i("部分完成"), verified: i("已核查"), queued: i("排队中") };
function Xn(e) {
  return Zh[e] || e;
}
const Ot = /* @__PURE__ */ ai({ step: 0, status: "", phase: "", counts: [] }), em = [i("准备中"), i("发现论文"), i("初筛"), i("核查"), i("整理简报"), i("已完成")];
function tm(e, t) {
  for (const n of e) {
    let s = 0;
    /matrix|compar|brief/.test(n) ? s = 4 : /verify|pdf|analy|read|fulltext/.test(n) ? s = 3 : /triage|screen/.test(n) ? s = 2 : /arxiv|discovery|expand/.test(n) && (s = 1), Ot.step = Math.max(Ot.step, s);
  }
  t === "completed" && (Ot.step = 5);
}
function nm() {
  ui(/* @__PURE__ */ ut({ setup: () => () => Ot.status ? wt("div", { class: "run-progress" }, [
    wt("p", { "aria-live": "polite" }, [
      Xn(Ot.status),
      Ot.phase || em[Ot.step],
      ...Ot.counts.map((e) => Xn(e.status) + " " + e.count)
    ].filter(Boolean).join(" · "))
  ]) : null })).mount("#runProgress");
}
function im() {
  return ui(Pd).mount("#evidencePanel");
}
const sm = { id: "importTitle" }, om = ["disabled"], rm = {
  key: 0,
  id: "readingPreview"
}, am = ["value", "disabled"], lm = {
  key: 1,
  id: "notePreview"
}, cm = { role: "alert" }, um = ["disabled"], dm = ["disabled"], fm = /* @__PURE__ */ ut({
  __name: "ImportDialog",
  props: {
    request: { type: Function },
    saved: { type: Function }
  },
  setup(e, { expose: t }) {
    const n = e, s = /* @__PURE__ */ Ye(), o = /* @__PURE__ */ Ye(), a = /* @__PURE__ */ Ye(""), l = /* @__PURE__ */ Ye(""), d = /* @__PURE__ */ Ye(""), p = /* @__PURE__ */ Ye(""), _ = /* @__PURE__ */ Ye(), c = /* @__PURE__ */ Ye([]), v = /* @__PURE__ */ Ye(), E = /* @__PURE__ */ Ye(!1), P = xt(() => v.value && !E.value && (!_.value || c.value.length));
    function U() {
      v.value = void 0, p.value = "", _.value = void 0, c.value = [];
    }
    function G(j, B, M) {
      var ce;
      U(), a.value = j, l.value = B, d.value = M, o.value && (o.value.value = ""), (ce = s.value) == null || ce.showModal();
    }
    async function pe() {
      var B, M, ce, Pe;
      U();
      const j = (M = (B = o.value) == null ? void 0 : B.files) == null ? void 0 : M[0];
      if (j)
        try {
          const ve = /\.pdf$/i.test(j.name);
          if (!/\.(pdf|html?|json|txt|md)$/i.test(j.name)) throw Error(i("不支持此格式"));
          if (j.size > (ve ? 2e7 : 262144)) throw Error(i(ve ? "PDF 最大 20 MB" : "文本文件最大 256 KiB"));
          const Ze = await j.arrayBuffer(), dt = ve ? await new Promise((vt, ft) => {
            const Je = new FileReader();
            Je.onload = () => vt(String(Je.result).split(",")[1]), Je.onerror = () => ft(Error(i("PDF 读取失败"))), Je.readAsDataURL(j);
          }) : new TextDecoder("utf-8", { fatal: !0, ignoreBOM: !0 }).decode(Ze);
          if (!dt.trim() || dt.includes("\0")) throw Error(i("文件必须包含有效文本"));
          const et = { filename: j.name, content: dt }, ht = /\.json$/i.test(j.name) ? await n.request("/api/topics/" + a.value + "/reading-list/preview", "POST", et) : void 0;
          if (j !== ((Pe = (ce = o.value) == null ? void 0 : ce.files) == null ? void 0 : Pe[0])) return;
          _.value = ht, v.value = et;
        } catch (ve) {
          p.value = ve instanceof Error ? ve.message : String(ve);
        }
    }
    async function oe() {
      var j;
      if (P.value) {
        E.value = !0, p.value = "";
        try {
          const B = !!_.value, M = await n.request(
            "/api/topics/" + a.value + (B ? "/reading-list" : "/documents"),
            "POST",
            { ...v.value, budget: d.value, ...B ? { selected: c.value } : {} }
          );
          (j = s.value) == null || j.close(), await n.saved(a.value, B ? i("已保存 ") + M.ids.length + i(" 个条目") : M.duplicate ? i("资料已存在") : M.busy ? i("已保存，正在排队") : i("资料已保存"));
        } catch (B) {
          p.value = B instanceof Error ? B.message : String(B);
        } finally {
          E.value = !1;
        }
      }
    }
    return t({ open: G }), (j, B) => (Ue(), We("dialog", {
      ref_key: "dialog",
      ref: s,
      id: "importDialog",
      "aria-labelledby": "importTitle",
      onCancel: B[3] || (B[3] = (M) => E.value && M.preventDefault())
    }, [
      f("h2", sm, S(w(i)("导入资料")), 1),
      f("p", null, S(l.value), 1),
      f("label", null, [
        re(S(w(i)("选择文件（PDF 最大 20 MB，UTF-8 文本最大 256 KiB）")) + " ", 1),
        f("input", {
          ref_key: "input",
          ref: o,
          id: "noteFile",
          type: "file",
          accept: ".md,.txt,.html,.htm,.pdf,.json",
          disabled: E.value,
          onChange: pe
        }, null, 40, om)
      ]),
      _.value ? (Ue(), We("div", rm, [
        (Ue(!0), We(Ke, null, So(_.value.issues, (M) => (Ue(), We("p", { key: M }, S(M), 1))), 128)),
        (Ue(!0), We(Ke, null, So(_.value.items, (M) => (Ue(), We("label", {
          key: M.index
        }, [
          wo(f("input", {
            type: "checkbox",
            "onUpdate:modelValue": B[0] || (B[0] = (ce) => c.value = ce),
            value: M.index,
            disabled: E.value || !!M.errors.length
          }, null, 8, am), [
            [gu, c.value]
          ]),
          re(" " + S([M.record.title, M.record.id, M.record.year, M.record.doi, ...M.errors].filter(Boolean).join(" · ")), 1)
        ]))), 128))
      ])) : v.value ? (Ue(), We("pre", lm, S(/\.pdf$/i.test(v.value.filename) ? v.value.filename : v.value.content), 1)) : Ys("", !0),
      f("label", null, [
        re(S(w(i)("本次导入总分析预算（美元）")), 1),
        wo(f("input", {
          "onUpdate:modelValue": B[1] || (B[1] = (M) => d.value = M),
          inputmode: "decimal"
        }, null, 512), [
          [mu, d.value]
        ])
      ]),
      f("p", null, S(w(i)("分析时会将正文与课题研究问题发送给已配置的模型。")), 1),
      f("p", cm, S(p.value), 1),
      f("button", {
        id: "importNote",
        class: "primary",
        disabled: !P.value,
        onClick: oe
      }, S(E.value ? w(i)("保存中…") : _.value ? w(i)("确认导入所选条目") : w(i)("导入并分析")), 9, um),
      f("button", {
        disabled: E.value,
        onClick: B[2] || (B[2] = (M) => {
          var ce;
          return (ce = s.value) == null ? void 0 : ce.close();
        })
      }, S(w(i)("关闭")), 9, dm)
    ], 544));
  }
});
function pm() {
  const e = (r) => document.getElementById(r);
  nm();
  const t = im(), n = dr("docCards", async (r) => {
    await En("document", r), e("noteList").value = r, await b();
  });
  let s = [];
  const o = dr("paperCards", async (r) => {
    a = window.scrollY, await En("paper", r), l();
  });
  let a = 0;
  function l() {
    const r = new URLSearchParams(location.search).get("paper"), u = s.find((g) => g.paper.version === r);
    if (e("paperTools").hidden = !!u, e("paperCards").hidden = !!u, e("papers").replaceChildren(), u) {
      const g = h("button", null, i("返回论文列表"));
      g.onclick = async () => {
        await En("paper", null), l(), window.scrollTo(0, a);
      }, e("papers").append(g, bt(u));
    }
  }
  const d = ui(fm, { request: ne, saved: async (r, u) => {
    (c == null ? void 0 : c.topic_id) === r && (await En("document", null), await W(), e("message").textContent = u);
  } }).mount("#importMount");
  function p() {
    d.open(c.topic_id, c.config.name, String(c.config.max_cost));
  }
  e("openImport").onclick = X(p);
  let _ = [], c = null, v = null, E = 0, P = !1, U = null;
  const G = {
    name: i("过程反馈与动作选择"),
    intent: i("跟踪过程评分实际参与多步动作选择的论文"),
    background: "",
    mode: "focused",
    questions: [{ rq_id: "rq1", text: i("过程评分是否实际参与多步动作选择？"), relevance_criteria: i("论文研究多步任务中的过程反馈与决策机制"), requirements: [i("过程反馈参与动作选择")] }],
    queries: [{ rq_ids: ["rq1"], term_groups: [["process reward model", "stepwise feedback"]] }],
    categories: ["cs.AI", "cs.CL", "cs.LG"],
    expansion: !0,
    seeds: [],
    fixture_versions: [],
    lookback_days: 7,
    max_cost: "0.50"
  }, pe = {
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
  let oe = [], j = "";
  const B = [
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
  let M = {}, ce = {};
  function Pe() {
    return "paperwatch:new-topic:" + sn.email;
  }
  function ve() {
    if (At !== "editor" || c || !sn) return;
    const r = Object.fromEntries(B.map((u) => [u, e(u).value]));
    try {
      sessionStorage.setItem(Pe(), JSON.stringify({ fields: r, confirmations: oe, draftMeta: j, draftSuggestions: M, draftAnswers: ce }));
    } catch {
      e("message").textContent = i("浏览器未能暂存草稿，请在刷新前保存课题。");
    }
  }
  function Ze() {
    try {
      sessionStorage.removeItem(Pe());
    } catch {
    }
  }
  function dt() {
    let r;
    try {
      r = JSON.parse(sessionStorage.getItem(Pe()));
    } catch {
      return;
    }
    if (!(r != null && r.fields)) return;
    for (const g of B) typeof r.fields[g] == "string" && (e(g).value = r.fields[g]);
    e("intervalLabel").hidden = e("scheduleMode").value !== "repeat", oe = r.confirmations || [], j = r.draftMeta || "", ce = r.draftAnswers || {}, M = r.draftSuggestions || {};
    const u = e("pending");
    u.replaceChildren();
    for (const g of oe) u.append(h("li", null, g));
    e("pendingWrap").hidden = !oe.length, Object.keys(M).length && H(M);
    try {
      Ve();
    } catch {
      e("save").disabled = !0, e("message").textContent = i("请先修正高级 JSON");
    }
  }
  e("editor").addEventListener("input", ve);
  function et(r) {
    return r.split(",").map((u) => u.trim()).filter(Boolean);
  }
  function ht(r) {
    e("intent").value = r.intent || "", e("background").value = r.background || "", e("name").value = r.name || "", e("mode").value = r.mode || "focused", e("categories").value = (r.categories || []).join(", "), e("seeds").value = (r.seeds || []).join(", "), e("lookback").value = r.lookback_days ?? 7, e("interval").value = r.interval_minutes === null || r.interval_minutes === void 0 ? "" : r.interval_minutes, e("scheduleMode").value = r.interval_minutes ? "repeat" : "once", e("intervalLabel").hidden = !r.interval_minutes, e("maxCost").value = r.max_cost ?? "0.50";
    const u = r.pending_confirmations || [], g = e("pending");
    g.replaceChildren();
    for (const y of u) {
      const C = document.createElement("li");
      C.textContent = y, g.append(C);
    }
    e("pendingWrap").hidden = !u.length, ft(r), Rt(r), Ie(r);
  }
  function vt(r) {
    if (!c) return [];
    const u = c.config, g = [];
    r.intent !== u.intent && JSON.stringify(r.questions || []) === JSON.stringify(u.questions || []) && g.push(i("研究意图已修改，但研究问题和筛选依据未变，请确认它们仍然适用。"));
    for (const y of r.questions || []) {
      const C = (u.questions || []).find((k) => k.rq_id === y.rq_id);
      C && y.text !== C.text && (y.relevance_criteria === C.relevance_criteria || JSON.stringify(y.requirements || []) === JSON.stringify(C.requirements || [])) && g.push(i("研究问题已修改，但相关性依据或决定性条件沿用了旧设置，请逐项检查。"));
      const R = (u.scope_contracts || []).find((k) => k.rq_id === y.rq_id), T = (r.scope_contracts || []).find((k) => k.rq_id === y.rq_id);
      C && y.text !== C.text && T && JSON.stringify(T) === JSON.stringify(R) && g.push(i("研究问题已修改，但研究范围约束未变，请检查中心概念和排除范围。"));
    }
    return (r.intent !== u.intent || JSON.stringify(r.questions || []) !== JSON.stringify(u.questions || [])) && JSON.stringify(r.queries || []) === JSON.stringify(u.queries || []) && g.push(i("研究方向或问题已修改，但检索词未变，请确认仍能找到目标论文。")), [...new Set(g)];
  }
  function ft(r) {
    const u = e("questionFields");
    u.replaceChildren();
    const g = r.questions || [];
    if (!g.length) {
      u.append(h("p", "note", i("生成草案后可在这里检查并修改研究问题。")));
      return;
    }
    g.forEach((y, C) => {
      const R = h("fieldset", "question-fields");
      R.append(h("legend", null, i("研究问题 ") + (C + 1)));
      const T = [
        ["text", i("研究问题"), !1],
        ["relevance_criteria", i("相关性依据"), !1],
        ["requirements", i("决定性条件（每行一条）"), !0],
        ["priority", i("阅读优先项（每行一条，可选）"), !0]
      ];
      for (const [k, $, Y] of T) {
        const K = h("label", null, $), J = h("textarea");
        J.rows = Y ? 3 : 2, J.value = Y ? (y[k] || []).join(`
`) : y[k] || "", J.oninput = () => {
          var L;
          try {
            const Z = JSON.parse(e("config").value || "{}");
            if (!((L = Z.questions) != null && L[C])) return;
            Z.questions[C][k] = Y ? J.value.split(/\r?\n/).map((he) => he.trim()).filter(Boolean) : J.value, e("config").value = JSON.stringify(Z, null, 2), k === "text" && (Rt(Z), Ie(Z)), Ve(), ve();
          } catch {
            e("message").textContent = i("请先修正高级 JSON");
          }
        }, K.append(J), R.append(K);
      }
      u.append(R);
    });
  }
  function Je(r, u) {
    try {
      const g = JSON.parse(e("config").value || "{}");
      r(g), e("config").value = JSON.stringify(g, null, 2), u && u(g), Ve(), ve();
    } catch {
      e("message").textContent = i("请先修正高级 JSON");
    }
  }
  function Rt(r) {
    const u = e("queryFields");
    u.replaceChildren();
    const g = r.queries || [];
    g.length || u.append(h("p", "note", i("尚无固定查询。"))), g.forEach((y, C) => {
      const R = Array.isArray(y), T = R ? [y] : y.term_groups || [], k = h("fieldset", "question-fields");
      if (k.append(h("legend", null, i("查询 ") + (C + 1))), R)
        k.append(h("p", "note", i("旧查询关联全部研究问题；添加第二行时会转换为多组查询。")));
      else {
        const J = h("div");
        J.append(h("p", "note", i("关联研究问题")));
        for (const L of r.questions || []) {
          const Z = h("label", "choice"), he = h("input");
          he.type = "checkbox", he.checked = (y.rq_ids || []).includes(L.rq_id), he.onchange = () => Je((ue) => {
            const Se = ue.queries[C].rq_ids;
            ue.queries[C].rq_ids = he.checked ? [...Se, L.rq_id] : Se.filter((Re) => Re !== L.rq_id);
          }, null), Z.append(he, document.createTextNode(L.text)), J.append(Z);
        }
        k.append(J);
      }
      const $ = h("label", null, i("英文检索词")), Y = h("textarea");
      Y.rows = 3, Y.value = T.map((J) => J.join(", ")).join(`
`), Y.oninput = () => Je((J) => {
        const L = Y.value.split(/\r?\n/).map((Z) => Z.split(",").map((he) => he.trim()).filter(Boolean)).filter((Z) => Z.length);
        R ? J.queries[C] = L.length > 1 ? { rq_ids: (J.questions || []).map((Z) => Z.rq_id), term_groups: L } : L[0] || [] : J.queries[C].term_groups = L;
      }, null), $.append(Y), k.append($);
      const K = h("button", null, i("删除此查询"));
      K.type = "button", K.onclick = () => Je((J) => J.queries.splice(C, 1), Rt), k.append(K), u.append(k);
    }), e("addQuery").disabled = g.length >= 3 || !(r.questions || []).length;
  }
  e("addQuery").onclick = () => Je((r) => {
    var u;
    r.queries = r.queries || [], r.queries.length < 3 && ((u = r.questions) != null && u.length) && r.queries.push({ rq_ids: r.questions.map((g) => g.rq_id), term_groups: [] });
  }, Rt);
  function Ie(r) {
    const u = e("scopeFields");
    u.replaceChildren();
    for (const g of r.questions || []) {
      const y = h("fieldset", "question-fields");
      y.append(h("legend", null, g.text));
      const C = (r.scope_contracts || []).find((T) => T.rq_id === g.rq_id);
      if (!C) {
        const T = h("button", null, i("为此问题设置范围"));
        T.type = "button", T.onclick = () => Je((k) => {
          k.scope_contracts = k.scope_contracts || [], k.scope_contracts.push({ rq_id: g.rq_id, central_concept: "", allowed_adjacent: [], excluded_families: [], central_rules: [], central_terms: [] });
        }, Ie), y.append(h("p", "note", i("此问题尚无独立范围约束。")), T), u.append(y);
        continue;
      }
      for (const [T, k, $] of [["central_concept", i("核心概念"), !1], ["allowed_adjacent", i("可纳入的相邻方向（每行一条）"), !0], ["excluded_families", i("排除的方向（每行一条）"), !0]]) {
        const Y = h("label", null, k), K = h("textarea");
        K.rows = $ ? 3 : 2, K.value = $ ? (C[T] || []).join(`
`) : C[T] || "", K.oninput = () => Je((J) => {
          const L = (J.scope_contracts || []).find((Z) => Z.rq_id === g.rq_id);
          L && (L[T] = $ ? K.value.split(/\r?\n/).map((Z) => Z.trim()).filter(Boolean) : K.value);
        }, null), Y.append(K), y.append(Y);
      }
      ((C.central_rules || []).length || (C.central_terms || []).length) && y.append(h("p", "note", i("已有的高级规则和术语会保留，可在高级配置中查看。")));
      const R = h("button", null, i("移除此范围约束"));
      R.type = "button", R.onclick = () => Je((T) => {
        T.scope_contracts = (T.scope_contracts || []).filter((k) => k.rq_id !== g.rq_id);
      }, Ie), y.append(R), u.append(y);
    }
  }
  e("scheduleMode").onchange = () => {
    const r = e("scheduleMode").value === "repeat";
    e("intervalLabel").hidden = !r, e("interval").value = r ? e("interval").value || "60" : "", e("interval").dispatchEvent(new Event("input"));
  };
  function ye() {
    let r = {};
    r = JSON.parse(e("config").value || "{}"), r.name = e("name").value.trim(), r.intent = e("intent").value.trim(), r.background = e("background").value.trim(), r.mode = e("mode").value, r.categories = et(e("categories").value), r.seeds = et(e("seeds").value), r.lookback_days = Number(e("lookback").value) || 7;
    const u = e("interval").value.trim();
    return r.interval_minutes = e("scheduleMode").value === "repeat" ? Number(u) : null, r.max_cost = e("maxCost").value.trim() || "0.50", r;
  }
  function be() {
    var g;
    const r = ye(), u = !((g = r.questions) != null && g.length);
    e("save").disabled = !r.name || !r.intent, e("save").textContent = i(u ? "生成草案并检查配置" : "检查配置");
  }
  function Ve() {
    try {
      const r = ye(), u = [];
      u.push(i("名称 · ") + (r.name || i("（未填）"))), u.push(i("分类 · ") + (r.categories && r.categories.length ? r.categories.join(i("、")) : i("全部 arXiv")));
      for (const g of r.questions || [])
        u.push(g.rq_id + " · " + g.text), u.push(i("  决定性条件 · ") + ((g.requirements || []).join(i("、")) || i("无"))), u.push(i("  优先项 · ") + ((g.priority || []).join(i("、")) || i("无")));
      for (const g of r.scope_contracts || [])
        u.push(g.rq_id + i(" · 中心概念 · ") + (g.central_concept || i("未填"))), u.push(i("  相邻家族 · ") + ((g.allowed_adjacent || []).join(i("、")) || i("无")) + i(" · 排除家族 · ") + ((g.excluded_families || []).join(i("、")) || i("无")));
      for (const g of r.queries || []) {
        const y = Array.isArray(g) ? [g] : g.term_groups || [], C = Array.isArray(g) ? i("旧查询") : (g.rq_ids || []).join(i("、"));
        u.push(C + " · " + y.map((R) => "(" + R.join(" OR ") + ")").join(" AND "));
      }
      for (const g of oe) u.push(i("待确认 · ") + g);
      j && u.push(j), e("reviewConfig").textContent = u.join(`
`), e("questionEditNotice").textContent = vt(r).join(" ");
    } catch {
      e("reviewConfig").textContent = "";
    }
    be();
  }
  function _t(r) {
    e("config").value = JSON.stringify(r, null, 2), ht(r), Ve();
  }
  for (const r of ["name", "intent", "background", "categories", "seeds", "lookback", "interval", "maxCost", "mode"])
    e(r).oninput = () => {
      try {
        e("config").value = JSON.stringify(ye(), null, 2), Ve();
      } catch {
        e("message").textContent = i("请先修正高级 JSON");
      }
    };
  e("config").oninput = () => {
    try {
      const r = JSON.parse(e("config").value);
      if (!r || typeof r != "object" || Array.isArray(r)) throw Error(i("请输入配置对象"));
      ht(r), oe = r.pending_confirmations || [], Ve(), e("message").textContent = "";
    } catch (r) {
      e("save").disabled = !0, e("message").textContent = r.message;
    }
  };
  async function ne(r, u = "GET", g) {
    const y = await fetch(r, { method: u, ...g === void 0 ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(g) } });
    if (y.status === 204) return null;
    if (y.status === 401 && !ts && !r.startsWith("/api/account/"))
      throw location.reload(), Error(i("会话已过期"));
    const C = await y.json();
    if (!y.ok) throw Error(typeof C.detail == "string" ? C.detail : JSON.stringify(C.detail));
    return C;
  }
  function X(r) {
    return async (u) => {
      const g = (u == null ? void 0 : u.currentTarget) instanceof HTMLButtonElement ? u.currentTarget : null;
      if ((g == null ? void 0 : g.getAttribute("aria-busy")) !== "true") {
        g == null || g.setAttribute("aria-busy", "true");
        try {
          e("message").textContent = "", await r();
        } catch (y) {
          e("message").textContent = y.message;
        } finally {
          g == null || g.removeAttribute("aria-busy");
        }
      }
    };
  }
  function tt(r, u) {
    return new Option(u, r);
  }
  function Me(r) {
    e("runEmpty").hidden = !!r, e("stop").hidden = !0, Ot.status = "", r !== v && (Ot.step = 0), v = r || null, E = 0, e("report").replaceChildren(), e("unfinishedPapers").replaceChildren(), e("viewBrief").textContent = i("查看简报"), e("viewBrief").hidden = !0, e("events").textContent = "", e("brief").hidden = !0, e("status").textContent = "";
  }
  async function yt(r) {
    _ = await ne("/api/topics"), e("topic").replaceChildren(tt("", i("新课题")), ..._.map((u) => tt(u.topic_id, u.config.name))), e("topic").value = r || "", await x(), oo();
  }
  let ze, N = 0;
  function ee() {
    return "/api/topics/" + c.topic_id + "/documents";
  }
  async function W(r) {
    if (clearTimeout(ze), ++N, e("notesSection").hidden = !(c && At === "collection" && Qe === "notes"), e("notePanel").hidden = !0, e("noteList").replaceChildren(tt("", i("选择资料"))), e("noteSource").textContent = "", e("noteResult").replaceChildren(), !c) return;
    e("noteBudget").value = c.config.max_cost;
    const u = ee(), g = await ne(u);
    if (!(!c || ee() !== u)) {
      for (const y of g) e("noteList").append(tt(y.id, (le[y.kind] || i("研究笔记")) + " · " + y.filename + " · " + y.created));
      n(g.map((y) => ({ id: y.id, title: y.filename, status: [{ include: i("推荐阅读"), review: i("待复核"), skip: i("未推荐") }[y.decision], le[y.kind] || i("研究笔记"), y.queued ? i("排队中") : Xn(y.status) || (y.kind === "reading" ? i("待匹配全文") : i("已保存"))].filter(Boolean).join(" · "), summary: y.summary }))), e("noteList").value = new URLSearchParams(location.search).get("document") || "", g.some((y) => y.queued || y.status === "running") && !e("noteList").value && At === "collection" && Qe === "notes" && (ze = setTimeout(X(() => {
        if (!e("importDialog").open) return W();
      }), 2500)), e("noteList").value ? await b() : e("docCards").hidden = !1;
    }
  }
  const le = { html: i("网页快照"), pdf: i("论文全文"), reading: i("阅读清单条目") };
  e("noteList").onchange = X(b), e("closeNote").onclick = async () => {
    var r;
    await En("document", null), await W(), (r = e("docCards").querySelector("button")) == null || r.focus();
  };
  async function m(r, u, g = !1, y = null) {
    const C = e("actionDialog");
    e("actionTitle").textContent = r, e("actionText").textContent = u, e("actionInputLabel").hidden = !g, e("actionInput").value = "", e("actionSubmit").textContent = y || i(g ? "保存备注" : "确认删除"), e("actionSubmit").className = g || y ? "primary" : "danger", C.returnValue = "";
    const R = new Promise((T) => C.addEventListener("close", T, { once: !0 }));
    return C.showModal(), g && e("actionInput").focus(), await R, C.returnValue !== "accept" ? null : g ? e("actionInput").value.trim() : !0;
  }
  e("deleteDocument").onclick = X(async () => {
    const r = e("noteList").value;
    if (!r || !c) return;
    const u = ee();
    await m(i("删除资料？"), i("这份资料及其分析结果将被永久删除。")) && (!c || ee() !== u || e("noteList").value !== r || (await ne(u + "/" + r, "DELETE", {}), c && ee() === u && e("noteList").value === r && (clearTimeout(ze), ++N, await En("document", null), await W(), e("message").textContent = i("资料已删除"))));
  });
  async function b() {
    var J;
    clearTimeout(ze);
    const r = ++N, u = e("noteList").value;
    if (e("docCards").hidden = !!u, e("notePanel").hidden = !u || !c, e("notePanel").hidden) return;
    const g = ee() + "/" + u, y = await ne(g);
    if (r !== N) return;
    const C = ((J = y.analyses.find((L) => {
      var Z;
      return (Z = L.result) == null ? void 0 : Z.source_lines;
    })) == null ? void 0 : J.result.source_lines) || y.content.replace(/\r\n?/g, `
`).split(`
`), R = e("noteSource"), T = e("noteResult");
    e("sourceDetails").open = !1, R.textContent = C.map((L, Z) => Z + 1 + "  " + L).join(`
`), T.replaceChildren();
    function k(L, Z) {
      const he = h("button", null, L);
      he.onclick = X(Z), T.append(he);
    }
    if (k(i("针对这份资料提问"), () => Ka(y)), y.kind === "html" || y.kind === "pdf") {
      const L = h("a", null, i("下载原件"));
      L.href = g + "/original", T.append(L), y.arxiv && T.append(" · ", Ne(y.arxiv, null, i("查看关联论文")));
    }
    const $ = Number(new URLSearchParams(location.search).get("line"));
    $ > 0 && $ <= C.length && (e("sourceDetails").open = !0, R.replaceChildren(C.slice(0, $ - 1).join(`
`) + `
`, h("mark", null, C[$ - 1]), `
` + C.slice($).join(`
`))), y.kind === "reading" && T.append(h("pre", null, y.content));
    const Y = y.analyses.find((L) => L.status === "running");
    Y ? (k(i("停止分析"), async () => {
      await ne("/api/runs/" + Y.run + "/cancel", "POST", {}), await b();
    }), ze = setTimeout(X(b), 1500)) : (y.analyses.length || T.append(h("p", null, i("已保存，等待手动启动分析"))), k(y.analyses.length ? i("重新分析") : i("开始分析"), async () => {
      if ((await ne(g + "/analyses", "POST", { budget: e("noteBudget").value })).busy) throw Error(i("其他任务正在运行，请稍后再分析"));
      await b();
    }));
    for (const L of y.analyses) {
      let Z = function(ue) {
        const Se = ue.start === ue.end ? String(ue.start) : ue.start + "–" + ue.end, Re = h("button", "line-ref", i("〔") + (ue.page ? i("第 ") + ue.page + i(" 页 · ") : "") + Se + i("〕"));
        return Re.title = i("查看原文第 ") + Se + i(" 行"), Re.setAttribute("aria-label", Re.title), Re.onclick = () => {
          t.show(Re.title, ue.quote || C.slice(ue.start - 1, ue.end).join(`
`));
        }, Re;
      };
      var K = Z;
      if (T.append(h("p", null, (le[y.kind] || i("笔记")) + i("分析 · ") + L.started + " · " + L.status + (L.error ? " · " + L.error : ""))), !L.result) continue;
      L.result.review && T.append(h("p", null, i("研究判断 · ") + { include: i("推荐阅读"), review: i("待复核"), skip: i("未推荐") }[L.result.review.decision])), L.result.review_error && T.append(h("p", null, i("核查未完成 · ") + L.result.review_error)), L.result.scope && T.append(h("p", "note", L.result.scope)), T.append(h("h3", null, i("摘要")));
      const he = h("p");
      for (const ue of L.result.summary) he.append(ue.text, Z(ue), " ");
      T.append(he);
      for (const ue of L.result.conflicts || []) {
        T.append(h("h3", null, i("说法有分歧 · ") + ue.subject));
        const Se = h("div", "table-wrap"), Re = h("table"), te = Re.insertRow();
        for (const Q of [i("来源"), i("说法"), i("原文")]) te.append(h("th", null, Q));
        for (const Q of ue.statements) {
          const F = Re.insertRow();
          F.insertCell().textContent = Q.source, F.insertCell().textContent = Q.text, F.insertCell().append(Z(Q));
        }
        Se.append(Re), T.append(Se);
      }
      if (L.result.observations.length) {
        T.append(h("h3", null, i("需留意")));
        for (const ue of L.result.observations) {
          const Se = h("p", null, ue.text);
          Se.append(Z(ue)), T.append(Se);
        }
      }
      if (L.result.questions.length) {
        const ue = h("details");
        ue.append(h("summary", null, i("可选追问（") + L.result.questions.length + i("）")));
        for (const Se of L.result.questions) {
          const Re = h("p", null, Se.text);
          Re.append(Z(Se)), ue.append(Re);
        }
        T.append(ue);
      }
    }
  }
  async function x() {
    var u;
    clearTimeout(In), Mn++, e("meetingForm").reset(), e("meetingList").replaceChildren(), e("meetingStatus").textContent = "", e("qaForm").reset(), e("qaAnswers").replaceChildren(), e("qaStatus").textContent = "", U = null, e("qaScope").hidden = !0, M = {}, ce = {}, e("draftBudget").value = "0.10", c = _.find((g) => g.topic_id === e("topic").value) || null, e("rq").replaceChildren(tt("", i("全部")), ...((c == null ? void 0 : c.config.questions) || []).map((g) => tt(g.rq_id, g.text))), oe = (c == null ? void 0 : c.config.pending_confirmations) || [], j = "", _t((c == null ? void 0 : c.config) || pe), await W(), e("suggestions").replaceChildren();
    const r = !!((u = c == null ? void 0 : c.config.fixture_versions) != null && u.length);
    e("fixture").disabled = !r, e("fixture").title = r ? "" : i("固定候选运行需要 fixture_versions（评估模式）"), Me(null), e("papers").replaceChildren(), e("report").replaceChildren(), await A(), await xn(), await pi(), await hi();
  }
  async function A() {
    const r = c ? await ne("/api/topics/" + c.topic_id + "/runs") : [];
    e("runs").replaceChildren(tt("", i("选择运行")), ...r.map((u) => tt(u.id, u.started + " · " + u.mode + " · " + u.status))), v && (e("runs").value = v);
  }
  function q(r) {
    const u = r.data || {}, g = r.stage, y = ($) => String($ ?? "").slice(0, 140), C = {
      run_started: i("运行开始"),
      snapshot: i("冻结历史快照"),
      topic_draft: i("草案生成"),
      startup_reconcile: i("重启对账"),
      screen_candidate: i("初筛候选"),
      discovery: i("论文发现"),
      discovery_totals: i("发现汇总"),
      expand: i("查询扩展"),
      get_fulltext: i("获取全文"),
      parse_pdf: i("PDF 解析"),
      search_fulltext: i("全文检索"),
      card_retrieval: i("卡片检索"),
      repair: i("修复补查"),
      verify: i("事实核查"),
      reading_card: i("阅读卡片"),
      matrix: i("横向比较"),
      verify_matrix: i("横向比较核查"),
      matrix_status: i("横向比较结果"),
      matrix_unavailable: i("横向比较不可用"),
      matrix_dropped: i("横向比较丢弃"),
      matrix_verdict_alignment: i("横向比较裁决对齐"),
      matrix_simplify_retry: i("横向比较简化重试"),
      backlog: i("候选队列"),
      run_terminated: i("本轮终止"),
      cycle: i("调查周期"),
      plan: i("调查规划"),
      plan_unavailable: i("规划不可用"),
      plan_query_rejected: i("规划查询拒绝"),
      plan_query_downweighted: i("规划查询降权"),
      deep_ranking: i("深读排序"),
      deep_read: i("深读调查"),
      plan_probe: i("缺口核查"),
      gap_status: i("缺口状态"),
      query_yield: i("查询收益"),
      wave: i("调查波次"),
      state: i("研究状态"),
      state_unavailable: i("状态摘要不可用"),
      state_rejected: i("状态校验丢弃"),
      correction: i("认识修正"),
      corrections_dropped: i("修正记录失败"),
      task: i("跨轮任务"),
      tasks_dropped: i("任务更新失败"),
      checkpoint_hit: i("检查点命中"),
      supersede_rejected: i("旧事实声明丢弃"),
      plan_task_rejected: i("规划任务丢弃"),
      analyze: i("事实分析"),
      triage: i("摘要初筛"),
      compare: i("历史比较"),
      verify_comparison: i("比较核查"),
      comparison_status: i("比较结果"),
      comparison_draft: i("比较草案"),
      comparison_verdicts: i("比较裁决"),
      comparison_suggestion_dropped: i("建议丢弃"),
      comparison_suggestion_reverify: i("建议重核"),
      comparison_simplify_retry: i("比较简化重试"),
      comparison_verdict_misalignment: i("比较裁决对齐"),
      verification_retry: i("核查重试"),
      verification_downgrade: i("裁决降级"),
      schema_rejected: i("格式拒绝"),
      schema_retry: i("格式重试"),
      transport_retry: i("传输重试"),
      run_limited: i("额度限制"),
      run_error: i("运行错误"),
      cancel_requested: i("已请求停止"),
      stopped: i("已停止"),
      facts_reused: i("事实复用"),
      seeds_deferred: i("种子延期"),
      seed_source_unavailable: i("种子来源不可用"),
      no_candidates: i("无候选"),
      fixture_input: i("固定候选")
    }, R = [];
    u.status && R.push(u.status), u.model && R.push(i("模型 ") + u.model), u.mode && R.push(i("模式 ") + u.mode), u.version && R.push(u.version), u.origin && R.push(u.origin === "expanded" ? i("扩展查询") : i("固定查询")), u.coverage && R.push(u.coverage === "complete" ? i("窗口完整") : i("窗口部分")), u.query && R.push(y(u.query)), u.rationale && R.push(i("原因 ") + y(u.rationale)), Array.isArray(u.versions) && R.push(u.versions.length + i(" 篇")), Array.isArray(u.evidence) && R.push(u.evidence.length + i(" 条证据")), u.members != null && R.push(i("快照 ") + u.members + i(" 条")), u.side && R.push(u.side === "history" ? i("历史侧") : i("当前侧")), u.round != null && R.push(i("第 {0} 轮").replace("{0}", String(u.round))), u.kept != null && R.push(i("保留差异 ") + u.kept), Array.isArray(u.deltas) ? R.push(i("差异 ") + u.deltas.length) : u.deltas && typeof u.deltas == "object" && R.push(i("差异裁决 ") + Object.keys(u.deltas).length), Array.isArray(u.suggestions) ? R.push(i("建议 ") + u.suggestions.length) : typeof u.suggestions == "number" ? R.push(i("建议 ") + u.suggestions) : u.suggestions && typeof u.suggestions == "object" && R.push(i("建议裁决 ") + Object.keys(u.suggestions).length), u.reason && R.push(y(u.reason)), u.fields && R.push(i("字段 ") + y(u.fields)), u.elapsed_ms != null && R.push(u.elapsed_ms + " ms"), u.cost && R.push("$" + u.cost);
    const T = C[g], k = (T || g) + " · " + R.filter(Boolean).join(" · ");
    return r.time + " · " + k + (T ? "" : " · " + y(JSON.stringify(u)));
  }
  async function O() {
    var u;
    if (!v || P) return;
    P = !0;
    const r = v;
    try {
      const [g, y] = await Promise.all([ne("/api/runs/" + r), ne("/api/runs/" + r + "/events?after=" + E)]);
      if (v !== r) return;
      tm([...y.map((T) => T.stage), g.phase], g.status), Object.assign(Ot, { status: g.status, phase: g.phase_label || g.phase, counts: g.counts }), e("status").textContent = ["$" + g.cost, ...g.accounting ? [i("已确认 $") + g.accounting.actual, i("估算 $") + g.accounting.estimated] : [], i("请求 ") + g.requests, ...g.counts.map((T) => T.status + " " + T.count)].filter(Boolean).join(" · ");
      for (const T of y)
        E = T.id, e("events").textContent += q(T) + `
`;
      e("stop").hidden = g.status !== "running";
      const C = ["completed", "partial", "error", "cancelled", "interrupted"].includes(g.status), R = e("unfinishedPapers");
      if (R.replaceChildren(), C && ((u = g.unfinished) != null && u.length)) {
        R.append(h("h3", null, i("尚未完成的论文")), h("p", "note", i("这些论文尚无研究结论；可以重新调查。")));
        for (const T of g.unfinished) {
          const k = h("div", "finding");
          k.append(Ne(T.version, null, T.title || T.version), h("span", "note", " · " + (T.status === "error" ? i("调查失败") : i("延期"))));
          const $ = h("button", null, i("重新调查"));
          $.onclick = X(async () => {
            const Y = await ne(I() + "/retry", "POST", { version_id: T.version });
            Me(Y.run_id), await A(), e("runs").value = Y.run_id, await O();
          }), k.append($), R.append(k);
        }
      }
      e("viewBrief").hidden = !C, e("brief").hidden = !C, e("brief").href = "/api/runs/" + r + "/brief", C && Ee !== r + "|" + g.status && (Ee = r + "|" + g.status, xn().catch(() => {
      }), pi().catch(() => {
      }), hi().catch(() => {
      }));
    } finally {
      P = !1;
    }
  }
  function I() {
    if (!c) throw Error(i("请先保存课题"));
    return "/api/topics/" + c.topic_id;
  }
  function H(r) {
    const u = e("suggestions");
    u.replaceChildren();
    const g = (y, C, R) => {
      const T = document.createElement("div"), k = document.createElement("span");
      k.textContent = C + " ";
      const $ = document.createElement("button");
      $.type = "button", $.textContent = i("采用"), $.onclick = X(async () => {
        R(), T.remove(), delete M[y], ve();
      }), T.append(k, $), u.append(T);
    };
    if (r.name && g("name", i("名称建议 · ") + r.name, () => {
      e("name").value = r.name, Ve();
    }), r.suggested_categories && r.suggested_categories.length && g("suggested_categories", i("分类建议 · ") + r.suggested_categories.join(i("、")), () => {
      e("categories").value = r.suggested_categories.join(", "), Ve();
    }), r.suggested_lookback_days && g("suggested_lookback_days", i("回看建议 · ") + r.suggested_lookback_days + i(" 天"), () => {
      e("lookback").value = r.suggested_lookback_days, Ve();
    }), !u.childNodes.length) {
      const y = document.createElement("div");
      y.textContent = i("无额外建议"), u.append(y);
    }
  }
  e("topic").onchange = X(x), e("example").onclick = X(async () => {
    await De("", "editor"), oe = [], j = "", M = {}, ce = {}, e("suggestions").replaceChildren(), _t(G), ve();
  }), e("broaden").onclick = X(async () => {
    e("categories").value = "", Ve(), ve();
  });
  async function V() {
    const r = await ne("/api/topics/draft", "POST", { intent: e("intent").value, background: e("background").value, budget: e("draftBudget").value }), u = r.draft, g = ye();
    oe = u.pending_confirmations || [], j = i("草案花费 · $") + r.cost + i(" · 请求 ") + r.requests + i(" 次"), r.warnings && r.warnings.length && (j += i(" · 契约警告 ") + r.warnings.length + i(" 条")), _t({
      ...g,
      mode: u.mode,
      questions: u.questions,
      queries: u.queries,
      scope_contracts: u.scope_contracts || g.scope_contracts,
      exclusions: u.exclusions,
      pending_confirmations: oe
    }), M = { name: u.name, suggested_categories: u.suggested_categories, suggested_lookback_days: u.suggested_lookback_days }, ce = {}, H(M), ve();
  }
  e("draft").onclick = X(V), e("save").onclick = X(async () => {
    var u, g;
    let r = ye();
    if (e("scheduleMode").value === "repeat" && (!Number.isInteger(r.interval_minutes) || r.interval_minutes < 30 || r.interval_minutes > 43200)) throw Error(i("监测间隔应为 30 至 43200 的整数分钟"));
    if (!r.name) throw Error(i("请填写课题名称"));
    if (!r.questions || !r.questions.length) {
      e("save").disabled = !0;
      try {
        await V(), r = ye();
      } finally {
        be();
      }
    }
    if (!((u = r.queries) != null && u.length)) throw Error(i("请至少添加一条检索查询。"));
    for (const y of r.queries) {
      const C = Array.isArray(y), R = C ? [y] : y.term_groups;
      if (!C && (!Array.isArray(y.rq_ids) || !y.rq_ids.length)) throw Error(i("每条查询至少关联一个研究问题。"));
      if (!Array.isArray(R) || !R.length || R.length > (C ? 1 : 3) || R.some((T) => !Array.isArray(T) || !T.length || T.length > (C ? 6 : 4) || T.some((k) => !/^[a-zA-Z0-9][a-zA-Z0-9 -]{0,79}$/.test(k))))
        throw Error(i("请检查检索词：每条查询最多三组，每组最多四个英文词组；只能使用字母、数字、空格和连字符。"));
    }
    for (const y of r.scope_contracts || []) if (!((g = y.central_concept) != null && g.trim())) throw Error(i("请填写范围的核心概念，或移除该范围约束。"));
    Ja(r);
  });
  async function D(r, u) {
    const g = c ? await ne(I(), "PUT", { expected_revision: c.revision_id, patch: r }) : await ne("/api/topics", "POST", r);
    if (c || Ze(), g.warning && (e("message").textContent = g.warning), g.contract_warnings && g.contract_warnings.length && (e("message").textContent = (g.warning ? g.warning + i("；") : "") + i("契约警告：") + g.contract_warnings.map((C) => C.message).join(i("；"))), await yt(g.topic_id), !u) {
      await De(g.topic_id, "overview");
      return;
    }
    kt("monitor");
    const y = await ne(I() + "/runs", "POST", { mode: "live" });
    Me(y.run_id), await A(), await O();
  }
  for (const r of ["live", "fixture"])
    e(r).onclick = X(async () => {
      const u = await ne(I() + "/runs", "POST", { mode: r });
      Me(u.run_id), await A(), await O();
    });
  e("stop").onclick = X(async () => {
    v && await ne("/api/runs/" + v + "/cancel", "POST", {}), await O();
  }), e("runs").onchange = X(async () => {
    Me(e("runs").value), await O();
  }), e("library").onclick = X(() => Tt(!0)), e("more").onclick = X(() => Tt(!1));
  for (const r of ["sort", "decision", "priority", "rq", "excluded"])
    e(r).onchange = X(() => Tt(!0));
  let ie;
  e("search").addEventListener("input", () => {
    clearTimeout(ie), ie = setTimeout(X(() => Tt(!0)), 300);
  }), e("search").addEventListener("keydown", (r) => {
    r.key === "Enter" && (r.preventDefault(), clearTimeout(ie), X(() => Tt(!0))());
  }), e("viewBrief").onclick = X(async () => {
    if (v) {
      if (e("report").childElementCount) {
        e("report").replaceChildren(), e("viewBrief").textContent = i("查看简报");
        return;
      }
      await to(v);
    }
  });
  async function z(r) {
    await m(i("删除课题？"), i("删除课题「") + r.config.name + i("」及其论文、笔记、运行记录和配置版本？此操作不可撤销。")) && (await ne("/api/topics/" + r.topic_id, "DELETE", {}), await yt(), kt("home"));
  }
  let se = 0, fe = 0, _e = null, Ee = null;
  function Ce(r) {
    const u = [];
    let g = "", y = !1;
    const C = r.trim().replace(/^\|/, "").replace(/\|$/, "");
    for (const R of C) {
      if (y) {
        g += R, y = !1;
        continue;
      }
      if (R === "\\") {
        g += R, y = !0;
        continue;
      }
      if (R === "|") {
        u.push(g.trim()), g = "";
        continue;
      }
      g += R;
    }
    return u.push(g.trim()), u;
  }
  const Le = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/;
  function h(r, u, g) {
    const y = document.createElement(r);
    return u && (y.className = u), g !== void 0 && (y.textContent = g), y;
  }
  function Ne(r, u, g) {
    const y = document.createElement("a");
    return y.href = u == null ? "https://arxiv.org/abs/" + r : "https://arxiv.org/pdf/" + r + "#page=" + (u + 1), y.target = "_blank", y.rel = "noopener", y.textContent = g, y;
  }
  function pt(r) {
    const u = { include: i("推荐阅读"), review: i("待复核"), skip: i("未推荐") }[r] || r || "—";
    return h("span", "badge " + ({ include: "b-include", review: "b-review", skip: "b-skip" }[r] || ""), u);
  }
  function mt(r) {
    return [i("满足"), i("支持"), i("明确未命中"), i("推荐阅读"), i("高价值")].includes(r) ? "v-ok" : [i("未满足"), i("相反"), i("命中排除"), i("未推荐"), i("失败"), i("已停止")].includes(r) ? "v-bad" : [i("证据不足"), i("待确认"), i("待复核"), i("延期"), i("中断"), i("部分完成")].includes(r) ? "v-warn" : "";
  }
  function di(r) {
    return { verified: i("原文支持"), unsupported: i("未核实（未获支持）"), uncited: i("未核实（未引用）"), abstract_only: i("摘要级未核实") }[r] || r || "—";
  }
  function st(r, u) {
    const g = { method: i("方法"), contribution: i("贡献"), baseline: i("基线"), metric: i("指标"), limitation: i("局限") }, y = h("div", "reading");
    y.append(h("div", "reading-head", i("阅读卡片 · ") + (r.level === "fulltext" ? i("全文") : i("摘要级")) + " · " + (r.verified ? i("原文支持") : i("未全部核实"))));
    for (const C of Object.keys(g)) {
      const R = (r.fields || {})[C] || {};
      if (!R.text) {
        y.append(h("div", "reading-field missing", g[C] + i(" · 未提供")));
        continue;
      }
      const T = h("div", "reading-field");
      if (T.append(h("span", "reading-label", g[C] + " · ")), T.append(h("span", null, R.text)), T.append(h("span", R.status === "verified" ? "v-ok" : "v-warn", " · " + di(R.status))), R.status === "verified") for (const k of R.evidence || [])
        T.append(document.createTextNode(" ")), T.append(Ne(
          u,
          k.page_index,
          k.page_index === null || k.page_index === void 0 ? i("摘要") : i("第 ") + (k.page_index + 1) + i(" 页")
        ));
      y.append(T);
    }
    return y;
  }
  function bt(r, u) {
    var Re;
    const g = r.paper || {}, y = h("article", "paper-detail"), C = h("header", "paper-detail-head"), R = h("h2");
    R.append(Ne(g.version, null, g.title || g.version)), C.append(pt(r.decision), R, h("p", "note", g.version)), y.append(C);
    const T = h("button", null, i("针对这篇论文提问"));
    T.onclick = X(() => ao(g)), y.append(T);
    const k = ((Re = (r.relevance || []).find((te) => te.reason)) == null ? void 0 : Re.reason) || r.reason;
    k && y.append(h("p", "paper-reason", k)), r.reading && Object.values(r.reading.fields || {}).some((te) => te && te.text) && y.append(st(r.reading, g.version));
    const $ = r.comparison || {}, Y = new Map((r.facts || []).map((te) => [te.id, { ...te, version: g.version }]));
    for (const [te, Q] of Object.entries(r.history || {})) Y.set(te, Q);
    function K(te) {
      const Q = [...new Set(te)].map((ae) => Y.get(ae)).filter(Boolean);
      if (!Q.length) return null;
      const F = h("details", "comparison-sources");
      F.append(h("summary", null, i("查看依据论文与原文")));
      for (const ae of Q) {
        const me = h("div", "source-fact");
        me.append(Ne(ae.version, null, ae.version), h("p", null, ae.statement));
        for (const we of ae.evidence || []) {
          const $e = we.page_index === null || we.page_index === void 0 ? i("摘要") : i("第 ") + (we.page_index + 1) + i(" 页"), Pt = h("details");
          Pt.append(h("summary", null, $e), h("blockquote", null, we.quote || ""), Ne(ae.version, we.page_index, i("打开来源") + " ↗")), me.append(Pt);
        }
        F.append(me);
      }
      return F;
    }
    if (($.deltas || []).length || ($.suggestions || []).length) {
      const te = h("details", "fold paper-section");
      te.append(h("summary", null, i("跨论文比较与建议（需核对）"))), te.append(h("p", "note", i("跨论文比较由模型根据选取的片段生成，可能遗漏上下文；用于研究判断前请核对两侧原文。")));
      for (const Q of $.deltas || []) {
        te.append(h("p", null, Q.rationale));
        const F = K([...Q.current_ids || [], ...Q.baseline_ids || []]);
        F && te.append(F);
      }
      for (const Q of $.suggestions || []) {
        te.append(h("p", null, Q.text)), (Q.conditions || []).length && te.append(h("p", "note", i("适用条件：") + Q.conditions.join(i("；")))), (Q.unknowns || []).length && te.append(h("p", "note", i("仍需确认：") + Q.unknowns.join(i("；"))));
        const F = K([...Q.claim_ids || [], ...(Q.delta_indices || []).flatMap((ae) => {
          const me = ($.deltas || []).find((we) => we.index === ae);
          return me ? [...me.current_ids || [], ...me.baseline_ids || []] : [];
        })]);
        F && te.append(F);
      }
      y.append(te);
    }
    if ((r.unresolved_gaps || []).length) {
      const te = h("section", "paper-section");
      te.append(h("h3", null, i("仍需确认")));
      const Q = h("ul");
      for (const F of r.unresolved_gaps) Q.append(h("li", null, F));
      te.append(Q), y.append(te);
    }
    if ((r.facts || []).length) {
      const te = h("section", "paper-section");
      te.append(h("h3", null, i("原文依据")), h("p", "note", i("这些是模型认为原文支持的陈述；请结合原文判断。")));
      for (const Q of r.facts) {
        const F = h("details", "evidence-entry"), ae = h("summary", null, Q.statement);
        F.append(ae);
        for (const me of Q.evidence || []) {
          const we = me.page_index === null || me.page_index === void 0 ? i("摘要") : i("第 ") + (me.page_index + 1) + i(" 页"), $e = h("blockquote", null, me.quote || "");
          F.append($e, Ne(g.version, me.page_index, we + " ↗"));
        }
        te.append(F);
      }
      y.append(te);
    }
    const J = h("details", "fold paper-section"), L = h("div");
    J.append(h("summary", null, i("查看判断细节")), L), y.append(J);
    for (const [te, Q] of Object.entries(r.relatedness || {}))
      Q !== "core" && Q !== "legacy" && L.append(h("div", "plain", i("关联（") + te + " · " + Q + i("）")));
    for (const te of r.relevance || []) L.append(h("div", "plain", i("关联判断（") + te.id + " · " + te.verdict + i("）· ") + (te.reason || "")));
    const Z = {};
    for (const te of r.rule_details || []) Z[te.id] = te;
    const he = { satisfied: i("满足"), violated: i("未满足"), unknown: i("证据不足"), not_triggered: i("不适用") };
    Object.values(r.questions || {}).forEach((te, Q) => {
      (te.requirements || []).forEach((F, ae) => {
        const me = "R" + (Q + 1) + "." + (ae + 1), we = Z[me] || {}, $e = he[we.verdict] || we.verdict || "—";
        L.append(h("div", "plain " + mt($e), i("决定性条件（") + me + " · " + $e + i("）· ") + F + (we.reason ? " · " + we.reason : "")));
      });
    }), (r.exclusions || []).forEach((te, Q) => {
      const F = "X" + (Q + 1), ae = Z[F] || {}, me = { violated: i("命中排除"), not_triggered: i("明确未命中"), unknown: i("待确认") }[ae.verdict] || ae.verdict || "—";
      L.append(h("div", "plain " + mt(me), i("排除规则（") + F + " · " + me + i("）· ") + te + (ae.reason ? " · " + ae.reason : "")));
    });
    for (const te of Object.values(r.history || {})) L.append(h("div", "plain", i("历史事实 · ") + te.statement + " · " + te.version));
    const ue = h("section", "paper-section");
    ue.append(h("h3", null, i("我的记录"))), r.review_note ? ue.append(h("p", null, r.review_note)) : ue.append(h("p", "note", i("还没有备注。")));
    const Se = h("div", "actions");
    ue.append(Se), y.append(ue);
    for (const te of ["confirm", r.excluded ? "restore" : "exclude", "note", "retry"]) {
      const Q = h("button", null, { confirm: i("确认"), exclude: i("排除"), note: i("备注"), restore: i("恢复"), retry: i("重试") }[te]);
      Q.onclick = X(async () => {
        if (te === "retry") {
          const F = c.topic_id, ae = await ne(I() + "/retry", "POST", { version_id: g.version });
          await De(F, "monitor"), Me(ae.run_id), await A(), e("runs").value = ae.run_id, await O();
        } else {
          const F = te === "note" ? await m(i("论文备注"), g.title || g.version, !0) : null;
          if (te === "note" && !F) return;
          await ne(I() + "/reviews", "POST", { revision_id: c.revision_id, version_id: g.version, action: te, note: F }), e("message").textContent = i("已保存人工复核"), await Tt(!0);
        }
      }), Se.append(Q);
    }
    return y;
  }
  async function Tt(r) {
    const u = I();
    r && (se = 0, e("papers").replaceChildren());
    const g = new URLSearchParams({
      rq_id: e("rq").value,
      decision: e("decision").value,
      priority: e("priority").value,
      include_excluded: e("excluded").checked,
      q: e("search").value.trim(),
      sort: e("sort").value,
      offset: se,
      limit: 20
    });
    for (const T of ["rq_id", "decision", "priority", "q", "sort"]) g.get(T) || g.delete(T);
    const y = await ne(u + "/library?" + g), C = y.items.length, R = new URLSearchParams(location.search).get("paper");
    if (R && !y.items.some((T) => T.paper.version === R)) {
      const T = await ne(u + "/library?include_excluded=true&version_id=" + encodeURIComponent(R));
      y.items.push(...T.items);
    }
    !c || u !== I() || (e("paperTotal").textContent = String(y.total), fe = y.total, se += C, s = r ? y.items : [...s, ...y.items], y.reviews, o(s.map((T) => ({ id: T.paper.version, title: T.paper.title, status: pt(T.decision).textContent, summary: T.reason }))), l(), e("more").hidden = se >= fe);
  }
  async function xn() {
    const r = e("deferredPanel");
    if (r.replaceChildren(), !c) return;
    const u = await ne("/api/topics/" + c.topic_id + "/deferred");
    r.append(h("h3", null, i("延期队列 · ") + u.total + i(" 篇")));
    const g = h("button", null, i("再跑一轮"));
    if (g.onclick = X(async () => {
      const C = await ne(I() + "/runs", "POST", { mode: "live" });
      Me(C.run_id), await A(), await O();
    }), r.append(g), !u.items.length) {
      r.append(h("div", "note", i("无延期条目")));
      return;
    }
    const y = h("ul");
    for (const C of u.items) {
      const R = h("li");
      R.append(Ne(C.version, null, (C.title || C.version) + " ")), R.append(h("span", "note", C.version + " · " + (C.state === "aged" ? i("多次调查失败，等待手动重试") : C.state === "active" ? i("正在调查") : i("等待调查"))));
      const T = h("button", null, i("重试这篇"));
      T.onclick = X(async () => {
        const k = await ne(I() + "/retry", "POST", { version_id: C.version });
        Me(k.run_id), await A(), await O();
      }), C.state !== "active" && R.append(T), y.append(R);
    }
    r.append(y);
  }
  function fi(r) {
    if (!r.config.interval_minutes) return i("单次运行 · 本轮结束后需手动启动下一轮");
    const u = r.next_due ? new Date(r.next_due).toLocaleString(document.documentElement.lang) : i("正在安排");
    if (r.next_due && new Date(r.next_due).getTime() <= Date.now()) return i("已到预定时间，等待启动；如持续等待，请检查模型设置或其他进行中的任务。") + " · " + u;
    const g = r.config.interval_minutes, y = g % 1440 === 0 ? g / 1440 + i(" 天") : g % 60 === 0 ? g / 60 + i(" 小时") : g + i(" 分钟");
    return i("持续监测 · 每 ") + y + i(" · 下次自动运行：") + u;
  }
  async function pi() {
    if (!c) {
      e("estimate").textContent = "", e("schedule").textContent = "";
      return;
    }
    const r = await ne("/api/topics/" + c.topic_id + "/estimate");
    e("estimate").textContent = i("预计再跑一轮 ≈ ") + (r.estimate ? "$" + r.estimate : "—") + i("（上限 $") + r.cap + i("）· 延期 ") + r.deferred_count + i(" 篇"), e("schedule").textContent = fi(c), e("stopTracking").hidden = !c.config.interval_minutes;
  }
  async function Ji(r) {
    const u = v;
    await ne("/api/topics/" + r.topic_id + "/tracking/stop", "POST", { expected_revision: r.revision_id });
    const g = (c == null ? void 0 : c.topic_id) || "";
    await yt(g), e("message").textContent = i("已停止后续自动监测；正在进行的调查会继续。如需中止，请在调查进展中选择“停止本轮”。"), At === "overview" && (c == null ? void 0 : c.topic_id) === r.topic_id && await io(), At === "monitor" && (c == null ? void 0 : c.topic_id) === r.topic_id && (await pi(), u && (Me(u), e("runs").value = u, await O()));
  }
  e("stopTracking").onclick = X(() => Ji(c));
  async function zi(r) {
    Me(r), [...e("runs").options].some((u) => u.value === r) || e("runs").append(tt(r, i("历史调查"))), e("runs").value = r, await O(), await to(r);
  }
  async function to(r) {
    var T, k;
    const u = await ne("/api/runs/" + r + "/reading");
    if (v !== r) return;
    const g = e("report");
    g.replaceChildren(), g.append(h("h2", null, i("本轮阅读建议"))), u.status !== "completed" && g.append(h("p", "note", i("本轮未完全结束，未调查的论文不代表不相关。"))), (T = u.counts) != null && T.unfinished && g.append(h("p", "note", i("未完成调查：{0} 篇").replace("{0}", String(u.counts.unfinished)))), (u.coverage || []).some(($) => $.coverage !== "complete") && g.append(h("p", "v-warn", i("部分检索未完成，不能据此判断是否还有相关论文。")));
    for (const $ of u.questions || []) g.append(h("p", "reading-question", $.text));
    u.items.length || g.append(h("p", "empty", i("本轮没有可展示的推荐或待复核论文。")));
    const y = new Map((u.history || []).map(($) => [$.id, $]));
    for (const $ of u.items) {
      const Y = $.paper || {}, K = h("article", "brief-paper"), J = h("h3");
      J.append(Ne(Y.version, null, Y.title || Y.version)), K.append(pt($.decision), J);
      const L = ((k = ($.relevance || []).find((Q) => Q.reason)) == null ? void 0 : k.reason) || $.reason;
      L && K.append(h("p", null, L));
      const Z = ($.reading || {}).level;
      K.append(h("p", "note", i(Z === "fulltext" ? "已调查全文中的相关片段" : Z === "abstract" ? "仅依据摘要，尚未调查全文" : "调查深度未记录，请查看完整报告")));
      for (const Q of $.unresolved_gaps || []) K.append(h("p", "note", i("仍需确认：") + Q));
      const he = new Map(($.facts || []).map((Q) => [Q.id, { ...Q, version: Y.version }]));
      for (const [Q, F] of y) he.set(Q, F);
      const ue = (Q) => {
        const F = [...new Set(Q)].map((me) => he.get(me)).filter(Boolean);
        if (!F.length) return null;
        const ae = h("details", "comparison-sources");
        ae.append(h("summary", null, i("查看依据论文与原文")));
        for (const me of F) {
          const we = h("div", "source-fact");
          we.append(Ne(me.version, null, me.version), h("p", null, me.statement));
          for (const $e of me.evidence || []) {
            const Pt = $e.page_index == null ? i("摘要") : i("第 ") + ($e.page_index + 1) + i(" 页"), fo = h("details");
            fo.append(h("summary", null, Pt), h("blockquote", null, $e.quote || ""), Ne(me.version, $e.page_index, i("打开来源") + " ↗")), we.append(fo);
          }
          ae.append(we);
        }
        return ae;
      }, Se = ($.facts || []).filter((Q) => Q.decision_basis), Re = ue(Se.map((Q) => Q.id));
      Re && K.append(Re);
      const te = $.comparison || {};
      if ((te.deltas || []).length || (te.suggestions || []).length) {
        const Q = h("details", "fold");
        Q.append(h("summary", null, i("跨论文比较与建议（需核对）")), h("p", "note", i("跨论文比较由模型根据选取的片段生成，可能遗漏上下文；用于研究判断前请核对两侧原文。")));
        for (const F of te.deltas || []) {
          Q.append(h("p", null, F.rationale));
          const ae = ue([...F.current_ids || [], ...F.baseline_ids || []]);
          ae && Q.append(ae);
        }
        for (const F of te.suggestions || []) {
          Q.append(h("p", null, F.text)), (F.conditions || []).length && Q.append(h("p", "note", i("适用条件：") + F.conditions.join(i("；")))), (F.unknowns || []).length && Q.append(h("p", "note", i("仍需确认：") + F.unknowns.join(i("；"))));
          const ae = [...F.claim_ids || []];
          for (const we of F.delta_indices || []) {
            const $e = (te.deltas || []).find((Pt) => Pt.index === we);
            $e && ae.push(...$e.current_ids || [], ...$e.baseline_ids || []);
          }
          const me = ue(ae);
          me && Q.append(me);
        }
        K.append(Q);
      }
      if (c && c.revision_id === u.revision_id) {
        const Q = h("a", null, i("在论文库中打开并记录判断") + " ↗");
        Q.href = "/topics/" + c.topic_id + "/library/papers?paper=" + encodeURIComponent(Y.version), K.append(Q);
        const F = h("button", null, i("针对这篇论文提问"));
        F.onclick = X(() => ao(Y)), K.append(F);
      } else if (c) {
        $.currently_excluded && K.append(h("p", "note", i("这篇论文曾被排除；新结果仍会隐藏，需在论文库显示已排除条目后恢复。")));
        const Q = h("button", null, i("按当前问题重新调查"));
        Q.onclick = X(async () => {
          const F = c, ae = F.revision_id, me = i("将使用当前研究问题和设置重新调查这篇论文，单次模型费用上限为 $") + F.config.max_cost + i("。旧判断不会自动成为新证据。");
          if (!await m(i("重新调查这篇论文？"), me, !1, i("开始调查"))) return;
          if ((c == null ? void 0 : c.topic_id) !== F.topic_id || (c == null ? void 0 : c.revision_id) !== ae) throw Error(i("课题设置已变化，请刷新后重试。"));
          const we = await ne(I() + "/retry", "POST", { version_id: Y.version, expected_revision: ae });
          Me(we.run_id), await A(), e("runs").value = we.run_id, await O();
        }), K.append(Q);
      }
      g.append(K);
    }
    if (g.append(h("p", "note", i("结论仅基于本轮访问的来源和当时的历史证据；原文支持不等于独立验证。"))), (u.coverage || []).length) {
      const $ = h("details", "fold"), Y = h("summary", null, i("查看检索范围与覆盖"));
      $.append(Y, h("p", "note", i("覆盖只描述这些查询在指定时间窗内观察到的来源返回，不代表领域检索完整。")));
      for (const K of u.coverage) {
        const J = h("div", "finding");
        J.append(h("p", null, (K.origin === "base" ? i("固定查询") : i("扩展查询")) + " · " + (K.coverage === "complete" ? i("已观察完整窗口") : i("窗口未完整观察")) + " · " + String(K.candidates) + i(" 篇候选")), h("p", "note", (K.start || "—") + " → " + (K.end || "—")), h("p", "note", K.query || "")), $.append(J);
      }
      g.append($);
    }
    const C = h("details", "fold"), R = h("div");
    C.append(h("summary", null, i("查看完整报告与调查明细")), R), g.append(C), C.ontoggle = X(async () => {
      if (C.open && !R.childElementCount) {
        const $ = await Va("/api/runs/" + r + "/brief");
        Ba($, R);
      }
    }), e("viewBrief").textContent = i("收起简报"), g.scrollIntoView({ behavior: "smooth" });
  }
  async function hi() {
    const r = e("historyPanel");
    if (r.replaceChildren(), !c) return;
    const u = c.topic_id, g = await ne("/api/topics/" + u + "/history?limit=50");
    if ((c == null ? void 0 : c.topic_id) !== u) return;
    if (r.append(h("h3", null, i("历史运行 · ") + g.total + i(" 次"))), !g.items.length) {
      r.append(h("div", "note", i("暂无历史运行")));
      return;
    }
    const y = h("ul"), C = (T) => {
      for (const k of T) {
        const $ = k.counts || {}, Y = h("li");
        Y.append(h("div", null, (k.current_questions ? i("当前研究问题") : i("先前研究问题")) + " · " + Xn(k.status)));
        for (const Z of k.questions || []) Y.append(h("p", "note", Z));
        Y.append(h("div", "note", (k.revision_name || i("(未命名)")) + " · $" + k.cost + i(" · 核查 ") + ($.verified || 0) + i(" / 延期 ") + ($.deferred || 0) + ($.error ? i(" / 失败 ") + ($.error || 0) : ""))), Y.append(h("div", "note", k.started + " → " + (k.ended || "—") + " · " + k.id));
        const K = h("button", null, i("查看简报"));
        K.disabled = k.status === "running", K.onclick = X(() => zi(k.id)), Y.append(K);
        const J = h("button", null, i("按此配置再跑一轮"));
        k.revision !== c.revision_id && (J.title = i("将使用当时的研究问题、来源和预算，而不是当前设置。 ")), J.disabled = !k.max_cost, J.onclick = X(async () => {
          const Z = (k.categories || []).join(", ") || i("全部 arXiv 分类"), he = k.cycle_cost ? i("，周期费用上限 $") + k.cycle_cost : i("，未设置周期费用上限"), ue = i("研究问题：") + (k.questions || []).join("；") + i("。arXiv 来源范围：") + Z + i("。每轮模型费用上限 $") + k.max_cost + he + i("。此设置可能与当前课题不同。");
          if (!await m(i("按历史配置继续调查？"), ue, !1, i("开始调查"))) return;
          const Se = await ne("/api/runs/" + k.id + "/continue", "POST", {});
          Me(Se.run_id), await A(), await O(), await hi();
        }), Y.append(J);
        const L = h("button", "danger", i("删除本轮记录"));
        L.onclick = X(async () => {
          await m(i("删除本轮记录？"), i("删除该运行及其条目、事件、请求？不可撤销。")) && (await ne("/api/runs/" + k.id, "DELETE", {}), v === k.id && Me(null), await A(), await hi(), await xn(), await pi());
        }), Y.append(L), y.append(Y);
      }
    };
    C(g.items), r.append(y);
    let R = g.items.length;
    if (R < g.total) {
      const T = h("button", null, i("加载更多历史调查"));
      r.append(T), T.onclick = X(async () => {
        T.disabled = !0;
        try {
          const k = await ne("/api/topics/" + u + "/history?limit=50&offset=" + R);
          if ((c == null ? void 0 : c.topic_id) !== u) return;
          C(k.items), R += k.items.length, T.hidden = R >= k.total || !k.items.length;
        } finally {
          T.disabled = !1;
        }
      });
    }
  }
  async function Fa() {
    try {
      const r = await ne("/api/topics");
      if ((At === "home" || At === "collections") && (_ = r, oo()), !c) return;
      const u = r.find((C) => C.topic_id === c.topic_id);
      u && (c.next_due = u.next_due, e("schedule").textContent = fi(u));
      const y = (await ne("/api/topics/" + c.topic_id + "/runs")).find((C) => C.status === "running");
      if (y && y.id !== v && y.id !== _e) {
        _e = y.id;
        const C = i("定时运行已开始：") + y.id;
        e("notice").hidden = !1, e("notice").textContent = C, "Notification" in window && (Notification.permission === "granted" ? new Notification("PaperWatch", { body: C }) : Notification.permission !== "denied" && Notification.requestPermission()), At === "monitor" ? (Me(y.id), await A(), await O()) : await A();
      }
    } catch {
    }
  }
  const Qi = /\[([^\]]*)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\\([\\\[\]*_!`|~#])/g;
  function fn(r) {
    const u = document.createDocumentFragment();
    let g = 0, y;
    for (Qi.lastIndex = 0; y = Qi.exec(r); ) {
      if (y.index > g && u.append(document.createTextNode(r.slice(g, y.index))), y[1] !== void 0)
        if (/^https:\/\/arxiv\.org\//.test(y[2])) {
          const C = document.createElement("a");
          C.href = y[2], C.target = "_blank", C.rel = "noopener", C.textContent = y[1], u.append(C);
        } else u.append(document.createTextNode(y[1]));
      else if (y[3] !== void 0) {
        const C = document.createElement("strong");
        C.textContent = y[3], u.append(C);
      } else if (y[4] !== void 0) {
        const C = document.createElement("code");
        C.textContent = y[4], u.append(C);
      } else y[5] !== void 0 && u.append(document.createTextNode(y[5]));
      g = Qi.lastIndex;
    }
    return g < r.length && u.append(document.createTextNode(r.slice(g))), u;
  }
  function ja(r) {
    const u = i("满足|未满足|证据不足|相反|支持|命中排除|明确未命中|待确认|推荐阅读|待复核|未推荐|高价值|延期|失败|部分完成|已停止|中断"), g = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), y = [];
    let C;
    for (; C = g.nextNode(); ) y.push(C);
    for (const R of y) {
      const T = R.parentNode && R.parentNode.nodeName;
      if (T === "A" || T === "CODE") continue;
      const k = R.nodeValue || "", $ = new RegExp("(" + u + ")", "g");
      if (!$.test(k)) continue;
      const Y = document.createDocumentFragment();
      let K = 0, J;
      for ($.lastIndex = 0; J = $.exec(k); )
        J.index > K && Y.append(document.createTextNode(k.slice(K, J.index))), Y.append(h("span", mt(J[1]), J[1])), K = $.lastIndex;
      K < k.length && Y.append(document.createTextNode(k.slice(K))), R.parentNode.replaceChild(Y, R);
    }
  }
  function Ba(r, u = e("report")) {
    u.replaceChildren();
    const g = h("nav", "toc");
    g.append(h("strong", null, i("目录"))), u.append(g);
    let y = null, C = [];
    const R = () => {
      C = [];
    }, T = r.split(/\r?\n/);
    for (let k = 0; k < T.length; k++) {
      const $ = T[k];
      if ($.trim() === "") {
        R();
        continue;
      }
      if (/^\s*\|.*\|\s*$/.test($) && k + 1 < T.length && Le.test(T[k + 1])) {
        R();
        const J = h("table"), L = h("thead"), Z = h("tr"), he = Ce($);
        for (const Re of he) {
          const te = h("th");
          te.append(fn(Re)), Z.append(te);
        }
        L.append(Z), J.append(L);
        const ue = h("tbody");
        for (k += 2; k < T.length && /^\s*\|.*\|\s*$/.test(T[k]); k++) {
          const Re = Ce(T[k]), te = h("tr");
          for (let Q = 0; Q < he.length; Q++) {
            const F = h("td");
            F.append(fn(Re[Q] || "")), te.append(F);
          }
          ue.append(te);
        }
        k--, J.append(ue);
        const Se = h("div", "table-wrap");
        Se.append(J), (y || u).append(Se);
        continue;
      }
      let Y;
      if (Y = /^(#{1,3})\s+(.*)$/.exec($)) {
        const J = Y[1].length, L = Y[2];
        if (R(), J === 1) {
          const Z = h("h2");
          Z.append(fn(L)), u.append(Z), y = null;
        } else if (J === 2) {
          const Z = document.createElement("details");
          Z.open = !0;
          const he = document.createElement("summary");
          he.append(fn(L));
          const ue = h("div");
          Z.append(he, ue), u.append(Z), y = ue;
          const Se = h("a", null, L);
          Se.href = "#", Se.onclick = (Re) => {
            Re.preventDefault(), Z.open = !0, Z.scrollIntoView({ behavior: "smooth" });
          }, g.append(Se);
        } else {
          const Z = h("h4");
          Z.append(fn(L)), (y || u).append(Z);
          const he = h("a", null, "· " + L);
          he.href = "#", he.onclick = (ue) => {
            ue.preventDefault(), Z.scrollIntoView({ behavior: "smooth" });
          }, g.append(he);
        }
        continue;
      }
      if (Y = /^(\s*)[-*]\s+(.*)$/.exec($)) {
        const J = Math.min(2, Math.floor(Y[1].length / 2)), L = Y[2];
        if (C.length > J + 1 && (C.length = J + 1), !C[J]) {
          const he = h("ul");
          (J === 0 ? y || u : C[J - 1] && C[J - 1].lastLi || y || u).append(he), C[J] = { ul: he, lastLi: null };
        }
        const Z = h("li");
        Z.append(fn(L)), C[J].ul.append(Z), C[J].lastLi = Z;
        continue;
      }
      R();
      const K = h("div", "plain");
      K.append(fn($)), (y || u).append(K);
    }
    ja(u);
  }
  async function Va(r) {
    const u = await fetch(r), g = await u.text();
    if (!u.ok) throw Error(g || "HTTP " + u.status);
    return g;
  }
  setInterval(() => {
    At === "monitor" && v && O().catch((r) => {
      e("message").textContent = r.message;
    });
  }, 1e3), setInterval(Fa, 15e3);
  let At = "home", Qe = "papers", Xi = !1;
  const Ua = { overview: i("课题详情"), settings: i("设置"), home: i("首页"), editor: i("课题配置"), collections: i("资料库"), collection: i("课题资料库"), monitor: i("运行监控") };
  function no(r) {
    const u = c == null ? void 0 : c.topic_id;
    return r === "overview" ? "/topics/" + u + "/overview" : r === "settings" ? "/settings" : r === "editor" ? u ? "/topics/" + u + "/edit" : "/topics/new" : r === "collection" ? "/topics/" + u + "/library/" + Qe : r === "monitor" ? u ? "/topics/" + u + "/monitor" : "/monitor" : r === "collections" ? "/library" : "/home";
  }
  function kt(r, u = !0) {
    clearTimeout(In), Mn++, u && location.pathname !== no(r) && ln.push(no(r)), At = r, es(), r === "settings" && (Zi(), lo().catch((g) => {
      e("modelStatus").textContent = g.message;
    }));
    for (const g of ["home", "collections", "editor", "monitor", "settings", "overview"]) e(g).hidden = g !== r;
    e("topicPicker").hidden = r !== "monitor", e("topicContext").hidden = !c || !["overview", "monitor", "collection"].includes(r), e("openImport").hidden = r !== "collection" || Qe !== "notes", e("libraryName").textContent = (c == null ? void 0 : c.config.name) || i("资料库"), e("editorTitle").textContent = i(c ? "修改课题配置" : "创建课题"), e("paperPanel").hidden = r !== "collection" || Qe !== "papers", e("notesSection").hidden = r !== "collection" || Qe !== "notes", e("qaPanel").hidden = r !== "collection" || Qe !== "qa", e("meetingsPanel").hidden = r !== "collection" || Qe !== "meetings", e("meetingsTab").classList.toggle("active", r === "collection" && Qe === "meetings"), e("qaTab").classList.toggle("active", r === "collection" && Qe === "qa"), e("notesTab").classList.toggle("active", r === "collection" && Qe === "notes"), e("papersTab").classList.toggle("active", r === "collection" && Qe === "papers"), document.querySelectorAll(".global-nav [data-page]").forEach((g) => g.classList.toggle("active", g.dataset.page === ({ collection: "collections", editor: "home", overview: "home" }[r] || r))), e("crumb").textContent = i("工作台　/　") + Ua[r], e("topicMode").textContent = c ? c.config.mode === "focused" ? i("目标明确型") : i("方向探索型") : "";
    for (const [g, y] of [["overviewTab", r === "overview"], ["monitorTab", r === "monitor"]]) e(g).classList.toggle("active", y);
    r === "home" && Ha(), window.scrollTo(0, 0);
  }
  function Ha() {
    const r = e("homeLead");
    r.replaceChildren(), e("topicCount").textContent = String(_.length), r.hidden = _.length > 0, _.length || r.append(h("p", null, i("从一个研究问题开始，创建课题后可以探索论文或开启持续追踪。")));
  }
  e("overviewTab").onclick = X(() => De(c.topic_id, "overview")), e("monitorTab").onclick = X(() => De(c.topic_id, "monitor")), e("editTopic").onclick = X(() => De(c.topic_id, "editor"));
  async function io() {
    var te, Q;
    const r = c, u = r.config, g = e("overview"), y = I(), C = h("div", "overview-lead");
    C.append(h("small", "kicker", i("研究意图")), h("p", null, u.intent));
    const R = h("div", "overview-grid"), T = h("div"), k = h("div", "research-margin");
    R.append(T, k), g.replaceChildren(C, R), T.append(h("h2", null, i("优先阅读")), h("p", "note", i("正在载入研究结果…"))), k.append(h("h2", null, i("研究问题")));
    for (const F of u.questions || []) {
      const ae = h("div", "rq-line");
      ae.append(h("small", null, F.rq_id), h("p", null, F.text)), k.append(ae);
    }
    const [$, Y, K] = await Promise.all([ne(y + "/library?decision=include&sort=priority&limit=3"), ne(y + "/library?decision=review&limit=3"), ne(y + "/history?limit=1")]);
    if (c !== r || At !== "overview") return;
    T.replaceChildren(h("h2", null, i("优先阅读")));
    for (const F of $.items) {
      const ae = F.paper, me = h("article", "finding"), we = h("a", "finding-title", ae.title || ae.version);
      we.href = "/topics/" + r.topic_id + "/library/papers?paper=" + encodeURIComponent(ae.version);
      const $e = (te = (F.relevance || []).find((Pt) => Pt.verdict === "supported" && Pt.reason)) == null ? void 0 : te.reason;
      me.append(h("small", "kicker", ae.version), we), $e && me.append(h("p", null, $e)), T.append(me);
    }
    const J = (K.question_groups || []).find((F) => F.current && F.latest_run);
    $.items.length || T.append(h("p", "empty", i(J ? "目前没有推荐论文，可以在论文库查看待复核条目。" : "当前研究问题完成首次调查后，这里会显示推荐论文和阅读理由。")));
    const L = h("a", null, i("查看全部论文") + " ↗");
    if (L.href = "/topics/" + r.topic_id + "/library/papers", T.append(L), Y.total) {
      const F = h("section", "brief-slip");
      F.append(h("h3", null, i("需要你的判断"))), F.append(h("p", "note", i("以下论文的证据尚不足以形成明确建议。")));
      for (const ae of Y.items) {
        const me = h("a", "finding-title", ae.paper.title || ae.paper.version);
        me.href = "/topics/" + r.topic_id + "/library/papers?paper=" + encodeURIComponent(ae.paper.version);
        const we = h("div", "finding"), $e = (ae.unresolved_gaps || [])[0] || ((Q = (ae.relevance || []).find((Pt) => Pt.reason)) == null ? void 0 : Q.reason);
        we.append(me), $e && we.append(h("p", null, $e)), F.append(we);
      }
      T.append(F);
    }
    const Z = h("div", "latest-investigation");
    Z.append(h("small", "kicker", i("最近一次调查")));
    const he = J ? { id: J.latest_run, status: J.latest_status, ended: J.latest_time } : null;
    if (he) {
      Z.append(h("h2", null, Xn(he.status)), h("p", "note", he.ended ? new Date(he.ended).toLocaleString(document.documentElement.lang) : i("调查正在进行")));
      const F = h("button", "primary", he.status === "running" ? i("查看调查进展") : i("阅读本次简报"));
      F.onclick = X(async () => {
        await De(r.topic_id, "monitor"), he.status !== "running" && await zi(he.id);
      }), Z.append(F);
    } else {
      Z.append(h("h2", null, i("开始第一次调查")), h("p", "note", i("调查完成后，这里会显示推荐论文和需要确认的内容。")));
      const F = h("button", "primary", i("前往调查"));
      F.onclick = X(() => De(r.topic_id, "monitor")), Z.append(F);
    }
    T.prepend(Z);
    const ue = (K.question_groups || []).filter((F) => !F.current && F.latest_run);
    if (ue.length) {
      const F = h("details", "fold earlier-research");
      F.append(h("summary", null, i("先前的研究问题")), h("p", "note", i("旧结果保留在原调查中，不会自动作为当前问题的依据。")));
      for (const ae of ue) {
        const me = h("div", "finding");
        for (const $e of ae.questions) me.append(h("p", null, $e));
        ae.latest_time && me.append(h("p", "note", i("最近调查：") + new Date(ae.latest_time).toLocaleDateString(document.documentElement.lang)));
        const we = h("button", null, i("查看该问题的最近简报"));
        we.onclick = X(async () => {
          await De(r.topic_id, "monitor"), await zi(ae.latest_run);
        }), me.append(we), F.append(me);
      }
      T.append(F);
    }
    if (u.background) {
      const F = h("details", "fold");
      F.append(h("summary", null, i("研究背景")), h("p", null, u.background)), k.append(F);
    }
    k.append(h("h2", null, i("监测安排")), h("p", null, fi(r))), r.active_run && k.append(h("p", "tracking-active", i("调查进行中"))), k.append(h("p", "note", i("服务运行时自动调查；服务停止期间不会运行。")));
    const Se = h("button", null, i("调整追踪设置"));
    if (Se.onclick = X(() => De(r.topic_id, "editor")), k.append(Se), u.interval_minutes) {
      const F = h("button", null, i("停止持续监测"));
      F.onclick = X(() => Ji(r)), k.append(F);
    }
    const Re = h("button", null, i("查看调查进展"));
    Re.onclick = X(() => De(r.topic_id, "monitor")), k.append(Re);
  }
  async function De(r, u, g = "papers", y = !0) {
    e("topic").value = r, await x(), Qe = g, kt(u, y), u === "editor" && !c && dt(), u === "overview" && await io(), u === "collection" && (g === "notes" ? await W() : g === "qa" ? await Yi() : g === "meetings" ? await Cn() : await Tt(!0)), u === "monitor" && e("runs").options.length > 1 && (Me(e("runs").options[1].value), e("runs").value = v, await O());
  }
  document.addEventListener("click", (r) => {
    for (const u of document.querySelectorAll("#topicCards .topic-more[open]"))
      u.contains(r.target) || (u.open = !1);
  }), document.addEventListener("keydown", (r) => {
    if (r.key !== "Escape") return;
    const u = document.querySelector("#topicCards .topic-more[open]");
    u && (u.open = !1, u.querySelector("summary").focus());
  });
  function so(r) {
    if (!r.open) return;
    const u = r.querySelector(".topic-menu"), g = r.getBoundingClientRect(), y = g.right + u.offsetWidth + 12 > document.documentElement.clientWidth;
    u.classList.toggle("below", y), u.classList.toggle("above", (y ? g.bottom : g.top) + u.offsetHeight > window.innerHeight && g.top >= u.offsetHeight);
  }
  window.addEventListener("resize", () => document.querySelectorAll(".topic-more[open]").forEach(so));
  function oo() {
    for (const [u, g] of [["topicCards", "home"], ["collectionCards", "collections"]]) {
      const y = e(u);
      y.replaceChildren(), _.length || y.append(h("p", "card", i("暂无课题，请先在首页创建课题。")));
      for (const C of _) {
        let $ = function(K, J, L, Z = k) {
          const he = h("button", L, K);
          he.onclick = X(J), Z.append(he);
        };
        var r = $;
        const R = h("article", "card row"), T = h("a"), k = h("div");
        if (T.append(h("h3", null, C.config.name), h("small", null, C.config.intent)), g === "home") {
          const K = h("p", "tracking-status", C.config.interval_minutes ? i("持续监测已开启") : i("持续监测未开启"));
          C.active_run && K.append(document.createTextNode(" · " + i("调查进行中"))), T.append(K, h("p", "note", C.config.interval_minutes ? fi(C) : i("不会自动启动调查")));
        }
        const Y = g === "home";
        if (T.href = "/topics/" + C.topic_id + (Y ? "/overview" : "/library/papers"), T.className = "topic-overview-link", T.setAttribute("aria-label", i(Y ? "查看详情：" : "查看资料库：") + C.config.name), T.onclick = (K) => {
          K.ctrlKey || K.metaKey || K.shiftKey || K.altKey || (K.preventDefault(), X(() => De(C.topic_id, Y ? "overview" : "collection"))());
        }, R.append(T), Y) {
          k.className = "topic-actions", $(i("打开课题"), () => De(C.topic_id, "overview"), "primary"), $(i("调查进展"), () => De(C.topic_id, "monitor")), C.config.interval_minutes && $(i("停止持续监测"), () => Ji(C)), R.className = "card home-topic";
          const K = h("details", "topic-more"), J = h("summary", null, "⋯"), L = h("div", "topic-menu");
          J.setAttribute("aria-label", i("更多操作")), J.title = i("更多操作"), K.append(J, L), k.append(K), K.ontoggle = () => so(K), L.onclick = () => {
            K.open = !1;
          }, $(i("组会简报"), () => De(C.topic_id, "collection", "meetings"), null, L), $(i("课题问答"), () => De(C.topic_id, "collection", "qa"), null, L), $(i("修改配置"), () => De(C.topic_id, "editor"), null, L), $(i("删除课题"), () => z(C), "danger", L), R.append(k);
        }
        y.append(R);
      }
    }
  }
  document.querySelectorAll("[data-page]").forEach((r) => r.onclick = X(async () => {
    if (r.dataset.page === "monitor" && _.length) {
      await De((c == null ? void 0 : c.topic_id) || _[0].topic_id, "monitor");
      return;
    }
    kt(r.dataset.page);
  })), e("newTopic").onclick = X(() => De("", "editor")), e("topic").onchange = X(() => De(e("topic").value, "monitor")), e("papersTab").onclick = X(async () => {
    Qe = "papers", kt("collection"), await Tt(!0);
  }), e("notesTab").onclick = X(async () => {
    Qe = "notes", kt("collection"), await W();
  }), e("qaTab").onclick = X(async () => {
    document.querySelector(".nav-more").open = !1, Qe = "qa", kt("collection"), await Yi();
  }), e("meetingsTab").onclick = X(async () => {
    document.querySelector(".nav-more").open = !1, Qe = "meetings", kt("collection"), await Cn();
  });
  let In, Mn = 0;
  function Wa(r) {
    const u = h("article", "card"), g = new Date(r.due).toLocaleString(document.documentElement.lang);
    if (u.append(h("h3", null, g + " · " + (r.delivered ? i("已交付") : i("待交付")))), !r.delivered) {
      u.append(h("p", null, i("最多推荐 ") + r.max_papers + i(" 篇")));
      const y = h("button", null, i("取消计划")), C = c.topic_id;
      return y.onclick = X(async () => {
        await ne("/api/topics/" + C + "/meeting-briefs/" + r.id, "DELETE", {}), (c == null ? void 0 : c.topic_id) === C && !e("meetingsPanel").hidden && await Cn();
      }), u.append(y), u;
    }
    u.append(h("p", null, r.content.summary + i(" 生成于 ") + new Date(r.delivered).toLocaleString(document.documentElement.lang)));
    for (const y of r.content.papers) {
      if (u.append(
        h("h4", null, y.title),
        h("p", null, i("研究问题 · ") + y.questions.join(" / ")),
        h("p", null, i("入选依据 · ") + y.reason)
      ), y.source_url) {
        const R = h("a", null, i("查看资料原文"));
        R.href = y.source_url, u.append(R);
      } else u.append(Ne(y.version, y.page_index, y.page_index == null ? i("先读摘要") : i("先读第 ") + (y.page_index + 1) + i(" 页")));
      const C = h("button", null, i("查看原文摘录"));
      C.onclick = () => t.show(y.title, y.quote, y.source_url || Ne(y.version, y.page_index, "").href), u.append(C);
    }
    return u;
  }
  async function Cn() {
    const r = c == null ? void 0 : c.topic_id, u = ++Mn;
    if (clearTimeout(In), !!r)
      try {
        const g = await ne("/api/topics/" + r + "/meeting-briefs");
        if (u !== Mn) return;
        e("meetingList").replaceChildren(...g.map(Wa)), g.length || e("meetingList").append(h("p", "note", i("尚未安排组会简报。")));
        const y = g.filter((C) => !C.delivered);
        if (y.length) {
          const C = Math.min(...y.map((R) => new Date(R.due).getTime() - Date.now()));
          In = setTimeout(Cn, Math.max(3e3, Math.min(C, 36e5)));
        }
      } catch (g) {
        if (u !== Mn) return;
        e("meetingStatus").textContent = g.message, In = setTimeout(Cn, 1e4);
      }
  }
  e("meetingForm").onsubmit = async (r) => {
    r.preventDefault();
    const u = c == null ? void 0 : c.topic_id;
    if (u) {
      if (!e("meetingDue").value) {
        e("meetingStatus").textContent = i("请选择交付时间。"), (e("meetingDueDisplay") || e("meetingDue")).focus();
        return;
      }
      e("meetingSave").disabled = !0;
      try {
        await ne("/api/topics/" + u + "/meeting-briefs", "POST", {
          due: new Date(e("meetingDue").value).toISOString(),
          max_papers: Number(e("meetingMax").value)
        }), (c == null ? void 0 : c.topic_id) === u && !e("meetingsPanel").hidden && (e("meetingStatus").textContent = i("已安排交付。"), await Cn());
      } catch (g) {
        (c == null ? void 0 : c.topic_id) === u && (e("meetingStatus").textContent = g.message);
      } finally {
        e("meetingSave").disabled = !1;
      }
    }
  };
  const mi = /* @__PURE__ */ new Set();
  let ro = 0;
  async function ao(r) {
    const u = c == null ? void 0 : c.topic_id;
    u && (await De(u, "collection", "qa"), (c == null ? void 0 : c.topic_id) === u && (U = { version_id: r.version, title: r.title || r.version }, e("qaScopeText").textContent = i("仅使用这篇论文已核查的片段：") + U.title + " · " + U.version_id, e("qaScope").hidden = !1, e("qaQuestion").focus()));
  }
  async function Ka(r) {
    const u = c == null ? void 0 : c.topic_id;
    u && (await De(u, "collection", "qa"), (c == null ? void 0 : c.topic_id) === u && (U = { document_id: r.id, title: r.filename }, e("qaScopeText").textContent = i("仅使用这份资料已核查的片段：") + U.title, e("qaScope").hidden = !1, e("qaQuestion").focus()));
  }
  e("qaClearScope").onclick = () => {
    U = null, e("qaScope").hidden = !0, e("qaQuestion").focus();
  };
  function Ga(r) {
    const u = h("article", "card"), g = r.answer;
    if (u.append(h("h3", null, r.question)), r.version_id && u.append(h("p", "note", i("提问范围：") + r.version_id)), r.document_id && u.append(h("p", "note", i("提问范围：资料 ") + (r.document_title || r.document_id))), r.prior_settings && u.append(h("p", "note", i("此回答生成于之前的课题设置；研究问题相同。"))), !g) {
      const C = { running: i("正在作答"), error: i("作答失败"), cancelled: i("已取消"), interrupted: i("运行中断") };
      return u.append(h("p", null, r.error || C[r.status] || r.status)), u;
    }
    u.append(h("strong", null, { answered: i("模型认为引文支持"), conflict: i("来源可能存在分歧"), insufficient: i("证据不足") }[g.status]));
    for (const C of g.points) {
      u.append(h("p", null, C.text));
      for (const R of C.citations) {
        const T = h("details"), k = R.page ? i("第 ") + R.page + i(" 页") : R.source_url.startsWith("/") ? i("资料原文") : R.field === "title" ? i("标题") : i("摘要");
        T.append(h("summary", null, R.title + " · " + k), h("blockquote", null, R.quote));
        const $ = h("a", null, i("打开论文原文"));
        $.href = R.source_url, $.target = "_blank", $.rel = "noopener noreferrer";
        const Y = h("button", null, R.title + " · " + k);
        Y.onclick = () => t.show(Y.textContent, R.quote, R.source_url), u.append(Y), R.analyzed_at && u.append(h("small", "note", i("资料核查时间：") + R.analyzed_at));
      }
    }
    g.gap && u.append(h("p", null, g.gap));
    const y = h("details", "fold");
    return y.append(h("summary", null, i("费用明细")), h("small", null, i("模型请求 ") + r.requests + i(" 次 · 费用 $") + r.cost)), u.append(y), u;
  }
  async function Yi() {
    const r = c == null ? void 0 : c.topic_id, u = ++ro;
    if (!r) return;
    e("qaSubmit").disabled = mi.has(r);
    const g = await ne("/api/topics/" + r + "/qa");
    u !== ro || (c == null ? void 0 : c.topic_id) !== r || (e("qaAnswers").replaceChildren(...g.map(Ga)), g.length || e("qaAnswers").append(h("p", "note", i("当前课题配置还没有问答记录。"))));
  }
  e("qaForm").onsubmit = async (r) => {
    r.preventDefault();
    const u = c == null ? void 0 : c.topic_id, g = e("qaQuestion").value.trim();
    if (!(!u || !g || mi.has(u))) {
      mi.add(u), e("qaSubmit").disabled = !0, e("qaStatus").textContent = i("正在查找已核查片段并核对回答…");
      try {
        await ne("/api/topics/" + u + "/qa", "POST", { question: g, budget: e("qaBudget").value, ...U != null && U.version_id ? { version_id: U.version_id } : U != null && U.document_id ? { document_id: U.document_id } : {} }), (c == null ? void 0 : c.topic_id) === u && (e("qaQuestion").value = "", e("qaStatus").textContent = i("问答已保存。"));
      } catch (y) {
        (c == null ? void 0 : c.topic_id) === u && (e("qaStatus").textContent = y.message);
      } finally {
        if (mi.delete(u), (c == null ? void 0 : c.topic_id) === u) {
          e("qaSubmit").disabled = !1;
          try {
            await Yi();
          } catch (y) {
            e("qaStatus").textContent = y.message;
          }
        }
      }
    }
  };
  function Ja(r) {
    const u = e("reviewItems");
    u.replaceChildren(h("p", null, r.name));
    for (const R of vt(r)) u.append(h("p", "v-warn", R));
    for (const R of r.questions) {
      const T = h("section", "review-question");
      T.append(h("h3", null, R.text), h("p", null, i("相关性依据：") + R.relevance_criteria), h("p", null, i("决定性条件：") + ((R.requirements || []).join(i("；")) || i("无"))), h("p", null, i("阅读优先项：") + ((R.priority || []).join(i("；")) || i("无")))), u.append(T);
    }
    for (const R of r.scope_contracts || []) u.append(h("p", "note", R.rq_id + i(" · 中心概念 · ") + R.central_concept + i(" · 排除家族 · ") + ((R.excluded_families || []).join(i("、")) || i("无"))));
    const g = (r.queries || []).map((R) => (Array.isArray(R) ? [R] : R.term_groups || []).map((T) => "(" + T.join(" OR ") + ")").join(" AND "));
    u.append(h("p", null, i("检索词：") + (g.join(i("；")) || i("无"))));
    const y = r.pending_confirmations || [], C = [];
    for (const R of y) {
      const T = h("fieldset"), k = h("input"), $ = [];
      T.append(h("legend", null, R)), k.hidden = !0, k.placeholder = i("填写回答"), k.maxLength = 300, k.setAttribute("aria-label", i("其他回答"));
      for (const K of [i("确认"), i("否认"), i("其他回答")]) {
        const J = h("label", "choice"), L = h("input");
        L.type = "radio", L.name = "answer" + C.length, L.value = K, L.required = !0, L.onchange = () => {
          k.hidden = K !== i("其他回答"), k.required = !k.hidden, k.hidden || k.focus();
        }, J.append(L, document.createTextNode(K)), T.append(J), $.push(L);
      }
      const Y = Object.hasOwn(ce, R) ? ce[R] : null;
      if (Y) {
        for (const K of $) K.checked = K.value === Y.choice;
        k.value = Y.text, k.hidden = Y.choice !== i("其他回答"), k.required = !k.hidden;
      }
      T.oninput = () => {
        var K;
        ce = { ...ce, [R]: { choice: (K = $.find((J) => J.checked)) == null ? void 0 : K.value, text: k.value } }, ve();
      }, T.append(k), u.append(T), C.push({ question: R, choices: $, answer: k });
    }
    y.length || u.append(h("p", null, i("当前配置没有待确认项。"))), e("reviewCost").textContent = (r.interval_minutes ? i("持续监测：每 ") + r.interval_minutes + i(" 分钟运行一轮，保存后生效。") : i("单次运行。")) + i("每轮费用上限 $") + r.max_cost, e("reviewDialog").showModal(), e("revise").onclick = () => e("reviewDialog").close(), e("reviewForm").onsubmit = async (R) => {
      R.preventDefault();
      const T = R.submitter;
      T.disabled = !0, C.length && (r.clarifications = C.map(({ question: k, choices: $, answer: Y }) => {
        const K = $.find((J) => J.checked).value;
        return { question: k, answer: K === i("其他回答") ? Y.value.trim() : K };
      })), r.pending_confirmations = [];
      try {
        await D(r, T.value === "start");
      } catch (k) {
        e("message").textContent = k.message;
      } finally {
        T.disabled = !1, e("reviewDialog").close();
      }
    };
  }
  let sn;
  async function lo() {
    const r = await ne("/api/model-settings");
    e("modelUrl").value = r.url || "", e("modelName").value = r.name || "", e("modelKey").value = "", e("modelInputRate").value = r.input_rate ?? "", e("modelOutputRate").value = r.output_rate ?? "", e("modelStatus").textContent = r.source === "environment" ? i("当前使用环境变量；首次在此保存时请输入密钥。") : r.configured ? i("已保存；连接尚未测试。") : i("尚未配置模型。");
  }
  e("modelForm").onsubmit = async (r) => {
    r.preventDefault();
    const u = r.submitter;
    u.disabled = !0;
    try {
      await ne("/api/model-settings", "PUT", { url: e("modelUrl").value, name: e("modelName").value, api_key: e("modelKey").value, input_rate: e("modelInputRate").value, output_rate: e("modelOutputRate").value }), e("modelKey").value = "", e("modelStatus").textContent = i("已保存；连接尚未测试。");
    } catch (g) {
      e("modelStatus").textContent = g.message;
    } finally {
      u.disabled = !1;
    }
  }, e("clearModel").onclick = X(async () => {
    await ne("/api/model-settings", "DELETE", {}), await lo(), e("modelStatus").textContent = i("工作区配置已清除；若有环境配置将继续使用。");
  });
  function Zi() {
    const r = sn.nickname || sn.email;
    e("displayName").textContent = r, e("accountMenuButton").title = r, e("avatar").textContent = Array.from(r)[0].toLocaleUpperCase(), e("profileEmail").value = sn.email;
    for (const u of ["nickname", "affiliation", "interests"]) e(u).value = sn[u];
  }
  function es() {
    e("accountMenu").hidden = !0, e("accountMenuButton").setAttribute("aria-expanded", "false");
  }
  e("accountMenuButton").onclick = () => {
    const r = e("accountMenu");
    r.hidden = !r.hidden, e("accountMenuButton").setAttribute("aria-expanded", String(!r.hidden));
  }, document.addEventListener("click", (r) => {
    r.target.closest(".account-box") || es();
  }), document.addEventListener("keydown", (r) => {
    r.key === "Escape" && !e("accountMenu").hidden && (es(), e("accountMenuButton").focus());
  }), e("openPassword").onclick = () => {
    e("message").textContent = "", e("passwordDialog").showModal();
  }, e("cancelPassword").onclick = () => e("passwordDialog").close(), e("passwordDialog").onclose = () => {
    e("passwordForm").reset(), e("passwordStatus").textContent = "";
  }, e("passwordDialog").oncancel = (r) => {
    e("cancelPassword").disabled && r.preventDefault();
  }, e("passwordForm").onsubmit = async (r) => {
    r.preventDefault();
    const u = r.currentTarget, g = r.submitter, y = e("passwordStatus"), { current_password: C, new_password: R, confirmation: T } = Object.fromEntries(new FormData(u));
    if (R !== T) {
      y.textContent = i("两次输入的新密码不一致"), u.elements.confirmation.focus();
      return;
    }
    g.disabled = !0, e("cancelPassword").disabled = !0;
    try {
      await ne("/api/account/password", "PUT", { current_password: C, new_password: R }), e("passwordDialog").close(), e("message").textContent = i("密码已更新");
    } catch (k) {
      y.textContent = k.message;
    } finally {
      g.disabled = !1, e("cancelPassword").disabled = !1;
    }
  }, e("profileForm").onsubmit = async (r) => {
    r.preventDefault();
    try {
      sn = await ne("/api/account/profile", "PUT", { nickname: e("nickname").value, affiliation: e("affiliation").value, interests: e("interests").value }), Zi(), e("message").textContent = i("资料已保存");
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
      await ne("/api/account", "DELETE", { password: e("deletionPassword").value }), Ze(), location.replace("/login");
    } catch (g) {
      e("deletionError").textContent = g.message;
    } finally {
      u.disabled = !1;
    }
  };
  let gi = !1, ts = !1;
  function co(r, u = !0) {
    const g = r ? "/register" : "/login";
    u && location.pathname !== g && ln.push(g + location.search), Xi = r, e("accountError").textContent = "", e("accountSwitch").textContent = i(r ? "返回登录" : "注册"), e("accountTitle").textContent = i(r ? "注册" : "登录"), e("accountHint").textContent = r ? gi ? "" : i("注册后可管理本机已有的课题与资料。") : gi ? "" : i("首次使用？请选择注册创建工作区账号。"), e("password").autocomplete = r ? "new-password" : "current-password", e("accountSubmit").textContent = i(r ? "注册并进入" : "登录"), e("accountSubmit").disabled = r && gi;
  }
  e("accountSwitch").onclick = () => co(!Xi);
  async function za() {
    const r = location.pathname, u = r.match(/^\/topics\/([^/]+)\/(edit|overview|monitor|library\/(papers|notes|qa|meetings))$/);
    if (u && _.some((g) => g.topic_id === u[1])) {
      await De(u[1], u[2] === "edit" ? "editor" : u[2] === "overview" ? "overview" : u[2] === "monitor" ? "monitor" : "collection", u[3] || "papers", !1);
      return;
    }
    if (r === "/topics/new") {
      await De("", "editor", "papers", !1);
      return;
    }
    if (r === "/settings") {
      kt("settings", !1);
      return;
    }
    if (r === "/library") {
      kt("collections", !1);
      return;
    }
    if (r === "/monitor") {
      await De("", "monitor", "papers", !1);
      return;
    }
    r !== "/home" && await ln.replace("/home"), kt("home", !1);
  }
  async function ns() {
    e("passwordDialog").open && e("passwordDialog").close(), e("deletionDialog").open && e("deletionDialog").close(), e("reviewDialog").open && e("reviewDialog").close();
    const r = await ne("/api/account/status");
    gi = r.registered, e("shell").hidden = !r.authenticated, e("auth").hidden = r.authenticated;
    const u = ["/login", "/register"].includes(location.pathname);
    if (r.authenticated) {
      if (u) {
        const g = new URLSearchParams(location.search).get("next");
        await ln.replace(g && /^\/(settings|home|monitor|library|topics\/[a-z0-9/-]+)$/.test(g) ? g : "/home");
      }
      e("accountSettings").hidden = !!r.local_mode, e("logout").hidden = !!r.local_mode, sn = r.local_mode ? { email: i("本地工作区"), nickname: "", affiliation: "", interests: "" } : await ne("/api/account/profile"), Zi(), await yt(), await za();
      return;
    }
    u || await ln.replace("/login" + (location.pathname === "/" ? "" : "?next=" + encodeURIComponent(location.pathname))), co(location.pathname === "/register", !1);
  }
  let uo = Promise.resolve();
  window.addEventListener("popstate", () => {
    uo = uo.then(ns).catch((r) => {
      e("message").textContent = r.message;
    });
  }), e("accountForm").onsubmit = async (r) => {
    r.preventDefault(), e("accountSubmit").disabled = !0;
    try {
      await ne("/api/account/" + (Xi ? "register" : "login"), "POST", { email: e("email").value, password: e("password").value }), e("password").value = "", await ns();
    } catch (u) {
      e("accountError").textContent = u.message;
    } finally {
      e("accountSubmit").disabled = !1;
    }
  }, e("logout").onclick = X(async () => {
    ts = !0;
    try {
      await ne("/api/account/logout", "POST", {}), Ze(), location.replace("/login");
    } catch (r) {
      throw ts = !1, r;
    }
  }), ns().catch((r) => {
    document.body.textContent = i("工作台加载失败：") + r.message;
  });
}
async function hm() {
  const e = ui({ render: () => wt($a) });
  e.use(ln), await ln.isReady(), e.mount("#app"), await Vi(), pm();
}
hm();
