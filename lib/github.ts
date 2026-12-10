// Server-only access to the content repository. The token never leaves this module.
export const CONTENT_PATH = 'src/data/content.json';

export function repoConfig() {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) return null;
  return {
    token,
    owner: process.env.GITHUB_OWNER?.trim() || 'Abhitvg',
    repo: process.env.GITHUB_REPO?.trim() || 'india-eurasia-research-forum',
    branch: process.env.GITHUB_BRANCH?.trim() || 'main',
  };
}

type Repo = NonNullable<ReturnType<typeof repoConfig>>;

export class GitHubError extends Error {
  status: number;
  constructor(status: number) {
    super(friendlyMessage(status));
    this.status = status;
  }
}

function friendlyMessage(status: number): string {
  if (status === 401) return 'The GitHub token is invalid or has expired.';
  if (status === 403) return 'The GitHub token is not allowed to write to the repository.';
  if (status === 404) return 'The repository or file was not found with this token.';
  if (status === 409 || status === 422) return 'The file changed while saving. Reload and try again.';
  return `GitHub returned an error (${status}).`;
}

async function call(config: Repo, path: string, init: RequestInit = {}) {
  const response = await fetch(`https://api.github.com/repos/${config.owner}/${config.repo}/${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    console.error('GitHub API error', response.status, path);
    throw new GitHubError(response.status);
  }
  return response.json();
}

/** Reads a blob by its SHA. Works for files over the 1 MB limit of the contents API. */
export async function readBlob(config: Repo, sha: string): Promise<string> {
  const blob = await call(config, `git/blobs/${sha}`);
  return Buffer.from(blob.content, 'base64').toString('utf8');
}

export async function readContentFile(config: Repo): Promise<{ text: string; sha: string }> {
  const file = await call(config, `contents/${CONTENT_PATH}?ref=${encodeURIComponent(config.branch)}`);
  return { text: await readBlob(config, file.sha), sha: file.sha };
}

/** Writes a file. Passing the previous SHA makes GitHub refuse the write if the file has moved on. */
export async function writeFile(config: Repo, path: string, data: Buffer, message: string, sha?: string): Promise<string> {
  const result = await call(config, `contents/${path}`, {
    method: 'PUT',
    body: JSON.stringify({ message, content: data.toString('base64'), sha, branch: config.branch }),
  });
  return result.content.sha;
}
