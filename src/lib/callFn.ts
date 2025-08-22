import { supabase } from "./supabase";

export async function callFn<T = unknown>(
  name: string,
  body: any,
  requireAuth = false
): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (requireAuth) {
    const { data: s } = await supabase.auth.getSession();
    const t = s?.session?.access_token;
    if (t) headers.Authorization = `Bearer ${t}`;
  }
  const { data, error } = await supabase.functions.invoke(name, { body, headers });
  if (error) {
    const resp: Response | undefined = (error as any)?.context?.response;
    let status = resp?.status, text = "";
    try { if (resp) text = await resp.clone().text(); } catch {}
    console.error(`callFn ${name} error:`, { error, status, text, body });
    throw new Error(text || `${name} failed with ${status ?? "non-2xx"}`);
  }
  console.log(`callFn ${name} success:`, data);
  return data as T;
}

export default callFn; // so you can import it either way

// Global wrapper that handles errors gracefully and returns null on failure
export async function callFnSafe<T=unknown>(name: string, body: any, requireAuth=false): Promise<T | null> {
  try {
    return await callFn<T>(name, body, requireAuth);
  } catch (error) {
    // Error already logged by callFn
    return null;
  }
}