import { TouchableOpacity, useColorScheme } from "react-native";
import { useCallback, useState } from "react";
import YStack from "../../../components/YStack";
import { darkTheme, lightTheme } from "../../../services/paperTheme";
import { Icon } from "react-native-paper";
import XStack from "../../../components/XStack";
import { FBDB } from "../../../services/firebase/config";

const BackUpChatDetails = (props:any)=>{
    const { navigation } = props;

        const scheme = useColorScheme();
    
        const [isDark, setIsDark] = useState<boolean>(scheme === 'dark');
 


 
return (
    <YStack style={{flex:1, flexDirection:'row' , justifyContent:'center',alignContent:'center',}}>
        <XStack  style={{flex:1, flexDirection:'row' , justifyContent:'center',alignContent:'center',gap:20}}>
          <TouchableOpacity style={{marginTop:10}} onLongPress={async () => {
                                navigation.navigate('GalleryCapture', { type: 'backup' });
        
                            }}
                                delayLongPress={1000}>
                            <Icon
                                source="database"
                                 color={darkTheme.colors.onPrimary}
                                size={48}
                            />
         
                             </TouchableOpacity>

                              <TouchableOpacity style={{marginTop:10}} onLongPress={async () => {
                                navigation.navigate('GalleryCapture', { type: 'gallerydelete' });

        
                            }}
                                delayLongPress={1000}>
                            <Icon
                                source="image-album"
                                 color={darkTheme.colors.onPrimary}
                                size={48}
                            />
         
                             </TouchableOpacity>
                             </XStack>
    </YStack>
)
}
export  default BackUpChatDetails;