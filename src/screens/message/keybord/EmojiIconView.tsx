import { useRef, useState, memo } from "react";
import { useColorScheme, View, TouchableOpacity, Text, StyleSheet, SectionList } from "react-native";
import { emojiData } from "../../../services/RenderSectionList";
import TextTheme from "../../../components/TextTheme";
import YStack from "../../../components/YStack";
import XStack from "../../../components/XStack";
import { darkTheme, lightTheme } from "../../../services/paperTheme";


// Function to create rows of emojis  
const createRows = (data: any) => {
    const rows = [];
    for (let i = 0; i < data.length; i += 8) {
        rows.push(data.slice(i, i + 8)); // Create sub-arrays of up to 8 emojis  
    }
    return rows;
};
const EmojiIconView = ({ onEmojiSet }: any) => {
    //console.log('EmojiIconView')
    const sectionListRef = useRef<any>(null); // Create a ref for the SectionList  
    const colorScheme = useColorScheme();
    const [isDark, setIsDark] = useState<boolean>(colorScheme === 'dark');
    const getEmojiFromCode = (code: any) => {
            if (Array.isArray(code)) {
                return String.fromCodePoint(...code); // Handle combined code points  
            } else { 
                return String.fromCodePoint(code);
            }
    };
     const getEmojiFromCodes = (code: any) => {
            if (Array.isArray(code.emoji)) {
                return String.fromCodePoint(...code.emoji); // Handle combined code points  
            } else { 
                return String.fromCodePoint(code.emoji);
            }
    };
    const scrollToSection = (sectionIndex: any) => {
        // Using scrollToLocation to scroll to the first item in the specified section  
        sectionListRef.current.scrollToLocation({
            animated: true, // Scroll is animated  
            itemIndex: 0, // The first item in the section  
            sectionIndex: sectionIndex, // Index of the section to scroll to  
            viewPosition: 0 // Position the item at the top of the SectionList  
        });
    };
    const ListItem = memo(({ item: emojis }: any) => {
        return (<View style={styles.row}>
            {emojis.map((emoji: any, index: any) => (
                <TouchableOpacity key={index} style={styles.emojiItem} onPress={() => {
                    // emojiset(emojiunicode[item]);
                    //emojiset(item.emoji)
                    if (Array.isArray(emoji)) {
                    //   String.fromCodePoint(...code); // Handle combined code points  
                        onEmojiSet({emoji:getEmojiFromCode(emoji),length: 1})

                    } else { 
                        //   String.fromCodePoint(code);
                       onEmojiSet({emoji:getEmojiFromCode(emoji),length: 1})

                    }

                   // onEmojiSet(getEmojiFromCode(emoji))
                }}>
                    <Text style={styles.emojiText}>{getEmojiFromCode(emoji)}</Text>
                </TouchableOpacity>
            ))}
        </View>
        );
    });
    const renderEmojiRow = (props: any) => {
        return <ListItem {...props} />
    };


    const renderSectionHeader = ({ section: { title } }: any) => (
        <TextTheme text={title} style={[styles.header ]}/>
    );

    const modifiedSections = emojiData.map(section => ({
        title: section.title,
        data: createRows(section.data), // Convert each section's data into rows  
    }));
    const ITEM_HEIGHT = 50; // Height of each item  
    const HEADER_HEIGHT = 30; // Height of each section header  

    // Implement getItemLayout  
    const getItemLayout = (data: any, index: any) => {
        const sectionIndex = Math.floor(index / 2.1); // Assuming 3 items per section  
        const indexInSection = index % 2; // Reset index for the items within the section  
        // Calculate the offset based on the section header height and item heights  
        const offset = sectionIndex * (ITEM_HEIGHT + HEADER_HEIGHT) + HEADER_HEIGHT;
        return { length: ITEM_HEIGHT, offset, index: indexInSection };
    };

    // Handle scroll failures  
    const onScrollToIndexFailed = (info: any) => {
        console.warn(`Failed to scroll to index: ${info.index}`);
        // You could implement additional logic here if needed  
    };

    return (
        <View style={{flex:1,flexDirection:'column', justifyContent:'center',   }} >


                <View style={[styles.container,{  }]}> 
                    <SectionList
                            ref={sectionListRef}
                            sections={modifiedSections} // Use modified sections with rows  
                            keyExtractor={(item, index) => item + index}
                            renderItem={renderEmojiRow}
                            renderSectionHeader={renderSectionHeader}
                            getItemLayout={getItemLayout}
                            onScrollToIndexFailed={onScrollToIndexFailed}
                             
                        />
                        <View style ={{ borderRadius: 25,  borderWidth: 3,  
                        flexDirection:'row', alignContent:'space-evenly',justifyContent:'center',gap:10,
                            backgroundColor: lightTheme.colors.onBackground  
                         }}>
                            <TouchableOpacity onPress={() => scrollToSection(1)}>
                                <Text style={styles.categry}> 🕖</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => scrollToSection(0)}>
                                <Text style={styles.categry}> 😀</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => scrollToSection(1)}>
                                <Text style={styles.categry}> ❤️</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => scrollToSection(2)}>
                                <Text style={styles.categry}> 🐻</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => scrollToSection(3)}>
                                <Text style={styles.categry}> 🍇</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => scrollToSection(4)}>
                                <Text style={styles.categry}> 🏡</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => scrollToSection(5)}>
                                <Text style={styles.categry}> 🎮</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => scrollToSection(6)}>
                                <Text style={styles.categry}> 💠</Text>
                            </TouchableOpacity>
                        </View>
                </View> 
        </View >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 10,
        padding: 5,
        paddingBottom: 0,
         
    },
    title: {
        fontSize: 16,
        marginBottom: 20,
    },
    header: {
        fontSize: 12,

        padding: 6,
        fontWeight: '700',
        fontFamily: 'Roboto-Bold'
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between', // Evenly space emojis in the row  
        paddingVertical: 1,
        height: 42
    },
    emojiItem: {
        flex: 1, // Grow to fill the available space  
        alignItems: 'center',
        //padding: 2, // Space around the emoji  
        // backgroundColor: 'red'
    },
    emojiText: {
        fontSize: 30,
        margin: 0,  // Remove margin  
        padding: 0,  // Remove padding  
        lineHeight: 42,
        fontFamily: 'NotoColorEmoji-Regular'
    },
    categry: {
        fontSize: 24,
        margin: 0,  // Remove margin  
        padding: 0,  // Remove padding  
        lineHeight: 32,  // Keep it uniform  
        //backgroundColor: 'red'
        fontFamily: 'NotoColorEmoji-Regular',
     },
});

export default memo(EmojiIconView)