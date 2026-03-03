import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ImageBackground, ScrollView, ActivityIndicator, Alert, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function RegisterScreen({ navigation }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    // Password strength calculator
    const passwordStrength = useMemo(() => {
        if (!password) return { level: 0, text: '', color: '#ddd' };

        let strength = 0;
        if (password.length >= 6) strength++;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;

        if (strength <= 1) return { level: 1, text: 'Weak', color: '#FF5252' };
        if (strength <= 2) return { level: 2, text: 'Fair', color: '#FFB74D' };
        if (strength <= 3) return { level: 3, text: 'Good', color: '#81C784' };
        return { level: 4, text: 'Strong', color: '#2D5016' };
    }, [password]);

    const handleRegister = () => {
        // Validate all inputs
        if (!username.trim()) {
            Alert.alert(
                'Incomplete Information',
                'Please enter your username.',
                [{ text: 'OK', style: 'default' }]
            );
            return;
        }
        if (!password.trim()) {
            Alert.alert(
                'Incomplete Information',
                'Please enter your password.',
                [{ text: 'OK', style: 'default' }]
            );
            return;
        }
        if (!confirmPassword.trim()) {
            Alert.alert(
                'Incomplete Information',
                'Please confirm your password.',
                [{ text: 'OK', style: 'default' }]
            );
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert(
                'Password Mismatch',
                'Passwords do not match. Please check and try again.',
                [{ text: 'OK', style: 'default' }]
            );
            return;
        }

        // Mock registration with loading
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            // Show custom success overlay
            setShowSuccess(true);

            // Auto navigate after 1.5 seconds
            setTimeout(() => {
                setShowSuccess(false);
                navigation.replace('Main');
            }, 1500);
        }, 800);
    };

    return (
        <ImageBackground
            source={require('../../assets/tree1.png')}
            style={styles.background}
            resizeMode="cover"
        >
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <View style={styles.overlay}>
                    {/* Back Button */}
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="arrow-back" size={28} color="#fff" />
                    </TouchableOpacity>

                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.title}>Andrographis</Text>
                        <Text style={styles.subtitle}>Smart farm</Text>
                    </View>

                    {/* Form */}
                    <View style={styles.formContainer}>
                        <Text style={styles.formTitle}>REGISTER</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Username"
                            placeholderTextColor="#999"
                            value={username}
                            onChangeText={setUsername}
                        />

                        <View style={styles.passwordContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="Password"
                                placeholderTextColor="#999"
                                secureTextEntry={!showPassword}
                                value={password}
                                onChangeText={setPassword}
                            />
                            <TouchableOpacity
                                style={styles.eyeIcon}
                                onPress={() => setShowPassword(!showPassword)}
                            >
                                <Ionicons
                                    name={showPassword ? "eye-off" : "eye"}
                                    size={20}
                                    color="#666"
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Password Strength Indicator */}
                        {password.length > 0 && (
                            <View style={styles.strengthContainer}>
                                <View style={styles.strengthBarBackground}>
                                    <View style={[
                                        styles.strengthBar,
                                        {
                                            width: `${passwordStrength.level * 25}%`,
                                            backgroundColor: passwordStrength.color
                                        }
                                    ]} />
                                </View>
                                <Text style={[styles.strengthText, { color: passwordStrength.color }]}>
                                    {passwordStrength.text}
                                </Text>
                            </View>
                        )}

                        <View style={styles.passwordContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="Confirm Password"
                                placeholderTextColor="#999"
                                secureTextEntry={!showConfirmPassword}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                            />
                            <TouchableOpacity
                                style={styles.eyeIcon}
                                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                <Ionicons
                                    name={showConfirmPassword ? "eye-off" : "eye"}
                                    size={20}
                                    color="#666"
                                />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.button, loading && styles.buttonDisabled]}
                            onPress={handleRegister}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Text style={styles.buttonText}>REGISTER</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <View style={styles.footerContent}>
                            <Ionicons name="logo-facebook" size={20} color="#fff" />
                            <Text style={styles.footerText}>: Andrographis Smart farm</Text>
                        </View>
                        <View style={styles.footerContent}>
                            <Ionicons name="call" size={16} color="#fff" />
                            <Text style={styles.footerText}>: 093-5899990</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Success Overlay Modal */}
            <Modal
                transparent={true}
                visible={showSuccess}
                animationType="fade"
                onRequestClose={() => { }}
            >
                <View style={styles.successOverlay}>
                    <View style={styles.successCard}>
                        <View style={styles.successIconCircle}>
                            <Ionicons name="checkmark" size={40} color="#fff" />
                        </View>
                        <Text style={styles.successTitle}>สำเร็จ!</Text>
                        <Text style={styles.successMessage}>ลงทะเบียนเรียบร้อยแล้ว</Text>
                    </View>
                </View>
            </Modal >
        </ImageBackground >
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    scrollContainer: {
        flexGrow: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'space-between',
        paddingVertical: 50,
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        zIndex: 10,
        padding: 10,
    },
    header: {
        alignItems: 'flex-start',
        paddingHorizontal: 30,
        paddingTop: 20,
        marginTop: 50,
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 3,
    },
    subtitle: {
        fontSize: 28,
        color: '#fff',
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 3,
    },
    formContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        marginHorizontal: 30,
        borderRadius: 15,
        padding: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    formTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        marginBottom: 15,
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        marginBottom: 15,
    },
    passwordInput: {
        flex: 1,
        padding: 12,
        fontSize: 14,
    },
    eyeIcon: {
        padding: 10,
    },
    strengthContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        marginTop: -10,
    },
    strengthBarBackground: {
        flex: 1,
        height: 4,
        backgroundColor: '#ddd',
        borderRadius: 2,
        marginRight: 10,
    },
    strengthBar: {
        height: '100%',
        borderRadius: 2,
    },
    strengthText: {
        fontSize: 12,
        fontWeight: '600',
        width: 50,
    },
    button: {
        backgroundColor: '#2D5016',
        paddingVertical: 15,
        borderRadius: 25,
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    footer: {
        paddingHorizontal: 30,
        paddingBottom: 10,
        marginTop: 20,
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
    // Success Overlay Styles
    successOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    successCard: {
        width: 260,
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    successIconCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#2D5016',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        elevation: 5,
        shadowColor: '#2D5016',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.4,
        shadowRadius: 4,
    },
    successTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2D5016',
        marginBottom: 8,
    },
    successMessage: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
    },
});
