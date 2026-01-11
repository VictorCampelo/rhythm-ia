'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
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

  useEffect(() => {
    fetchMusics();
    fetchPublicationRequests();
  }, []);

  const fetchMusics = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/convert-user-music');
      const data = await response.json();

      if (data.success) {
        setMusics(data.data.musics || []);
      } else {
        toast.error(data.error?.message || 'Failed to fetch musics');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error fetching musics');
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
          data.error?.message || 'Failed to fetch publication requests'
        );
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error fetching publication requests');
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
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Music converted!');
        fetchMusics();
        setSelectedMusic(null);
      } else {
        toast.error(data.error?.message || 'Failed to convert');
      }
    } catch (error) {
      toast.error('Error converting music');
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
        toast.success('Publication approved!');
        setApproveDialogOpen(false);
        setApprovedPrice(undefined);
        fetchPublicationRequests();
        setSelectedRequest(null);
      } else {
        toast.error(data.error?.message || 'Failed to approve publication');
      }
    } catch (error) {
      toast.error('Error approving publication');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectRequest = async () => {
    if (!selectedRequest || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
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
        toast.success('Publication rejected!');
        setRejectDialogOpen(false);
        setRejectionReason('');
        fetchPublicationRequests();
        setSelectedRequest(null);
      } else {
        toast.error(data.error?.message || 'Failed to reject publication');
      }
    } catch (error) {
      toast.error('Error rejecting publication');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className='container mx-auto p-6 space-y-6'>
      <div className='flex justify-between items-center'>
        <h1 className='text-3xl font-bold'>Music Curation</h1>
      </div>

      <Tabs defaultValue='public-music' className='w-full'>
        <TabsList className='grid w-full grid-cols-2'>
          <TabsTrigger value='public-music'>Public Music</TabsTrigger>
          <TabsTrigger value='publication-requests'>
            Publication Requests ({publicationRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value='public-music' className='space-y-6'>
          <div className='flex justify-between items-center'>
            <h2 className='text-xl font-semibold'>Convert Public Music</h2>
            <Button onClick={fetchMusics}>Refresh</Button>
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
            <div className='lg:col-span-2'>
              <Card>
                <CardHeader>
                  <CardTitle>Public Music ({musics.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className='text-center py-8'>Loading...</div>
                  ) : musics.length === 0 ? (
                    <div className='text-center py-8 text-muted-foreground'>
                      No public music found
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
                  <CardTitle>Details</CardTitle>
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
                          Creator: {selectedMusic.creatorEmail}
                        </div>
                        <div className='text-xs text-muted-foreground'>
                          Created:{' '}
                          {new Date(
                            selectedMusic.createdAt
                          ).toLocaleDateString()}
                        </div>
                      </div>

                      <Button
                        onClick={handleConvert}
                        disabled={converting}
                        className='w-full'
                      >
                        {converting
                          ? 'Converting...'
                          : 'Convert to System Music'}
                      </Button>
                    </div>
                  ) : (
                    <div className='text-center py-8 text-muted-foreground'>
                      Select a music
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
              Review Publication Requests
            </h2>
            <Button onClick={fetchPublicationRequests}>Refresh</Button>
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
            <div className='lg:col-span-2'>
              <Card>
                <CardHeader>
                  <CardTitle>
                    Pending Requests ({publicationRequests.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {requestsLoading ? (
                    <div className='text-center py-8'>Loading...</div>
                  ) : publicationRequests.length === 0 ? (
                    <div className='text-center py-8 text-muted-foreground'>
                      No pending publication requests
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
                            Requested by:{' '}
                            {request.user?.name || request.userEmail}
                          </div>
                          <div className='text-xs text-muted-foreground'>
                            Price: {request.requestedPointPrice} points
                          </div>
                          <div className='text-xs text-muted-foreground'>
                            Requested:{' '}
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
                  <CardTitle>Request Details</CardTitle>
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
                          Creator:{' '}
                          {selectedRequest.user?.name ||
                            selectedRequest.userEmail}
                        </div>
                        <div className='text-xs text-muted-foreground'>
                          Email: {selectedRequest.userEmail}
                        </div>
                      </div>

                      <div className='border-t pt-4'>
                        <div className='text-sm font-semibold mb-2'>
                          Description
                        </div>
                        <div className='text-xs text-muted-foreground bg-muted p-2 rounded max-h-24 overflow-y-auto'>
                          {selectedRequest.description}
                        </div>
                      </div>

                      {selectedRequest.additionalInfo && (
                        <div className='border-t pt-4'>
                          <div className='text-sm font-semibold mb-2'>
                            Additional Info
                          </div>
                          <div className='text-xs text-muted-foreground bg-muted p-2 rounded max-h-24 overflow-y-auto'>
                            {selectedRequest.additionalInfo}
                          </div>
                        </div>
                      )}

                      <div className='border-t pt-4'>
                        <div className='text-sm font-semibold mb-2'>
                          Requested Price: {selectedRequest.requestedPointPrice}{' '}
                          points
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
                          Approve
                        </Button>
                        <Button
                          onClick={() => setRejectDialogOpen(true)}
                          className='flex-1'
                          variant='destructive'
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className='text-center py-8 text-muted-foreground'>
                      Select a request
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
            <DialogTitle>Approve Publication Request</DialogTitle>
            <DialogDescription>
              Review and approve the publication request for "
              {selectedRequest?.title}"
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4'>
            <div>
              <label className='text-sm font-semibold'>
                Point Price (0-100)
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
                Original requested price: {selectedRequest?.requestedPointPrice}{' '}
                points
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setApproveDialogOpen(false)}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleApproveRequest}
              disabled={actionLoading || approvedPrice === undefined}
            >
              {actionLoading ? 'Approving...' : 'Approve'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Publication Request</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting the publication request for "
              {selectedRequest?.title}"
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4'>
            <div>
              <label className='text-sm font-semibold'>Rejection Reason</label>
              <Textarea
                value={rejectionReason}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setRejectionReason(e.target.value)
                }
                placeholder='Explain why this publication request is being rejected...'
                className='mt-1 min-h-24'
              />
              <p className='text-xs text-muted-foreground mt-1'>
                This reason will be sent to the user
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setRejectDialogOpen(false)}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRejectRequest}
              disabled={actionLoading || !rejectionReason.trim()}
              variant='destructive'
            >
              {actionLoading ? 'Rejecting...' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
