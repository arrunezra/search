import { StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native'
import React, { useCallback, useEffect, useState, memo } from 'react'
import { FlashList } from '@shopify/flash-list'
import { AppDispatch, RootState } from '../../../../redux/store/store'
import { useSelector, useDispatch } from 'react-redux'
import { setImageToChat } from '../../../../redux/reducer/gifSlice'
import FastImage from '@d11/react-native-fast-image'
import YStack from '../../../../components/YStack'
import { fetchGifImages } from '../../../../redux/thunk/animationImage'
import { customegifUrl } from '../../../../types/EnvironmentValue'

// Constants
const { width } = Dimensions.get('window');
const ITEMS_PER_PAGE = 10;
const NUM_COLUMNS = 3;
const ITEM_SIZE = width / NUM_COLUMNS;

// Types
interface AnimationItem {
  id: number;
  url: string;
  thumbnail: string;
}

interface AnimationState {
  animations: AnimationItem[];
  total: number;
  status: string;
  error?: string;
}

const MyGif = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, status } = useSelector((state: RootState) => state.animation);
  const [page, setPage] = useState(1);
  
  const totalPages = Math.ceil(items.total / ITEMS_PER_PAGE);

  useEffect(() => {
    dispatch(fetchGifImages({ page, pageSize: ITEMS_PER_PAGE }));
  }, [dispatch, page]);

  const handleImagePress = useCallback((item: AnimationItem) => {
    dispatch(setImageToChat({
      isSend: true,
      url: `${customegifUrl}${item.url}`,
      displayGifImage: `${customegifUrl}${item.thumbnail}`
    }));
  }, [dispatch]);

  const handleEndReached = useCallback(() => {
    if (page < totalPages && status !== 'loading') {
      setPage(prev => prev + 1);
    }
  }, [page, totalPages, status]);

  // Memoized render item component
  const RenderItem = memo(({ item, index }: { item: AnimationItem; index: number }) => (
    <View style={styles.itemContainer}>
      <TouchableOpacity
        onPress={() => handleImagePress(item)}
        activeOpacity={0.7}
      >
        <FastImage
          style={styles.image}
          source={{
            uri: `${customegifUrl}${item.url}`,
            priority: FastImage.priority.normal,
          }}
          resizeMode={FastImage.resizeMode.cover}
        />
      </TouchableOpacity>
    </View>
  ));

  const keyExtractor = useCallback((item: AnimationItem) => item.id.toString(), []);

  // Memoized list data with proper IDs
  const listData = React.useMemo(() => 
    items.animations.map((item, index) => ({
      ...item,
      id: index // Use existing ID or fallback to index
    })),
    [items.animations]
  );

  return (
    <YStack flex={1} style={styles.container}>
      <FlashList
        data={listData}
        renderItem={({ item, index }) => <RenderItem item={item} index={index} />}
        keyExtractor={keyExtractor}
        numColumns={NUM_COLUMNS}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          status === 'loading' ? null : <Text style={styles.emptyText}>No GIFs Found</Text>
        }
        ListFooterComponent={
          status === 'loading' ? <Text style={styles.loadingText}>Loading more...</Text> : null
        }
      />
    </YStack>
  );
};

export default MyGif;

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
  },
  itemContainer: {
    flex: 1,
    height: ITEM_SIZE,
    width: ITEM_SIZE,
    padding: 2,
  },
  image: {
    height: '100%',
    width: '100%',
    alignSelf: "center",
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  loadingText: {
    textAlign: 'center',
    padding: 10,
    fontSize: 14,
    color: '#666',
  },
});