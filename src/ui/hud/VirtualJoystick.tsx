import { useRef, useState } from 'react';
import { GAME_CONFIG } from '../../config/game';
import { touchInput } from '../../core/events';

/** 태블릿용 가상 조이스틱. 결과는 touchInput 공유 객체로 게임에 전달된다. */
export default function VirtualJoystick({ disabled }: { disabled: boolean }) {
  const R = GAME_CONFIG.joystickRadius;
  const base = useRef<HTMLDivElement>(null);
  const pointerId = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const update = (clientX: number, clientY: number) => {
    const rect = base.current!.getBoundingClientRect();
    let dx = clientX - (rect.left + rect.width / 2);
    let dy = clientY - (rect.top + rect.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > R) {
      dx = (dx / len) * R;
      dy = (dy / len) * R;
    }
    setKnob({ x: dx, y: dy });
    touchInput.x = dx / R;
    touchInput.y = dy / R;
    touchInput.active = true;
  };

  const release = () => {
    pointerId.current = null;
    setKnob({ x: 0, y: 0 });
    touchInput.x = 0;
    touchInput.y = 0;
    touchInput.active = false;
  };

  return (
    <div
      ref={base}
      className="joystick"
      style={{ width: R * 2 + 40, height: R * 2 + 40, opacity: disabled ? 0.4 : 1 }}
      aria-label="이동 조이스틱"
      role="application"
      onPointerDown={(e) => {
        if (disabled) return;
        pointerId.current = e.pointerId;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // 일부 브라우저/에뮬레이터는 캡처를 거부한다. 캡처 없이도 동작하게 둔다.
        }
        update(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (pointerId.current === e.pointerId) update(e.clientX, e.clientY);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      <div className="joystick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
}
