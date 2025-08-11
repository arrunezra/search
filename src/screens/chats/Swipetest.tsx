import React, { useRef } from 'react';
import { Animated, View } from 'react-native';
import { PanGestureHandler, State } from 'react-native-gesture-handler';
export const SwipeableComponent = ({ children, onSwipeLeft, onSwipeRight }: any) => {
    const translateX = useRef(new Animated.Value(0)).current;
    const panGestureHandlerRef = useRef(null);

    const handleGestureEvent = Animated.event(
        [
            {
                nativeEvent: {
                    translationX: translateX,
                },
            },
        ],
        {
            useNativeDriver: true,
        }
    );

    const handleSwipeComplete = (event: any) => {
        const { velocityX } = event.nativeEvent;
        const threshold = 150; // Adjust threshold as needed
        if (velocityX > threshold) {
            onSwipeRight();
            translateX.setValue(0);
        } else if (velocityX < -threshold) {
            onSwipeLeft();
            translateX.setValue(0);
        } else {
            translateX.setValue(0);
        }
    };

    return (
        <PanGestureHandler
            ref={panGestureHandlerRef}
            onGestureEvent={handleGestureEvent}
            onHandlerStateChange={handleSwipeComplete}
        >
            <Animated.View
                style={{
                    transform: [{ translateX: translateX }],
                }}
            >
                {children}
            </Animated.View>
        </PanGestureHandler>
    );
};
