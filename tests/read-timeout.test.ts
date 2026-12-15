import { test, expect } from 'bun:test';
import { FirebaseModule } from '../src/firebase';

const hanging = (m: FirebaseModule) => {
    (m as any).ref = () => ({ once: () => new Promise(() => {}), orderByChild() { return this; }, limitToFirst() { return this; } });
};

test('get fails fast instead of hanging', async () => {
    const m = new FirebaseModule({ readTimeoutMs: 50 });
    hanging(m);
    const t = Date.now();
    await expect(m.get('agf/x')).rejects.toThrow(/timed out after 50ms at "agf\/x"/);
    expect(Date.now() - t).toBeLessThan(1000);
});

test('query fails fast instead of hanging', async () => {
    const m = new FirebaseModule({ readTimeoutMs: 50 });
    hanging(m);
    await expect(m.query('agf/y', { orderBy: 'a', limitToFirst: 5 })).rejects.toThrow(/timed out/);
});

test('fast read still returns its value', async () => {
    const m = new FirebaseModule({ readTimeoutMs: 50 });
    (m as any).ref = () => ({ once: async () => ({ val: () => 42 }) });
    expect(await m.get('agf/z')).toBe(42);
});
