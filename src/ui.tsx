import React, {useRef} from 'react';
import {Animated, Image, Pressable, Text, TextStyle, View, ViewStyle} from 'react-native';
import {C, F} from './theme';
import {IMG, ImgName} from './img';

export const row: ViewStyle = {flexDirection: 'row-reverse', alignItems: 'center'};
const APress = Animated.createAnimatedComponent(Pressable);
export function Tap({children, onPress, style, disabled, ...rest}: {children: React.ReactNode; onPress?: () => void; style?: ViewStyle | ViewStyle[]; disabled?: boolean; [k: string]: any}) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.timing(s, {toValue: v, duration: 90, useNativeDriver: false}).start();
  return (
    <APress onPress={disabled ? undefined : onPress} onPressIn={() => to(0.97)} onPressOut={() => to(1)} {...rest} style={[style as any, {transform: [{scale: s}]}]}>
      {children}
    </APress>
  );
}
export const T = ({children, style, ...r}: {children?: React.ReactNode; style?: TextStyle | TextStyle[]; [k: string]: any}) => (
  <Text {...r} style={[{fontFamily: F.reg, color: C.ink, fontSize: 14, textAlign: 'right', writingDirection: 'rtl'}, style as any]}>{children}</Text>
);
export const Ic = ({n, c = 'k', s = 22, style}: {n: string; c?: 'k' | 'w' | 'g'; s?: number; style?: any}) => <Image source={IMG[`i_${n}_${c}` as ImgName]} style={[{width: s, height: s}, style]} resizeMode="contain" />;
export const Btn = ({label, onPress, bg = C.navy, color = '#fff', style, disabled, icon}: {label: string; onPress?: () => void; bg?: string; color?: string; style?: ViewStyle; disabled?: boolean; icon?: string}) => (
  <Tap onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} style={{height: 52, borderRadius: 14, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', flexDirection: 'row-reverse', gap: 10, opacity: disabled ? 0.5 : 1, ...(style as object)}}>
    {icon ? <Ic n={icon} c={color === '#fff' ? 'w' : 'k'} s={20} /> : null}
    <T style={{fontFamily: F.semi, fontSize: 15, color, textAlign: 'center'}}>{label}</T>
  </Tap>
);
export const Chip = ({label, on, onPress}: {label: string; on?: boolean; onPress?: () => void}) => (
  <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{selected: !!on}} style={{paddingHorizontal: 18, height: 40, borderRadius: 20, backgroundColor: on ? C.navy : C.grey, justifyContent: 'center'}}>
    <T style={{fontFamily: F.med, fontSize: 13, color: on ? '#fff' : C.greyText}}>{label}</T>
  </Tap>
);
export const Sim = ({text}: {text?: string}) => (
  <View style={{backgroundColor: '#FFF6D6', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 12}} accessibilityRole="alert">
    <T style={{fontSize: 11, color: '#5A4300', fontFamily: F.med}}>{text ?? 'محاكاة محلية: لا متجر حقيقي ولا دفع ولا شحن. الأسعار والأصناف أمثلة.'}</T>
  </View>
);
