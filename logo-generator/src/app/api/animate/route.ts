import { NextResponse } from 'next/server';
import GIFEncoder from 'gif-encoder-2';
import { createCanvas, loadImage } from 'canvas';

export async function POST(request: Request) {
  try {
    const { imageUrl } = await request.json();

    if (!imageUrl) {
      return NextResponse.json({ error: 'Image URL is required' }, { status: 400 });
    }

    const image = await loadImage(imageUrl);
    const width = image.width;
    const height = image.height;

    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    const encoder = new GIFEncoder(width, height);
    encoder.start();
    encoder.setRepeat(0); // 0 for repeat, -1 for no-repeat
    encoder.setDelay(100); // frame delay in ms
    encoder.setQuality(10); // image quality. 10 is default.

    // Create a fade-in effect
    for (let i = 0; i <= 10; i++) {
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = i / 10;
      ctx.drawImage(image, 0, 0, width, height);
      encoder.addFrame(ctx);
    }

    encoder.finish();
    const buffer = encoder.out.getData();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'image/gif',
      },
    });

  } catch (error) {
    console.error('Error animating logo:', error);
    return NextResponse.json({ error: 'Failed to animate logo' }, { status: 500 });
  }
}
