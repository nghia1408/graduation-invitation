import { invitation } from '../data/invitation';

export function useGuest() {
  return new URLSearchParams(window.location.search).get('guest')?.trim().slice(0, 100) || invitation.defaultGuest;
}
