'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useIntl } from '@/providers/IntlProvider';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface UserMusic {
  songId: string;
  title: string;
  artist: string;
  imageUrl: string;
  isPublic: boolean;
  creatorEmail: string;
  createdAt: string;
}

interface PublicationRequest {
  _id: string;
  userId: string;
  userEmail: string;
  musicId: string;
  title: string;
  artist: string;
  description: string;
  additionalInfo: string;
  requestedPointPrice: number;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  requestedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
    image?: string;
  };
}

export default function MusicCurationPage() {
  const { t } = useIntl();
  const [musics, setMusics] = useState<UserMusic[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMusic, setSelectedMusic] = useState<UserMusic | null>(null);
  const [converting, setConverting] = useState(false);

  // Publication requests state
  const [publicationRequests, setPublicationRequests] = useState<
    PublicationRequest[]
  >([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] =
    useState<PublicationRequest | null>(null);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [approvedPrice, setApprovedPrice] = useState<number | undefined>();
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Validation options state
  const [pentestObjective, setPentestObjective] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [fileTree, setFileTree] = useState<any[]>([]);
  const [treeLoading, setTreeLoading] = useState(false);

  useEffect(() => {
    fetchMusics();
    fetchPublicationRequests();
    fetchFileTree();
  }, []);

  const fetchFileTree = async () => {
    setTreeLoading(true);
    try {
      const response = await fetch('/api/admin/file-tree');
      const data = await response.json();
      if (data.success) {
        setFileTree(data.data.fileTree || []);
      }
    } catch (error) {
      console.error('Error fetching file tree:', error);
    } finally {
      setTreeLoading(false);
    }
  };

  const toggleFileSelection = (path: string) => {
    setSelectedFiles(prev =>
      prev.includes(path) ? prev.filter(p => p !== path) : [...prev, path]
    );
  };

  const renderTree = (nodes: any[]) => {
    return nodes.map((node, index) => (
      <div key={`${node.path}-${index}`} className='ml-4 mt-1'>
        {node.type === 'directory' ? (
          <div>
            <span className='font-semibold text-primary/80'>
              📁 {node.name}
            </span>
            {node.children && renderTree(node.children)}
          </div>
        ) : (
          <div className='flex items-center gap-2'>
            <input
              type='checkbox'
              checked={selectedFiles.includes(node.path)}
              onChange={() => toggleFileSelection(node.path)}
              className='cursor-pointer'
            />
            <span className='text-muted-foreground'>📄 {node.name}</span>
          </div>
        )}
      </div>
    ));
  };

  const fetchMusics = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/convert-user-music');
      const data = await response.json();

      if (data.success) {
        setMusics(data.data.musics || []);
      } else {
        toast.error(
          data.error?.message ||
            t('musicCuration.messages.fetchMusicError', 'admin')
        );
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('musicCuration.messages.fetchMusicError', 'admin'));
    } finally {
      setLoading(false);
    }
  };

  const fetchPublicationRequests = async () => {
    setRequestsLoading(true);
    try {
      const response = await fetch(
        '/api/admin/publication-requests?status=pending'
      );
      const data = await response.json();

      if (data.success) {
        setPublicationRequests(data.data.requests || []);
      } else {
        toast.error(
          data.error?.message ||
            t('musicCuration.messages.fetchRequestsError', 'admin')
        );
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('musicCuration.messages.fetchRequestsError', 'admin'));
    } finally {
      setRequestsLoading(false);
    }
  };

  const handleConvert = async () => {
    if (!selectedMusic) return;

    setConverting(true);
    try {
      const response = await fetch('/api/admin/convert-user-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          songId: selectedMusic.songId,
          conversionReason: 'admin_approval',
          pentestObjective: pentestObjective.trim() || undefined,
          selectedFiles: selectedFiles.length > 0 ? selectedFiles : undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(t('musicCuration.messages.convertSuccess', 'admin'));
        fetchMusics();
        setSelectedMusic(null);
        setPentestObjective('');
        setSelectedFiles([]);
      } else {
        toast.error(
          data.error?.message ||
            t('musicCuration.messages.convertError', 'admin')
        );
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('musicCuration.messages.convertError', 'admin'));
    } finally {
      setConverting(false);
    }
  };

  const handleApproveRequest = async () => {
    if (!selectedRequest) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/admin/approve-publication', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: selectedRequest._id,
          approvedPointPrice:
            approvedPrice !== undefined
              ? approvedPrice
              : selectedRequest.requestedPointPrice,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(t('musicCuration.messages.approveSuccess', 'admin'));
        setApproveDialogOpen(false);
        setApprovedPrice(undefined);
        fetchPublicationRequests();
        setSelectedRequest(null);
      } else {
        toast.error(
          data.error?.message ||
            t('musicCuration.messages.approveError', 'admin')
        );
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('musicCuration.messages.approveError', 'admin'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectRequest = async () => {
    if (!selectedRequest || !rejectionReason.trim()) {
      toast.error(t('musicCuration.messages.reasonRequired', 'admin'));
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch('/api/admin/reject-publication', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: selectedRequest._id,
          rejectionReason: rejectionReason.trim(),
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(t('musicCuration.messages.rejectSuccess', 'admin'));
        setRejectDialogOpen(false);
        setRejectionReason('');
        fetchPublicationRequests();
        setSelectedRequest(null);
      } else {
        toast.error(
          data.error?.message ||
            t('musicCuration.messages.rejectError', 'admin')
        );
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('musicCuration.messages.rejectError', 'admin'));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className='container mx-auto p-6 space-y-6'>
      <div className='flex justify-between items-center'>
        <h1 className='text-3xl font-bold uppercase tracking-tighter'>
          {t('musicCuration.title', 'admin')}
        </h1>
      </div>

      <Tabs defaultValue='public-music' className='w-full'>
        <TabsList className='grid w-full grid-cols-2'>
          <TabsTrigger value='public-music'>
            {t('musicCuration.tabs.publicMusic', 'admin')}
          </TabsTrigger>
          <TabsTrigger value='publication-requests'>
            {t('musicCuration.tabs.requests', 'admin', {
              count: publicationRequests.length.toString(),
            })}
          </TabsTrigger>
        </TabsList>

        <TabsContent value='public-music' className='space-y-6'>
          <div className='flex justify-between items-center'>
            <h2 className='text-xl font-semibold'>
              {t('musicCuration.public.title', 'admin')}
            </h2>
            <Button onClick={fetchMusics}>
              {t('conversionAudit.refresh', 'admin')}
            </Button>
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
            <div className='lg:col-span-2'>
              <Card>
                <CardHeader>
                  <CardTitle>
                    {t('musicCuration.public.listTitle', 'admin', {
                      count: musics.length.toString(),
                    })}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className='text-center py-8'>
                      {t('loading', 'common')}
                    </div>
                  ) : musics.length === 0 ? (
                    <div className='text-center py-8 text-muted-foreground'>
                      {t('musicCuration.public.noResults', 'admin')}
                    </div>
                  ) : (
                    <div className='space-y-2 max-h-[600px] overflow-y-auto'>
                      {musics.map(music => (
                        <div
                          key={music.songId}
                          onClick={() => setSelectedMusic(music)}
                          className={`p-3 border rounded cursor-pointer hover:bg-accent ${
                            selectedMusic?.songId === music.songId
                              ? 'ring-2 ring-primary'
                              : ''
                          }`}
                        >
                          <div className='font-semibold'>{music.title}</div>
                          <div className='text-sm text-muted-foreground'>
                            {music.artist}
                          </div>
                          <div className='text-xs text-muted-foreground mt-1'>
                            {music.creatorEmail}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>
                    {t('musicCuration.public.details', 'admin')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedMusic ? (
                    <div className='space-y-4'>
                      <div>
                        <div className='font-semibold'>
                          {selectedMusic.title}
                        </div>
                        <div className='text-sm text-muted-foreground'>
                          {selectedMusic.artist}
                        </div>
                        <div className='text-xs text-muted-foreground mt-2'>
                          {t('musicCuration.public.creator', 'admin')}:{' '}
                          {selectedMusic.creatorEmail}
                        </div>
                        <div className='text-xs text-muted-foreground'>
                          {t('musicCuration.public.created', 'admin')}:{' '}
                          {new Date(
                            selectedMusic.createdAt
                          ).toLocaleDateString()}
                        </div>
                      </div>

                      <div className='border-t pt-4'>
                        <div className='text-sm font-semibold mb-2'>
                          {t('musicCuration.public.options.title', 'admin') ||
                            'Validation & Conversion Options'}
                        </div>
                        <div className='space-y-4'>
                          <div>
                            <label className='text-xs font-semibold'>
                              {t(
                                'musicCuration.public.options.pentest',
                                'admin'
                              ) || 'Pentest Objective'}
                            </label>
                            <Input
                              placeholder='e.g., Check for strict copyright'
                              value={pentestObjective}
                              onChange={e =>
                                setPentestObjective(e.target.value)
                              }
                              className='mt-1 text-sm'
                            />
                          </div>
                          <div>
                            <label className='text-xs font-semibold'>
                              {t(
                                'musicCuration.public.options.files',
                                'admin'
                              ) || 'Reference Files'}
                            </label>
                            <div className='border rounded p-2 text-sm max-h-40 overflow-y-auto mt-1 bg-muted/30'>
                              {treeLoading ? (
                                <span className='text-muted-foreground'>
                                  Loading files...
                                </span>
                              ) : fileTree.length > 0 ? (
                                renderTree(fileTree)
                              ) : (
                                <span className='text-muted-foreground'>
                                  No files available
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <Button
                        onClick={handleConvert}
                        disabled={converting}
                        className='w-full'
                      >
                        {converting
                          ? t(
                              'musicCuration.public.actions.converting',
                              'admin'
                            )
                          : t('musicCuration.public.actions.convert', 'admin')}
                      </Button>
                    </div>
                  ) : (
                    <div className='text-center py-8 text-muted-foreground'>
                      {t('musicCuration.public.actions.select', 'admin')}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value='publication-requests' className='space-y-6'>
          <div className='flex justify-between items-center'>
            <h2 className='text-xl font-semibold'>
              {t('musicCuration.requests.title', 'admin')}
            </h2>
            <Button onClick={fetchPublicationRequests}>
              {t('conversionAudit.refresh', 'admin')}
            </Button>
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
            <div className='lg:col-span-2'>
              <Card>
                <CardHeader>
                  <CardTitle>
                    {t('musicCuration.requests.listTitle', 'admin', {
                      count: publicationRequests.length.toString(),
                    })}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {requestsLoading ? (
                    <div className='text-center py-8'>
                      {t('loading', 'common')}
                    </div>
                  ) : publicationRequests.length === 0 ? (
                    <div className='text-center py-8 text-muted-foreground'>
                      {t('musicCuration.requests.noResults', 'admin')}
                    </div>
                  ) : (
                    <div className='space-y-2 max-h-[600px] overflow-y-auto'>
                      {publicationRequests.map(request => (
                        <div
                          key={request._id}
                          onClick={() => setSelectedRequest(request)}
                          className={`p-3 border rounded cursor-pointer hover:bg-accent ${
                            selectedRequest?._id === request._id
                              ? 'ring-2 ring-primary'
                              : ''
                          }`}
                        >
                          <div className='font-semibold'>{request.title}</div>
                          <div className='text-sm text-muted-foreground'>
                            {request.artist}
                          </div>
                          <div className='text-xs text-muted-foreground mt-1'>
                            {t('musicCuration.requests.requester', 'admin')}:{' '}
                            {request.user?.name || request.userEmail}
                          </div>
                          <div className='text-xs text-muted-foreground'>
                            {t('musicCuration.requests.price', 'admin', {
                              points: request.requestedPointPrice.toString(),
                            })}
                          </div>
                          <div className='text-xs text-muted-foreground'>
                            {t('musicCuration.requests.date', 'admin')}:{' '}
                            {new Date(request.requestedAt).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>
                    {t('musicCuration.requests.details', 'admin')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedRequest ? (
                    <div className='space-y-4'>
                      <div>
                        <div className='font-semibold'>
                          {selectedRequest.title}
                        </div>
                        <div className='text-sm text-muted-foreground'>
                          {selectedRequest.artist}
                        </div>
                        <div className='text-xs text-muted-foreground mt-2'>
                          {t('musicCuration.public.creator', 'admin')}:{' '}
                          {selectedRequest.user?.name ||
                            selectedRequest.userEmail}
                        </div>
                        <div className='text-xs text-muted-foreground'>
                          Email: {selectedRequest.userEmail}
                        </div>
                      </div>

                      <div className='border-t pt-4'>
                        <div className='text-sm font-semibold mb-2'>
                          {t('musicCuration.requests.description', 'admin')}
                        </div>
                        <div className='text-xs text-muted-foreground bg-muted p-2 rounded max-h-24 overflow-y-auto'>
                          {selectedRequest.description}
                        </div>
                      </div>

                      {selectedRequest.additionalInfo && (
                        <div className='border-t pt-4'>
                          <div className='text-sm font-semibold mb-2'>
                            {t(
                              'musicCuration.requests.additionalInfo',
                              'admin'
                            )}
                          </div>
                          <div className='text-xs text-muted-foreground bg-muted p-2 rounded max-h-24 overflow-y-auto'>
                            {selectedRequest.additionalInfo}
                          </div>
                        </div>
                      )}

                      <div className='border-t pt-4'>
                        <div className='text-sm font-semibold mb-2'>
                          {t('musicCuration.requests.requestedPrice', 'admin', {
                            points:
                              selectedRequest.requestedPointPrice.toString(),
                          })}
                        </div>
                      </div>

                      <div className='flex gap-2'>
                        <Button
                          onClick={() => {
                            setApprovedPrice(
                              selectedRequest.requestedPointPrice
                            );
                            setApproveDialogOpen(true);
                          }}
                          className='flex-1'
                          variant='default'
                        >
                          {t('musicCuration.requests.actions.approve', 'admin')}
                        </Button>
                        <Button
                          onClick={() => setRejectDialogOpen(true)}
                          className='flex-1'
                          variant='destructive'
                        >
                          {t('musicCuration.requests.actions.reject', 'admin')}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className='text-center py-8 text-muted-foreground'>
                      {t('musicCuration.requests.actions.select', 'admin')}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Approve Dialog */}
      <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t('musicCuration.dialogs.approve.title', 'admin')}
            </DialogTitle>
            <DialogDescription>
              {t('musicCuration.dialogs.approve.description', 'admin', {
                title: selectedRequest?.title || '',
              })}
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4'>
            <div>
              <label className='text-sm font-semibold'>
                {t('musicCuration.dialogs.approve.priceLabel', 'admin')}
              </label>
              <Input
                type='number'
                min='0'
                max='100'
                value={approvedPrice ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setApprovedPrice(parseInt(e.target.value) || 0)
                }
                className='mt-1'
              />
              <p className='text-xs text-muted-foreground mt-1'>
                {t('musicCuration.dialogs.approve.originalPrice', 'admin', {
                  points:
                    selectedRequest?.requestedPointPrice.toString() || '0',
                })}
              </p>
            </div>
          </div>

          <div className='flex justify-end gap-2 pt-4'>
            <Button
              variant='outline'
              onClick={() => setApproveDialogOpen(false)}
              disabled={actionLoading}
            >
              {t('musicCuration.dialogs.approve.cancel', 'admin')}
            </Button>
            <Button
              onClick={handleApproveRequest}
              disabled={actionLoading || approvedPrice === undefined}
            >
              {actionLoading
                ? t('musicCuration.dialogs.approve.loading', 'admin')
                : t('musicCuration.dialogs.approve.confirm', 'admin')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t('musicCuration.dialogs.reject.title', 'admin')}
            </DialogTitle>
            <DialogDescription>
              {t('musicCuration.dialogs.reject.description', 'admin', {
                title: selectedRequest?.title || '',
              })}
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4'>
            <div>
              <label className='text-sm font-semibold'>
                {t('musicCuration.dialogs.reject.reasonLabel', 'admin')}
              </label>
              <Textarea
                value={rejectionReason}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setRejectionReason(e.target.value)
                }
                placeholder={t(
                  'musicCuration.dialogs.reject.reasonPlaceholder',
                  'admin'
                )}
                className='mt-1 min-h-24'
              />
              <p className='text-xs text-muted-foreground mt-1'>
                {t('musicCuration.dialogs.reject.hint', 'admin')}
              </p>
            </div>
          </div>

          <div className='flex justify-end gap-2 pt-4'>
            <Button
              variant='outline'
              onClick={() => setRejectDialogOpen(false)}
              disabled={actionLoading}
            >
              {t('musicCuration.dialogs.reject.cancel', 'admin')}
            </Button>
            <Button
              onClick={handleRejectRequest}
              disabled={actionLoading || !rejectionReason.trim()}
              variant='destructive'
            >
              {actionLoading
                ? t('musicCuration.dialogs.reject.loading', 'admin')
                : t('musicCuration.dialogs.reject.confirm', 'admin')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
