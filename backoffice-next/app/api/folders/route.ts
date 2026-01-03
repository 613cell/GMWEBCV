/**
 * API Route for Folders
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
    const parentId = searchParams.get('parentId');
    
    const folders = dbService.getAllFolders(
      parentId ? parseInt(parentId) : null
    );

    return NextResponse.json(folders);
  } catch (error: any) {
    console.error('Get folders error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch folders', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const dbService = await getDbService();
    const body = await request.json();
    const folderId = dbService.addFolder(body);
    return NextResponse.json({ success: true, id: folderId });
  } catch (error: any) {
    console.error('Create folder error:', error);
    return NextResponse.json(
      { error: 'Failed to create folder', details: error.message },
      { status: 500 }
    );
  }
}
