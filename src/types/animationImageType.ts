import { Status } from "./validateCheck";

export type AnimationResponse = {
    total: number;
    page: number;
    pageSize: number;
    animations: any[]; // Use a more specific type if you know the structure of the animations.  
}


export type TokenInfo = {
    name: string;
    mobileNumber: string;
    code: string;
    isLogin: string;
    role: string;
    active: string;
    userID: string;
    chatroomId: string;
}
export const TokenInfoDtails: TokenInfo = {
    name: "",
    mobileNumber: "",
    code: "",
    isLogin: "",
    role: "",
    active: "",
    userID: "",
    chatroomId: "",
}
export type chatUserInfo = {
    loginUser: TokenInfo,
    chatUser: TokenInfo
}
export const chatUserInfo = {
    loginUser: TokenInfoDtails,
    chatUser: TokenInfoDtails
}
