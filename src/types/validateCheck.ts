

export const isEmpty = (text: any) => {

    return (text == undefined || text == null || text == "" || text.trim() == "")
}
export const isUndorNull = (text: any) => {

    return (text == undefined || text == null)
}
export type Status = 'idle' | 'loading' | 'succeeded' | 'failed';


