import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SplashScreen({ navigation }) {
    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.3)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Logo entrance animation
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();

        // Progress bar animation - fills over 2.5 seconds
        Animated.timing(progressAnim, {
            toValue: 1,
            duration: 2500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false, // width animation needs false
        }).start();

        // Navigate to Welcome screen after 3 seconds
        const timer = setTimeout(() => {
            navigation.replace('Welcome');
        }, 3000);

        return () => clearTimeout(timer);
    }, [navigation]);

    // Progress bar width interpolation
    const progressWidth = progressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
    });

    return (
        <View style={styles.container}>
            <View style={styles.logoContainer}>
                {/* Simple White Leaf Icon */}
                <View style={styles.logoWrapper}>
                    <Ionicons name="leaf" size={80} color="#fff" />
                </View>

                <Animated.Text
                    style={[
                        styles.title,
                        { opacity: fadeAnim }
                    ]}
                >
                    Andrographis
                </Animated.Text>

                <Animated.Text
                    style={[
                        styles.subtitle,
                        { opacity: fadeAnim }
                    ]}
                >
                    Smart Farm
                </Animated.Text>

                {/* Progress Bar */}
                <View style={styles.progressContainer}>
                    <View style={styles.progressBackground}>
                        <Animated.View
                            style={[
                                styles.progressBar,
                                { width: progressWidth }
                            ]}
                        />
                    </View>
                    <Text style={styles.loadingText}>Loading...</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#2D5016',
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
        alignItems: 'center',
    },
    logoWrapper: {
        marginBottom: 20,
        alignItems: 'center',
    },
    logoCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#1a3009',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 24,
        color: '#fff',
        marginBottom: 40,
    },
    progressContainer: {
        alignItems: 'center',
        width: '80%',
    },
    progressBackground: {
        width: 200,
        height: 6,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        backgroundColor: '#fff',
        borderRadius: 3,
    },
    loadingText: {
        fontSize: 14,
        color: '#fff',
        marginTop: 15,
        opacity: 0.8,
    },
});
