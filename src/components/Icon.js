import Home from '../../assets/icons/heart.svg';
import Search from '../../assets/icons/heart.svg';

const ICONS = { home: Home, search: Search };

export default function Icon({ name, size = 24, color = '#222' }) {
    const SvgIcon = ICONS[name];
    return SvgIcon ? <SvgIcon width={size} height={size} color={color} /> : null;
}


 /*Usage*/
 /*<Icon name="home" size={28} color="white" />*/