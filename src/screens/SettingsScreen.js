import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ImageBackground, Animated, Switch } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, lightColors } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

const COLORS = lightColors;

export default function SettingsScreen({ navigation }) {
    const { isDark, toggleTheme, colors } = useTheme();
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
        }).start();
    }, []);

    const MenuItem = ({ icon, label, description, onPress, iconBg, badge }) => (
        <TouchableOpacity
            style={styles.menuCard}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <LinearGradient
                colors={isDark ? ['rgba(16, 185, 129, 0.06)', 'rgba(16, 185, 129, 0.02)'] : ['#F0FDF4', '#ECFDF5']}
                style={styles.menuCardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <LinearGradient
                        colors={iconBg || [colors.primary, colors.secondary]}
                        style={styles.iconBox}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <Ionicons name={icon} size={24} color="#fff" />
                    </LinearGradient>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.menuText, { color: colors.text }]}>{label}</Text>
                        {description && (
                            <Text style={[styles.menuDescription, { color: colors.textLight }]}>{description}</Text>
                        )}
                    </View>
                    {badge && (
                        <LinearGradient
                            colors={['#F59E0B', '#D97706']}
                            style={styles.badge}
                        >
                            <Text style={styles.badgeText}>{badge}</Text>
                        </LinearGradient>
                    )}
                </View>
                <View style={[styles.chevronBg, { backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#D1FAE5' }]}>
                    <Ionicons name="chevron-forward" size={18} color={colors.primary} />
                </View>
            </LinearGradient>
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <ImageBackground
                source={require('../../assets/tree1.png')}
                style={styles.headerBg}
                resizeMode="cover"
            >
                <LinearGradient
                    colors={colors.headerGradient}
                    locations={[0, 0.6, 1]}
                    style={styles.headerOverlay}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                >
                    <ThemeToggle />

                    <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
                        <View style={styles.avatarContainer}>
                            <LinearGradient
                                colors={[colors.secondary, colors.gold]}
                                style={[styles.avatar, { borderColor: isDark ? colors.cardBg : '#fff' }]}
                            >
                                <MaterialCommunityIcons name="account" size={48} color="#fff" />
                            </LinearGradient>
                            <View style={[styles.onlineDot, { borderColor: isDark ? colors.cardBg : '#fff' }]} />
                        </View>
                        <Text style={styles.userName}>Smart Farmer</Text>
                        <Text style={styles.userEmail}>farmer@smartfarm.com</Text>

                        <View style={styles.statsRow}>
                            <View style={styles.statBox}>
                                <Text style={styles.statNumber}>15</Text>
                                <Text style={styles.statLabel}>วัน</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statBox}>
                                <Text style={styles.statNumber}>2</Text>
                                <Text style={styles.statLabel}>แปลง</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statBox}>
                                <Text style={styles.statNumber}>98%</Text>
                                <Text style={styles.statLabel}>สุขภาพ</Text>
                            </View>
                        </View>
                    </Animated.View>
                </LinearGradient>
            </ImageBackground>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Account Section */}
                <Animated.View style={{ opacity: fadeAnim }}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="person" size={20} color={colors.primary} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>บัญชีของฉัน</Text>
                    </View>

                    <MenuItem
                        icon="person-circle"
                        label="โปรไฟล์"
                        description="จัดการข้อมูลส่วนตัวและรูปโปรไฟล์"
                        onPress={() => { }}
                        iconBg={['#10B981', '#059669']}
                    />
                    <MenuItem
                        icon="notifications"
                        label="การแจ้งเตือน"
                        description="ตั้งค่าการแจ้งเตือนและข้อความ"
                        onPress={() => { }}
                        iconBg={['#F59E0B', '#D97706']}
                        badge="3"
                    />
                    <MenuItem
                        icon="shield-checkmark"
                        label="ความเป็นส่วนตัว"
                        description="ความปลอดภัยและการเข้าถึงข้อมูล"
                        onPress={() => { }}
                        iconBg={['#047857', '#065F46']}
                    />
                </Animated.View>

                {/* App Settings */}
                <Animated.View style={{ opacity: fadeAnim }}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="settings" size={20} color={colors.primary} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>การตั้งค่า</Text>
                    </View>

                    <MenuItem
                        icon="language"
                        label="ภาษา"
                        description="เปลี่ยนภาษาของแอปพลิเคชัน"
                        onPress={() => { }}
                        iconBg={['#34D399', '#10B981']}
                    />
                    <MenuItem
                        icon="download"
                        label="ดาวน์โหลดข้อมูล"
                        description="บันทึกข้อมูลลงเครื่อง"
                        onPress={() => { }}
                        iconBg={['#FBBF24', '#F59E0B']}
                    />
                </Animated.View>

                {/* Data & Info */}
                <Animated.View style={{ opacity: fadeAnim }}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="analytics" size={20} color={colors.primary} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>ข้อมูลและสถิติ</Text>
                    </View>

                    <MenuItem
                        icon="document-text"
                        label="ดูข้อมูล"
                        description="แสดงรายงานและข้อมูลทั้งหมด"
                        onPress={() => navigation.navigate('ViewData')}
                        iconBg={['#059669', '#047857']}
                    />
                    <MenuItem
                        icon="bar-chart"
                        label="รายงาน"
                        description="สรุปผลและกราฟวิเคราะห์"
                        onPress={() => { }}
                        iconBg={['#D97706', '#B45309']}
                    />
                </Animated.View>

                {/* Support */}
                <Animated.View style={{ opacity: fadeAnim }}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="help-circle" size={20} color={colors.primary} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>ช่วยเหลือ</Text>
                    </View>

                    <MenuItem
                        icon="help-buoy"
                        label="คำถามที่พบบ่อย"
                        description="คู่มือการใช้งานและ FAQ"
                        onPress={() => { }}
                        iconBg={['#10B981', '#059669']}
                    />
                    <MenuItem
                        icon="call"
                        label="ติดต่อเรา"
                        description="ช่องทางการติดต่อและสนับสนุน"
                        onPress={() => { }}
                        iconBg={['#34D399', '#10B981']}
                    />
                    <MenuItem
                        icon="information-circle"
                        label="เกี่ยวกับ"
                        description="ข้อมูลแอปและเวอร์ชัน"
                        onPress={() => { }}
                        iconBg={['#047857', '#065F46']}
                    />
                </Animated.View>

                {/* Logout */}
                <Animated.View style={{ opacity: fadeAnim }}>
                    <TouchableOpacity
                        style={styles.logoutCard}
                        onPress={() => navigation.replace('Login')}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={isDark ? ['rgba(220, 38, 38, 0.15)', 'rgba(153, 27, 27, 0.1)'] : ['#FEE2E2', '#FECACA']}
                            style={styles.logoutGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Ionicons name="log-out" size={22} color={isDark ? '#F87171' : '#DC2626'} />
                            <Text style={[styles.logoutText, { color: isDark ? '#F87171' : '#DC2626' }]}>ออกจากระบบ</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </Animated.View>

                {/* App Version */}
                <View style={styles.versionContainer}>
                    <MaterialCommunityIcons name="leaf" size={16} color={colors.textLight} />
                    <Text style={[styles.versionText, { color: colors.textLight }]}>Smart Farm v1.0.0</Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerBg: {
        height: 280,
        width: '100%',
    },
    headerOverlay: {
        flex: 1,
        padding: 24,
        paddingTop: 55,
        justifyContent: 'center',
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 90,
        height: 90,
        borderRadius: 45,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
    },
    onlineDot: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: '#10B981',
        borderWidth: 3,
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    userEmail: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 20,
    },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 20,
        padding: 12,
        alignItems: 'center',
    },
    statBox: {
        flex: 1,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    statLabel: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 30,
        backgroundColor: 'rgba(255,255,255,0.3)',
    },
    content: {
        padding: 20,
        paddingTop: 24,
        paddingBottom: 100,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 16,
        marginBottom: 12,
        gap: 8,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
    },
    menuCard: {
        borderRadius: 16,
        marginBottom: 12,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
    },
    menuCardGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
    },
    menuText: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 2,
    },
    menuDescription: {
        fontSize: 12,
        lineHeight: 16,
        marginTop: 2,
    },
    badge: {
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginLeft: 8,
        marginRight: 8,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#fff',
    },
    chevronBg: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoutCard: {
        borderRadius: 16,
        overflow: 'hidden',
        marginTop: 24,
        elevation: 2,
        shadowColor: '#DC2626',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    logoutGradient: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 18,
        gap: 12,
    },
    logoutText: {
        fontSize: 17,
        fontWeight: '700',
        color: '#fff',
    },
    versionContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 32,
        gap: 6,
    },
    versionText: {
        fontSize: 13,
        fontWeight: '500',
    },
});
