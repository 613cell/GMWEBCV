/**
 * API Route for Serving Media Files
 * Serves media files from disk
 */

import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';

// Dynamic import to ensure better-sqlite3 is only loaded server-side
async function getDbService() {
  const { dbService } = await import('@/lib/db');
  return dbService;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const dbService = await getDbService();
    // Handle both sync and async params (Next.js 16 compatibility)
    const resolvedParams = params instanceof Promise ? await params : params;
    const id = parseInt(resolvedParams.id);
    
    console.log('Fetching media with ID:', id);
    
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid media ID' }, { status: 400 });
    }
    
    const media = dbService.getMedia(id);
    console.log('Media found:', media ? 'Yes' : 'No', media ? `Path: ${media.filePath}` : '');

    if (!media) {
      return NextResponse.json({ error: 'Media not found in database' }, { status: 404 });
    }

    // Handle YouTube videos
    if (media.youtubeUrl) {
      return NextResponse.redirect(media.url || media.youtubeUrl);
    }

    // Get file path - handle both relative and absolute paths
    let filePath: string;
    if (media.filePath.startsWith('/data/media/')) {
      filePath = path.join(process.cwd(), media.filePath);
    } else if (media.filePath.startsWith('data/media/')) {
      filePath = path.join(process.cwd(), media.filePath);
    } else {
      // Extract just the filename
      const fileName = path.basename(media.filePath);
      filePath = path.join(process.cwd(), 'data', 'media', fileName);
    }

    console.log('Looking for file at:', filePath);
    console.log('File exists:', existsSync(filePath));

    if (!existsSync(filePath)) {
      return NextResponse.json({ 
        error: 'File not found on disk', 
        details: `Expected path: ${filePath}, Stored path: ${media.filePath}` 
      }, { status: 404 });
    }

    // Read and serve file
    const fileBuffer = await readFile(filePath);
    
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': media.mimeType,
        'Content-Length': fileBuffer.length.toString(),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error: any) {
    console.error('File serving error:', error);
    return NextResponse.json(
      { error: 'Failed to serve file', details: error.message },
      { status: 500 }
    );
  }
}
