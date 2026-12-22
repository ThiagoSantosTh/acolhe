import { initials, type Tone } from '../data';

const AV_TONES: Tone[] = ['pink', 'purple', 'blue', 'teal', 'amber'];

export function Avatar({ name, size = 40, tone }: { name: string; size?: number; tone?: Tone }) {
  const t = tone || AV_TONES[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AV_TONES.length];
  return (
    <span
      className={`av t-${t}`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
