import { NextRequest, NextResponse } from 'next/server';
import { AccessToken } from 'livekit-server-sdk';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { room, username, sessionId } = body;

    if (!room || !username) {
      return NextResponse.json(
        { error: 'Room name and username are required.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.LIVEKIT_API_KEY || 'p_584geqtviry';
    const apiSecret = process.env.LIVEKIT_API_SECRET || 'dev_secret_talkmithra';
    const livekitUrl = process.env.LIVEKIT_URL || 'wss://talkmithra-3sdvpuvw.livekit.cloud';

    // Verify session participation if sessionId is provided and user is authenticated
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user && sessionId) {
        const { data: session } = await supabase
          .from('session_requests')
          .select('id, learner_id, teacher_id')
          .eq('id', sessionId)
          .single();

        if (session) {
          const isParticipant =
            session.learner_id === user.id || session.teacher_id === user.id;
          if (!isParticipant) {
            return NextResponse.json(
              { error: 'Forbidden: You are not a participant in this session.' },
              { status: 403 }
            );
          }
        }
      }
    } catch (authError) {
      // In development or demo mode, proceed with token issuance
      console.warn('Session verification fallback in dev mode:', authError);
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity: username,
      name: username,
      ttl: '4h',
    });

    at.addGrant({
      room,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    const token = await at.toJwt();

    return NextResponse.json({
      token,
      url: livekitUrl,
      room,
      identity: username,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate token';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
