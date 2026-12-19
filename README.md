# 펀치 3D · 슬립 카운터

**[복싱 바로 하기](https://punch-3d-ring.daintydecor128.chatgpt.site/)**　·　[두 체험 바로가기](https://walks-and-waves.daintydecor128.chatgpt.site/start.html)

현재 웹판은 소유자의 ChatGPT 계정으로 로그인해야 열립니다. 휴대폰과 PC에서 설치 없이 플레이할 수 있습니다. 주소를 전달해도 접근 권한은 생기지 않습니다.

![링 위의 두 선수](ring.jpg)

## 동작 분석

[최적화한 동작 분석 바로 열기](https://punch-3d-ring.daintydecor128.chatgpt.site/#study) · [v06 및 v09의 전체 측정표](performance/README.md) · [화면 비교](performance/verification.html) · [수정한 오프라인판](performance/Punch3D_v09_optimized.html)

자동 재생에서 같은 자세를 거듭 그리지 않고 숨은 선수의 머리 위치를 따로 계산합니다. 기존 v09는 offline 폴더에 그대로 보존했습니다. 동작 분석에 대한 v06 계산 시험에서 8.24배가 측정됐습니다. 실제 경기 프레임 속도와 구분해 주세요.

## 첫 카운터

파란 글러브가 내 선수입니다. 선수가 거리를 맞추는 동안 상대를 보세요. 표시가 초록 구간에 들어오면 링을 한 번 누릅니다. 타이밍과 거리가 맞으면 공격을 흘린 뒤 시간이 느려지면서 카운터가 이어집니다.

| 연속 입력 | 왼쪽 회피 · F | 오른쪽 타격 · J |
| --- | --- | --- |
| 1회 | 백스텝 | 잽 |
| 2회 | 사각으로 사이드 스텝 | 원투 |
| 3회 | 위빙 | 훅 |
| 4회 | 더킹 | 어퍼컷 |

양쪽 동시 입력 또는 스페이스바로도 슬립 카운터를 씁니다. 기본 경기는 3분씩 3라운드입니다. P로 멈추고 H로 도움말을 보거나 V로 시점을 바꿉니다.

[시연 영상](offline/Punch3D_v09.mp4) · [모바일 시연](offline/Punch3D_v09_mobile.mp4) · [피격 반응](offline/Punch3D_v09_Reaction.mp4) · [선수 변화 비교](offline/Punch3D_v09_Compare.png) · [조작표](offline/Punch3D_v09_Controls.png) · [검증 기록](offline/Punch3D_v09_verification.md)

## 보관본

- 웹판의 시작 파일은 [index.html](index.html)입니다. 웹판에서 사용하는 동영상과 그림도 담았습니다.
- 오프라인에서는 [Punch3D_v09.html](offline/Punch3D_v09.html)을 Chrome으로 엽니다. [시연 모음](offline/index.html)은 같은 폴더에 있는 파일도 사용합니다.
- [SHA256SUMS.txt](SHA256SUMS.txt)로 보관 파일의 무결성을 검사할 수 있습니다.

기존 v09와 분석 개선 사본을 함께 보관합니다. 개인 사진은 들어 있지 않습니다. 웹판의 접근 제한은 내려받은 사본에 적용되지 않습니다. 웹판의 이용 조건과 제3자 자료별 권리 표기는 원본에 유지했습니다. [Three.js](https://threejs.org/) · [MetaHuman 이용 안내](https://www.metahuman.com/license)
