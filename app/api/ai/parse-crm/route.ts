import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt) {
      return NextResponse.json(
        { error: 'Teks instruksi CRM tidak boleh kosong.' },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY belum tersedia di server.' },
        { status: 503 }
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction:
        'Anda adalah asisten parsing ERP CRM berbahasa Indonesia bernama LvarCrm. Ubah kalimat input pengguna menjadi objek JSON terstruktur untuk membuat draf Lead baru atau Aktivitas Follow-Up. Gunakan nilai mata uang Rupiah penuh (contoh: 45jt -> 45000000). Jika tanggal follow up tidak disebut, isi 2 hari setelah tanggal hari ini (' +
        today +
        ').',
      input: prompt,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            intent: {
              type: 'string',
              enum: ['new_lead', 'new_activity'],
              description: 'Apakah input bertujuan menambah lead baru atau mencatat aktivitas follow-up.',
            },
            confidenceNote: {
              type: 'string',
              description: 'Ringkasan singkat bahasa Indonesia mengenai interpretasi AI.',
            },
            companyName: { type: 'string' },
            contactName: { type: 'string' },
            phone: { type: 'string' },
            email: { type: 'string' },
            city: { type: 'string' },
            industry: { type: 'string' },
            value: { type: 'number', description: 'Nilai estimasi deal dalam Rupiah penuh.' },
            source: {
              type: 'string',
              enum: ['Instagram', 'Website', 'Referral', 'WhatsApp', 'Event/Pameran'],
            },
            stage: {
              type: 'string',
              enum: ['Lead Baru', 'Dihubungi', 'Proposal', 'Negosiasi', 'Won', 'Lost'],
            },
            activityType: {
              type: 'string',
              enum: ['Telepon', 'WhatsApp', 'Meeting', 'Email', 'Catatan'],
            },
            summary: { type: 'string' },
            nextFollowUp: { type: 'string', description: 'Format YYYY-MM-DD' },
          },
          required: [
            'intent',
            'confidenceNote',
            'companyName',
            'contactName',
            'phone',
            'email',
            'city',
            'industry',
            'value',
            'source',
            'stage',
            'activityType',
            'summary',
            'nextFollowUp',
          ],
        },
      },
    });

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      return NextResponse.json(
        { error: 'Respons AI kosong.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawJson);
    return NextResponse.json({ draft: parsed });
  } catch (error) {
    console.error('Gemini CRM parse error:', error);
    return NextResponse.json(
      { error: 'Gagal memproses prompt dengan layanan AI.' },
      { status: 500 }
    );
  }
}
