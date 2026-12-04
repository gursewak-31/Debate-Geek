
export interface StoredMessage{
    id: string,
    message: string,
    sender: 'user' | 'modal',
    created_at: Date
}