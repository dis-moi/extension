import { describe, expect, it, vi } from 'vitest';
import * as joined from '../restrictedcontexts/route';
import { GET } from './route';

vi.mock('@dismoi/web/lib/effect', () => import('../_http/fakeRuntime'));

describe('the restricted contexts', () => {
  it('are served under the hyphenated spelling', async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.text()).toBe('[{"urlRegex":".*"}]');
  });

  it('are served under the joined spelling', async () => {
    expect((await joined.GET()).status).toBe(200);
  });
});
