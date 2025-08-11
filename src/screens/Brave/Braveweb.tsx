import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import WebView from 'react-native-webview';

const Braveweb = () => {
    return (

        <WebView source={{ uri: 'www.youtube.com' }}
            style={{ flex: 1 }}
            injectedJavaScript={`
            const braveSteal = window.BraveSteal;

braveSteal.scrapeData('www.youtube.com', (data) => {
  // Handle scraped data
});
          `}
            useWebView2={true}
        />

    )
}

export default Braveweb

const styles = StyleSheet.create({})