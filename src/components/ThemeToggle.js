import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function ThemeToggle() {
    const { isDark, toggleTheme, colors } = useTheme();
    const slideAnim = useRef(new Animated.Value(isDark ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: isDark ? 1 : 0,
            duration: 300,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
        }).start();
    }, [isDark]);

    const translateX = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [2, 34] // Adjust based on width
    });

    return (
        <TouchableOpacity
            style={styles.container}
            activeOpacity={0.9}
            onPress={toggleTheme}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} // Increase touch area
        >
            <LinearGradient
                colors={isDark ? ['#1F2937', '#111827'] : ['#E0F2FE', '#BAE6FD']}
                style={styles.track}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
            >
                {/* Background Icons */}
                <View style={styles.iconContainer}>
                    <Ionicons name="sunny" size={16} color="#F59E0B" style={{ opacity: isDark ? 0.5 : 1, marginLeft: 6 }} />
                    <Ionicons name="moon" size={16} color="#A78BFA" style={{ opacity: isDark ? 1 : 0.5, marginRight: 6 }} />
                </View>

                {/* Sliding Thumb */}
                <Animated.View style={[styles.thumb, { transform: [{ translateX }] }]}>
                    <LinearGradient
                        colors={isDark ? ['#7C3AED', '#5B21B6'] : ['#F59E0B', '#FBBF24']}
                        style={styles.thumbGradient}
                    >
                        <Ionicons
                            name={isDark ? "moon" : "sunny"}
                            size={16}
                            color="#FFF"
                        />
                    </LinearGradient>
                </Animated.View>
            </LinearGradient>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 999,
        borderRadius: 20,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    track: {
        width: 68,
        height: 34,
        borderRadius: 17,
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    iconContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 4,
        position: 'absolute',
    },
    thumb: {
        width: 28,
        height: 28,
        borderRadius: 14,
        position: 'absolute',
        left: 0, // Base position, animated via translateX
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 2,
        elevation: 3,
    },
    thumbGradient: {
        width: '100%',
        height: '100%',
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
