import React, {useEffect, useState} from 'react';
import {Image, Platform, ScrollView, TextInput, useWindowDimensions, View} from 'react-native';
import {C, F} from './theme';
import {IMG} from './img';
import {Btn, Chip, Ic, row, Sim, T, Tap} from './ui';
import {useApp} from './store';
import {byId, CATS, CITIES, Make, fmt, fmtSAR, forMake, greeting, MAKES, MAX_QTY, offers, priceOf, Product, PRODUCTS, search, STATUS_AR, totals, validEmail, validName, validPhone} from './logic';

export type Nav = {go: (n: string, p?: any) => void; back: () => void};
const shadow = {shadowColor: '#0B2A63', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: {width: 0, height: 6}, elevation: 3};

function Cloud({h = 460}: {h?: number}) {
  return <Image source={IMG.cloud} resizeMode="cover" style={{position: 'absolute', top: 0, left: 0, right: 0, height: h, width: '100%'}} />;
}
/** Plain-text wordmark (the reference's custom logo is not reproduced). */
const Mark = ({size = 44, color = C.navy}: {size?: number; color?: string}) => <T style={{fontFamily: F.bold, fontSize: size, color, textAlign: 'center', letterSpacing: size * 0.08, writingDirection: 'ltr'}}>TNC</T>;

export function Splash({go, p}: Nav & {p?: {hold?: boolean}}) {
  const {d} = useApp();
  useEffect(() => { if (p?.hold) return undefined; const t = setTimeout(() => go(d.user ? 'home' : d.seen ? 'welcome' : 'onboard'), 1800); return () => clearTimeout(t); }, []); // eslint-disable-line
  return (
    <View style={{flex: 1, backgroundColor: C.white, justifyContent: 'center', alignItems: 'center'}}>
      <Cloud h={900} />
      <Mark size={52} />
      <T style={{fontSize: 11, color: C.navy, textAlign: 'center', marginTop: 6, letterSpacing: 1, fontFamily: F.med}}>لقطع غيار السيارات</T>
      <T style={{position: 'absolute', bottom: 34, fontSize: 11, color: C.greyText, textAlign: 'center'}}>رقم الإصدار 1.0</T>
    </View>
  );
}

const SLIDES = [
  {img: 'ob1' as const, t: 'قطع غيار سيارتك في مكان واحد مخصص لذلك', s: 'حيث تلتقي الجودة بالسعر والتخفيضات.'},
  {img: 'ob2' as const, t: 'ابحث بحسب سيارتك', s: 'اختر الماركة والموديل لتظهر لك القطع المناسبة فقط.'},
  {img: 'ob3' as const, t: 'أضف إلى السلة وتتبع طلباتك', s: 'سلة وطلبات محلية على هذا الجهاز، بلا دفع حقيقي.'},
];
export function Onboard({go}: Nav) {
  const {markSeen} = useApp(); const [i, setI] = useState(0); const {height} = useWindowDimensions(); const s = SLIDES[i];
  const done = () => { markSeen(); go('welcome'); };
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Image source={IMG[s.img]} resizeMode="cover" style={{width: '100%', height: height * 0.58}} />
      <View style={{flex: 1, marginTop: -28, backgroundColor: C.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingTop: 28}}>
        <T style={{fontFamily: F.bold, fontSize: 22, lineHeight: 34}}>{s.t}</T>
        <T style={{color: C.greyText, fontSize: 14, marginTop: 8, lineHeight: 22}}>{s.s}</T>
        <View style={{flex: 1}} />
        <View style={{...row, justifyContent: 'space-between', marginBottom: 10}}>
          <View style={{...row, gap: 6}}>{SLIDES.map((_, k) => <View key={k} style={{height: 6, width: k === i ? 22 : 6, borderRadius: 3, backgroundColor: k === i ? C.navy : C.grey}} />)}</View>
          <Tap onPress={done} accessibilityRole="button"><T style={{color: C.greyText, fontFamily: F.med}}>تخطي</T></Tap>
        </View>
        <Btn label={i < SLIDES.length - 1 ? 'التالي' : 'ابدأ'} onPress={() => (i < SLIDES.length - 1 ? setI(i + 1) : done())} />
      </View>
    </View>
  );
}

