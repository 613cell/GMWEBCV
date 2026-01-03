/**
 * API Route for Media Upload
 * Handles file uploads and saves them to disk
 */

import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { MEDIA_DIR } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

// Dynamic import to ensure better-sqlite3 is only loaded server-side
async function getDbService() {
  const { dbService } = await import('@/lib/db');
  return dbService;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folderId = formData.get('folderId') ? parseInt(formData.get('folderId') as string) : null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Generate unique filename
    const fileExt = path.extname(file.name);
    const fileName = `${uuidv4()}${fileExt}`;
    const filePath = path.join(MEDIA_DIR, fileName);

    // Ensure directory exists
    await mkdir(MEDIA_DIR, { recursive: true });

    // Save file to disk
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Extract title from filename
    const title = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');

    // Create media record
    const media = {
      name: file.name,
      type: file.type.startsWith('video/') ? 'video' : 'image',
      mimeType: file.type,
      size: file.size,
      filePath: `/data/media/${fileName}`, // Relative path stored in DB
      folderId: folderId,
      title: title,
      description: '',
      tags: [],
      visible: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const dbService = await getDbService();
    const mediaId = dbService.addMedia(media);

    return NextResponse.json({ 
      success: true, 
      media: { ...media, id: mediaId },
      url: `/api/media/file/${mediaId}`
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload file', details: error.message },
      { status: 500 }
    );
  }
}
