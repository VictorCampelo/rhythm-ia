'use client';
import { useIntl } from '@/providers/IntlProvider';
import { useCallback, useEffect, useState } from 'react';

export const CommentsSection = ({
  resultId,
  refreshTrigger,
}: {
  resultId: string;
  refreshTrigger?: number;
}) => {
  const { t } = useIntl();
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchComments = useCallback(
    async (pageNum = 1, reset = false) => {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/game-results/${resultId}/comments?page=${pageNum}&limit=5`
        );
        if (response.ok) {
          const { success, data } = await response.json();
          if (success && data) {
            if (reset) {
              setComments(data.comments);
            } else {
              setComments(prev => [...prev, ...data.comments]);
            }
            setHasMore(data.comments.length === 5);
          }
        }
      } catch (error) {
        console.error('Error fetching comments:', error);
      } finally {
        setLoading(false);
      }
    },
    [resultId]
  );

  useEffect(() => {
    fetchComments(1, true);
  }, [resultId, refreshTrigger, fetchComments]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchComments(nextPage);
  };

  return (
    <div className='space-y-3 min-w-0'>
      <h4 className='text-sm font-bold text-purple-300 mb-3 truncate'>
        {t('community.comments', 'community')} ({comments.length})
      </h4>

      {comments.length === 0 && !loading ? (
        <p className='text-gray-500 text-sm text-center py-4'>
          {t('community.noComments', 'community')}
        </p>
      ) : (
        <div className='space-y-3 min-w-0'>
          {comments.map(comment => (
            <div
              key={comment.id}
              className='bg-slate-700/30 rounded-lg p-3 border border-slate-600/30 min-w-0 overflow-hidden'
            >
              <div className='flex items-start justify-between gap-2 mb-2 flex-wrap'>
                <div className='flex items-center gap-2 min-w-0 flex-1'>
                  <div className='w-6 h-6 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center flex-shrink-0'>
                    <span className='text-xs font-bold text-purple-200'>
                      {comment.user?.name
                        ? comment.user.name.charAt(0).toUpperCase()
                        : 'U'}
                    </span>
                  </div>
                  <span className='text-sm font-medium text-purple-300 truncate min-w-0'>
                    {comment.user?.name || t('community.user', 'community')}
                  </span>
                  <span className='text-xs text-gray-500 flex-shrink-0'>
                    {new Date(comment.createdAt).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>
              <p className='text-sm text-gray-300 leading-relaxed break-words break-words'>
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {loading && (
        <div className='flex justify-center py-4'>
          <div className='animate-spin rounded-full h-6 w-6 border-b-2 border-purple-400'></div>
        </div>
      )}

      {hasMore && !loading && comments.length > 0 && (
        <button
          onClick={loadMore}
          className='w-full py-2 text-sm text-purple-400 hover:text-purple-300 transition-colors'
        >
          {t('community.loadMoreComments', 'community')}
        </button>
      )}
    </div>
  );
};
