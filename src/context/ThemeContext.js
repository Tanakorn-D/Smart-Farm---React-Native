import React, { createContext, useContext, useState } from 'react';

// Light Theme Colors
const lightColors = {
    primary: '#10B981',
    primaryDark: '#064E3B',
    secondary: '#059669',
    accent: '#F59E0B',
    gold: '#D4AF37',
    background: '#F0FDF4',
    cardBg: '#FFFFFF',
    text: '#1F2937',
    textLight: '#6B7280',
    surface: 'rgba(255,255,255,0.95)',
    border: '#E5E7EB',

    // Gradients
    headerGradient: ['rgba(45, 80, 22, 0.75)', 'rgba(45, 80, 22, 0.5)', 'rgba(45, 80, 22, 0.05)'],
    cardGradientPrimary: ['#ECFDF5', '#D1FAE5'],
    cardGradientYellow: ['#FEF3C7', '#FDE68A'],
    cardGradientBlue: ['#DBEAFE', '#BFDBFE'],
    cardGradientOrange: ['#FFEDD5', '#FED7AA'],
    cardGradientRed: ['#FEE2E2', '#FECACA'],

    // Status Colors (for tags/icons)
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',

    // Specific elements
    iconBg: 'rgba(255,255,255,0.8)',
    tabBarBg: 'rgba(45, 80, 22, 0.95)',
    tabBarActive: '#FFFFFF',
    tabBarInactive: 'rgba(255, 255, 255, 0.55)',
};

// Dark Theme Colors
const darkColors = {
    primary: '#34D399',
    primaryDark: '#065F46',
    secondary: '#10B981',
    accent: '#FBBF24',
    gold: '#F59E0B',
    background: '#111827',
    cardBg: '#1F2937',
    text: '#F9FAFB',
    textLight: '#9CA3AF',
    surface: 'rgba(31,41,55,0.95)',
    border: '#374151',

    // Gradients (Darker versions)
    headerGradient: ['rgba(17, 24, 39, 0.95)', 'rgba(17, 24, 39, 0.8)', 'rgba(17, 24, 39, 0.4)'],
    cardGradientPrimary: ['#065F46', '#064E3B'],
    cardGradientYellow: ['#78350F', '#451A03'],
    cardGradientBlue: ['#1E3A8A', '#172554'],
    cardGradientOrange: ['#7C2D12', '#431407'],
    cardGradientRed: ['#7F1D1D', '#450A0A'],

    // Status Colors (Lighter/Brighter for dark mode if needed, or keeping same)
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#60A5FA',

    // Specific elements
    iconBg: 'rgba(255, 255, 255, 0.1)',
    tabBarBg: 'rgba(17, 24, 39, 0.95)',
    tabBarActive: '#10B981',
    tabBarInactive: '#9CA3AF',
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [isDark, setIsDark] = useState(false);

    const toggleTheme = () => setIsDark(!isDark);

    const colors = isDark ? darkColors : lightColors;

    return (
        <ThemeContext.Provider value={{ isDark, toggleTheme, colors }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
};

export { lightColors, darkColors };
