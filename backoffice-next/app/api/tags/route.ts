/**
 * API Route for Getting All Tags
 * Returns all unique tags from the database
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
    const allMedia = dbService.getAllMedia();
    
    // Extract all unique tags
    const allTags = new Set<string>();
    allMedia.forEach(media => {
      if (media.tags && Array.isArray(media.tags)) {
        media.tags.forEach(tag => {
          if (tag && typeof tag === 'string' && tag.trim().length > 0) {
            allTags.add(tag.trim().toLowerCase());
          }
        });
      }
    });
    
    // Convert to sorted array
    const tagsArray = Array.from(allTags).sort();
    
    return NextResponse.json(tagsArray);
  } catch (error: any) {
    console.error('Get tags error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tags', details: error.message },
      { status: 500 }
    );
  }
}
