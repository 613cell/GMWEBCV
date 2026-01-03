/**
 * API Route for Media CRUD Operations
 * Server-side only - uses SQLite database
 */

import { NextRequest, NextResponse } from 'next/server';

// Dynamic import to ensure better-sqlite3 is only loaded server-side
async function getDbService() {
  const { dbService } = await import('@/lib/db');
  return dbService;
}

export async function GET(request: NextRequest) {
  try {
    const dbService = await getDbService();
    const searchParams = request.nextUrl.searchParams;
    const folderId = searchParams.get('folderId');
    
    const media = dbService.getAllMedia(
      folderId ? parseInt(folderId) : null
    );

    // Convert file paths to API URLs
    const mediaWithUrls = media.map(m => ({
      ...m,
      url: `/api/media/file/${m.id}`,
    }));

    return NextResponse.json(mediaWithUrls);
  } catch (error: any) {
    console.error('Get media error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch media', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const dbService = await getDbService();
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Media ID required' }, { status: 400 });
    }

    dbService.deleteMedia(parseInt(id));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete media error:', error);
    return NextResponse.json(
      { error: 'Failed to delete media', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const dbService = await getDbService();
    const body = await request.json();
    const mediaId = dbService.addMedia(body);
    return NextResponse.json({ success: true, id: mediaId });
  } catch (error: any) {
    console.error('Create media error:', error);
    return NextResponse.json(
      { error: 'Failed to create media', details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const dbService = await getDbService();
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'Media ID required' }, { status: 400 });
    }

    dbService.updateMedia(id, updates);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Update media error:', error);
    return NextResponse.json(
      { error: 'Failed to update media', details: error.message },
      { status: 500 }
    );
  }
}
