import { VOICES, type Voice } from '../core/voices';

/** Who tells it. */
export const Who = ({ voice, setVoice }: { voice: Voice; setVoice: (v: Voice) => void }) => (
  <p className="who"><label>Who tells it <select value={voice} onChange={(e) => setVoice(e.target.value as Voice)}>{Object.entries(VOICES).map(([v, o]) => <option key={v} value={v}>{o.label}</option>)}</select></label></p>
);
