import type { Comment } from '@/types'

interface CommentRowProps {
  comment: Comment
  onApprove: () => void
  onReject: () => void
}

export default function CommentRow({ comment, onApprove, onReject }: CommentRowProps) {
  return (
    <div className="border border-[rgba(17,41,107,0.1)] bg-white p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="font-sans font-bold text-imperial-blue text-sm">{comment.authorName}</span>
        <span className="font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.3)]">
          {comment.createdAt.toLocaleDateString('it-IT', {
            day: '2-digit', month: 'long', year: 'numeric'
          })}
        </span>
        <span className="font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.3)]">
          Art: {comment.articleId}
        </span>
      </div>
      <p className="font-serif text-[rgba(17,41,107,0.7)] leading-relaxed">{comment.text}</p>
      <div className="flex gap-3 mt-1">
        <button
          onClick={onApprove}
          className="font-sans text-[10px] uppercase tracking-[3px] text-imperial-blue border border-mustard bg-mustard/20 px-4 py-2 hover:bg-mustard transition-colors"
        >
          Approva
        </button>
        <button
          onClick={onReject}
          className="font-sans text-[10px] uppercase tracking-[3px] text-red-500/60 border border-red-500/20 px-4 py-2 hover:bg-red-500/10 transition-colors"
        >
          Elimina
        </button>
      </div>
    </div>
  )
}
