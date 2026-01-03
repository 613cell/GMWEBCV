/**
 * API Route for Collections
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
    const collections = dbService.getAllCollections();
    return NextResponse.json(collections);
  } catch (error: any) {
    console.error('Get collections error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch collections', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const dbService = await getDbService();
    const body = await request.json();
    const collectionId = dbService.addCollection(body);
    return NextResponse.json({ success: true, id: collectionId });
  } catch (error: any) {
    console.error('Create collection error:', error);
    return NextResponse.json(
      { error: 'Failed to create collection', details: error.message },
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
      return NextResponse.json({ error: 'Collection ID required' }, { status: 400 });
    }

    dbService.updateCollection(id, updates);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Update collection error:', error);
    return NextResponse.json(
      { error: 'Failed to update collection', details: error.message },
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
      return NextResponse.json({ error: 'Collection ID required' }, { status: 400 });
    }

    dbService.deleteCollection(parseInt(id));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete collection error:', error);
    return NextResponse.json(
      { error: 'Failed to delete collection', details: error.message },
      { status: 500 }
    );
  }
}
