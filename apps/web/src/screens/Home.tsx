import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  LIMITS,
  normalizeRoomCode,
  resolveSettings,
  ROOM_CODE_REGEX,
  type BotDifficulty,
  type GameSettings,
} from '@uno/shared';
import { BotPicker } from '../components/BotPicker';
import { Avatar } from '../components/Avatar';
import { Chair } from '../components/Chair';
import { InstallButton } from '../components/InstallButton';
import { Kitchen } from '../components/Kitchen';
import { Report } from '../components/Report';
import { RulesPanel } from '../components/RulesPanel';
import { TopBar } from '../components/TopBar';
import { fetchProfile, PROFILE_PAGE, type Profile } from '../lib/profile';
import { useApp, useClient, useStoreApi } from '../net/context';
import { setPrefs } from '../store/store';
import ui from '../styles/ui.module.css';
import styles from './Home.module.css';

function initialRoomCode(): string {
  const param = new URLSearchParams(window.location.search).get('room');
  return param ? normalizeRoomCode(param) : '';
}

const isCode = (code: string): boolean => ROOM_CODE_REGEX.test(normalizeRoomCode(code));

export function Home() {
  const client = useClient();
  const store = useStoreApi();
  const prefs = useApp((s) => s.prefs);
  const [mode, setMode] = useState<'solo' | 'online'>(initialRoomCode() ? 'online' : 'solo');
  const [name, setName] = useState(prefs.name);
  const [profile, setProfile] = useState<Profile | null>(null);
  useEffect(() => {
    let cancelled = false;
    void fetchProfile().then((p) => {
      if (cancelled || !p) return;
      setProfile(p);
      setName(p.name);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const [bots, setBots] = useState<BotDifficulty[]>(['normal', 'normal', 'normal']);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [code, setCode] = useState(initialRoomCode);
  const [busy, setBusy] = useState(false);

  const trimmed = name.trim();
  // Arrivé par un lien d'invitation : rejoindre passe devant.
  const [invited] = useState(() => isCode(code));
  const [missing, setMissing] = useState<'name' | 'code' | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);

  const updateSettings = (patch: Partial<GameSettings>) =>
    setSettings((s) => resolveSettings(patch, s));

  const run = async (action: () => Promise<boolean>) => {
    if (!trimmed) {
      setMissing('name');
      nameInput.current?.focus();
      return;
    }
    setPrefs(store, { name: trimmed });
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  };

  const playSolo = () =>
    run(async () => {
      const created = await client.createRoom({
        playerName: trimmed,
        mode: 'solo',
        settings,
        bots: bots.map((difficulty) => ({ difficulty })),
      });
      return created && client.start();
    });

  const createOnline = () =>
    run(() => client.createRoom({ playerName: trimmed, mode: 'online', settings }));

  const join = () => {
    if (!isCode(code)) {
      setMissing('code');
      codeInput.current?.focus();
      return;
    }
    void run(() => client.joinRoom(normalizeRoomCode(code), trimmed));
  };

  const rules = (
    <details className={styles.details}>
      <summary>Règles de la partie</summary>
      <div className={styles.detailsBody}>
        <RulesPanel settings={settings} onChange={updateSettings} />
      </div>
    </details>
  );

  const pseudo = (
    <label className={styles.pseudo}>
      <span className={ui.label}>Ton pseudo</span>
      <input
        ref={nameInput}
        className={ui.input}
        value={name}
        maxLength={LIMITS.playerNameMaxLength}
        autoComplete="nickname"
        readOnly={profile !== null}
        aria-invalid={missing === 'name'}
        onChange={(e) => {
          setName(e.target.value);
          setMissing(null);
        }}
      />
      <span className={styles.help}>
        {missing === 'name' ? (
          <strong className={styles.bad} role="alert">
            Il faut un pseudo pour s’asseoir.
          </strong>
        ) : profile ? (
          <>
            Tu joues avec ton profil. <a href={PROFILE_PAGE}>Mon profil</a>
          </>
        ) : (
          <>
            N’importe lequel. <a href={PROFILE_PAGE}>Réserver le mien</a>
          </>
        )}
      </span>
    </label>
  );

  const createForm = (
    <form
      className={styles.block}
      onSubmit={(e) => {
        e.preventDefault();
        void createOnline();
      }}
    >
      <h2>Créer un salon</h2>
      <p>Jusqu’à {LIMITS.maxOnlinePlayers} joueurs. Tu envoies le lien à tes amis.</p>
      <button type="submit" className={`${ui.button} ${invited ? '' : ui.primary}`} disabled={busy}>
        Créer le salon
      </button>
      {rules}
    </form>
  );
  const joinForm = (
    <form
      className={styles.block}
      onSubmit={(e) => {
        e.preventDefault();
        join();
      }}
    >
      <h2>Rejoindre des amis</h2>
      <label>
        <span className={ui.label}>Code du salon</span>
        <input
          ref={codeInput}
          className={`${ui.input} ${styles.code}`}
          value={code}
          maxLength={8}
          placeholder="P4-XXXX"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={missing === 'code'}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setMissing(null);
          }}
        />
        {missing === 'code' ? (
          <span className={styles.help}>
            <strong className={styles.bad} role="alert">
              Le code ressemble à P4-8F2A.
            </strong>
          </span>
        ) : null}
      </label>
      <button type="submit" className={`${ui.button} ${invited ? ui.primary : ''}`} disabled={busy}>
        Rejoindre le salon
      </button>
    </form>
  );

  return (
    <>
      <div className={styles.wall}>
        <Kitchen />
        <div className={styles.inner}>
          <TopBar />
          <div className={styles.scene}>
            <header className={styles.hero}>
              <h1>+4</h1>
              <p>Contre des robots de cuisine, ou en ligne entre amis.</p>
              <div className={ui.segmented} role="tablist" aria-label="Mode de jeu">
                {(['solo', 'online'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    className={`${ui.segment} ${mode === m ? ui.segmentActive : ''}`}
                    onClick={() => setMode(m)}
                  >
                    {m === 'solo' ? 'Solo' : 'En ligne'}
                  </button>
                ))}
              </div>
            </header>
            {mode === 'solo' ? (
              <BotPicker bots={bots} onChange={setBots} />
            ) : (
              <div className={styles.guests} aria-hidden="true">
                <Avatar name={trimmed || 'Toi'} size="100%" />
                <Chair />
                <Chair />
                <Chair />
              </div>
            )}
          </div>
        </div>
      </div>

      <main className={styles.cloth}>
        <div className={styles.setting}>
          {mode === 'solo' ? (
            <form
              className={styles.solo}
              onSubmit={(e) => {
                e.preventDefault();
                void playSolo();
              }}
            >
              {pseudo}
              <button
                type="submit"
                className={`${ui.button} ${ui.primary} ${styles.go}`}
                disabled={busy}
              >
                Lancer la partie
              </button>
              {rules}
            </form>
          ) : (
            <>
              {pseudo}
              <div className={styles.columns}>
                {invited ? joinForm : createForm}
                {invited ? createForm : joinForm}
              </div>
            </>
          )}
        </div>
        <footer className={styles.footer}>
          <InstallButton />
          <Report />
        </footer>
      </main>
    </>
  );
}
