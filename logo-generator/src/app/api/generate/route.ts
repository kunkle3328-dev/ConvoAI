import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.AI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const { description, colors, isVariation } = await request.json();

    if (!description) {
      console.log('Error: Description is required');
      return NextResponse.json({ error: 'Description is required' }, { status: 400 });
    }

    let fullPrompt = `A professional, high-resolution logo for a company. The logo should be on a clean, white background. The description is: "${description}"`;
    if (colors) {
      fullPrompt += `, with a color scheme of ${colors}`;
    }

    console.log(`Generating logo with prompt: ${fullPrompt}`);

    const numberOfImages = isVariation ? 3 : 1;

    const response = await openai.images.generate({
      model: 'dall-e-3',
      prompt: fullPrompt,
      n: numberOfImages,
      size: '1024x1024',
      quality: 'hd',
    });

    const imageUrls = response.data?.map((image) => image.url).filter((url): url is string => !!url) || [];
    console.log('Successfully generated image URLs:', imageUrls);

    return NextResponse.json({ imageUrls });
  } catch (error: any) {
    console.error('--- DETAILED ERROR ---');
    console.error('Error message:', error.message);
    console.error('Error name:', error.name);
    if (error.response) {
      console.error('Error response status:', error.response.status);
      console.error('Error response data:', error.response.data);
    }
    console.error('--- END DETAILED ERROR ---');
    return NextResponse.json({ error: 'Failed to generate logo' }, { status: 500 });
  }
}
