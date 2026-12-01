// Payment gateway seam. TestGateway is a local stand-in: no network, no real money, no card data.
// A real provider (for example Stripe in test mode) would implement PaymentGateway and be passed to <Provider gateway={...}>.
// None is connected in this build.
export type ChargeResult = {ok: true; ref: string} | {ok: false; code: 'declined' | 'limit' | 'duplicate'; message: string};
export interface PaymentGateway {
  readonly mode: 'test';
  readonly label: string;
  charge(req: {amountMinor: number; methodId: string; idempotencyKey: string}): Promise<ChargeResult>;
}
export const TEST_MAX_MINOR = 500000;
export class TestGateway implements PaymentGateway {
  readonly mode = 'test' as const;
  readonly label = 'Test gateway: no real charge is made';
  private seen = new Map<string, ChargeResult>();
  async charge(req: {amountMinor: number; methodId: string; idempotencyKey: string}): Promise<ChargeResult> {
    const prev = this.seen.get(req.idempotencyKey);
    if (prev) return prev;
    let r: ChargeResult;
    if (req.amountMinor > TEST_MAX_MINOR) r = {ok: false, code: 'limit', message: 'Test gateway limit is 5,000 SAR per order.'};
    else if (req.amountMinor % 100 === 13) r = {ok: false, code: 'declined', message: 'Test decline: amounts ending in .13 are declined on purpose.'};
    else r = {ok: true, ref: 'test_' + req.idempotencyKey};
    this.seen.set(req.idempotencyKey, r);
    return r;
  }
}
