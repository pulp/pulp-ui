// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  type ActionRun,
  type Github,
  findPullRequest,
  main,
} from './find-pull-request.mts';

interface FakePullType {
  number: number;
  head: {
    sha: string;
  };
}

const fakeSha = 'a'.repeat(40);
const fakeGh = (pulls: FakePullType[]) => vi.fn(() => JSON.stringify(pulls));

const fakeActionRun = {
  repo: 'pulp/pulp-ui',
  sha: fakeSha,
  owner: 'test',
  branch: 'test',
} satisfies ActionRun;

describe('Unit: findPullRequest', { tags: ['unit'] }, () => {
  it('returns the pull request when the head is the scanned commit', () => {
    const gh = fakeGh([{ number: 10, head: { sha: fakeSha } }]);
    expect(findPullRequest(fakeActionRun, gh)).toStrictEqual(10);
  });

  it('asks Github for open pull request against that owner and branch', () => {
    const gh = fakeGh([]);
    findPullRequest(fakeActionRun, gh);
    expect(gh).toHaveBeenCalledExactlyOnceWith(
      'api',
      '-X',
      'GET',
      `repos/${fakeActionRun.repo}/pulls`,
      '-f',
      'state=open',
      '-f',
      `head=${fakeActionRun.owner}:${fakeActionRun.branch}`,
      '-f',
      'base=main',
    );
  });

  it('returns null when the pull request has new commits', () => {
    const gh = fakeGh([{ number: 12, head: { sha: 'b'.repeat(40) } }]);
    expect(findPullRequest(fakeActionRun, gh)).toStrictEqual(null);
  });

  it('returns null when no pull request is open', () => {
    expect(findPullRequest(fakeActionRun, fakeGh([]))).toStrictEqual(null);
  });

  it('returns null when more than one pull request matches', () => {
    const gh = fakeGh([
      { number: 12, head: { sha: fakeSha } },
      { number: 13, head: { sha: fakeSha } },
    ]);
    expect(findPullRequest(fakeActionRun, gh)).toStrictEqual(null);
  });

  it('passes a hostile branch name as one argument and not as shell', () => {
    const gh = fakeGh([]);
    findPullRequest({ ...fakeActionRun, branch: 'x";rm -rf /;"' }, gh);
    expect(gh.mock.calls[0]?.at(-3)).toStrictEqual(
      `head=${fakeActionRun.owner}:x";rm -rf /;"`,
    );
  });

  it.each([
    ['an object', { message: 'Not Found' }],
    ['a pull request without a head', [{ number: 13 }]],
    [
      'a pull request with a numeric head sha',
      [{ number: 10, head: { sha: 1 } }],
    ],
  ])('fail clearly when Github returns %s', (_, res) => {
    const gh = vi.fn<Github>(() => JSON.stringify(res));
    expect(() => findPullRequest(fakeActionRun, gh)).toThrow(
      'Expected a list of pull requests from Github',
    );
  });

  it.each([['', 'abc', 'A'.repeat(40), `${fakeSha}\nnumber=1`]])(
    'rejects a malformed SHA %j before calling Github',
    (malformedSha) => {
      const gh = fakeGh([]);
      expect(() =>
        findPullRequest({ ...fakeActionRun, sha: malformedSha }, gh),
      ).toThrow('Invalid SHA value');
      expect(gh).not.toHaveBeenCalled();
    },
  );
});

describe('Unit: main', { tags: ['unit'] }, () => {
  const forkPullRequest = {
    number: 397,
    state: 'open',
    head: {
      label: 'Redtigercod4:feat/gh-actions',
      ref: 'feat/gh-actions',
      sha: 'f6e4774f3567193c132980f4e8b93806675c1faa',
      repo: { full_name: 'Redtigercod4/pulp-ui', fork: true },
    },
    base: { ref: 'main' },
  };

  const env = {
    REPO: 'pulp/pulp-ui',
    SHA: forkPullRequest.head.sha,
    OWNER: 'Redtigercod4',
    BRANCH: forkPullRequest.head.ref,
  };

  const github = (res: unknown) => vi.fn<Github>(() => JSON.stringify(res));

  it('outputs the number of a pull request from a fork', () => {
    const gh = github([forkPullRequest]);

    expect(main(env, gh)).toStrictEqual({
      output: `number=${forkPullRequest.number}\n`,
      notice: null,
    });
    expect(gh.mock.calls[0]).toContain(`head=${forkPullRequest.head.label}`);
  });

  it('turns no match into a skip notice', () => {
    expect(main(env, github([]))).toStrictEqual({
      output: null,
      notice: `::notice::No open pull request has head ${env.SHA} either closed or pushed since; skipping upload`,
    });
  });

  it.each(['OWNER', 'BRANCH'])(
    'skips without calling Github when %s is empty (fork deleted)',
    (name) => {
      const gh = github([forkPullRequest]);

      expect(main({ ...env, [name]: '' }, gh)).toStrictEqual({
        output: null,
        notice: `::notice::No head repository for ${env.SHA} (fork deleted); skipping upload`,
      });
      expect(gh).not.toHaveBeenCalled();
    },
  );

  it.each(['REPO', 'SHA'])(
    'fails without %s, before calling Github',
    (name) => {
      const gh = github([forkPullRequest]);
      expect(() => main({ ...env, [name]: '' }, gh)).toThrow(
        'Missing required environment variables',
      );
      expect(gh).not.toHaveBeenCalled();
    },
  );
});
