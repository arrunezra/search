import { View, Text } from 'react-native'
import React from 'react'
import { SwipeableComponent } from '../chats/Swipetest';

const UsersView = (props: any) => {
    const handleSwipeLeft = () => {
        // Handle left swipe action
        //console.log('Swiped left');
    };

    const handleSwipeRight = () => {
        // Handle right swipe action
        //console.log('Swiped right');
    };

    return (
        <View style={{ flex: 1, }}>
            <SwipeableComponent
                onSwipeLeft={handleSwipeLeft}
                onSwipeRight={handleSwipeRight}
            >
                <Text style={{ color: 'black', fontSize: 20 }}>This item can be swiped.</Text>
            </SwipeableComponent>
        </View>
    );
}

export default UsersView