import { View, Text, StyleSheet } from 'react-native'
import React, { useRef } from 'react'
import Video from 'react-native-video';
import { darkTheme } from '../../services/paperTheme';

const VideoPlayer = (parm: any) => {
     console.log('param video===', parm)
    return (
        <Video
            source={{ uri: parm.route.params.uri }} // Source of the video  
            style={[style.backgroundVideo,{ backgroundColor:  darkTheme.colors.primary,}]}
            controls={true} // Show default video controls  
            resizeMode="contain" // Adjust the video display  
            onError={(error) => console.log('Video Error:', error)} // Error handling  
        />

    )
}
const style = StyleSheet.create({
    mainPlayerView: {
        flex: 1,
        alignItems: 'center'
    },
    backgroundVideo: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,

    },
})
export default VideoPlayer