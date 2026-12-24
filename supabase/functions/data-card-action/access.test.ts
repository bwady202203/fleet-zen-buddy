import { assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { canConfirmDataAction } from './access.ts';
Deno.test('password must verify the caller, not another account', () => {
  assertEquals(canConfirmDataAction('caller', undefined, true, true), false);
  assertEquals(canConfirmDataAction('caller', 'other', true, true), false);
  assertEquals(canConfirmDataAction('caller', 'caller', true, true), true);
});
Deno.test('password never bypasses role or organization', () => {
  assertEquals(canConfirmDataAction('caller', 'caller', false, true), false);
  assertEquals(canConfirmDataAction('caller', 'caller', true, false), false);
});
