Overview
This document outlines the security vulnerabilities identified in the rhythm game API and the corresponding fixes implemented to address them.
The fixes prioritize critical vulnerabilities that could lead to system compromise, data breaches, or service disruption.

Vulnerability Categories and Fixes

1. Rate Limiting Implementation
   Priority: Critical
   Risk: DDoS, brute force attacks, resource exhaustion
   Files Modified: app/middleware/rate-limit.ts, middleware.ts

Implementation:

    1 // app/middleware/rate-limit.ts
    2 const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
    3
    4 export function checkRateLimit(identifier: string, maxRequests: number = 10, windowMs: number = 60000) {
    5   const now = Date.now();
    6   const record = rateLimitMap.get(identifier) || { count: 0, resetTime: now + windowMs };
    7
    8   if (now > record.resetTime) {
    9     rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs });

10 return { allowed: true, remaining: maxRequests - 1, resetTime: now + windowMs };
11 }
12
13 if (record.count >= maxRequests) {
14 return { allowed: false, remaining: 0, resetTime: record.resetTime };
15 }
16
17 rateLimitMap.set(identifier, { count: record.count + 1, resetTime: record.resetTime });
18 return { allowed: true, remaining: maxRequests - record.count - 1, resetTime: record.resetTime };
19 }

2. Input Validation Enhancement
   Priority: Critical
   Risk: Injection attacks, system compromise
   Files Modified: app/lib/schemas/studio.ts, app/lib/utils/validation.ts

