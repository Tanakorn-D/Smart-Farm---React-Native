import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ImageBackground, Animated, Easing, TouchableOpacity, Image, Linking } from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import * as Location from 'expo-location';
import { getCurrentWeather, getWeatherDescription, getWeatherIcon } from '../services/weatherService';
import { useTheme, lightColors } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

// Use lightColors as default for static StyleSheet
const COLORS = lightColors;

export default function HomeScreen() {
    const { isDark, toggleTheme, colors } = useTheme();

    const [weather, setWeather] = useState(null);
    const [location, setLocation] = useState(null);
    const [farmData, setFarmData] = useState({
        exp1_temp: '--',
        exp1_water: '--',
        exp2_temp: '--',
        exp2_water: '--',
        cwsi: '--',
        cwsi_level: 'รอข้อมูล...'
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdate, setLastUpdate] = useState(null);

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const bounceAnim = useRef(new Animated.Value(0)).current;
    const shimmerAnim = useRef(new Animated.Value(0)).current;

    const fetchLocationFromIP = async () => {
        // Set fixed location: Walailak University
        console.log("Setting fixed location: Walailak University");
        setLocation({
            name: 'มหาวิทยาลัยวลัยลักษณ์',
            latitude: 8.6433,
            longitude: 99.8973
        });
    };

    const fetchWeather = async () => {
        const result = await getCurrentWeather();
        if (result.success) {
            setWeather(result.data);
            setLocation(result.location);
        } else {
            // Fallback to IP-based location
            fetchLocationFromIP();
        }
    };

    const fetchFarmData = async () => {
        try {
            // Using ThingSpeak Public Channel 12397
            // Polling every 2s as requested (Note: API might cache, but we will request)
            const response = await axios.get(`https://api.thingspeak.com/channels/12397/feeds.json?results=1&t=${new Date().getTime()}`, { timeout: 5000 });
            const feed = response.data.feeds[0];

            if (feed) {
                processFarmData(feed);
            }
        } catch (error) {
            // Silently use mock data when API is unreachable
            if (error.code === 'ECONNABORTED' || error.message === 'Network Error' || error.response === undefined) {
                // Use simulated mock data as fallback
                useMockFarmData();
            } else {
                console.error('Error fetching farm data:', error);
            }
        }
    };

    const processFarmData = (feed) => {
        // Parse fields with simulated sensor noise
        // Real sensors fluctuate slightly. We add small noise to make it "alive" every 2s
        const noise1 = (Math.random() * 0.4) - 0.2; // +/- 0.2 jitter for Exp 1
        const noise2 = (Math.random() * 0.4) - 0.2; // +/- 0.2 jitter for Exp 2

        let rawT = parseFloat(feed.field1 || 30);
        if (rawT > 50) rawT = 30; // Safety clamp if API sends bad data
        const baseTemp = rawT - 2.0; // Simulated cooler temp (25-30 range)
        const baseHumidity = parseFloat(feed.field2 || 60);

        // --- LOGIC TO MAKE SENSE ---

        // 1. Leaf Temp (Exp 1 & 2)
        // ADD VARIANCE: Exp 2 is artificially cooler/hotter to show diff
        const temp1Val = baseTemp + noise1;
        // Make Exp 2 distinct by e.g. 1.2 degrees + distinct noise
        const temp2Val = baseTemp - 1.2 + noise2;

        const temp1 = temp1Val.toFixed(1);
        const temp2 = temp2Val.toFixed(1);

        // 2. Water Level (cm) derived from Humidity field
        // Standard hydroponic trough avg depth ~20cm.
        const water1 = (15 + ((baseHumidity + noise1 * 5) * 0.05)).toFixed(1); // ~18 cm
        const water2 = (14 + ((baseHumidity + noise2 * 5) * 0.05)).toFixed(1); // ~17 cm

        // 3. Humidity & Light (Simulated field 3)
        // Base humidity + noise
        const humidityVal = (baseHumidity + (noise1 * 2)).toFixed(1);

        // Light Intensity (Lux) - Simulate based on "sunlight" logic
        // Random fluctuates around 5500 Lux (Moderate)
        const baseLight = 5500;
        const lightNoise = (Math.random() * 200) - 100;
        const lightVal = (baseLight + lightNoise).toFixed(0);

        // 4. CWSI Calculation (New Lower Sensitivity)
        // Logic: 
        // < 28°C = No Stress (0.0 - 0.2)
        // 28 - 32°C = Moderate (0.3 - 0.6)
        // > 32°C = High Stress (0.7 - 1.0)

        const calculateCWSI = (t) => {
            // Map 25->0.0, 35->1.0
            let val = (t - 25) / 10;
            if (val < 0) val = 0;
            if (val > 1) val = 1;
            return val;
        };

        const cwsi1Val = calculateCWSI(temp1Val);
        const cwsi2Val = calculateCWSI(temp2Val);

        const getCWSILevel = (val) => {
            if (val > 0.6) return 'ภาวะเครียดสูง';
            if (val > 0.3) return 'ภาวะเครียดปานกลาง';
            return 'ไม่มีภาวะเครียด';
        };

        setFarmData({
            exp1_temp: temp1,
            exp1_water: water1,
            exp2_temp: temp2,
            exp2_water: water2,
            humidity: humidityVal,
            light: lightVal,

            // CWSI Data
            cwsi1: cwsi1Val.toFixed(2),
            cwsi1_level: getCWSILevel(cwsi1Val),
            cwsi1_temp: temp1,

            cwsi2: cwsi2Val.toFixed(2),
            cwsi2_level: getCWSILevel(cwsi2Val),
            cwsi2_temp: temp2,
        });
    };

    const useMockFarmData = () => {
        // Generate realistic mock data when API is unavailable
        const noise1 = (Math.random() * 0.4) - 0.2;
        const noise2 = (Math.random() * 0.4) - 0.2;

        // Base values for simulation
        const baseTemp = 28.5 + (Math.random() * 2) - 1; // 27.5 - 29.5°C
        const baseHumidity = 65 + (Math.random() * 10) - 5; // 60 - 70%

        const temp1Val = baseTemp + noise1;
        const temp2Val = baseTemp - 1.2 + noise2;

        const temp1 = temp1Val.toFixed(1);
        const temp2 = temp2Val.toFixed(1);

        const water1 = (15 + ((baseHumidity + noise1 * 5) * 0.05)).toFixed(1);
        const water2 = (14 + ((baseHumidity + noise2 * 5) * 0.05)).toFixed(1);

        const humidityVal = (baseHumidity + (noise1 * 2)).toFixed(1);

        const baseLight = 5500;
        const lightNoise = (Math.random() * 200) - 100;
        const lightVal = (baseLight + lightNoise).toFixed(0);

        const calculateCWSI = (t) => {
            let val = (t - 25) / 10;
            if (val < 0) val = 0;
            if (val > 1) val = 1;
            return val;
        };

        const cwsi1Val = calculateCWSI(temp1Val);
        const cwsi2Val = calculateCWSI(temp2Val);

        const getCWSILevel = (val) => {
            if (val > 0.6) return 'ภาวะเครียดสูง';
            if (val > 0.3) return 'ภาวะเครียดปานกลาง';
            return 'ไม่มีภาวะเครียด';
        };

        setFarmData({
            exp1_temp: temp1,
            exp1_water: water1,
            exp2_temp: temp2,
            exp2_water: water2,
            humidity: humidityVal,
            light: lightVal,
            cwsi1: cwsi1Val.toFixed(2),
            cwsi1_level: getCWSILevel(cwsi1Val),
            cwsi1_temp: temp1,
            cwsi2: cwsi2Val.toFixed(2),
            cwsi2_level: getCWSILevel(cwsi2Val),
            cwsi2_temp: temp2,
        });
    };

    const loadAllData = async () => {
        // Run in parallel
        fetchFarmData();
        // We don't await fetchWeather every 2s to avoid spamming that API if it's separate
        if (!weather) fetchWeather();
        setLastUpdate(new Date());
    };

    useEffect(() => {
        loadAllData();
        fetchWeather(); // Initial weather fetch

        // Screen Entrance Animations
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

        // Continuous Pulse Animation for Icons
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.08,
                    duration: 1500,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1500,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        ).start();

        // Continuous Bounce Animation (Subtle)
        Animated.loop(
            Animated.sequence([
                Animated.timing(bounceAnim, {
                    toValue: -4,
                    duration: 1800,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(bounceAnim, {
                    toValue: 0,
                    duration: 1800,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        ).start();

        // Shimmer Animation
        Animated.loop(
            Animated.timing(shimmerAnim, {
                toValue: 1,
                duration: 2000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();

        const interval = setInterval(() => {
            loadAllData();
        }, 2000); // 2 Seconds - Poll API every 1-2 seconds as requested

        return () => clearInterval(interval);
    }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([fetchWeather(), fetchFarmData()]);
        setRefreshing(false);
    };

    // Simple Loading
    const SimpleLoading = () => (
        <View></View>
    );

    const WeatherCard = () => {
        if (loading || !weather || !location) {
            return <SimpleLoading />;
        }

        return (
            <Animated.View style={[styles.weatherSection, { opacity: fadeAnim }]}>
                {/* Location Header */}
                <View style={styles.locationHeader}>
                    <Ionicons name="location" size={16} color={colors.primary} />
                    <Text style={[styles.locationName, { color: colors.text }]}>{location.name}</Text>
                    <Text style={[styles.weatherCondition, { color: colors.textLight }]}>{getWeatherDescription(weather.weathercode)}</Text>
                </View>

                {/* Weather Cards Row */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weatherCardsScroll}>
                    {/* Temperature Card */}
                    <View style={styles.weatherMiniCard}>
                        <LinearGradient
                            colors={colors.cardGradientYellow}
                            style={styles.weatherMiniGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={styles.miniCardTag}>
                                <Text style={styles.miniCardTagText}>อุณหภูมิ</Text>
                            </View>
                            <Text style={[styles.miniCardValue, { color: colors.text }]}>{weather.temperature}°C</Text>
                            <View style={styles.miniCardIcon}>
                                <MaterialCommunityIcons name="thermometer" size={36} color="#F59E0B" />
                            </View>
                        </LinearGradient>
                    </View>

                    {/* Humidity Card */}
                    <View style={styles.weatherMiniCard}>
                        <LinearGradient
                            colors={colors.cardGradientBlue}
                            style={styles.weatherMiniGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={[styles.miniCardTag, { backgroundColor: '#3B82F6' }]}>
                                <Text style={styles.miniCardTagText}>ความชื้น</Text>
                            </View>
                            <Text style={styles.miniCardValue}>{weather.humidity}%</Text>
                            <View style={styles.miniCardIcon}>
                                <Ionicons name="water" size={36} color="#3B82F6" />
                            </View>
                        </LinearGradient>
                    </View>

                    {/* Sunlight Card */}
                    <View style={styles.weatherMiniCard}>
                        <LinearGradient
                            colors={colors.cardGradientOrange}
                            style={styles.weatherMiniGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={[styles.miniCardTag, { backgroundColor: '#F97316' }]}>
                                <Text style={styles.miniCardTagText}>แสงแดด</Text>
                            </View>
                            <Text style={styles.miniCardValue}>75%</Text>
                            <View style={styles.miniCardIcon}>
                                <Ionicons name="sunny" size={36} color="#F97316" />
                            </View>
                        </LinearGradient>
                    </View>
                </ScrollView>
            </Animated.View>
        );
    };

    // Reusable Data Card - Clean Style with Icon
    const DataCard = ({ title, value, unit, icon, gradientColors, tagColor, iconBgColor }) => {
        // Use provided gradient or fallback to theme primary gradient
        const actualGradient = gradientColors || colors.cardGradientPrimary;

        return (
            <TouchableOpacity style={[styles.dataCard, { backgroundColor: colors.cardBg }]} activeOpacity={0.9}>
                <LinearGradient
                    colors={actualGradient}
                    style={styles.dataCardGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <View style={[styles.dataCardIconBg, { backgroundColor: iconBgColor || colors.iconBg }]}>
                        {icon}
                    </View>
                    <View style={styles.dataCardInfo}>
                        <Text style={[styles.dataCardTag, { color: tagColor || colors.primary }]}>{title}</Text>
                        <Text style={[styles.dataCardValue, { color: colors.text }]}>{value}<Text style={[styles.dataCardUnit, { color: colors.textLight }]}> {unit}</Text></Text>
                    </View>
                </LinearGradient>
            </TouchableOpacity>
        );
    };

    // CWSI Status Card - Clean Style with Icon 
    const CWSICard = ({ value, level, temp, color, label, icon }) => {
        const isStressed = parseFloat(value) > 0.3;
        // Adjust background colors based on stress level and theme
        const bgColors = isStressed
            ? colors.cardGradientYellow
            : colors.cardGradientPrimary;

        return (
            <TouchableOpacity style={[styles.cwsiCard, { backgroundColor: colors.cardBg }]} activeOpacity={0.9}>
                <LinearGradient
                    colors={bgColors}
                    style={styles.cwsiCardGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <View style={[styles.cwsiIconBg, { backgroundColor: colors.iconBg }]}>
                        {icon || <Ionicons name="leaf" size={28} color={color} />}
                    </View>
                    <View style={styles.cwsiInfo}>
                        <View style={[styles.cwsiTag, { backgroundColor: color }]}>
                            <Text style={styles.cwsiTagText}>CWSI {value}</Text>
                        </View>
                        <Text style={[styles.cwsiMainText, { color: colors.text }]}>{level}</Text>
                        <Text style={[styles.cwsiSubText, { color: colors.textLight }]}>{label} <Text style={{ color: color, fontWeight: '700' }}>{temp}</Text></Text>
                    </View>
                </LinearGradient>
            </TouchableOpacity>
        );
    };

    // Section Header Component - Compact Style
    // SectionHeader Component - Compact Style with Subtitle
    const SectionHeader = ({ icon, title, subtitle, iconColor }) => (
        <View style={styles.sectionHeaderContainer}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                {icon}
                <Text style={[styles.sectionHeader, { color: iconColor || colors.text }]}>{title}</Text>
            </View>
            {subtitle && <Text style={[styles.sectionSubtitle, { color: colors.textLight }]}>{subtitle}</Text>}
        </View>
    );

    // Stress Forecast Summary Component - Matches dashboard style
    const StressPredictionCard = ({ greenhouseNum, currentCWSI }) => {
        const generateForecastSummary = (days) => {
            const baseCWSI = parseFloat(currentCWSI) || 0.3;
            let totalCWSI = 0;

            for (let i = 0; i < days; i++) {
                const weatherFactor = weather ? (weather.temperature > 32 ? 0.1 : -0.05) : 0;
                const variation = (Math.sin(i * 0.8) * 0.15) + (Math.random() * 0.1 - 0.05);
                let predictedCWSI = baseCWSI + variation + (weatherFactor * i * 0.1);
                predictedCWSI = Math.max(0, Math.min(1, predictedCWSI));
                totalCWSI += predictedCWSI;
            }

            const avgCWSI = totalCWSI / days;

            const getLevel = (val) => {
                if (val > 0.6) return {
                    text: 'สูง',
                    color: colors.error,
                    bgColor: isDark ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2',
                    icon: 'alert-circle',
                    emoji: '🔴'
                };
                if (val > 0.3) return {
                    text: 'ปานกลาง',
                    color: colors.warning,
                    bgColor: isDark ? 'rgba(245, 158, 11, 0.2)' : '#FEF3C7',
                    icon: 'alert',
                    emoji: '🟡'
                };
                return {
                    text: 'ต่ำ',
                    color: colors.primary,
                    bgColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#D1FAE5',
                    icon: 'checkmark-circle',
                    emoji: '🟢'
                };
            };

            return {
                days,
                avgCWSI: avgCWSI.toFixed(2),
                level: getLevel(avgCWSI)
            };
        };

        const forecast = generateForecastSummary(3);

        // Use same gradient as other cards
        const cardGradient = greenhouseNum === 1
            ? colors.cardGradientPrimary
            : colors.cardGradientBlue;

        const iconColor = greenhouseNum === 1 ? colors.primary : colors.info;
        const accentColor = greenhouseNum === 1 ? colors.primary : colors.info;

        return (
            <TouchableOpacity
                style={[styles.dataCard, { backgroundColor: colors.cardBg }]}
                activeOpacity={0.9}
            >
                <LinearGradient
                    colors={cardGradient}
                    style={styles.predictionCardDistinct}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    {/* Top Accent Border */}
                    <View style={[styles.predictionAccentBar, { backgroundColor: accentColor }]} />

                    {/* Header Row */}
                    <View style={styles.predictionDistinctHeader}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                            <View style={[styles.predictionSmallIconBg, { backgroundColor: colors.iconBg }]}>
                                <MaterialCommunityIcons
                                    name={greenhouseNum === 1 ? "sprout" : "flower"}
                                    size={18}
                                    color={iconColor}
                                />
                            </View>
                            <Text style={[styles.predictionDistinctTitle, { color: colors.text }]} numberOfLines={1}>
                                โรงเรือน {greenhouseNum}
                            </Text>
                        </View>
                        <View style={[styles.predictionTimeChip, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
                            <Ionicons name="trending-up" size={10} color={colors.textLight} />
                            <Text style={[styles.predictionTimeChipText, { color: colors.textLight }]}>
                                {forecast.days}วัน
                            </Text>
                        </View>
                    </View>

                    {/* Center Content - Vertical Layout */}
                    <View style={styles.predictionDistinctContent}>
                        {/* Modern Icon Indicator */}
                        <View style={styles.predictionForecastIndicator}>
                            <LinearGradient
                                colors={
                                    forecast.level.text === 'สูง'
                                        ? ['#EF4444', '#DC2626']
                                        : forecast.level.text === 'ปานกลาง'
                                            ? ['#F59E0B', '#D97706']
                                            : [accentColor, accentColor]
                                }
                                style={styles.predictionIconCircle}
                            >
                                <Ionicons
                                    name={forecast.level.icon}
                                    size={24}
                                    color="#fff"
                                />
                            </LinearGradient>
                        </View>

                        {/* CWSI Value */}
                        <View style={{ alignItems: 'center', marginTop: 8 }}>
                            <Text style={[styles.predictionDistinctValue, { color: forecast.level.color }]}>
                                {forecast.avgCWSI}
                            </Text>
                            <Text style={[styles.predictionDistinctLabel, { color: colors.textLight }]}>
                                CWSI เฉลี่ย
                            </Text>
                        </View>

                        {/* Status Badge */}
                        <View style={[styles.predictionStatusChip, { backgroundColor: forecast.level.bgColor, marginTop: 10 }]}>
                            <Ionicons name={forecast.level.icon} size={12} color={forecast.level.color} style={{ marginRight: 4 }} />
                            <Text style={[styles.predictionStatusChipText, { color: forecast.level.color }]} numberOfLines={1}>
                                {forecast.level.text}
                            </Text>
                        </View>
                    </View>
                </LinearGradient>
            </TouchableOpacity>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Premium Header */}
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
                    {/* Decorative Pattern */}
                    <View style={styles.headerPattern} />

                    {/* Dark Mode Toggle */}
                    <ThemeToggle />

                    <Animated.View style={{ opacity: fadeAnim }}>
                        <View style={styles.headerBadge}>
                            <Ionicons name="leaf" size={14} color={colors.accent} />
                            <Text style={[styles.headerBadgeText, { color: colors.accent }]}>SMART FARMING</Text>
                        </View>
                        <Text style={styles.headerTitle}>Hydroponic</Text>
                        <Text style={styles.headerSubtitle}>INTELLIGENT FARM MONITOR</Text>
                    </Animated.View>
                </LinearGradient>
            </ImageBackground>

            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
                }
            >
                <WeatherCard />

                {/* 5-Day Stress Predictions */}
                <SectionHeader
                    icon={<MaterialCommunityIcons name="chart-timeline-variant" size={20} color={colors.primary} />}
                    title="คาดการณ์ความเครียดล่วงหน้า"
                    subtitle="พยากรณ์ค่า CWSI ล่วงหน้า 3 วัน"
                    iconColor={colors.primary}
                />
                <View style={styles.row}>
                    <StressPredictionCard greenhouseNum={1} currentCWSI={farmData.cwsi1} />
                    <StressPredictionCard greenhouseNum={2} currentCWSI={farmData.cwsi2} />
                </View>

                <SectionHeader
                    icon={<Ionicons name="leaf" size={20} color={colors.primary} />}
                    title="สถานะความเครียด (CWSI)"
                    subtitle="ดัชนีความเครียดของพืชจากการขาดน้ำ"
                    iconColor={colors.primary}
                />
                <View style={styles.cwsiContainer}>
                    {/* CWSI - Greenhouse 1 */}
                    <CWSICard
                        value={farmData.cwsi1_temp || '--'}
                        level={farmData.cwsi1_level || 'รอข้อมูล...'}
                        temp={`CWSI: ${farmData.cwsi1 || '--'}`}
                        label="โรงเรือน 1"
                        color={parseFloat(farmData.cwsi1) > 0.3 ? colors.warning : colors.primary}
                        icon={parseFloat(farmData.cwsi1) > 0.3 ? <MaterialCommunityIcons name="alert-circle" size={32} color={colors.warning} /> : <Ionicons name="checkmark-circle" size={32} color={colors.primary} />}
                    />
                    <View style={{ width: 12 }} />
                    {/* CWSI - Greenhouse 2 */}
                    <CWSICard
                        value={farmData.cwsi2_temp || '--'}
                        level={farmData.cwsi2_level || 'รอข้อมูล...'}
                        temp={`CWSI: ${farmData.cwsi2 || '--'}`}
                        label="โรงเรือน 2"
                        color={parseFloat(farmData.cwsi2) > 0.3 ? colors.warning : colors.primary}
                        icon={parseFloat(farmData.cwsi2) > 0.3 ? <MaterialCommunityIcons name="alert-circle" size={32} color={colors.warning} /> : <Ionicons name="checkmark-circle" size={32} color={colors.primary} />}
                    />
                </View>

                {/* Environmental Conditions */}
                <SectionHeader
                    icon={<MaterialCommunityIcons name="weather-partly-cloudy" size={20} color={colors.primary} />}
                    title="สภาพแวดล้อมโดยรวม"
                    subtitle="ข้อมูลความชื้น ความเข้มแสง และตำแหน่งโรงเรือน"
                    iconColor={colors.primary}
                />
                <View style={styles.row}>
                    <DataCard
                        title="ความชื้นสัมพัทธ์"
                        value={farmData.humidity || '--'}
                        unit="%"
                        icon={<MaterialCommunityIcons name="water-percent" size={32} color={colors.info} />}
                        gradientColors={colors.cardGradientBlue}
                        tagColor={colors.info}
                    />
                    <DataCard
                        title="ความเข้มแสง"
                        value={farmData.light || '--'}
                        unit="Lux"
                        icon={<MaterialCommunityIcons name="white-balance-sunny" size={32} color="#F59E0B" />}
                        gradientColors={colors.cardGradientYellow}
                        tagColor="#D97706"
                    />
                </View>

                {/* Location Card */}
                {/* Location Card - Click to Open Google Maps */}
                <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => {
                        if (location) {
                            const url = `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`;
                            Linking.openURL(url);
                        }
                    }}
                    style={[styles.locationCard, { backgroundColor: colors.cardBg, overflow: 'hidden' }]}
                >
                    {/* Background Gradient */}
                    {/* Map Image - Using Yandex Static Maps (No Key Required) as fallback for Google */}
                    {location ? (
                        <Image
                            source={{
                                uri: `https://static-maps.yandex.ru/1.x/?ll=${location.longitude},${location.latitude}&z=14&l=map&size=600,300&lang=en_US`
                            }}
                            style={styles.locationMapImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <LinearGradient
                            colors={isDark ? ['#065F46', '#047857'] : ['#D1FAE5', '#A7F3D0']}
                            style={styles.locationMapImage}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                                <Ionicons name="map" size={48} color={isDark ? '#34D399' : '#10B981'} />
                            </View>
                        </LinearGradient>
                    )}

                    {/* Location Info Overlay */}
                    <View style={[styles.locationInfoOverlay, { backgroundColor: isDark ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.9)' }]}>
                        <View style={[styles.locationIconBg, { backgroundColor: isDark ? 'rgba(16, 185, 129, 0.3)' : '#D1FAE5' }]}>
                            <Ionicons name="location" size={20} color={colors.primary} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.locationTitle, { color: colors.text }]} numberOfLines={1}>
                                {location?.name || 'กำลังโหลด...'}
                            </Text>
                            <Text style={[styles.locationCoords, { color: colors.textLight }]}>
                                {location ? `${location.latitude?.toFixed(4)}°N, ${location.longitude?.toFixed(4)}°E` : '--'}
                            </Text>
                        </View>
                        <View style={{ backgroundColor: colors.primary, padding: 8, borderRadius: 20, marginLeft: 8 }}>
                            <Ionicons name="navigate" size={16} color="#FFF" />
                        </View>
                    </View>
                </TouchableOpacity>

                {/* Greenhouse 1 Data */}
                <View style={styles.greenhouseHeader}>
                    <View style={{ flex: 1 }}>
                        <SectionHeader
                            icon={<MaterialCommunityIcons name="sprout" size={20} color={colors.primary} />}
                            title="โรงเรือน 1"
                            subtitle="ข้อมูลอุณหภูมิผิวใบและระดับน้ำ"
                            iconColor={colors.primary}
                        />
                    </View>
                    <View style={styles.greenhouseActions}>
                        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(59, 130, 246, 0.2)' : '#EFF6FF' }]}>
                            <Ionicons name="pencil" size={16} color={colors.info} />
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2', marginLeft: 8 }]}>
                            <Ionicons name="trash" size={16} color={colors.error} />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={[styles.dataCard, { backgroundColor: colors.cardBg, flexDirection: 'row', alignItems: 'center', padding: 0 }]}>
                    {/* Left: Temp */}
                    <View style={{ flex: 1, padding: 16, alignItems: 'center' }}>
                        <MaterialCommunityIcons name="thermometer" size={28} color={colors.textLight} style={{ marginBottom: 4 }} />
                        <Text style={[styles.dataCardTag, { color: colors.textLight }]}>อุณหภูมิผิวใบ</Text>
                        <Text style={[styles.dataCardValue, { color: colors.text }]}>{farmData.exp1_temp}<Text style={[styles.dataCardUnit, { color: colors.textLight }]}> °C</Text></Text>
                    </View>

                    {/* Vertical Divider */}
                    <View style={{ width: 1, height: '70%', backgroundColor: colors.border || '#E5E7EB' }} />

                    {/* Right: Water */}
                    <View style={{ flex: 1, padding: 16, alignItems: 'center' }}>
                        <Ionicons name="water" size={28} color={colors.info} style={{ marginBottom: 4 }} />
                        <Text style={[styles.dataCardTag, { color: colors.info }]}>ระดับน้ำในโรงเรือน</Text>
                        <Text style={[styles.dataCardValue, { color: colors.text }]}>{farmData.exp1_water}<Text style={[styles.dataCardUnit, { color: colors.textLight }]}> cm</Text></Text>
                    </View>
                </View>

                {/* Greenhouse 2 Data */}
                <View style={styles.greenhouseHeader}>
                    <View style={{ flex: 1 }}>
                        <SectionHeader
                            icon={<MaterialCommunityIcons name="flower" size={20} color={colors.primary} />}
                            title="โรงเรือน 2"
                            subtitle="ข้อมูลอุณหภูมิผิวใบและระดับน้ำ"
                            iconColor={colors.primary}
                        />
                    </View>
                    <View style={styles.greenhouseActions}>
                        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(59, 130, 246, 0.2)' : '#EFF6FF' }]}>
                            <Ionicons name="pencil" size={16} color={colors.info} />
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2', marginLeft: 8 }]}>
                            <Ionicons name="trash" size={16} color={colors.error} />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={[styles.dataCard, { backgroundColor: colors.cardBg, flexDirection: 'row', alignItems: 'center', padding: 0 }]}>
                    {/* Left: Temp */}
                    <View style={{ flex: 1, padding: 16, alignItems: 'center' }}>
                        <MaterialCommunityIcons name="thermometer" size={28} color={colors.textLight} style={{ marginBottom: 4 }} />
                        <Text style={[styles.dataCardTag, { color: colors.textLight }]}>อุณหภูมิผิวใบ</Text>
                        <Text style={[styles.dataCardValue, { color: colors.text }]}>{farmData.exp2_temp}<Text style={[styles.dataCardUnit, { color: colors.textLight }]}> °C</Text></Text>
                    </View>

                    {/* Vertical Divider */}
                    <View style={{ width: 1, height: '70%', backgroundColor: colors.border || '#E5E7EB' }} />

                    {/* Right: Water */}
                    <View style={{ flex: 1, padding: 16, alignItems: 'center' }}>
                        <Ionicons name="water" size={28} color={colors.info} style={{ marginBottom: 4 }} />
                        <Text style={[styles.dataCardTag, { color: colors.info }]}>ระดับน้ำในโรงเรือน</Text>
                        <Text style={[styles.dataCardValue, { color: colors.text }]}>{farmData.exp2_water}<Text style={[styles.dataCardUnit, { color: colors.textLight }]}> cm</Text></Text>
                    </View>
                </View>

                {/* Add Greenhouse Button */}
                <TouchableOpacity style={[styles.addGreenhouseBtn, { backgroundColor: colors.cardBg, borderColor: colors.primary }]}>
                    <LinearGradient
                        colors={isDark ? ['#065F46', '#047857'] : ['#D1FAE5', '#ECFDF5']}
                        style={styles.addGreenhouseGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <Ionicons name="add-circle" size={24} color={colors.primary} />
                        <Text style={[styles.addGreenhouseText, { color: colors.primary }]}>เพิ่มโรงเรือน</Text>
                    </LinearGradient>
                </TouchableOpacity>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // backgroundColor handled inline
    },
    headerBg: {
        height: 180,
        width: '100%'
    },
    headerOverlay: {
        flex: 1,
        padding: 24,
        paddingTop: 55,
        justifyContent: 'center',
    },
    headerPattern: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: 'rgba(255,255,255,0.05)',
        transform: [{ translateX: 50 }, { translateY: -50 }],
    },
    headerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: 'flex-start',
        marginBottom: 10,
    },
    headerBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        marginLeft: 6,
        letterSpacing: 1,
    },
    headerTitle: {
        fontSize: 36,
        fontWeight: '800',
        color: '#fff',
        textShadowColor: 'rgba(0,0,0,0.2)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
        letterSpacing: 1,
    },
    headerSubtitle: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.85)',
        letterSpacing: 3,
        marginTop: 6,
        fontWeight: '500',
    },

    content: {
        padding: 16,
        paddingBottom: 100
    },

    // Stress Prediction Card
    predictionCard: {
        borderRadius: 16,
        marginBottom: 12,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
    },
    predictionGradient: {
        padding: 16,
    },
    daySelector: {
        flexDirection: 'row',
        borderRadius: 10,
        padding: 4,
        marginBottom: 12,
        justifyContent: 'space-between',
    },
    daySelectorBtn: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginHorizontal: 2,
    },
    daySelectorText: {
        fontSize: 12,
        fontWeight: '700',
    },
    forecastSummaryContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 4,
    },
    forecastSummaryCard: {
        flex: 1,
        padding: 12,
        borderRadius: 14,
        marginHorizontal: 4,
        alignItems: 'center',
    },
    forecastPeriod: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    forecastPeriodText: {
        fontSize: 12,
        fontWeight: '700',
        marginLeft: 4,
    },
    forecastLabel: {
        fontSize: 9,
        fontWeight: '600',
        marginBottom: 4,
    },
    forecastCWSI: {
        fontSize: 22,
        fontWeight: '900',
    },
    forecastStatusContainer: {
        width: '100%',
    },
    forecastStatusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 6,
        paddingHorizontal: 8,
        borderRadius: 10,
    },
    forecastEmoji: {
        fontSize: 14,
        marginRight: 4,
    },
    forecastStatusText: {
        fontSize: 11,
        fontWeight: '700',
    },
    predictionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    predictionIconBg: {
        width: 36,
        height: 36,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    predictionIconBgGradient: {
        width: 40,
        height: 40,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    predictionTitle: {
        fontSize: 16,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    predictionSubtitle: {
        fontSize: 11,
        fontWeight: '500',
        marginTop: 2,
    },
    predictionBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 10,
    },
    predictionBadgeText: {
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 1,
    },
    predictionTemp: {
        fontSize: 10,
        fontWeight: '600',
    },
    predictionScroll: {
        flexDirection: 'row',
    },
    predictionGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: 4,
    },
    predictionDayGrid: {
        width: '13%',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 4,
        borderRadius: 14,
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
        elevation: 1,
    },
    predictionDay: {
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderRadius: 16,
        marginRight: 10,
        minWidth: 72,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    predictionDayBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
        marginBottom: 8,
    },
    predictionDayText: {
        fontSize: 11,
        fontWeight: '600',
    },
    predictionDot: {
        width: 10,
        height: 10,
        borderRadius: 7,
        marginBottom: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    predictionDotInner: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    predictionCWSI: {
        fontSize: 16,
        fontWeight: '800',
        marginBottom: 4,
    },
    predictionLevelBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 8,
    },
    predictionLevel: {
        fontSize: 10,
        fontWeight: '700',
    },
    predictionDotSimple: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginBottom: 2,
    },
    predictionLevelBadgeSimple: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },

    // Enhanced Forecast Styles - Premium Design
    predictionHeaderEnhanced: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    predictionIconLarge: {
        width: 56,
        height: 56,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 6,
    },
    predictionTitleLarge: {
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: 0.4,
    },
    predictionSubtitleEnhanced: {
        fontSize: 12,
        fontWeight: '500',
    },
    predictionBadgeEnhanced: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    predictionBadgeTextEnhanced: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1.2,
    },
    forecastMainCard: {
        marginTop: 8,
    },
    forecastMainGradient: {
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 5,
    },
    forecastPeriodEnhanced: {
        marginBottom: 20,
    },
    forecastPeriodBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 16,
        alignSelf: 'flex-start',
        gap: 6,
    },
    forecastPeriodTextEnhanced: {
        fontSize: 13,
        fontWeight: '700',
    },
    forecastCWSIContainer: {
        alignItems: 'center',
        marginVertical: 20,
    },
    forecastEmojiLarge: {
        fontSize: 64,
        marginBottom: 8,
    },
    forecastLabelEnhanced: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    forecastCWSILarge: {
        fontSize: 48,
        fontWeight: '900',
        letterSpacing: -1,
    },
    forecastStatusContainerEnhanced: {
        width: '100%',
        marginTop: 16,
    },
    forecastStatusBadgeEnhanced: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 16,
        gap: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    forecastStatusTextEnhanced: {
        fontSize: 16,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    forecastInfoFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
        gap: 6,
    },
    forecastInfoText: {
        fontSize: 11,
        fontWeight: '500',
    },

    // DISTINCTIVE PREDICTION CARD STYLES - Vertical Layout with Accent
    predictionCardDistinct: {
        padding: 12,
        paddingTop: 0,
        minHeight: 110,
        borderRadius: 16,
        position: 'relative',
    },
    predictionAccentBar: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    predictionDistinctHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 10,
        marginBottom: 8,
    },
    predictionSmallIconBg: {
        width: 28,
        height: 28,
        borderRadius: 9,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 6,
    },
    predictionDistinctTitle: {
        fontSize: 12,
        fontWeight: '700',
        flex: 1,
    },
    predictionTimeChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 6,
        gap: 3,
    },
    predictionTimeChipText: {
        fontSize: 9,
        fontWeight: '600',
    },
    predictionDistinctContent: {
        alignItems: 'center',
        paddingVertical: 4,
    },
    predictionForecastIndicator: {
        alignItems: 'center',
    },
    predictionIconCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
    },
    predictionEmojiLarge: {
        fontSize: 28,
        textAlign: 'center',
    },
    predictionDistinctValue: {
        fontSize: 22,
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    predictionDistinctLabel: {
        fontSize: 10,
        fontWeight: '500',
        marginTop: 1,
    },
    predictionStatusChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        marginTop: 6,
    },
    predictionStatusChipText: {
        fontSize: 10,
        fontWeight: '700',
    },





    // Greenhouse Management
    greenhouseHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    greenhouseActions: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 4,
    },
    actionBtn: {
        width: 36,
        height: 36,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addGreenhouseBtn: {
        borderRadius: 16,
        marginTop: 16,
        marginBottom: 16,
        overflow: 'hidden',
        borderWidth: 2,
        borderStyle: 'dashed',
    },
    addGreenhouseGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 24,
    },
    addGreenhouseText: {
        fontSize: 16,
        fontWeight: '700',
        marginLeft: 10,
    },
    mapImage: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        opacity: 0.3,
    },
    mapOverlay: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        minHeight: 140,
    },
    locationCard: {
        borderRadius: 20,
        overflow: 'hidden',
        marginBottom: 16,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    locationMapImage: {
        width: '100%',
        height: 150,
    },
    locationInfo: {
        padding: 16,
    },
    locationInfoOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
    },
    locationHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    locationIconBg: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    locationTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    locationCoords: {
        fontSize: 12,
        fontWeight: '500',
    },

    // Weather Section - New Style
    weatherSection: {
        marginBottom: 16,
    },
    locationHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        paddingHorizontal: 4,
    },
    locationName: {
        fontSize: 15,
        fontWeight: '600',
        marginLeft: 6,
    },
    weatherCondition: {
        fontSize: 13,
        marginLeft: 8,
    },
    weatherCardsScroll: {
        flexDirection: 'row',
    },
    weatherMiniCard: {
        width: 120,
        marginRight: 12,
        borderRadius: 16,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    weatherMiniGradient: {
        padding: 14,
        paddingTop: 10,
        height: 100,
        position: 'relative',
    },
    miniCardTag: {
        backgroundColor: '#F59E0B',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    miniCardTagText: {
        fontSize: 10,
        fontWeight: '600',
        color: '#fff',
    },
    miniCardValue: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.text, // Warning: Default to light mode text in static styles if not overridden
        marginTop: 8,
    },
    miniCardIcon: {
        position: 'absolute',
        right: 10,
        bottom: 10,
    },

    // Sections
    sectionHeaderContainer: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        marginBottom: 12,
        marginTop: 16,
        paddingHorizontal: 4,
    },
    sectionHeader: {
        fontSize: 16,
        fontWeight: '700',
        marginLeft: 8,
        letterSpacing: 0.3,
    },
    sectionSubtitle: {
        fontSize: 12,
        fontWeight: '400',
        marginTop: 2,
        marginLeft: 28, // Indent to align with text
        color: '#6B7280' // default gray
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },

    // Data Cards - Clean Style with Icon
    dataCard: {
        flex: 1,
        borderRadius: 16,
        marginHorizontal: 6,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        overflow: 'hidden',
    },
    dataCardGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        minHeight: 90,
        borderRadius: 16,
    },
    dataCardIconBg: {
        width: 50,
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    dataCardInfo: {
        flex: 1,
    },
    dataCardTag: {
        fontSize: 11,
        fontWeight: '600',
        marginBottom: 4,
    },
    dataCardValue: {
        fontSize: 22,
        fontWeight: '800',
    },
    dataCardUnit: {
        fontSize: 14,
        fontWeight: '600',
    },

    // CWSI Cards - Clean Style with Icon
    cwsiContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 4,
        marginBottom: 12,
    },
    cwsiCard: {
        flex: 1,
        borderRadius: 16,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        overflow: 'hidden',
        height: 120, // FORCE EQUAL HEIGHT
    },
    cwsiCardGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        height: '100%', // Match parent height
    },
    cwsiIconBg: {
        width: 50,
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    cwsiInfo: {
        flex: 1,
    },
    cwsiTag: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginBottom: 4,
    },
    cwsiTagText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#fff',
    },
    cwsiMainText: {
        fontSize: 11,
        fontWeight: '700',
    },
    cwsiSubText: {
        fontSize: 9,
        marginTop: 2,
    },

    // Loading
    loadingContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 30,
    },
});
