import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, I18nManager, Platform, StatusBar, View} from 'react-native';
import {AddressForm, CarPick, Notifs, Quote, Cart, Cats, Favs, Home, Onboard, Orders, ProductScreen, Profile, Server, SignIn, Splash, Welcome} from './src/screens';
import {Provider} from './src/store';

type Route = {n: string; p?: any};
const NATIVE = Platform.OS !== 'web';
I18nManager.allowRTL(false); // layout direction is set explicitly (row-reverse) so web and Android match

export function Shell({initial}: {initial?: Route[]}) {
  const [stack, setStack] = useState<Route[]>(initial ?? [{n: 'splash'}]);
  const cur = stack[stack.length - 1];
  const ROOTS = ['home', 'cats', 'cart', 'profile', 'welcome', 'splash'];
  const go = (n: string, p?: any) => setStack(s => (ROOTS.includes(n) ? [{n, p}] : [...s, {n, p}]));
  const back = () => setStack(s => (s.length > 1 ? s.slice(0, -1) : [{n: 'home'}]));
  const enter = useRef(new Animated.Value(1)).current;
  const key = stack.length + cur.n;
  useEffect(() => { enter.setValue(0); Animated.timing(enter, {toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE}).start(); }, [key]); // eslint-disable-line
  const nav = {go, back};
  let body: React.ReactNode;
  switch (cur.n) {
    case 'onboard': body = <Onboard {...nav} />; break;
    case 'welcome': body = <Welcome {...nav} />; break;
    case 'signin': body = <SignIn {...nav} p={cur.p} />; break;
    case 'home': body = <Home {...nav} />; break;
    case 'cats': body = <Cats {...nav} />; break;
    case 'product': body = <ProductScreen {...nav} p={cur.p} />; break;
    case 'cart': body = <Cart {...nav} />; break;
    case 'orders': body = <Orders {...nav} p={cur.p} />; break;
    case 'address': body = <AddressForm {...nav} />; break;
    case 'notifs': body = <Notifs {...nav} />; break;
    case 'car': body = <CarPick {...nav} />; break;
    case 'quote': body = <Quote {...nav} />; break;
    case 'favs': body = <Favs {...nav} />; break;
    case 'server': body = <Server {...nav} />; break;
    case 'profile': body = <Profile {...nav} />; break;
    default: body = <Splash {...nav} p={cur.p} />;
  }
  return (
    <View style={{flex: 1, backgroundColor: '#fff'}}>
      <StatusBar barStyle="dark-content" />
      <Animated.View style={{flex: 1, opacity: enter}}>{body}</Animated.View>
    </View>
  );
}
export default function App() { return <Provider><Shell /></Provider>; }
