import { REFERRAL } from '@/data/fixtures';
import { Note } from './keel';

/**
 * Shown for a valid employee count we can't price instantly. Information, not an error: the
 * customer did nothing wrong. (Which counts can be priced is noted in the demo controls.)
 */
export function ReferralNotice({ id, employees, className }: { id: string; employees: number; className?: string }) {
  return (
    <Note id={id} role="status" className={className} title={`${REFERRAL.title(employees)}.`}>
      {REFERRAL.body}
    </Note>
  );
}
