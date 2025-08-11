
import AsyncStorage from "@react-native-async-storage/async-storage"



const getStoreStringValue = async (param: any) => {
    try {
        return await AsyncStorage.getItem(param)
    } catch (e) {
        // read error
    }

}
const setStoreStringValue = (key: any, value: any) => {
    //console.log(key, value)
    try {
        AsyncStorage.setItem(key, value)
    } catch (e) {
        // save error
    }


}

const getStoreBooleanValue = async (parm: any) => {
    try {
        let bool = await AsyncStorage.getItem(parm);
        return (bool == null || bool == undefined) ? null : bool.toLowerCase() === 'true' ? true : false;
    } catch (e) {
        // read error
    }

}
const setStoreBooleanValue = async (key: any, value: any) => {
    try {
        value = value.toString()
        await AsyncStorage.setItem(key, value)
    } catch (e) {
        // save error
    }


}

const getStoreObject = async (parm: any) => {
    try {
        const jsonValue = await AsyncStorage.getItem(parm);
        return jsonValue != null ? JSON.parse(jsonValue) : null
    } catch (e) {
        // read error
    }
}

const setStoreObject = async (key: any, value: any) => {
    try {
        const jsonValue = JSON.stringify(value)
        // console.log('jsonValue', jsonValue)
        // console.log('key', key)

        await AsyncStorage.setItem(key, jsonValue)
    } catch (e) {
        // save error
    }


}

const removeValue = async (key: any) => {
    try {
        await AsyncStorage.removeItem(key)
    } catch (e) {
        // remove error
    }


}

export {
    getStoreStringValue,
    setStoreStringValue,
    getStoreBooleanValue,
    setStoreBooleanValue,
    getStoreObject,
    setStoreObject,
    removeValue
};





