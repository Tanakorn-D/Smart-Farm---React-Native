// DEPRECATED: This file contains static theme definitions.
// Please use ThemeContext for all new components to ensure Dark Mode support.
// Colors defined here should eventually be migrated to ThemeContext.
export const theme = {
  colors: {
    primary: '#2D5016', // Dark Green (Welcome screen button color)
    secondary: '#8BC34A', // Light Green (Welcome screen Andrographis color)
    accent: '#81C784', // Pale Green
    background: '#F5F5F5', // Light Grey background
    card: '#FFFFFF',
    text: '#1B5E20', // Dark Green Text
    textSecondary: '#616161',
    white: '#FFFFFF',
    error: '#D32F2F',
    warning: '#FFA000',
    lightControl: '#FFF9C4', // For light "on" state (yellowish)
    purpleLight: '#E1BEE7', // For the purple light
    humidity: '#E3F2FD', // Light Blue
  },
  spacing: {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
  },
  borderRadius: {
    s: 8,
    m: 12,
    l: 20,
    xl: 30, // For rounded buttons/containers
  },
  shadows: {
    card: {
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    button: {
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 4.65,
      elevation: 8,
    }
  }
};