const inp = {height: 52, borderRadius: 14, backgroundColor: C.grey, paddingHorizontal: 16, fontFamily: F.reg, fontSize: 15, color: C.navy, textAlign: 'right' as const};
const Back = ({back}: {back: () => void}) => (
  <Tap onPress={back} accessibilityRole="button" accessibilityLabel="رجوع" style={{width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-end'}}><Ic n="back" s={20} style={{transform: [{rotate: '180deg'}]}} /></Tap>
);
const Label = ({children}: {children: string}) => <T style={{fontFamily: F.med, marginTop: 14, marginBottom: 6}}>{children}</T>;
const Err = ({m}: {m: string}) => (m ? <T accessibilityRole="alert" style={{color: C.red, marginTop: 10, fontFamily: F.med}}>{m}</T> : null);

export function Welcome({go}: Nav) {
  const {height} = useWindowDimensions(); const [msg, setMsg] = useState('');
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Image source={IMG.ob1} resizeMode="cover" style={{width: '100%', height: height * 0.5}} />
      <View style={{flex: 1, marginTop: -30, backgroundColor: C.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 22}}>
        <T style={{fontFamily: F.bold, fontSize: 19, lineHeight: 30}}>أهلاً بك في عالم قطع غيار السيارات، كل المركبات في مكان واحد</T>
        <T style={{color: C.greyText, fontSize: 13, marginTop: 6}}>حيث تلتقي الجودة بالسعر والتخفيضات</T>
        <View style={{height: 18}} />
        <Btn label="تسجيل بواسطة الهاتف" icon="phone" onPress={() => go('signin', {via: 'phone'})} />
        <Btn label="تسجيل بواسطة الإيميل" icon="mail" bg={C.grey} color={C.navy} style={{marginTop: 10}} onPress={() => go('signin', {via: 'email'})} />
        <T style={{textAlign: 'center', color: C.greyText, marginVertical: 12, fontSize: 12}}>أو بواسطة</T>
        <View style={{...row, gap: 10}}>
          <Btn label="آبل" bg={C.grey} color={C.navy} style={{flex: 1}} onPress={() => setMsg('الدخول عبر آبل غير متاح حالياً.')} />
          <Btn label="جوجل" bg={C.grey} color={C.navy} style={{flex: 1}} onPress={() => setMsg('الدخول عبر جوجل غير متاح حالياً.')} />
        </View>
        {msg ? <T accessibilityRole="alert" style={{color: C.greyText, fontSize: 12, marginTop: 10, textAlign: 'center'}}>{msg}</T> : null}
        <View style={{flex: 1}} />
        <Tap onPress={() => go('server')} accessibilityRole="button" accessibilityLabel="إعدادات الخادم" style={{alignSelf: 'center', padding: 8}}><T style={{color: C.greyText, fontSize: 12}}>إعدادات الخادم</T></Tap>
      </View>
    </View>
  );
}

export function SignIn({go, back, p}: Nav & {p?: {via: 'phone' | 'email'}}) {
  const {signIn, signUp} = useApp(); const via = p?.via ?? 'phone'; const [mode, setMode] = useState<'new' | 'old'>('new');
  const [name, setName] = useState(''); const [contact, setContact] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (mode === 'new' && !validName(name)) return setErr('اكتب اسمك (حرفان على الأقل).');
    if (via === 'phone' ? !validPhone(contact) : !validEmail(contact)) return setErr(via === 'phone' ? 'اكتب رقم جوال سعودي صحيح يبدأ بـ 05 (10 أرقام).' : 'اكتب بريداً إلكترونياً صحيحاً.');
    if (pw.length < 8) return setErr('كلمة المرور 8 أحرف على الأقل.');
    setBusy(true); const e = mode === 'new' ? await signUp({name: name.trim(), via, contact: contact.trim(), password: pw}) : await signIn(contact.trim(), pw); setBusy(false);
    if (e) return setErr(e); go('home');
  };
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={320} />
      <ScrollView contentContainerStyle={{padding: 22, paddingTop: 54, flexGrow: 1}} keyboardShouldPersistTaps="handled">
        <Back back={back} />
        <T style={{fontFamily: F.bold, fontSize: 24, marginTop: 20}}>{mode === 'new' ? 'إنشاء حساب' : 'تسجيل الدخول'}</T>
        <T style={{color: C.greyText, marginTop: 4}}>{via === 'phone' ? 'بواسطة رقم الجوال' : 'بواسطة البريد الإلكتروني'}</T>
        {mode === 'new' ? (<><Label>الاسم</Label><TextInput value={name} onChangeText={t => { setName(t); setErr(''); }} placeholder="مثال: محمد" placeholderTextColor={C.greyText} style={inp} accessibilityLabel="الاسم" /></>) : null}
        <Label>{via === 'phone' ? 'رقم الجوال' : 'البريد الإلكتروني'}</Label>
        <TextInput value={contact} onChangeText={t => { setContact(t); setErr(''); }} placeholder={via === 'phone' ? '05xxxxxxxx' : 'name@example.com'} placeholderTextColor={C.greyText} keyboardType={via === 'phone' ? 'phone-pad' : 'email-address'} autoCapitalize="none" style={{...inp, textAlign: 'left'}} accessibilityLabel="بيانات التواصل" />
        <Label>كلمة المرور</Label>
        <TextInput value={pw} onChangeText={t => { setPw(t); setErr(''); }} placeholder="8 أحرف على الأقل" placeholderTextColor={C.greyText} secureTextEntry autoCapitalize="none" style={{...inp, textAlign: 'left'}} accessibilityLabel="كلمة المرور" />
        <Err m={err} />
        <View style={{height: 18}} />
        <Btn label={busy ? '...' : 'متابعة'} disabled={busy} onPress={submit} />
        <Tap onPress={() => { setMode(mode === 'new' ? 'old' : 'new'); setErr(''); }} accessibilityRole="button" accessibilityLabel={mode === 'new' ? 'لدي حساب' : 'إنشاء حساب جديد'} style={{alignSelf: 'center', padding: 12}}><T style={{color: C.navy2, fontFamily: F.med}}>{mode === 'new' ? 'لدي حساب بالفعل' : 'إنشاء حساب جديد'}</T></Tap>
      </ScrollView>
    </View>
  );
}

export function Server({back}: Nav) {
  const {d, setServer, ping} = useApp(); const [url, setUrl] = useState(d.server); const [msg, setMsg] = useState<{t: string; ok: boolean} | null>(null);
  const save = async () => { const e = setServer(url); if (e) return setMsg({t: e, ok: false}); const p = await ping(); setMsg(p ? {t: p, ok: false} : {t: 'تم الاتصال بالخادم.', ok: true}); };
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={260} />
      <ScrollView contentContainerStyle={{padding: 22, paddingTop: 54}} keyboardShouldPersistTaps="handled">
        <Back back={back} />
        <T style={{fontFamily: F.bold, fontSize: 24, marginTop: 20}}>إعدادات الخادم</T>
        <T style={{color: C.greyText, marginTop: 6, lineHeight: 22}}>أدخل عنوان خادم TNC الذي يعمل عليه التطبيق. يجب أن يبدأ بـ https:// في النسخة الإنتاجية.</T>
        <Label>عنوان الخادم</Label>
        <TextInput value={url} onChangeText={t => { setUrl(t); setMsg(null); }} autoCapitalize="none" style={{...inp, textAlign: 'left'}} accessibilityLabel="عنوان الخادم" />
        {msg ? <T accessibilityRole="alert" style={{color: msg.ok ? C.green : C.red, marginTop: 10, fontFamily: F.med}}>{msg.t}</T> : null}
        <View style={{height: 18}} />
        <Btn label="حفظ واختبار الاتصال" onPress={save} />
      </ScrollView>
    </View>
  );
}

