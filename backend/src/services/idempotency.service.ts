import { setIdempotencyGuard } from '../modules/ledger/ledger.guard';
import { RedisIdempotencyGuard } from './lock.service';

export function registerIdempotencyGuard(): void {
  setIdempotencyGuard(new RedisIdempotencyGuard());
}
