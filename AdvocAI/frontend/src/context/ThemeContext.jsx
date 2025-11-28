import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

export const ThemeProvider = ({ children }) => {
    const [isAlternateTheme, setIsAlternateTheme] = useState(false);

    const toggleTheme = () => {
        setIsAlternateTheme(prev => !prev);
    };

    const buttonGradient = isAlternateTheme
        ? 'bg-gradient-to-r from-cyan-400 via-green-400 to-yellow-400'
        : 'bg-gradient-to-r from-cyan-500 via-purple-500 to-amber-500';

    const value = {
        isAlternateTheme,
        toggleTheme,
        buttonGradient
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export default ThemeContext;
