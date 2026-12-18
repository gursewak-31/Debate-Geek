
export interface Message {
    id: string;
    user_id: string;
    message: string;
    sender: 'user' | 'modal';
    created_at: Date;
}
