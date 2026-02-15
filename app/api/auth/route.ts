import { NextResponse } from 'next/server';

export const runtime = 'edge';

// Hard-coded admin password (server-side only, never sent to client)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ttdemo_admin_2024';

export async function POST(request: Request) {
    try {
        const { password } = await request.json();

        if (password !== ADMIN_PASSWORD) {
            return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
        }

        const response = NextResponse.json({ success: true });
        response.cookies.set('admin_session', 'authenticated', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24, // 24 hours
            path: '/',
        });

        return response;
    } catch {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
}
