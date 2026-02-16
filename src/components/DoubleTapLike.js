import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
    runOnJS,
} from 'react-native-reanimated';
import { TapGestureHandler } from 'react-native-gesture-handler';
import Icon from './Icon'; // your svg icon wrapper

export default function DoubleTapLike({ onLike }) {
    const scale = useSharedValue(0);
    const opacity = useSharedValue(0);

    const animateHeart = () => {
        scale.value = 0;
        opacity.value = 1;

        scale.value = withSpring(1.2, { damping: 6 }, () => {
            scale.value = withTiming(0, { duration: 200 });
            opacity.value = withTiming(0, { duration: 200 });
        });

        if (onLike) runOnJS(onLike)();
    };

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    return (
        <TapGestureHandler numberOfTaps={2} onActivated={animateHeart}>
            <Animated.View style={StyleSheet.absoluteFill}>
                <Animated.View style={[styles.heartContainer, animatedStyle]}>
                    <Icon name="heart" size={100} color="white" />
                </Animated.View>
            </Animated.View>
        </TapGestureHandler>
    );
}

const styles = StyleSheet.create({
    heartContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
