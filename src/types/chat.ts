import { IMessage } from "react-native-gifted-chat";

export interface Message {
    _id: string;
    _rid: string;
    text: string;
    image: string;
    isdelete: string;
    sender: string;
    replyMessage: string;
    createdAt: string | Date;
    user: {
        _id: string;
        name: string;
        avatar: string;
    }
}
export type FetchMessagesPayload = {
    chatroomId: string;
    loginUserID: string;
    loginUserName: string;
    chatUserName: string;
    chatUserID: string;
    role: number;
}
export type SendMessage = {
    //_id: string;
    _rid?: string | null;
    text: string;
    image: string;
    isdelete: boolean;
    sender: string;
    replyMessage: string;
    createdAt: string | Date;
    chatroomId: string; 
    video:string;
    displayGifImage:string;
}
export type ChatState = {
    messages: Message[];
    loading: boolean;
    error: string | null;
    inputText: string;
}

export type UserDetails = {
    name: string;
    mobileNumber: string;
    code: string;
    isLogin: boolean;
    role: string;
    active: string;
    userID: string;
}

export type CommonItem = {
    items: any;
    loading: boolean;
    error: string | null;

}
export type MyMessage = IMessage & {
    replyMessage?: {
        text: string;
    };
};

export type GifSearchParam = {
    searchAPI: string;
    searchText: string;
    limit: number;
    offset: number;
    searchRating: string;
    SearchContent: string;
}

