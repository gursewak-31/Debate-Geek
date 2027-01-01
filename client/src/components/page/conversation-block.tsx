import { CircleCheck, LoaderCircle, MessageCircleWarning } from "lucide-react";
import { Message, MessageContent } from "@/components/ui/message";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import type { StoredMessage } from "@/types/app-types";

export function MessageBlock({ data }: {data: StoredMessage}){
  const isSendByUser = data.sender === "user";
  const time = new Date(data.created_at).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <Message>
      <MessageContent>
        <div className={`flex w-full items-center gap-2 ${isSendByUser ? "justify-end" : "justify-start"}`}>
          {isSendByUser && (
            <span className="shrink-0 text-xs text-slate-500 opacity-0 transition-opacity group-hover/message:opacity-100">
              {time}
            </span>
          )}

          <Bubble>
            <BubbleContent className="max-w-2xl">
              {data.message}
            </BubbleContent>
          </Bubble>

          {data.status == "pending" ? (
            <LoaderCircle size={14} className="animate-spin text-slate-500" aria-hidden="true" />
          ) : data.status == "failed" ? (
            <MessageCircleWarning size={14} color="#ff4d6d" strokeWidth={1.25} />
          ) : (
            <CircleCheck size={14} color="#62748e" strokeWidth={1.25} />
          )}

          {!isSendByUser && (
            <span className="shrink-0 text-xs text-slate-500 opacity-0 transition-opacity group-hover/message:opacity-100">
              {time}
            </span>
          )}
        </div>
      </MessageContent>
    </Message>
  )
}

export function ResponseLoading() {
  return (
    <Message aria-live="polite" aria-label="Debate Geek is preparing a response" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <MessageContent>
        <div className="flex w-full items-center justify-start gap-2">
          <Bubble>
            <BubbleContent className="flex items-center gap-2 text-slate-300">
              <LoaderCircle size={15} className="animate-spin text-violet-300" aria-hidden="true" />
              <span>Thinking...</span>
            </BubbleContent>
          </Bubble>
        </div>
      </MessageContent>
    </Message>
  );
}