"use client";

import { useCallback, useEffect, useState } from 'react';
import type { SiteContent } from '@/src/data/siteContent';

type SessionState = 'checking' | 'signed-out' | 'signed-in';

async function readJson(response: Response) {
  return response.json().catch(() => ({ success: false, message: `The server returned an error (${response.status}).` }));
}

/**
 * Sign-in and publishing. `published` is what GitHub holds, `draft` is what is on screen.
 * The draft is kept when a session expires, so signing in again does not lose work.
 */
export function useAdminSession() {
  const [session, setSession] = useState<SessionState>('checking');
  const [published, setPublished] = useState<SiteContent | null>(null);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [sha, setSha] = useState('');
  const [loadError, setLoadError] = useState('');

  const adopt = useCallback((content: SiteContent, nextSha: string) => {
    setPublished(content);
    setDraft(content);
    setSha(nextSha);
  }, []);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const response = await fetch('/api/github/content', { cache: 'no-store' });
      const data = await readJson(response);
      if (response.status === 401) return setSession('signed-out');
      if (!data.success) throw new Error(data.message);
      adopt(data.content, data.sha);
    } catch (error) {
      setLoadError((error as Error).message);
    }
  }, [adopt]);

  useEffect(() => {
    fetch('/api/admin/session', { cache: 'no-store' })
      .then(readJson)
      .then((data) => {
        setSession(data.authenticated ? 'signed-in' : 'signed-out');
        if (data.authenticated) load();
      })
      .catch(() => setSession('signed-out'));
  }, [load]);

  const signIn = async (password: string): Promise<string> => {
    try {
      const response = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await readJson(response);
      if (!data.success) return data.message;
      setSession('signed-in');
      if (!draft) await load();
      return '';
    } catch {
      return 'Could not reach the server.';
    }
  };

  const signOut = async () => {
    await fetch('/api/admin/session', { method: 'DELETE' }).catch(() => {});
    setSession('signed-out');
    setPublished(null);
    setDraft(null);
  };

  const publish = async (): Promise<string> => {
    try {
      const response = await fetch('/api/github/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: draft, sha }),
      });
      const data = await readJson(response);
      if (response.status === 401) setSession('signed-out');
      if (!data.success) return data.message;
      adopt(data.content, data.sha);
      return '';
    } catch {
      return 'Could not reach the server. Your changes are still on this screen.';
    }
  };

  return { session, published, draft, setDraft, loadError, load, signIn, signOut, publish };
}
