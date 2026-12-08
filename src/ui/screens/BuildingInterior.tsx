import { useEffect, useRef } from 'react';
import type { BuildingDef } from '../../core/types';

/**
 * 임시 건물 내부 화면. 실제 활동(미션 모듈, 외부 웹앱)은 이 화면 아래에 붙게 된다.
 * 실제 AI 를 쓰는 활동과 규칙 기반 시뮬레이션을 태그로 구분해 보여준다.
 */
export default function BuildingInterior({ building, onExit }: { building: BuildingDef; onExit: () => void }) {
  const exitBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    exitBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onExit();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit]);

  return (
    <section className="interior" style={{ ['--accent' as string]: building.themeColor }} aria-labelledby="interior-title">
      <header className="interior-header">
        <h1 id="interior-title">{building.name}</h1>
        <button ref={exitBtn} className="btn btn-ghost" onClick={onExit}>
          ← 캠퍼스로 나가기 (Esc)
        </button>
      </header>
      <div className="interior-body">
        <div className="interior-inner">
          <p className="interior-desc">{building.description}</p>
          <div className="notice" role="note">
            <strong>공사 중이에요.</strong> 아래 활동들은 다음 업데이트부터 하나씩 열릴 예정이에요. 지금은 건물을 둘러보고 캠퍼스로 돌아가 주세요.
          </div>
          <ul className="activity-list" aria-label="준비 중인 활동">
            {building.activities.map((a) => (
              <li key={a.id}>
                <span>
                  <span className="activity-title">{a.title}</span>
                  {a.aiKind === 'ai-real' && <span className="tag tag-ai">실제 AI 사용</span>}
                  {a.aiKind === 'rule-sim' && <span className="tag tag-sim">규칙 기반 체험</span>}
                </span>
                <span className="status-planned">🔒 준비 중</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
