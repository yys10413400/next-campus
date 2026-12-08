import { useState } from 'react';
import { BUILDINGS } from '../../config/buildings';
import { levelFromXp } from '../../config/progression';
import { loadProfile } from '../../core/profile';
import { storage } from '../../core/storage/localStorageAdapter';
import ConfirmDialog from '../common/ConfirmDialog';

/**
 * 선생님 메뉴 (v0.1 = 자리만 잡아 둔 화면).
 * 서버가 없으므로 인증·학급 관리는 동작하지 않는다. 학생 화면과 코드를 공유하지 않는다.
 */
const PLANNED = [
  '학급 생성 및 관리',
  '학생 입장 코드 발급',
  '학생별 학년·활동 기록 확인',
  '수업 미션 등록 및 수정',
  '건물별 활동 켜기/끄기',
  '미션 진행 상황 확인',
  '코인·아이템 보상 지급',
  '작품 제출 확인',
  '갤러리 전시 승인',
  '외부 교육용 웹앱 등록',
  '학급별 수업 콘텐츠 설정',
];

export default function TeacherScreen({ onBack, onReset }: { onBack: () => void; onReset: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const profile = loadProfile();

  return (
    <div className="teacher-screen">
      <header className="teacher-header">
        <h1>NEXT CAMPUS · 선생님 메뉴</h1>
        <button className="btn btn-ghost" onClick={onBack}>
          처음 화면으로
        </button>
      </header>
      <main className="teacher-main">
        <div className="notice" role="note">
          <strong>프로토타입 안내</strong> — 지금은 서버가 없어서 학급 관리와 로그인이 동작하지 않아요. 이 화면은 이 기기(브라우저)에 저장된
          데이터만 보여줘요. {storage.persistent ? '' : '⚠ 이 브라우저는 저장소를 쓸 수 없어 새로고침하면 기록이 사라져요.'}
        </div>

        <section className="teacher-section">
          <h2>이 기기의 학생 기록</h2>
          {profile ? (
            <dl className="kv">
              <dt>별명</dt>
              <dd>{profile.nickname}</dd>
              <dt>학년</dt>
              <dd>{profile.grade}학년</dd>
              <dt>레벨 / 경험치</dt>
              <dd>
                Lv {levelFromXp(profile.xp).level} / {profile.xp} XP
              </dd>
              <dt>코인</dt>
              <dd>{profile.coins}</dd>
              <dt>방문한 건물</dt>
              <dd>{profile.visitedBuildings.length ? profile.visitedBuildings.map((id) => BUILDINGS.find((b) => b.id === id)?.name ?? id).join(', ') : '없음'}</dd>
              <dt>처음 만든 날</dt>
              <dd>{new Date(profile.createdAt).toLocaleString('ko-KR')}</dd>
            </dl>
          ) : (
            <p>저장된 학생 기록이 없어요.</p>
          )}
          <div style={{ marginTop: 20 }}>
            <button className="btn btn-danger" onClick={() => setConfirm(true)}>
              이 기기의 저장 데이터 초기화
            </button>
          </div>
        </section>

        <section className="teacher-section">
          <h2>캠퍼스 건물 ({BUILDINGS.length})</h2>
          <table className="plain-table">
            <thead>
              <tr>
                <th>건물</th>
                <th>출입</th>
                <th>준비 중인 활동</th>
              </tr>
            </thead>
            <tbody>
              {BUILDINGS.map((b) => (
                <tr key={b.id}>
                  <td>
                    <span aria-hidden="true" style={{ display: 'inline-block', width: 10, height: 10, background: b.themeColor, marginRight: 8 }} />
                    {b.name}
                  </td>
                  <td>{b.enabled ? '열림' : '닫힘'}</td>
                  <td>{b.activities.length}개</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="teacher-section">
          <h2>추후 제공 예정 기능</h2>
          <ul className="planned-list">
            {PLANNED.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      </main>

      {confirm && (
        <ConfirmDialog
          title="저장 데이터를 초기화할까요?"
          message="이 기기 브라우저에 저장된 넥스트 캠퍼스 기록이 모두 지워지고 되돌릴 수 없어요. 다른 기기의 기록에는 영향이 없어요."
          confirmLabel="초기화"
          danger
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false);
            onReset();
          }}
        />
      )}
    </div>
  );
}
