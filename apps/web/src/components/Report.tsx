import { useApp } from '../net/context';
import { ReportButton } from './ReportButton';

/** « Signaler un bug », avec le salon et la phase du moment. */
export function Report({ onWall = false }: { onWall?: boolean }) {
  const session = useApp((s) => s.session);
  const lobby = useApp((s) => s.lobby);
  const phase = session && lobby ? (lobby.inGame ? 'GAME' : 'LOBBY') : 'HOME';
  return <ReportButton game="plus4" context={{ room: session?.code, phase }} onWall={onWall} />;
}
