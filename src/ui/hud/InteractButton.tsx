import type { InteractTarget } from '../../core/events';

export default function InteractButton({ target, onPress }: { target: InteractTarget; onPress: () => void }) {
  const action = target.kind === 'building' ? '들어가기' : '말 걸기';
  return (
    <div className="interact-wrap" aria-live="polite">
      <div className="panel interact-label">{target.label}</div>
      <button className="btn btn-primary interact-btn" onClick={onPress}>
        {action} <kbd aria-hidden="true">E</kbd>
      </button>
    </div>
  );
}
