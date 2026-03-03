import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Easing } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function CircularProgress({
    value = 0,
    size = 100,
    strokeWidth = 10,
    color = '#2D5016',
    backgroundColor = '#E5E7EB',
    duration = 1500,
    delay = 0
}) {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const progressAnimation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(progressAnimation, {
            toValue: value > 100 ? 100 : value < 0 ? 0 : value,
            duration: duration,
            delay: delay,
            useNativeDriver: true, // Native driver works with some SVG props in recent versions, but check compatibility
            easing: Easing.out(Easing.ease),
        }).start();
    }, [value, duration, delay]);

    const strokeDashoffset = progressAnimation.interpolate({
        inputRange: [0, 100],
        outputRange: [circumference, 0],
    });

    return (
        <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
            <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
                    {/* Background Circle */}
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke={backgroundColor}
                        strokeWidth={strokeWidth}
                        fill="transparent"
                    />
                    {/* Progress Circle */}
                    <AnimatedCircle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke={color}
                        strokeWidth={strokeWidth}
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                    />
                </G>
            </Svg>
            {/* Inner Content Positioner */}
            <View style={[StyleSheet.absoluteFill, { justifyContent: 'center', alignItems: 'center' }]}>
                {/* Children passed to this component will be rendered here (e.g., text) */}
            </View>
        </View>
    );
}