/* ---------- shared ---------- */
function Nav4({cur, go}: {cur: string; go: Nav['go']}) {
  const {d} = useApp(); const n = d.cart.reduce((a, l) => a + l.qty, 0);
  const items = [{k: 'home', i: 'home', l: 'الرئيسية'}, {k: 'cats', i: 'grid', l: 'الأقسام'}, {k: 'cart', i: 'cart', l: 'السلة'}, {k: 'profile', i: 'user', l: 'حسابي'}];
  return (
    <View style={{position: 'absolute', bottom: 18, left: 18, right: 18, height: 60, borderRadius: 30, backgroundColor: C.navy, ...row, justifyContent: 'space-between', paddingHorizontal: 8, ...shadow}} accessibilityRole="tablist">
      {items.map(it => {
        const on = it.k === cur;
        return (
          <Tap key={it.k} onPress={() => go(it.k)} accessibilityRole="tab" accessibilityLabel={it.l} accessibilityState={{selected: on}} style={{height: 44, minWidth: 44, borderRadius: 22, backgroundColor: on ? '#fff' : 'rgba(255,255,255,0.1)', ...row, justifyContent: 'center', gap: 8, paddingHorizontal: on ? 18 : 12, marginHorizontal: 3}}>
            <Ic n={it.i} c={on ? 'k' : 'w'} s={20} />
            {on ? <T style={{fontFamily: F.semi, fontSize: 13}}>{it.l}</T> : null}
            {it.k === 'cart' && n > 0 ? <View style={{position: 'absolute', top: -4, left: -2, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center'}}><T style={{color: '#fff', fontSize: 10, textAlign: 'center', fontFamily: F.bold}}>{n}</T></View> : null}
          </Tap>
        );
      })}
    </View>
  );
}

function ProductImg({p, h}: {p: Product; h: number}) {
  return <Image source={IMG[p.img]} resizeMode="contain" style={{width: '100%', height: h, ...(p.img === 'disc' ? {borderRadius: 14} : {})}} />;
}
function Card({p, onPress, w = 170}: {p: Product; onPress: () => void; w?: number}) {
  const {d} = useApp(); const mk = MAKES.find(m => m.id === d.car.make)!;
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={p.ar} style={{width: w, backgroundColor: '#fff', borderRadius: 18, padding: 8, ...shadow}}>
      <View style={{height: 112, borderRadius: 14, backgroundColor: '#EDF2F7', overflow: 'hidden', padding: 6}}>
        <ProductImg p={p} h={100} />
        {p.discountPct > 0 ? <View style={{position: 'absolute', top: 6, right: 6, backgroundColor: C.red, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 1}}><T style={{color: '#fff', fontSize: 11, fontFamily: F.bold, textAlign: 'center'}}>{p.discountPct}%</T></View> : null}
        {p.original ? <View style={{position: 'absolute', bottom: 6, right: 6, backgroundColor: C.greenBg, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 1}}><T style={{color: C.green, fontSize: 10, fontFamily: F.med}}>قطعة أصلية</T></View> : null}
        {p.stock <= 0 ? <View style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center'} as any}><T style={{fontFamily: F.bold, color: C.navy}}>غير متوفر</T></View> : null}
      </View>
      <T style={{fontFamily: F.semi, fontSize: 14, marginTop: 8}} numberOfLines={1}>{p.ar}</T>
      <View style={{...row, gap: 8, marginTop: 2}}>
        <T style={{fontFamily: F.bold, fontSize: 15}}>{fmtSAR(priceOf(p))}</T>
        {p.discountPct > 0 ? <T style={{color: C.greyText, fontSize: 11, textDecorationLine: 'line-through'}}>{fmt(p.oldPrice)}</T> : null}
      </View>
      <View style={{...row, gap: 6, marginTop: 6}}>
        <View style={{backgroundColor: C.grey, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2}}><T style={{fontSize: 10, color: C.greyText}}>{p.model}</T></View>
        {p.fits.includes(d.car.make) ? <View style={{backgroundColor: C.grey, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2}}><T style={{fontSize: 10, color: C.greyText}}>{mk.ar}</T></View> : null}
      </View>
    </Tap>
  );
}

/** Horizontal list that starts at the right edge and reads right-to-left (children are given in reading order). */
function HScroll({children, gap = 12, style}: {children: React.ReactNode[]; gap?: number; style?: any}) {
  const ref = React.useRef<any>(null);
  const items = React.Children.toArray(children).reverse();
  return (
    <ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false} style={style} onContentSizeChange={() => ref.current?.scrollToEnd({animated: false})} contentContainerStyle={{paddingHorizontal: 18, gap, paddingBottom: 10}}>
      {items}
    </ScrollView>
  );
}
const Sec = ({sub, title, flame}: {sub: string; title: string; flame?: boolean}) => (
  <View style={{marginTop: 22, marginBottom: 10}}>
    <T style={{color: C.greyText, fontSize: 11}}>{sub}</T>
    <View style={{...row, gap: 6, marginTop: 2}}><T style={{fontFamily: F.bold, fontSize: 19}}>{title}</T>{flame ? <Image source={IMG.i_flame_k} style={{width: 20, height: 20, tintColor: C.red}} /> : null}</View>
  </View>
);

/* ---------- Home ---------- */
export function Home({go}: Nav) {
  const {d, now, add} = useApp(); const [q, setQ] = useState(''); const [tab, setTab] = useState<'explore' | 'you'>('explore'); const [mk, setMk] = useState(d.car.make);
  const found = q.trim() ? search(q) : null; const first = d.user?.name.split(' ')[0] ?? '';
  const list = tab === 'you' ? forMake(d.car.make).filter(p => p.stock > 0) : offers();
  void add;
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud />
      <ScrollView contentContainerStyle={{paddingTop: 52, paddingBottom: 124}} showsVerticalScrollIndicator={false}>
        <View style={{paddingHorizontal: 18}}>
          <View style={{...row, justifyContent: 'space-between'}}>
            <View style={{...row, gap: 10}}>
              <View style={{width: 46, height: 46, borderRadius: 23, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center'}} accessibilityLabel="الصورة الشخصية"><T style={{color: '#fff', fontFamily: F.bold, fontSize: 18, textAlign: 'center'}}>{first.slice(0, 1)}</T></View>
              <View>
                <T style={{fontFamily: F.bold, fontSize: 14}}>{greeting(now.getHours())}، {first}</T>
                <Tap onPress={() => go('car')} accessibilityRole="button" accessibilityLabel="اختيار السيارة" style={{...row, gap: 4, marginTop: 2}}><T style={{fontSize: 12, color: C.navy2}}>{d.car.label}</T><Ic n="chev" s={14} /></Tap>
              </View>
            </View>
            <View style={{...row, gap: 8}}>
              <Tap onPress={() => go('cart')} accessibilityRole="button" accessibilityLabel="السلة" style={{width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center'}}><Ic n="cart" s={20} /></Tap>
              <Tap onPress={() => go('notifs')} accessibilityRole="button" accessibilityLabel="التنبيهات" style={{width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center'}}><Ic n="bell" s={20} />{d.orders.length ? <View style={{position: 'absolute', top: 9, right: 11, width: 7, height: 7, borderRadius: 4, backgroundColor: C.red}} /> : null}</Tap>
            </View>
          </View>
          <View style={{...row, gap: 10, marginTop: 18}}>
            <Chip label="استكشف" on={tab === 'explore'} onPress={() => setTab('explore')} />
            <Chip label="مقترحة لك" on={tab === 'you'} onPress={() => setTab('you')} />
            <View style={{flex: 1, ...row, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 12, gap: 8}}>
              <Ic n="search" c="g" s={18} />
              <TextInput value={q} onChangeText={setQ} placeholder="البحث" placeholderTextColor={C.greyText} style={{flex: 1, fontFamily: F.reg, fontSize: 13, color: C.navy, textAlign: 'right', padding: 0}} accessibilityLabel="بحث" />
            </View>
          </View>
          {found ? (
            <View>
              <Sec sub="نتائج البحث" title={found.length ? `${found.length} نتيجة` : 'لا توجد نتائج'} />
              <View style={{...row, flexWrap: 'wrap', gap: 12}}>{found.map(p => <Card key={p.id} p={p} onPress={() => go('product', {id: p.id})} w={165} />)}</View>
            </View>
          ) : (
            <>
              <Sec sub={tab === 'you' ? 'مناسبة لسيارتك' : 'تخفيضات على القطع'} title={tab === 'you' ? 'قطع تناسب سيارتك' : 'خصومات الأسبوع'} flame={tab !== 'you'} />
            </>
          )}
        </View>
        {!found ? (
          <>
            <HScroll>
              {list.map(p => <Card key={p.id} p={p} onPress={() => go('product', {id: p.id})} />)}
            </HScroll>
            <View style={{paddingHorizontal: 18}}>
              <Sec sub="تخفيضات على القطع" title="اختر ماركة سيارتك" />
            </View>
            <HScroll>
              {MAKES.map(m => (
                <Tap key={m.id} onPress={() => setMk(m.id)} accessibilityRole="button" accessibilityLabel={m.ar} style={{width: 76, height: 76, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: mk === m.id ? 1.5 : 0, borderColor: C.navy, ...shadow}}>
                  <View style={{width: 36, height: 36, borderRadius: 18, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center'}}><T style={{color: '#fff', fontFamily: F.bold, textAlign: 'center', writingDirection: 'ltr'}}>{m.mono}</T></View>
                  <T style={{fontSize: 10, marginTop: 4, color: C.navy2}} numberOfLines={1}>{m.ar}</T>
                </Tap>
              ))}
            </HScroll>
            <View style={{paddingHorizontal: 18, marginTop: 18}}>
              <Tap onPress={() => go('quote')} accessibilityRole="button" accessibilityLabel="تسعير قطعة" style={{height: 92, borderRadius: 18, backgroundColor: C.navy, ...row, overflow: 'hidden', paddingHorizontal: 18}}>
                <View style={{flex: 1}}>
                  <T style={{color: '#fff', fontFamily: F.bold, fontSize: 14, lineHeight: 22}}>عندك منتج ما تعرف سعره؟</T>
                  <T style={{color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2}}>نساعدك في تسعير المنتج</T>
                </View>
                <Image source={IMG.promo} resizeMode="contain" style={{width: 130, height: 58, opacity: 0.9}} />
              </Tap>
              <Sec sub="قطع كل ماركة في مكان واحد" title="كل الأقسام" />
            </View>
            <HScroll>
              {MAKES.map(m => <Chip key={m.id} label={m.ar} on={mk === m.id} onPress={() => setMk(m.id)} />)}
            </HScroll>
            <HScroll style={{marginTop: 14}}>
              {forMake(mk).map(p => <Card key={p.id} p={p} onPress={() => go('product', {id: p.id})} />)}
            </HScroll>
          </>
        ) : null}
      </ScrollView>
      <Nav4 cur="home" go={go} />
    </View>
  );
}

/* ---------- Categories (added screen) ---------- */
export function Cats({go}: Nav) {
  const [c, setC] = useState<Product['cat'] | 'all'>('all'); const list = PRODUCTS.filter(p => c === 'all' || p.cat === c);
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={260} />
      <ScrollView contentContainerStyle={{padding: 18, paddingTop: 56, paddingBottom: 124}}>
        <T style={{fontFamily: F.bold, fontSize: 24}}>الأقسام</T>
        <HScroll style={{marginVertical: 14}}>
          <Chip label="الكل" on={c === 'all'} onPress={() => setC('all')} />
          {CATS.map(k => <Chip key={k.id} label={k.ar} on={c === k.id} onPress={() => setC(k.id)} />)}
        </HScroll>
        <View style={{...row, flexWrap: 'wrap', gap: 12}}>{list.map(p => <Card key={p.id} p={p} w={165} onPress={() => go('product', {id: p.id})} />)}</View>
      </ScrollView>
      <Nav4 cur="cats" go={go} />
    </View>
  );
}

/* ---------- Product (added screen) ---------- */
export function ProductScreen({go, back, p: prm}: Nav & {p?: {id: string}}) {
  const {add, d, toggleFav} = useApp(); const p = byId(prm?.id ?? '') ?? PRODUCTS[0]; const [msg, setMsg] = useState<{t: string; ok: boolean} | null>(null);
  const inCart = d.cart.find(l => l.id === p.id)?.qty ?? 0; const fav = d.favs.includes(p.id);
  const doAdd = async () => { const e = await add(p.id); setMsg(e === 'out' ? {t: 'هذه القطعة غير متوفرة.', ok: false} : e === 'limit' ? {t: `الحد الأقصى ${Math.min(MAX_QTY, p.stock)} قطع لهذا الصنف.`, ok: false} : e ? {t: e, ok: false} : {t: 'تمت الإضافة إلى السلة.', ok: true}); };
  const doFav = async () => { const e = await toggleFav(p.id); setMsg(e ? {t: e, ok: false} : null); };
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={380} />
      <ScrollView contentContainerStyle={{padding: 18, paddingTop: 54, paddingBottom: 40}}>
        <Back back={back} />
        <View style={{height: 250, borderRadius: 24, backgroundColor: '#EDF2F7', marginTop: 14, padding: 14, overflow: 'hidden'}}><ProductImg p={p} h={220} /></View>
        <View style={{...row, justifyContent: 'space-between', marginTop: 16}}>
          <T style={{fontFamily: F.bold, fontSize: 22, flex: 1}}>{p.ar}</T>
          {p.discountPct > 0 ? <View style={{backgroundColor: C.red, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 2}}><T style={{color: '#fff', fontFamily: F.bold, textAlign: 'center'}}>{p.discountPct}%</T></View> : null}
        </View>
        <View style={{...row, gap: 10, marginTop: 6}}>
          <T style={{fontFamily: F.bold, fontSize: 22}}>{fmtSAR(priceOf(p))}</T>
          {p.discountPct > 0 ? <T style={{color: C.greyText, textDecorationLine: 'line-through'}}>{fmtSAR(p.oldPrice)}</T> : null}
        </View>
        <View style={{...row, gap: 8, marginTop: 12, flexWrap: 'wrap'}}>
          {p.original ? <View style={{backgroundColor: C.greenBg, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3}}><T style={{color: C.green, fontSize: 12, fontFamily: F.med}}>قطعة أصلية</T></View> : null}
          <View style={{backgroundColor: C.grey, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3}}><T style={{fontSize: 12, color: C.greyText}}>{p.stock > 0 ? `المتوفر ${p.stock}` : 'غير متوفر'}</T></View>
        </View>
        <T style={{fontFamily: F.semi, marginTop: 16}}>تناسب</T>
        <View style={{...row, gap: 6, marginTop: 6, flexWrap: 'wrap'}}>{p.fits.map(m => <View key={m} style={{backgroundColor: C.grey, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3}}><T style={{fontSize: 12, color: C.navy2}}>{MAKES.find(x => x.id === m)!.ar}</T></View>)}</View>
        {msg ? <T accessibilityRole="alert" style={{color: msg.ok ? C.green : C.red, fontFamily: F.med, marginTop: 10}}>{msg.t}</T> : null}
        <View style={{height: 14}} />
        <Btn label={p.stock <= 0 ? 'غير متوفر' : inCart ? `أضف مرة أخرى (في السلة ${inCart})` : 'أضف إلى السلة'} disabled={p.stock <= 0} onPress={doAdd} icon="cart" />
        <Btn label={fav ? 'إزالة من المفضلة' : 'أضف إلى المفضلة'} bg={C.grey} color={C.navy} style={{marginTop: 10}} onPress={doFav} />
        {inCart ? <Btn label="عرض السلة" bg={C.grey} color={C.navy} style={{marginTop: 10}} onPress={() => go('cart')} /> : null}
      </ScrollView>
    </View>
  );
}

export function Cart({go}: Nav) {
  const {d, qty, checkout} = useApp(); const t = totals(d.cart); const [method, setMethod] = useState<'cod' | 'card'>('cod'); const [sel, setSel] = useState<number | null>(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const addr = d.addresses.find(a => a.id === sel) ?? d.addresses[0];
  const change = async (id: string, q: number) => { const e = await qty(id, q); setErr(e ?? ''); };
  const place = async () => { if (!addr) return setErr('أضف عنوان التوصيل أولاً.'); setBusy(true); const r = await checkout(addr.id, method); setBusy(false); if (r.error) setErr(r.error); else go('orders', {fresh: r.id}); };
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={220} />
      <ScrollView contentContainerStyle={{padding: 18, paddingTop: 56, paddingBottom: 124}}>
        <T style={{fontFamily: F.bold, fontSize: 24}}>السلة</T>
        <View style={{height: 10}} />
        <Sim text="الأصناف والأسعار أمثلة على خادم تجريبي، ولا يوجد تاجر حقيقي: الطلب لن يُشحن ولن يُحصَّل." />
        {!d.cart.length ? (
          <View style={{alignItems: 'center', padding: 40}}><T style={{color: C.greyText, textAlign: 'center'}}>السلة فارغة. أضف قطعة من الرئيسية.</T><Btn label="تصفح القطع" style={{marginTop: 16, alignSelf: 'stretch'}} onPress={() => go('home')} /></View>
        ) : (
          <>
            {d.cart.map(l => {
              const p = byId(l.id)!;
              return (
                <View key={l.id} style={{...row, gap: 12, marginTop: 12, backgroundColor: '#fff', borderRadius: 18, padding: 10, ...shadow}}>
                  <View style={{width: 78, height: 78, borderRadius: 14, backgroundColor: '#EDF2F7', padding: 4, overflow: 'hidden'}}><ProductImg p={p} h={70} /></View>
                  <View style={{flex: 1}}>
                    <T style={{fontFamily: F.semi}} numberOfLines={1}>{p.ar}</T>
                    <T style={{fontFamily: F.bold, marginTop: 2}}>{fmtSAR(priceOf(p) * l.qty)}</T>
                    <View style={{...row, gap: 10, marginTop: 6}}>
                      <Tap accessibilityRole="button" accessibilityLabel="زيادة" onPress={() => change(l.id, l.qty + 1)} style={{width: 32, height: 32, borderRadius: 16, backgroundColor: C.grey, alignItems: 'center', justifyContent: 'center'}}><Ic n="plus" s={16} /></Tap>
                      <T style={{fontFamily: F.bold, minWidth: 20, textAlign: 'center'}}>{l.qty}</T>
                      <Tap accessibilityRole="button" accessibilityLabel="إنقاص" onPress={() => change(l.id, l.qty - 1)} style={{width: 32, height: 32, borderRadius: 16, backgroundColor: C.grey, alignItems: 'center', justifyContent: 'center'}}><Ic n={l.qty === 1 ? 'trash' : 'minus'} s={16} /></Tap>
                    </View>
                  </View>
                </View>
              );
            })}
            <View style={{marginTop: 16, backgroundColor: C.card, borderRadius: 18, padding: 14}}>
              <View style={{...row, justifyContent: 'space-between'}}><T style={{color: C.greyText}}>السعر قبل الخصم</T><T>{fmtSAR(t.list)}</T></View>
              <View style={{...row, justifyContent: 'space-between', marginTop: 6}}><T style={{color: C.greyText}}>الخصم</T><T style={{color: C.green}}>{t.saved ? '-' + fmtSAR(t.saved) : fmtSAR(0)}</T></View>
              <View style={{height: 1, backgroundColor: C.line, marginVertical: 10}} />
              <View style={{...row, justifyContent: 'space-between'}}><T style={{fontFamily: F.bold}}>الإجمالي ({t.count} قطع)</T><T style={{fontFamily: F.bold, fontSize: 17}}>{fmtSAR(t.pay)}</T></View>
            </View>
            <T style={{fontFamily: F.med, marginTop: 16, marginBottom: 8}}>عنوان التوصيل</T>
            {d.addresses.length ? <View style={{...row, flexWrap: 'wrap', gap: 8}}>{d.addresses.map(a => <Chip key={a.id} label={a.label} on={addr?.id === a.id} onPress={() => { setSel(a.id); setErr(''); }} />)}</View> : <T style={{color: C.greyText}}>لا توجد عناوين محفوظة.</T>}
            {addr ? <T style={{color: C.greyText, fontSize: 12, marginTop: 8}}>{addr.city}، {addr.line}</T> : null}
            <Btn label="إضافة عنوان" bg={C.grey} color={C.navy} style={{marginTop: 10}} onPress={() => go('address')} />
            <T style={{fontFamily: F.med, marginTop: 16, marginBottom: 8}}>طريقة الدفع</T>
            <View style={{...row, gap: 8, flexWrap: 'wrap'}}><Chip label="الدفع عند الاستلام" on={method === 'cod'} onPress={() => setMethod('cod')} /><Chip label="بطاقة (بوابة تجريبية)" on={method === 'card'} onPress={() => setMethod('card')} /></View>
            <T style={{color: C.greyText, fontSize: 12, marginTop: 6}}>{method === 'card' ? 'بوابة تجريبية: لا يتم أي خصم حقيقي ولا تُطلب بيانات بطاقة. ' : ''}الدفع بالبطاقة الحقيقية غير متاح.</T>
            <Err m={err} />
            <Btn label={busy ? '...' : 'تأكيد الطلب'} disabled={busy} style={{marginTop: 16}} onPress={place} />
          </>
        )}
      </ScrollView>
      <Nav4 cur="cart" go={go} />
    </View>
  );
}

export function AddressForm({back}: Nav) {
  const {addAddress} = useApp(); const [label, setLabel] = useState(''); const [city, setCity] = useState(CITIES[0]); const [line, setLine] = useState(''); const [phone, setPhone] = useState(''); const [err, setErr] = useState('');
  const save = async () => {
    if (label.trim().length < 2) return setErr('اكتب اسماً للعنوان.'); if (line.trim().length < 5) return setErr('اكتب العنوان بالتفصيل (5 أحرف على الأقل).'); if (!validPhone(phone)) return setErr('اكتب رقم جوال سعودي صحيح يبدأ بـ 05 (10 أرقام).');
    const e = await addAddress({label: label.trim(), city, line: line.trim(), phone: phone.replace(/\s/g, '')}); if (e) setErr(e); else back();
  };
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={220} />
      <ScrollView contentContainerStyle={{padding: 22, paddingTop: 54, paddingBottom: 40}} keyboardShouldPersistTaps="handled">
        <Back back={back} />
        <T style={{fontFamily: F.bold, fontSize: 24, marginTop: 16}}>عنوان جديد</T>
        <Label>اسم العنوان</Label><TextInput value={label} onChangeText={t => { setLabel(t); setErr(''); }} placeholder="مثال: البيت" placeholderTextColor={C.greyText} style={inp} accessibilityLabel="اسم العنوان" />
        <Label>المدينة</Label><View style={{...row, flexWrap: 'wrap', gap: 8}}>{CITIES.map(c => <Chip key={c} label={c} on={city === c} onPress={() => setCity(c)} />)}</View>
        <Label>العنوان بالتفصيل</Label><TextInput value={line} onChangeText={t => { setLine(t); setErr(''); }} placeholder="الحي، الشارع، رقم المبنى" placeholderTextColor={C.greyText} style={inp} accessibilityLabel="العنوان بالتفصيل" />
        <Label>رقم الجوال</Label><TextInput value={phone} onChangeText={t => { setPhone(t); setErr(''); }} placeholder="05xxxxxxxx" placeholderTextColor={C.greyText} keyboardType="phone-pad" style={{...inp, textAlign: 'left'}} accessibilityLabel="جوال العنوان" />
        <Err m={err} />
        <Btn label="حفظ العنوان" style={{marginTop: 18}} onPress={save} />
      </ScrollView>
    </View>
  );
}

export function Orders({back, p}: Nav & {p?: {fresh?: string}}) {
  const {d, cancelOrder} = useApp(); const [err, setErr] = useState('');
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={220} />
      <ScrollView contentContainerStyle={{padding: 18, paddingTop: 54, paddingBottom: 40}}>
        <Back back={back} />
        <T style={{fontFamily: F.bold, fontSize: 24, marginTop: 12}}>طلباتي</T>
        {p?.fresh ? <View style={{marginTop: 10, backgroundColor: C.greenBg, borderRadius: 12, padding: 12}} accessibilityRole="alert"><T style={{color: C.green, fontFamily: F.med}}>تم استلام الطلب {p.fresh} على الخادم التجريبي. الدفع عند الاستلام، ولن يُشحن شيء لأنه لا يوجد تاجر حقيقي.</T></View> : null}
        <Err m={err} />
        {!d.orders.length ? <T style={{color: C.greyText, marginTop: 24, textAlign: 'center'}}>لا توجد طلبات بعد.</T> : d.orders.map(o => (
          <View key={o.id} style={{marginTop: 12, backgroundColor: '#fff', borderRadius: 18, padding: 14, ...shadow}}>
            <View style={{...row, justifyContent: 'space-between'}}><T style={{fontFamily: F.bold, writingDirection: 'ltr'}}>{o.id}</T><View style={{backgroundColor: o.status === 'cancelled' ? C.grey : C.greenBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 1}}><T style={{fontSize: 11, color: o.status === 'cancelled' ? C.greyText : C.green}}>{STATUS_AR[o.status]}</T></View></View>
            {o.lines.map(l => <T key={l.id} style={{color: C.greyText, fontSize: 13, marginTop: 4}}>{byId(l.id)?.ar} × {l.qty}</T>)}
            <T style={{color: C.greyText, fontSize: 12, marginTop: 6}}>{o.city}، {o.line}</T>
            <View style={{...row, justifyContent: 'space-between', marginTop: 8}}><T style={{color: C.greyText, fontSize: 12}}>{o.method === 'test_card' ? 'بطاقة (بوابة تجريبية، بلا خصم حقيقي)' : 'الدفع عند الاستلام'}</T><T style={{fontFamily: F.bold}}>{fmtSAR(o.total)}</T></View>
            {o.status === 'received' ? <Btn label="إلغاء الطلب" bg={C.grey} color={C.navy} style={{marginTop: 10, height: 44}} onPress={async () => setErr((await cancelOrder(o.id)) ?? '')} /> : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

export function Favs({go, back}: Nav) {
  const {d} = useApp(); const list = d.favs.map(id => byId(id)).filter(Boolean) as Product[];
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={220} />
      <ScrollView contentContainerStyle={{padding: 18, paddingTop: 54, paddingBottom: 40}}>
        <Back back={back} />
        <T style={{fontFamily: F.bold, fontSize: 24, marginTop: 12}}>المفضلة</T>
        {!list.length ? <T style={{color: C.greyText, marginTop: 24, textAlign: 'center'}}>لا توجد قطع في المفضلة. افتح قطعة واضغط أضف إلى المفضلة.</T> : list.map(p => (
          <Tap key={p.id} onPress={() => go('product', {id: p.id})} accessibilityRole="button" accessibilityLabel={p.ar} style={{...row, gap: 12, marginTop: 12, backgroundColor: '#fff', borderRadius: 18, padding: 10, ...shadow}}>
            <View style={{width: 78, height: 78, borderRadius: 14, backgroundColor: '#EDF2F7', padding: 4, overflow: 'hidden'}}><ProductImg p={p} h={70} /></View>
            <View style={{flex: 1}}><T style={{fontFamily: F.semi}}>{p.ar}</T><T style={{fontFamily: F.bold, marginTop: 2}}>{fmtSAR(priceOf(p))}</T></View>
          </Tap>
        ))}
      </ScrollView>
    </View>
  );
}

export function Profile({go}: Nav) {
  const {d, signOut, removeAddress} = useApp(); const [err, setErr] = useState('');
  const card = {marginTop: 12, backgroundColor: C.card, borderRadius: 16, padding: 16} as const;
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={300} />
      <ScrollView contentContainerStyle={{padding: 18, paddingTop: 60, paddingBottom: 124}}>
        <View style={{...row, gap: 12}}>
          <View style={{width: 60, height: 60, borderRadius: 30, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center'}}><T style={{color: '#fff', fontFamily: F.bold, fontSize: 24, textAlign: 'center'}}>{d.user?.name.slice(0, 1)}</T></View>
          <View><T style={{fontFamily: F.bold, fontSize: 20}}>{d.user?.name}</T><T style={{color: C.greyText, fontSize: 13, writingDirection: 'ltr', textAlign: 'right'}}>{d.user?.contact}</T></View>
        </View>
        <Tap onPress={() => go('orders')} accessibilityRole="button" accessibilityLabel="طلباتي" style={{...card, marginTop: 22}}><T style={{fontFamily: F.semi}}>طلباتي ({d.orders.length})</T></Tap>
        <Tap onPress={() => go('favs')} accessibilityRole="button" accessibilityLabel="المفضلة" style={card}><T style={{fontFamily: F.semi}}>المفضلة ({d.favs.length})</T></Tap>
        <View style={card}>
          <T style={{fontFamily: F.semi, marginBottom: 6}}>عناويني</T>
          {!d.addresses.length ? <T style={{color: C.greyText, fontSize: 13}}>لا توجد عناوين.</T> : d.addresses.map(a => (
            <View key={a.id} style={{...row, justifyContent: 'space-between', marginTop: 8}}>
              <View style={{flex: 1}}><T style={{fontFamily: F.med}}>{a.label}</T><T style={{color: C.greyText, fontSize: 12}}>{a.city}، {a.line}</T></View>
              <Tap accessibilityRole="button" accessibilityLabel={`حذف ${a.label}`} onPress={async () => setErr((await removeAddress(a.id)) ?? '')} style={{padding: 8}}><Ic n="trash" s={18} /></Tap>
            </View>
          ))}
          <Err m={err} />
          <Btn label="إضافة عنوان" bg={C.white} color={C.navy} style={{marginTop: 12, height: 44}} onPress={() => go('address')} />
        </View>
        <Tap onPress={() => go('server')} accessibilityRole="button" accessibilityLabel="إعدادات الخادم" style={card}><T style={{fontFamily: F.semi}}>إعدادات الخادم</T><T style={{color: C.greyText, fontSize: 12, writingDirection: 'ltr', textAlign: 'right'}}>{d.server}</T></Tap>
        <Btn label="تسجيل الخروج" bg={C.grey} color={C.navy} style={{marginTop: 14}} onPress={async () => { await signOut(); go('welcome'); }} />
        <T style={{color: C.greyText, fontSize: 11, marginTop: 16, textAlign: 'center'}}>تصميم الواجهة: محمد مشهور (Shohra) على Behance</T>
      </ScrollView>
      <Nav4 cur="profile" go={go} />
    </View>
  );
}
void Platform;

export function Notifs({back}: Nav) {
  const {d} = useApp();
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={220} />
      <ScrollView contentContainerStyle={{padding: 18, paddingTop: 54, paddingBottom: 40}}>
        <Back back={back} />
        <T style={{fontFamily: F.bold, fontSize: 24, marginTop: 12}}>التنبيهات</T>
        {!d.orders.length ? <T style={{color: C.greyText, marginTop: 24, textAlign: 'center'}}>لا توجد تنبيهات. ستظهر هنا تحديثات طلباتك.</T> : d.orders.map(o => (
          <View key={o.id} style={{marginTop: 12, backgroundColor: C.card, borderRadius: 16, padding: 14}}>
            <T style={{fontFamily: F.semi}}>{o.status === 'cancelled' ? `تم إلغاء الطلب ${o.id}` : `تم استلام الطلب ${o.id}`}</T>
            <T style={{color: C.greyText, fontSize: 12, marginTop: 4}}>{o.ts.slice(0, 10)} · {fmtSAR(o.total)}</T>
          </View>
        ))}
        <T style={{color: C.greyText, fontSize: 12, marginTop: 16}}>التنبيهات هنا من حالة طلباتك في الخادم. الإشعارات الخارجية للجوال غير مفعّلة.</T>
      </ScrollView>
    </View>
  );
}

export function CarPick({back}: Nav) {
  const {d, setMake} = useApp(); const [make, setMk] = useState<Make>(d.car.make); const [label, setLabel] = useState(d.car.label); const [err, setErr] = useState('');
  const save = () => { if (label.trim().length < 3) return setErr('اكتب اسم السيارة وسنتها (3 أحرف على الأقل).'); setMake(make, label.trim()); back(); };
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={220} />
      <ScrollView contentContainerStyle={{padding: 22, paddingTop: 54, paddingBottom: 40}} keyboardShouldPersistTaps="handled">
        <Back back={back} />
        <T style={{fontFamily: F.bold, fontSize: 24, marginTop: 16}}>سيارتي</T>
        <T style={{color: C.greyText, marginTop: 4}}>نعرض لك القطع المناسبة لماركة سيارتك.</T>
        <Label>الماركة</Label><View style={{...row, flexWrap: 'wrap', gap: 8}}>{MAKES.map(m => <Chip key={m.id} label={m.ar} on={make === m.id} onPress={() => setMk(m.id)} />)}</View>
        <Label>الاسم والسنة</Label><TextInput value={label} onChangeText={t => { setLabel(t); setErr(''); }} placeholder="مثال: تويوتا كورولا 2021" placeholderTextColor={C.greyText} style={inp} accessibilityLabel="اسم السيارة" />
        <Err m={err} />
        <Btn label="حفظ" style={{marginTop: 18}} onPress={save} />
      </ScrollView>
    </View>
  );
}

export function Quote({go, back}: Nav) {
  const [q, setQ] = useState(''); const found = q.trim().length >= 2 ? search(q) : null;
  return (
    <View style={{flex: 1, backgroundColor: C.white}}>
      <Cloud h={220} />
      <ScrollView contentContainerStyle={{padding: 22, paddingTop: 54, paddingBottom: 40}} keyboardShouldPersistTaps="handled">
        <Back back={back} />
        <T style={{fontFamily: F.bold, fontSize: 24, marginTop: 16}}>تسعير قطعة</T>
        <T style={{color: C.greyText, marginTop: 4}}>اكتب اسم القطعة لنعرض سعرها في الكتالوج.</T>
        <Label>اسم القطعة</Label><TextInput value={q} onChangeText={setQ} placeholder="مثال: كاوتش" placeholderTextColor={C.greyText} style={inp} accessibilityLabel="اسم القطعة" />
        {found && !found.length ? <T accessibilityRole="alert" style={{color: C.red, marginTop: 12, fontFamily: F.med}}>لا توجد قطعة بهذا الاسم في الكتالوج.</T> : null}
        {found ? found.map(p => (
          <Tap key={p.id} onPress={() => go('product', {id: p.id})} accessibilityRole="button" accessibilityLabel={p.ar} style={{...row, justifyContent: 'space-between', marginTop: 12, backgroundColor: C.card, borderRadius: 16, padding: 14}}>
            <T style={{fontFamily: F.semi}}>{p.ar}</T><T style={{fontFamily: F.bold}}>{fmtSAR(priceOf(p))}</T>
          </Tap>
        )) : null}
      </ScrollView>
    </View>
  );
}
