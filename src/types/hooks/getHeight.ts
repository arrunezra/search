import { useEffect, useState } from 'react';
import { Dimensions } from 'react-native';

const useThirtyPercentHeight = () => {
  const [height, setHeight] = useState(Dimensions.get('window').height * 0.3);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setHeight(window.height * 0.3);
    });
    return () => subscription?.remove();
  }, []);

  return height;
};
export default useThirtyPercentHeight;