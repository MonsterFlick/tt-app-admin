import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export const runtime = 'edge';

export async function GET() {
    try {
        const { data, error } = await supabaseAdmin
            .from('posts')
            .select('*, profiles!posts_author_id_fkey(username, display_name, avatar_url)')
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) throw error;
        return NextResponse.json(data);
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { title, content, category, media_url, media_type, thumbnail_url, tags, is_reel, author_id } = body;

        if (!title || !content || !category || !author_id) {
            return NextResponse.json({ error: 'title, content, category, and author_id are required' }, { status: 400 });
        }

        const { data, error } = await supabaseAdmin.from('posts').insert({
            author_id,
            title,
            content,
            category,
            media_url: media_url || null,
            media_type: media_type || null,
            thumbnail_url: thumbnail_url || null,
            tags: tags || [],
            is_reel: is_reel || false,
        }).select().single();

        if (error) throw error;
        return NextResponse.json(data, { status: 201 });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

        const { error } = await supabaseAdmin.from('posts').delete().eq('id', id);
        if (error) throw error;
        return NextResponse.json({ success: true });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
