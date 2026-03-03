import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function WelcomeScreen({ navigation }) {
    // Fade-in animation for entire screen
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    // Animation for each letter in "Welcome to..."
    const letterAnims = useRef(
        Array.from({ length: 13 }, () => new Animated.Value(0))
    ).current;

    useEffect(() => {
        // Fade-in animation
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 800,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }),
        ]).start();

        // Animate each letter with staggered delay
        const animations = letterAnims.map((anim, index) => {
            return Animated.loop(
                Animated.sequence([
                    Animated.delay(index * 100), // Stagger each letter
                    Animated.timing(anim, {
                        toValue: -8,
                        duration: 400,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(anim, {
                        toValue: 0,
                        duration: 400,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.delay(1500 - index * 100), // Wait before next bounce
                ])
            );
        });

        animations.forEach(anim => anim.start());
    }, [letterAnims, fadeAnim, slideAnim]);

    const welcomeText = "Welcome to...";
    const letters = welcomeText.split('');

    return (
        <ImageBackground
            source={require('../../assets/tree1.png')}
            style={styles.background}
            resizeMode="cover"
        >
            <View style={styles.overlay}>
                <Animated.View style={[
                    styles.contentContainer,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }]
                    }
                ]}>
                    {/* Welcome Text Section */}
                    <View style={styles.welcomeSection}>
                        {/* Animated Welcome text - each letter bounces */}
                        <View style={styles.welcomeTextRow}>
                            {letters.map((letter, index) => (
                                <Animated.Text
                                    key={index}
                                    style={[
                                        styles.welcomeLetter,
                                        { transform: [{ translateY: letterAnims[index] }] }
                                    ]}
                                >
                                    {letter === ' ' ? '\u00A0' : letter}
                                </Animated.Text>
                            ))}
                        </View>
                        <Text style={styles.brandText}>Andrographis</Text>
                        <Text style={styles.welcomeSubtext}>Your Smart Farming Journey Starts Here</Text>
                        <View style={styles.decorLine} />
                    </View>

                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => navigation.navigate('Login')}
                    >
                        <Text style={styles.buttonText}>LOGIN</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => navigation.navigate('Register')}
                    >
                        <Text style={styles.buttonText}>REGISTER</Text>
                    </TouchableOpacity>

                    <Text style={styles.infoText}>
                        *Please login first before using cultivation, specific vegetable, and farm management.
                    </Text>
                </Animated.View>

                {/* Footer - Fixed at bottom */}
                <View style={styles.footer}>
                    <View style={styles.footerContent}>
                        <Ionicons name="logo-facebook" size={20} color="#fff" />
                        <Text style={styles.footerText}>: Andrographis Aoi Smart farm</Text>
                    </View>
                    <View style={styles.footerContent}>
                        <Ionicons name="call" size={16} color="#fff" />
                        <Text style={styles.footerText}>: 093-5899990</Text>
                    </View>
                </View>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'space-between',
        paddingVertical: 60,
    },
    contentContainer: {
        flex: 1,
        paddingHorizontal: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -40,
    },
    welcomeSection: {
        alignItems: 'center',
        marginBottom: 35,
    },
    welcomeTextRow: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    welcomeLetter: {
        fontSize: 28,
        fontWeight: '400',
        fontStyle: 'italic',
        color: '#fff',
        letterSpacing: 1,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    brandText: {
        fontSize: 46,
        fontWeight: 'bold',
        color: '#fff',
        letterSpacing: 2,
        marginTop: 8,
        textShadowColor: '#2D5016',
        textShadowOffset: { width: 2, height: 2 },
        textShadowRadius: 1,
    },
    welcomeSubtext: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.85)',
        marginTop: 15,
        fontStyle: 'italic',
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    decorLine: {
        width: 60,
        height: 2,
        backgroundColor: '#2D5016',
        marginTop: 15,
        borderRadius: 1,
    },
    button: {
        backgroundColor: 'rgba(139, 195, 74, 0.7)',
        paddingVertical: 15,
        paddingHorizontal: 60,
        borderRadius: 25,
        width: '100%',
        alignItems: 'center',
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    infoText: {
        color: '#fff',
        fontSize: 11,
        textAlign: 'center',
        marginTop: 10,
        paddingHorizontal: 20,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    footer: {
        paddingHorizontal: 30,
        paddingBottom: 10,
    },
    footerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
    },
    footerText: {
        color: '#fff',
        fontSize: 12,
        marginLeft: 5,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
});
