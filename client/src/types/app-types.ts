
export interface Debate {
    id: string;
    user_id: string;
    topic: string | null;
    topic_status: 'pending' | 'generated' | 'failed'
    is_over: boolean;
    created_at: Date;
}

export interface StoredMessage{
    id: string;
    message: string;
    sender: MessageSender;
    created_at: Date;
    status: MessageStatus;
}

export type MessageSender = 'user' | 'modal';

export type MessageStatus = 'pending' | 'success' | 'failed';

export interface ApiResponse{
    success: boolean;
    msg: string;
    data?: any;
}

export interface MessageResponse{
    type: 'MESSAGE_ADDED' | 'MESSAGE_RESPONSE' | 'MESSAGE_ERROR' | 'RESPONSE_ERROR' | 'AUTH_SUCCESS' | 'AUTH_ERROR';
    data: any;
}
