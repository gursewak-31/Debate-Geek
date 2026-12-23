
export interface Message {
    id: string;
    user_id: string;
    message: string;
    sender: MessageSender;
    created_at: Date;
    status: MessageStatus;
}

export type MessageSender = 'user' | 'modal';

export type MessageStatus = 'pending' | 'success' | 'failed';