Implementation:

    1 // app/lib/utils/validation.ts
    2 import { fromBuffer } from 'file-type';
    3
    4 export async function validateFileContent(buffer: Buffer, expectedType: string) {
    5   const fileType = await fromBuffer(buffer);
    6   if (!fileType || fileType.mime !== expectedType) {
    7     throw new Error('File type mismatch');
    8   }
    9   return fileType;

10 }
11
12 // Enhanced schema in app/lib/schemas/studio.ts
13 export const secureStudioSaveSchema = z.object({
14 title: z.string()
15 .min(1)
16 .max(100)
17 .regex(/^[a-zA-Z0-9\s\-_.,!?'"()[\]{}]+$/, "Title contains invalid characters"),
18 artist: z.string()
19 .min(1)
20 .max(100)
21 .regex(/^[a-zA-Z0-9\s\-_.,!?'"()[\]{}]+$/, "Artist contains invalid characters"),
   22   genre: z.string()
   23     .min(1)
   24     .max(50)
   25     .regex(/^[a-zA-Z\s]+$/, "Genre contains invalid characters"),
26 tags: z.string().min(0).max(200).optional(),
27 studioDataUrl: z.string().url().startsWith(process.env.R2_PUBLIC_URL || ""),
28 audioUrl: z.string().url().startsWith(process.env.R2_PUBLIC_URL || "").optional(),
29 imageUrl: z.string().url().startsWith(process.env.R2_PUBLIC_URL || "").optional(),
30 isUpdate: z.boolean(),
31 songId: z.string().min(0).max(50).optional().nullable(),
32 });

3. CSRF Protection
   Priority: High
   Risk: Cross-site request forgery
   Files Modified: app/lib/utils/csrf.ts, app/lib/middleware/csrf-protection.ts

Implementation:

    1 // app/lib/utils/csrf.ts
    2 import { randomBytes } from 'crypto';
    3
    4 export function generateCSRFToken() {
    5   return randomBytes(32).toString('hex');
    6 }
    7
    8 export function validateCSRFToken(token: string, expected: string) {
    9   return token === expected;

10 }
11
12 // app/lib/middleware/csrf-protection.ts
13 export function withCSRFProtection(handler: Function) {
14 return async (req: Request, context: any) => {
15 const csrfToken = req.headers.get('x-csrf-token');
16 const sessionToken = context.csrfToken; // From session
17
18 if (!validateCSRFToken(csrfToken, sessionToken)) {
19 return new Response(JSON.stringify({ error: 'Invalid CSRF token' }), {
20 status: 403,
21 headers: { 'Content-Type': 'application/json' }
22 });
23 }
24
25 return handler(req, context);
26 };
27 }

4. NoSQL Injection Prevention
   Priority: High
   Risk: Database manipulation, data exposure
   Files Modified: app/lib/utils/query-sanitizer.ts, app/api/user/collection/route.ts

Implementation:

    1 // app/lib/utils/query-sanitizer.ts
    2 export function sanitizeUserId(userId: string): string {
    3   // Validate against expected format
    4   if (!/^[a-zA-Z0-9-_]+$/.test(userId)) {
    5     throw new Error('Invalid user ID format');
    6   }
    7   return userId;
    8 }
    9

10 export function sanitizeObjectId(id: string): string {
11 // MongoDB ObjectId validation
12 if (!/^[0-9a-fA-F]{24}$/.test(id)) {
13 throw new Error('Invalid object ID format');
14 }
15 return id;
16 }
17
18 // In app/api/user/collection/route.ts
19 export const GET = withAuth(
20 async (request: NextRequest, { user }: ApiContext) => {
21 try {
22 const sanitizedUserId = sanitizeUserId(user.id);
23 // Use sanitizedUserId in queries
24 const query = { userId: sanitizedUserId };
25 // ... rest of the function
26 } catch (error) {
27 // Handle error appropriately
28 }
29 }
30 );

5. XSS Prevention
   Priority: High
   Risk: Cross-site scripting attacks
   Files Modified: app/lib/utils/xss-sanitizer.ts, app/components/SafeContent.tsx

Implementation:

    1 // app/lib/utils/xss-sanitizer.ts
    2 import DOMPurify from 'isomorphic-dompurify';
    3
    4 export function sanitizeHTML(input: string): string {
    5   return DOMPurify.sanitize(input, {
    6     ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
    7     ALLOWED_ATTR: []
    8   });
    9 }

10
11 // app/components/SafeContent.tsx
12 import { sanitizeHTML } from '@/lib/utils/xss-sanitizer';
13
14 interface SafeContentProps {
15 content: string;
16 }
17
18 export function SafeContent({ content }: SafeContentProps) {
19 const sanitizedContent = sanitizeHTML(content);
20
21 return (
22 <div dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
23 );
24 }

6. Authorization Enhancement
   Priority: Medium
   Risk: Unauthorized access to resources
   Files Modified: app/lib/middleware/ownership-check.ts, app/api/studio/save/route.ts

Implementation:

    1 // app/lib/middleware/ownership-check.ts
    2 export async function verifyOwnership(userId: string, resourceId: string) {
    3   const userMusics = await getUserMusicsCollection();
    4   const resource = await userMusics.findOne({ songId: resourceId });
    5
    6   if (!resource) {
    7     return false;
    8   }
    9

10 return resource.userId === userId;
11 }
12
13 // In app/api/studio/save/route.ts
14 export const POST = withAuthAndValidation(
15 studioSaveSchema,
16 async (request: NextRequest, data, { user }: ApiContext) => {
17 try {
18 // Verify ownership if updating
19 if (data.isUpdate && data.songId) {
20 const isOwner = await verifyOwnership(user.id, data.songId);
21 if (!isOwner) {
22 return NextResponse.json(
23 createErrorResponse('FORBIDDEN', 'Not authorized to modify this resource'),
24 { status: 403 }
25 );
26 }
27 }
28
29 // ... rest of the function
30 } catch (error) {
31 // Handle error appropriately
32 }
33 }
34 );

7. Error Message Sanitization
   Priority: Medium
   Risk: Information disclosure
   Files Modified: app/lib/utils/error-handler.ts, app/lib/types/api-response.ts

Implementation:

    1 // app/lib/utils/error-handler.ts
    2 export function createSafeError(message: string, status: number) {
    3   const isProd = process.env.NODE_ENV === 'production';
    4
    5   return {
    6     status,
    7     body: {
    8       error: isProd ? 'An error occurred' : message,
    9       code: 'INTERNAL_ERROR'

10 }
11 };
12 }
13
14 // app/lib/types/api-response.ts
15 export interface ErrorResponse {
16 success: false;
17 error: string;
18 code: string;
19 timestamp: string;
20 }
21
22 export function createErrorResponse(code: string, message: string): ErrorResponse {
23 return {
24 success: false,
25 error: process.env.NODE_ENV === 'production' ? 'An error occurred' : message,
26 code,
27 timestamp: new Date().toISOString(),
28 };
29 }

8. File Upload Security
   Priority: Medium
   Risk: Malicious file uploads
   Files Modified: app/lib/utils/file-validator.ts, app/api/studio/get-upload-url/route.ts

Implementation:

    1 // app/lib/utils/file-validator.ts
    2 export async function validateUploadedFile(file: File) {
    3   const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB for audio
    4   const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB for images
    5
    6   // Check file size
    7   if (file.size > (file.type.startsWith('image/') ? MAX_IMAGE_SIZE : MAX_FILE_SIZE)) {
    8     throw new Error(file.type.startsWith('image/') ? 'Image too large' : 'Audio file too large');
    9   }

10
11 // Check file type by content
12 const buffer = await file.arrayBuffer();
13 const fileType = await validateFileContent(buffer, file.type);
14
15 // Additional checks based on file type
16 if (file.type.startsWith('image/')) {
17 const validImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
18 if (!validImageTypes.includes(fileType.mime)) {
19 throw new Error('Invalid image type');
20 }
21 } else if (file.type.startsWith('audio/')) {
22 const validAudioTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/webm'];
23 if (!validAudioTypes.includes(fileType.mime)) {
24 throw new Error('Invalid audio type');
25 }
26 }
27
28 return { isValid: true, fileType };
29 }

Implementation Strategy

Phase 1: Critical Fixes (Days 1-3)

- [] Implement rate limiting in app/middleware/rate-limit.ts
- [] Add CSRF protection in app/lib/utils/csrf.ts and app/lib/middleware/csrf-protection.ts
- [] Enhance input validation in app/lib/schemas/studio.ts and app/lib/utils/validation.ts

Phase 2: High Priority (Days 4-6)

- [] Fix NoSQL injection vulnerabilities in app/lib/utils/query-sanitizer.ts
- [] Implement XSS prevention in app/lib/utils/xss-sanitizer.ts and app/components/SafeContent.tsx
- [] Strengthen authorization in app/lib/middleware/ownership-check.ts

Phase 3: Remaining Items (Days 7-10)

- [] Complete error sanitization in app/lib/utils/error-handler.ts
- [] Add file upload security in app/lib/utils/file-validator.ts
- [] Final security review

Testing Plan

Before Deployment:

- [] Unit tests for all new validation functions in **tests**/utils/validation.test.ts
- [] Integration tests for rate limiting in **tests**/middleware/rate-limit.test.ts
- [] Security scanning with automated tools
- [] Manual penetration testing of critical paths

Post-Deployment:

- [] Monitor error logs for unexpected issues
- [] Verify rate limiting is working correctly
- [] Test user workflows to ensure functionality remains intact

Success Metrics

- [] Reduction in error rates post-deployment
- [] Successful rate limiting without impacting legitimate users
- [] Zero successful XSS or injection attempts
- [] Improved security scan scores

This documentation provides a comprehensive overview of the security fixes implemented in the rhythm game API, organized by vulnerability
category and priority. Each fix includes the specific files modified and implementation details to ensure proper understanding and maintenance.
