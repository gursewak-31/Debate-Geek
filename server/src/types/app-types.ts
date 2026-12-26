
export interface Debate {
    id: string;
    user_id: string;
    topic: string | null;
    topic_status: DebateTopicStatus
    is_over: boolean;
    created_at: Date;
}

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

export type DebateTopicStatus = 'pending' | 'generated' | 'failed';

export interface assistantResponse {
    topic: string;
    response: string;
}

export interface InsertedId {
    id: string;
}
