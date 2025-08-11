import { useEffect, useState } from "react";
import { isEmpty, isUndorNull } from "../types/validateCheck";
import { getStoreBooleanValue, getStoreObject } from "./asyncstorge";

export const useIsAdmin = () => {
    const [admin, setAdmin] = useState<any>(false);
    useEffect(() => {
        const getDate = async () => {
            var admin = await getStoreBooleanValue('isAdmin');
            //console.log('admin==', admin)
            !isUndorNull(admin) ? setAdmin(admin) : '';
        }
        getDate()
    }, [])

    return admin;
}





