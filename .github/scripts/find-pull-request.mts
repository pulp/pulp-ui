import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

interface ActionRun {
  repo: string;
  sha: string;
  owner: string;
  branch: string;
}

type Github = (...args: string[]) => string;

interface PullRequest {
  number: number;
  head: {
    sha: string;
  };
}

interface Result {
  output: string | null;
  notice: string | null;
}

const isObject = (val: unknown): val is Record<string, unknown> =>
  typeof val === 'object' && val !== null;

const isPullRequest = (val: unknown): val is PullRequest => {
  return (
    isObject(val) &&
    typeof val.number === 'number' &&
    isObject(val.head) &&
    typeof val.head.sha === 'string'
  );
};

const skip = (reason: string): Result => ({
  output: null,
  notice: `::notice::${reason}; skipping upload`,
});

const SHA_PATTERN = new RegExp(/^[0-9a-f]{40}$/);

function findPullRequest(run: ActionRun, gh: Github): number | null {
  if (!SHA_PATTERN.test(run.sha)) {
    throw new Error('Invalid SHA value');
  }

  const response: unknown = JSON.parse(
    gh(
      'api',
      '-X',
      'GET',
      `repos/${run.repo}/pulls`,
      '-f',
      'state=open',
      '-f',
      `head=${run.owner}:${run.branch}`,
      '-f',
      'base=main',
    ),
  );

  if (!Array.isArray(response) || !response.every(isPullRequest)) {
    throw new Error('Expected a list of pull requests from Github');
  }

  const matches = response.filter(({ head }) => head.sha === run.sha);

  if (matches.length !== 1) {
    return null;
  }

  return matches[0]?.number ?? null;
}

function main(env: NodeJS.ProcessEnv, gh: Github): Result {
  const { REPO, SHA, OWNER, BRANCH } = env;

  if (!REPO || !SHA) {
    throw new Error('Missing required environment variables');
  }

  if (!OWNER || !BRANCH) {
    return skip(`No head repository for ${SHA} (fork deleted)`);
  }

  const number = findPullRequest(
    {
      repo: REPO,
      sha: SHA,
      owner: OWNER,
      branch: BRANCH,
    },
    gh,
  );

  if (number === null) {
    return skip(
      `No open pull request has head ${SHA} either closed or pushed since`,
    );
  }

  return { output: `number=${number}\n`, notice: null };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { output, notice } = main(process.env, (...args) =>
    execFileSync('gh', args, { encoding: 'utf8' }),
  );

  if (notice) {
    console.error(notice);
  }

  if (output) {
    process.stdout.write(output);
  }
}

export { findPullRequest, main };
export type { ActionRun, Github, Result };
