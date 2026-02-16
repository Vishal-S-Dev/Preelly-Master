import React from 'react';
import Home from '../../assets/icons/heart.svg';
import Heart from '../../assets/icons/heart.svg';

const icons = {
    home: Home,
    heart: Heart,
};

export default function AppIcon({ name, size = 24, color = '#222' }) {
    const IconComponent = icons[name];
    if (!IconComponent) return null;

    return <IconComponent width={size} height={size} color={color} />;
}
/*

//Usage
<AppIcon name="home" size={28} color="white" />*/
