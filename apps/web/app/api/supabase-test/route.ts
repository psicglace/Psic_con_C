import { NextResponse } from "next/server";
import { supabase } from "../../../src/lib/supabase";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const envCheck = {
    hasUrl: Boolean(url),
    hasPublishableKey: Boolean(key),
    clientInitialized: Boolean(supabase),
  };

  if (!url || !key) {
    return NextResponse.json(
      { ok: false, envCheck, error: "Faltan variables de entorno en apps/web/.env.local" },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${url}/auth/v1/health`, {
      headers: {
        apikey: key,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          ok: false,
          envCheck,
          supabaseStatus: response.status,
          error: "Supabase respondió con error. Revisa que la URL y la publishable key sean correctas.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      envCheck,
      supabaseStatus: response.status,
      message: "Conexión real con Supabase verificada correctamente.",
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        envCheck,
        error: "No se pudo contactar a Supabase. Verifica la URL o la conexión de red.",
      },
      { status: 502 }
    );
  }
}